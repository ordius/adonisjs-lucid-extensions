/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { BaseModel } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilder } from '@adonisjs/lucid/orm'
import type { Request } from '@adonisjs/core/http'
import { errors } from '@adonisjs/lucid'

/**
 * Add WHERE clauses for multiple fields with their respective values.
 * @param fields - The fields and their values to filter by.
 */
export function whereEqualMacroFn(this: ModelQueryBuilder, fields: Record<string, unknown>) {
  for (const [name, value] of Object.entries(fields)) {
    if (value !== undefined) {
      this.where(name, value)
    }
  }
  return this
}

/**
 * Add a WHERE clause for the primary key of the model.
 * @param uid - The value of the primary key.
 */
export function whereUidMacroFn(this: ModelQueryBuilder, uid: number) {
  return this.where(this.model.primaryKey, uid)
}

/**
 * Pluck a single column value from the resulting rows.
 * @param column - The name of the column to pluck.
 * @param key - Optional key column or transform function.
 */
export async function pluckMacroFn(
  this: ModelQueryBuilder,
  column: string,
  key?: string | ((value: unknown, record: Record<string, unknown>) => unknown)
) {
  const columnsToSelect: string | string[] =
    key && typeof key !== 'function' ? [column, key] : column
  const records = (await this.select(columnsToSelect).pojo().exec()) as Record<string, unknown>[]

  if (!key) {
    return records.map((record) => record[column])
  }

  if (typeof key !== 'function') {
    return records.reduce<Record<string | number, unknown>>((result, record) => {
      const keyValue = record[key]
      if (typeof keyValue === 'string' || typeof keyValue === 'number') {
        result[keyValue] = record[column]
      }
      return result
    }, {})
  }

  return await Promise.all(records.map(async (record) => await key(record[column], record)))
}

/**
 * Get the last record based on the query (ordered by created_at desc).
 */
export function lastMacroFn(this: ModelQueryBuilder) {
  return this.orderBy('created_at', 'desc').first()
}

/**
 * Find a record by its primary key.
 * @param uid - The value of the primary key.
 */
export function findMacroFn(this: ModelQueryBuilder, uid: number) {
  return this.whereUid(uid).first()
}

/**
 * Find a record by its primary key or throw an exception if not found.
 * @param uid - The value of the primary key.
 */
export function findOrFailMacroFn(this: ModelQueryBuilder, uid: number) {
  return this.whereUid(uid).firstOrFail()
}

/**
 * Update records or throw an exception if no rows are affected.
 * @param data - The data to update.
 */
export async function updateOrFailMacroFn(this: ModelQueryBuilder, data: object) {
  const count = await this.update(data)
  if (!Number.parseInt(count.toString())) {
    throw new errors.E_ROW_NOT_FOUND()
  }
}

/**
 * Delete records or throw an exception if no rows are affected.
 */
export async function deleteOrFailMacroFn(this: ModelQueryBuilder) {
  const count = await this.delete()
  if (!Number.parseInt(count)) {
    throw new errors.E_ROW_NOT_FOUND()
  }
}

/**
 * Check if any records match the query.
 */
export async function modelExistsMacroFn(this: ModelQueryBuilder): Promise<boolean> {
  return !!(await this.select(1).pojo().first())
}

/**
 * Exclude a specific model instance or ID from the query results.
 * @param modelOrUid - The model instance or ID to exclude.
 */
export function exceptMacroFn(
  this: ModelQueryBuilder,
  modelOrUid: InstanceType<typeof BaseModel> | number | string
) {
  const uid =
    modelOrUid instanceof BaseModel
      ? (modelOrUid.$getAttribute(this.model.primaryKey) as string | number)
      : modelOrUid
  return this.whereNot(this.model.primaryKey, uid)
}

/**
 * Count the number of records matching the query.
 * @param column - The column or columns to count.
 */
export async function getCountMacroFn(
  this: ModelQueryBuilder,
  column: string | Record<string, string> = '*'
) {
  const isString = typeof column === 'string'

  if (isString) {
    this.count(`${column} as total`)
  } else {
    for (const [alias, columnName] of Object.entries(column)) {
      this.count(`${columnName} as ${alias}`)
    }
  }

  const data = await this.pojo().first()

  if (isString) {
    return Number.parseInt(data.total)
  }

  const result: Record<string, number> = {}
  for (const alias of Object.keys(column)) {
    result[alias] = Number.parseInt(data[alias.toLowerCase()])
  }

  return result
}

/**
 * Perform a full-text search using PostgreSQL's built-in text search functionality.
 * @param query - The search query.
 * @param vectorColumn - The name of the column containing the search vector.
 */
export function searchMacroFn(
  this: ModelQueryBuilder,
  query: string,
  vectorColumn = 'search_vector'
) {
  const knexRaw = this.knexQuery.client.raw.bind(this.knexQuery.client)
  this._tsQuery = `plainto_tsquery(?)`
  return this.where(vectorColumn, '@@', knexRaw(this._tsQuery, [query]))
}

/**
 * Calculate the rank of search results based on their relevance to the search query.
 * @param vectorColumn - The name of the column containing the search vector.
 */
export function rankMacroFn(this: ModelQueryBuilder, vectorColumn = 'search_vector') {
  if (!this._tsQuery) {
    throw new Error('Must use search() before using rank()')
  }

  const knexRaw = this.knexQuery.client.raw.bind(this.knexQuery.client)
  return this.select(knexRaw(`ts_rank_cd("${vectorColumn}", ${this._tsQuery}) AS rank`)).orderBy(
    'rank',
    'DESC'
  )
}

/**
 * Paginate query results using request parameters.
 * @param request - The HTTP request object containing pagination parameters.
 */
export function paginateUsingMacroFn(this: ModelQueryBuilder, request: Request) {
  const page = request.input('page', 1)
  const limit = request.input('limit', 15)
  return this.paginate(page, limit)
}
