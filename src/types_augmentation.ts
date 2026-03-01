/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { LucidModel } from '@adonisjs/lucid/types/model'
import type { DatabaseQueryBuilderExtensions, ModelQueryBuilderExtensions } from './types.js'

declare module '@adonisjs/lucid/types/querybuilder' {
  interface DatabaseQueryBuilderContract<
    Result extends InstanceType<LucidModel>,
  > extends DatabaseQueryBuilderExtensions {}
}

declare module '@adonisjs/lucid/database' {
  interface DatabaseQueryBuilder extends DatabaseQueryBuilderExtensions {}
}

declare module '@adonisjs/lucid/types/model' {
  interface ModelQueryBuilderContract<
    Model extends LucidModel,
    Result extends InstanceType<Model> = InstanceType<Model>,
  > extends ModelQueryBuilderExtensions<Model, Result> {}
}

declare module '@adonisjs/lucid/orm' {
  interface ModelQueryBuilder extends ModelQueryBuilderExtensions<LucidModel> {}
}
