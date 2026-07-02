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

let db: Database

test.group('DatabaseQueryBuilder.exists()', (group) => {
  group.setup(async () => {
    db = await createDatabase()
    await createTables(db)
    await seedDatabase(db)
  })

  group.teardown(async () => {
    await dropTables(db)
    await cleanupDatabase(db)
  })

  test('returns true when records exist', async ({ assert }) => {
    const result = await db.from('test_posts').exists()
    assert.isTrue(result)
  })

  test('returns false when no records match', async ({ assert }) => {
    const result = await db.from('test_posts').where('id', -1).exists()
    assert.isFalse(result)
  })
})
