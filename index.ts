/*
 * @mixxtor/adonisjs-lucid-extensions
 *
 * (c) Mixxtor Radcliffe <mixxtor@gmail.com>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

/*
|--------------------------------------------------------------------------
| Package entrypoint
|--------------------------------------------------------------------------
|
| Export values from the package entrypoint as you see fit.
|
*/

export { default as LucidExtensionsProvider } from './providers/lucid_extensions_provider.js'
export { stubsRoot } from './stubs/main.js'
export { configure } from './configure.js'
export { registerLucidExtensionsMacro } from './src/macros/register.js'

// Side-effect import to ensure type augmentations are included
import './src/types_augmentation.js'
