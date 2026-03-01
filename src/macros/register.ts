/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { DatabaseQueryBuilder } from '@adonisjs/lucid/database'
import { ModelQueryBuilder } from '@adonisjs/lucid/orm'
import { existsMacroFn } from './database_query_builder.js'
import {
  whereEqualMacroFn,
  whereUidMacroFn,
  pluckMacroFn,
  lastMacroFn,
  findMacroFn,
  findOrFailMacroFn,
  updateOrFailMacroFn,
  deleteOrFailMacroFn,
  modelExistsMacroFn,
  exceptMacroFn,
  getCountMacroFn,
  searchMacroFn,
  rankMacroFn,
  paginateUsingMacroFn,
} from './model_query_builder.js'
import { lazyMacroFn, chunkMacroFn } from './iterators.js'

/**
 * Registers all Lucid extension macros on DatabaseQueryBuilder and ModelQueryBuilder.
 *
 * Must be called after Lucid is ready (e.g., inside a provider's boot() method).
 */
export function registerLucidExtensionsMacro() {
  /**
   * DatabaseQueryBuilder macros
   */
  DatabaseQueryBuilder.macro('exists', existsMacroFn)

  /**
   * ModelQueryBuilder macros
   */
  ModelQueryBuilder.macro('whereEqual', whereEqualMacroFn)
  ModelQueryBuilder.macro('whereUid', whereUidMacroFn)
  ModelQueryBuilder.macro('pluck', pluckMacroFn as any)
  ModelQueryBuilder.macro('last', lastMacroFn)
  ModelQueryBuilder.macro('find', findMacroFn)
  ModelQueryBuilder.macro('findOrFail', findOrFailMacroFn)
  ModelQueryBuilder.macro('updateOrFail', updateOrFailMacroFn)
  ModelQueryBuilder.macro('deleteOrFail', deleteOrFailMacroFn)
  ModelQueryBuilder.macro('exists', modelExistsMacroFn)
  ModelQueryBuilder.macro('except', exceptMacroFn)
  ModelQueryBuilder.macro('getCount', getCountMacroFn as any)
  ModelQueryBuilder.macro('search', searchMacroFn)
  ModelQueryBuilder.macro('rank', rankMacroFn)
  ModelQueryBuilder.macro('paginateUsing', paginateUsingMacroFn)
  ModelQueryBuilder.macro('lazy', lazyMacroFn)
  ModelQueryBuilder.macro('chunk', chunkMacroFn)
}
