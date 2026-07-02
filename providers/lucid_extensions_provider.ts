/*
 * @ordius/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { type ApplicationService } from '@adonisjs/core/types'
import { registerLucidExtensionsMacro } from '../src/macros/register.js'

// Side-effect import to ensure type augmentations are included when provider is imported
import '../src/types_augmentation.js'

export default class LucidExtensionsProvider {
  constructor(protected app: ApplicationService) {}

  register() {}

  async boot() {
    /**
     * Register all Lucid extension macros on DatabaseQueryBuilder and ModelQueryBuilder
     */
    registerLucidExtensionsMacro()
  }

  async start() {}

  async ready() {}

  async shutdown() {}
}
