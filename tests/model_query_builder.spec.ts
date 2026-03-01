/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { test } from '@japa/runner'
import { Database } from '@adonisjs/lucid/database'
import {
  createDatabase,
  createTables,
  dropTables,
  seedDatabase,
  seedUsers,
  cleanupDatabase,
} from './helpers/setup.js'
import { TestPost, TestUser } from './helpers/models.js'

let db: Database

test.group('ModelQueryBuilder extensions', (group) => {
  group.setup(async () => {
    db = await createDatabase()
    await createTables(db)
    await seedDatabase(db, 25)
    await seedUsers(db, 5)
  })

  group.teardown(async () => {
    await dropTables(db)
    await cleanupDatabase(db)
  })

  // --- whereEqual ---

  test('whereEqual filters by provided fields', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const result = await TestPost.query().whereEqual({ title: post!.title }).first()
    assert.isNotNull(result)
    assert.equal(result!.title, post!.title)
  })

  test('whereEqual skips undefined values', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const result = await TestPost.query()
      .whereEqual({ title: post!.title, content: undefined as any })
      .first()
    assert.isNotNull(result)
    assert.equal(result!.title, post!.title)
  })

  // --- whereUid ---

  test('whereUid filters by primary key', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const result = await TestPost.query().whereUid(post!.id).first()
    assert.isNotNull(result)
    assert.equal(result!.id, post!.id)
  })

  // --- find ---

  test('find returns record by primary key', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const result = await TestPost.query().find(post!.id)
    assert.isNotNull(result)
    assert.equal(result!.id, post!.id)
  })

  test('find returns null when not found', async ({ assert }) => {
    const result = await TestPost.query().find(999999)
    assert.isNull(result)
  })

  // --- findOrFail ---

  test('findOrFail returns record by primary key', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const result = await TestPost.query().findOrFail(post!.id)
    assert.equal(result.id, post!.id)
  })

  test('findOrFail throws when not found', async ({ assert }) => {
    await assert.rejects(async () => {
      await TestPost.query().findOrFail(999999)
    })
  })

  // --- exists ---

  test('exists returns true when records match', async ({ assert }) => {
    const result = await TestPost.query().exists()
    assert.isTrue(result)
  })

  test('exists returns false when no records match', async ({ assert }) => {
    const result = await TestPost.query().where('id', -1).exists()
    assert.isFalse(result)
  })

  // --- except ---

  test('except excludes a specific record by id', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const results = await TestPost.query().except(post!.id)
    const ids = results.map((r) => r.id)
    assert.notInclude(ids, post!.id)
  })

  test('except excludes a specific model instance', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    const results = await TestPost.query().except(post!)
    const ids = results.map((r) => r.id)
    assert.notInclude(ids, post!.id)
  })

  // --- last ---

  test('last returns the last record by created_at', async ({ assert }) => {
    const result = await TestPost.query().last()
    assert.isNotNull(result)

    // Should be the one with the latest created_at
    const allPosts = await TestPost.query().orderBy('created_at', 'desc')
    assert.equal(result.id, allPosts[0].id)
  })

  // --- getCount ---

  test('getCount returns the total count', async ({ assert }) => {
    const count = await TestPost.query().getCount()
    assert.equal(count, 25)
  })

  test('getCount with specific column', async ({ assert }) => {
    const count = await TestPost.query().getCount('id')
    assert.equal(count, 25)
  })

  // --- pluck ---

  test('pluck returns array of column values', async ({ assert }) => {
    const titles = await TestPost.query().orderBy('id', 'asc').pluck('title')
    assert.isArray(titles)
    assert.lengthOf(titles, 25)
    assert.equal(titles[0], 'Post 1')
  })

  test('pluck with key returns object', async ({ assert }) => {
    const users = await TestUser.query().orderBy('id', 'asc').pluck('name', 'id')
    assert.isObject(users)
    // Should have user names keyed by id
    const values = Object.values(users)
    assert.include(values, 'User 1')
  })

  test('pluck with function transforms values', async ({ assert }) => {
    const upperTitles = await TestPost.query()
      .orderBy('id', 'asc')
      .limit(3)
      .pluck('title', (title: string) => title.toUpperCase())
    assert.isArray(upperTitles)
    assert.lengthOf(upperTitles, 3)
    assert.equal(upperTitles[0], 'POST 1')
  })

  // --- updateOrFail ---

  test('updateOrFail updates existing records', async ({ assert }) => {
    const post = await TestPost.query().orderBy('id', 'asc').first()
    assert.isNotNull(post)

    await TestPost.query().whereUid(post!.id).updateOrFail({ title: 'Updated Title' })

    const updated = await TestPost.query().find(post!.id)
    assert.equal(updated!.title, 'Updated Title')

    // Restore
    await TestPost.query().whereUid(post!.id).updateOrFail({ title: `Post 1` })
  })

  test('updateOrFail throws when no rows affected', async ({ assert }) => {
    await assert.rejects(async () => {
      await TestPost.query().where('id', -1).updateOrFail({ title: 'Nope' })
    })
  })

  // --- deleteOrFail ---

  test('deleteOrFail throws when no rows affected', async ({ assert }) => {
    await assert.rejects(async () => {
      await TestPost.query().where('id', -1).deleteOrFail()
    })
  })

  // --- paginateUsing ---

  test('paginateUsing paginates using request params', async ({ assert }) => {
    // Create a mock request object
    const mockRequest = {
      input(key: string, defaultValue: any) {
        if (key === 'page') return 1
        if (key === 'limit') return 5
        return defaultValue
      },
    } as any

    const result = await TestPost.query().paginateUsing(mockRequest)
    assert.isNotNull(result)
    assert.isAtMost(result.length, 5)
  })
})
