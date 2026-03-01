/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { ModelQueryBuilder } from '@adonisjs/lucid/orm'
import type { LucidRow } from '@adonisjs/lucid/types/model'

/**
 * Macro to paginate query results using keyset-based lazy loading.
 * This helps prevent memory issues when dealing with large datasets.
 *
 * @param size - The number of items per batch. Default is 100.
 * @param column - The column to order by. Default is `id`. Must be comparable and ideally indexed.
 */
export async function* lazyMacroFn(
  this: ModelQueryBuilder,
  size: number = 100,
  /**
   * The column to order by. Default is `id`. Must be comparable and ideally indexed.
   */
  column: keyof LucidRow | (string & {}) = 'id' as keyof LucidRow
): AsyncGenerator<LucidRow> {
  let cursorValue: string | number | null = null
  const baseQuery = this.clone().orderBy(column, 'asc')

  while (true) {
    const q = baseQuery.clone().limit(size)

    if (cursorValue !== null) {
      q.where(column, '>', cursorValue)
    }

    const rows = await q.exec()
    if (rows.length === 0) {
      break
    }

    for (const row of rows) {
      yield row
    }

    const lastRow = rows.at(-1)
    cursorValue = lastRow?.$getAttribute(column)
  }
}

/**
 * Macro to chunk query results into smaller sets.
 * @param size - The number of items per chunk.
 */
export async function* chunkMacroFn(
  this: ModelQueryBuilder,
  size: number = 100
): AsyncGenerator<LucidRow[]> {
  let page = 1

  while (true) {
    const rows = await this.clone().paginate(page, size)

    if (rows.length === 0) {
      break
    }

    yield rows

    if (rows.length < size) {
      break
    }

    page++
  }
}
