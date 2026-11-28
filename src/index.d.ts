import { unified } from 'unified'
import type { Plugin, Processor } from 'unified'
import type { Options as FrontmatterOptions } from 'remark-frontmatter'
import type { Options as GfmOptions } from 'remark-gfm'
import type { Options as StringifyOptions } from 'remark-stringify'
import type { Options as PrettierOptions } from 'prettier'
import type { Root } from 'mdast'
import type { VFile } from 'vfile'

export interface MarkdownFileInput {
  value: string
  path?: string
  cwd?: string
}

export interface RemarkParserOptions {
  /** Frontmatter syntaxes to recognize. Defaults to YAML and TOML. Set false to disable. */
  frontmatter?: FrontmatterOptions | false
  /** Enable GitHub Flavored Markdown. Defaults to true. */
  gfm?: boolean | GfmOptions
  /** Enable remark-directive. Defaults to true. */
  directives?: boolean
  /** Convert inline links and images to reference-style definitions. Defaults to true. */
  references?: boolean
  /** Renumber and order reference definitions. Defaults to true. */
  orderReferences?: boolean
  /** Validate local paths and heading fragments. Disabled by default. */
  validateRelativeLinks?: boolean
  /** Add remark-stringify. Defaults to true in the preset and processor. */
  stringify?: boolean
  /** Options passed to remark-stringify. */
  stringifyOptions?: StringifyOptions
  /** Enable unified-prettier. Defaults to false in the preset and true in createProcessor. */
  prettier?: boolean | PrettierOptions
  /**
   * Additional unified plugins applied after the built-in transforms and
   * before the compiler stages. Pass a plugin, or a `[plugin, ...params]`
   * tuple to configure it.
   */
  plugins?: ReadonlyArray<Plugin | [Plugin, ...unknown[]]>
}

export type MarkdownInput = string | MarkdownFileInput | VFile

/** Opinionated unified preset, default export. */
export const remarkParser: Plugin<[options?: RemarkParserOptions]>
/** Create a parser processor that returns a transformed mdast tree. */
export function createParser(options?: RemarkParserOptions): Processor
/** Create a parse/transform/stringify processor. Prettier is enabled by default. */
export function createProcessor(options?: RemarkParserOptions): Processor
/** Parse Markdown and run enabled mdast transforms. */
export function parseMarkdown(
  value: MarkdownInput,
  options?: RemarkParserOptions,
): Promise<Root>
/** Parse Markdown and run enabled mdast transforms synchronously. */
export function parseMarkdownSync(
  value: MarkdownInput,
  options?: RemarkParserOptions,
): Root
/** Process Markdown and return the resulting VFile with diagnostics. */
export function processMarkdown(
  value: MarkdownInput,
  options?: RemarkParserOptions,
): Promise<VFile>
/** Format Markdown using the configured processor. */
export function formatMarkdown(
  value: MarkdownInput,
  options?: RemarkParserOptions,
): Promise<string>
/** Re-export unified for composing custom processors. */
export { unified }
export default remarkParser
