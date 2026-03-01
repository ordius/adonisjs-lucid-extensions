/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import type { DatabaseQueryBuilder } from '@adonisjs/lucid/database'

/**
 * Macro to check if any records match the query.
 */
export async function existsMacroFn(this: DatabaseQueryBuilder): Promise<boolean> {
  return !!(await this.select(1).first())
}
