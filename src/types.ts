/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { BaseModel } from '@adonisjs/lucid/orm'
import type {
  LucidModel,
  ModelAttributes,
  ModelQueryBuilderContract,
} from '@adonisjs/lucid/types/model'
import type { Request } from '@adonisjs/core/http'

export interface DatabaseQueryBuilderExtensions {
  /**
   * Check if any records match the query.
   */
  exists(): Promise<boolean>
}

export interface ModelQueryBuilderExtensions<
  Model extends LucidModel,
  Result extends InstanceType<Model> = InstanceType<Model>,
> {
  /**
   * Add WHERE clauses for multiple columns with their respective values.
   * @param fields - The fields and their values to filter by.
   */
  whereEqual(fields: Partial<ModelAttributes<Result>>): this

  /**
   * Add a WHERE clause for the primary key of the model.
   * @param uid - The value of the primary key.
   */
  whereUid(uid: number): this

  /**
   * Pluck a single column value from the resulting rows.
   * @param column - The name of the column to pluck.
   *
   * @example
   * // Get array of names
   * const names = await User.query().pluck('name')
   * // Result: ['John', 'Jane', 'Bob']
   */
  pluck<Col extends keyof ModelAttributes<Result>>(
    column: Col
  ): Promise<ModelAttributes<Result>[Col][]>

  /**
   * Pluck a single column value with key column as object keys.
   * @param column - The name of the column to pluck.
   * @param key - The key column name to use as object keys.
   *
   * @example
   * // Get object keyed by id
   * const usersById = await User.query().pluck('name', 'id')
   * // Result: { 1: 'John', 2: 'Jane', 3: 'Bob' }
   */
  pluck<Col extends keyof ModelAttributes<Result>, Key extends keyof ModelAttributes<Result>>(
    column: Col,
    key: Key
  ): Promise<
    Record<Extract<ModelAttributes<Result>[Key], string | number>, ModelAttributes<Result>[Col]>
  >

  /**
   * Pluck a single column value and transform each value with a function.
   * @param column - The name of the column to pluck.
   * @param fn - A function to transform each value.
   *
   * @example
   * // Transform values
   * const upperNames = await User.query().pluck('name', (name) => name.toUpperCase())
   * // Result: ['JOHN', 'JANE', 'BOB']
   */
  pluck<Col extends keyof ModelAttributes<Result>, R>(
    column: Col,
    fn: (value: ModelAttributes<Result>[Col], record: Result) => R | Promise<R>
  ): Promise<Awaited<R>[]>

  /**
   * Get the last record based on the query (ordered by created_at desc).
   */
  last(): Promise<Result>

  /**
   * Check if any records match the query.
   */
  exists(): Promise<boolean>

  /**
   * Exclude a specific model instance or UID from the query results.
   * @param modelOrId - The model instance or UID to exclude.
   */
  except(modelOrId: InstanceType<typeof BaseModel> | number | string): this

  /**
   * Find a record by its primary key.
   * @param uid - The value of the primary key.
   */
  find(uid: number): Promise<Result | null>

  /**
   * Find a record by its primary key or throw an exception if not found.
   * @param uid - The value of the primary key.
   */
  findOrFail(uid: number): Promise<Result>

  /**
   * Update records based on a query or throw an exception if no rows are affected.
   * @param data - The data to update.
   */
  updateOrFail(data: Partial<ModelAttributes<Result>>): Promise<void>

  /**
   * Delete records based on a query or throw an exception if no rows are affected.
   */
  deleteOrFail(): Promise<void>

  /**
   * Count the number of records matching the query.
   * @param column - The column or { alias: column } map to count. Defaults to '*'
   */
  getCount<
    T extends
      | keyof ModelAttributes<Result>
      | { [K in keyof ModelAttributes<Result>]?: string }
      | undefined = undefined,
    R = T extends keyof ModelAttributes<Result> | undefined ? number : { [K in keyof T]: number },
  >(
    column?: T
  ): Promise<R>

  /**
   * TS Query set by search()
   */
  _tsQuery?: string

  /**
   * Iterate over records lazily using keyset pagination.
   * This helps prevent memory issues when dealing with large datasets.
   *
   * @param size - The number of items per batch. Default is 100.
   * @param column - The column to order by. Default is 'id'.
   */
  lazy(size?: number, column?: keyof ModelAttributes<Result>): AsyncGenerator<InstanceType<Model>>

  /**
   * Perform a full-text search using PostgreSQL's built-in text search functionality.
   *
   * @param query - The search query.
   * @param vectorColumn - The name of the column containing the search vector.
   */
  search(query: string, vectorColumn?: string): this

  /**
   * Calculate the rank of search results based on their relevance to the `search()` query.
   *
   * @param vectorColumn - The name of the column containing the search vector.
   */
  rank(vectorColumn?: string): this

  /**
   * Paginate query results using request parameters.
   * @param request - The HTTP request object containing pagination parameters.
   */
  paginateUsing(request: Request): ReturnType<ModelQueryBuilderContract<Model, Result>['paginate']>

  /**
   * Chunk query results into smaller sets.
   * @param size - The number of items per chunk.
   */
  chunk(size?: number): AsyncGenerator<InstanceType<Model>[]>
}
