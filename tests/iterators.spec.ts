/*
 * @ordius/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { test } from '@japa/runner'
import { type Database } from '@adonisjs/lucid/database'
import {
  createDatabase,
  createTables,
  dropTables,
  seedDatabase,
  cleanupDatabase,
} from './helpers/setup.js'
import { TestPost } from './helpers/models.js'

let db: Database

test.group('lazy() & chunk() iterators', (group) => {
  group.setup(async () => {
    db = await createDatabase()
    await createTables(db)
    await seedDatabase(db, 25)
  })

  group.teardown(async () => {
    await dropTables(db)
    await cleanupDatabase(db)
  })

  // --- lazy ---

  test('lazy iterates over all records one by one', async ({ assert }) => {
    const records: any[] = []
    for await (const record of TestPost.query().lazy(5)) {
      records.push(record)
    }
    assert.lengthOf(records, 25)
  })

  test('lazy yields records in ascending order by id', async ({ assert }) => {
    const ids: number[] = []
    for await (const record of TestPost.query().lazy(10)) {
      ids.push(record.id)
    }

    // Should be sorted in ascending order
    for (let i = 1; i < ids.length; i++) {
      assert.isTrue(ids[i] > ids[i - 1])
    }
  })

  test('lazy with custom column', async ({ assert }) => {
    const records: any[] = []
    for await (const record of TestPost.query().lazy(5, 'id')) {
      records.push(record)
    }
    assert.lengthOf(records, 25)
  })

  test('lazy returns empty for no results', async ({ assert }) => {
    const records: any[] = []
    for await (const record of TestPost.query().where('id', -1).lazy(5)) {
      records.push(record)
    }
    assert.lengthOf(records, 0)
  })

  // --- chunk ---

  test('chunk iterates in batches', async ({ assert }) => {
    const chunks: any[][] = []
    for await (const chunk of TestPost.query().chunk(10)) {
      chunks.push(chunk as any)
    }

    // With 25 records and chunk size 10, we should get 3 chunks: 10, 10, 5
    assert.lengthOf(chunks, 3)
    assert.lengthOf(chunks[0], 10)
    assert.lengthOf(chunks[1], 10)
    assert.lengthOf(chunks[2], 5)
  })

  test('chunk returns empty for no results', async ({ assert }) => {
    const chunks: any[][] = []
    for await (const chunk of TestPost.query().where('id', -1).chunk(10)) {
      chunks.push(chunk as any)
    }
    assert.lengthOf(chunks, 0)
  })

  test('chunk with exact divisor', async ({ assert }) => {
    // Seed exactly 10 records
    await seedDatabase(db, 10)

    const chunks: any[][] = []
    for await (const chunk of TestPost.query().chunk(5)) {
      chunks.push(chunk as any)
    }

    assert.lengthOf(chunks, 2)
    assert.lengthOf(chunks[0], 5)
    assert.lengthOf(chunks[1], 5)

    // Re-seed original data
    await seedDatabase(db, 25)
  })
})
