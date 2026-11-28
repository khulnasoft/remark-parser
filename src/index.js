import { unified } from 'unified'
import remarkDirective from 'remark-directive'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkOrderReferenceLinks from 'remark-order-reference-links'
import remarkParse from 'remark-parse'
import remarkReferenceLinks from 'remark-reference-links'
import remarkStringify from 'remark-stringify'
import remarkValidateRelativeLinks from 'remark-validate-relative-links'
import unifiedPrettier from 'unified-prettier'
import { VFile } from 'vfile'

/**
 * Opinionated remark preset.
 *
 * The plugin order is intentional:
 * - parser and syntax extensions are registered first;
 * - reference conversion runs before reference ordering;
 * - validation runs against the transformed mdast tree;
 * - stringify and Prettier are compiler/output stages.
 *
 * @param {import('./index.js').RemarkParserOptions} options
 */
export function remarkParser(options = {}) {
  const {
    frontmatter = ['yaml', 'toml'],
    gfm = true,
    directives = true,
    references = true,
    orderReferences = true,
    validateRelativeLinks = false,
    stringify = true,
    stringifyOptions,
    prettier = false,
  } = options

  this.use(remarkParse)

  if (frontmatter !== false) {
    this.use(remarkFrontmatter, frontmatter)
  }

  if (gfm !== false) {
    this.use(remarkGfm, gfm === true ? undefined : gfm)
  }

  if (directives) {
    this.use(remarkDirective)
  }

  if (references) {
    this.use(remarkReferenceLinks)
  }

  if (orderReferences) {
    this.use(remarkOrderReferenceLinks)
  }

  if (validateRelativeLinks) {
    const validationOptions =
      validateRelativeLinks === true ? {} : validateRelativeLinks
    this.use(remarkValidateRelativeLinks, validationOptions)
  }

  if (stringify) {
    this.use(remarkStringify, stringifyOptions)
  }

  if (prettier) {
    const prettierOptions = prettier === true ? {} : prettier
    this.use(unifiedPrettier, {
      parser: 'markdown',
      ...prettierOptions,
    })
  }
}

/**
 * Create a processor that parses Markdown and returns a transformed mdast tree.
 * It intentionally has no compiler, so `parse()` and `run()` are available
 * without enabling Markdown serialization.
 *
 * @param {import('./index.js').RemarkParserOptions} options
 */
export function createParser(options = {}) {
  return unified().use(remarkParser, {
    ...options,
    stringify: false,
    prettier: false,
  })
}

/**
 * Create a complete Markdown processor. It parses, applies the configured
 * transforms, stringifies the mdast tree, and formats the Markdown with
 * Prettier by default.
 *
 * @param {import('./index.js').RemarkParserOptions} options
 */
export function createProcessor(options = {}) {
  return unified().use(remarkParser, {
    ...options,
    stringify: true,
    prettier: options.prettier ?? true,
  })
}

/**
 * Parse Markdown and run all enabled mdast transforms.
 *
 * @param {import('./index.js').MarkdownInput} value
 * @param {import('./index.js').RemarkParserOptions} [options]
 * @returns {Promise<import('mdast').Root>}
 */
export async function parseMarkdown(value, options = {}) {
  const processor = createParser(options)
  const file = new VFile(value)
  const tree = processor.parse(file)
  return /** @type {Promise<import('mdast').Root>} */ (
    processor.run(tree, file)
  )
}

/**
 * Parse, transform, stringify, and format Markdown.
 *
 * @param {import('./index.js').MarkdownInput} value
 * @param {import('./index.js').RemarkParserOptions} [options]
 * @returns {Promise<string>}
 */
export async function formatMarkdown(value, options = {}) {
  const file = await createProcessor(options).process(value)
  return String(file)
}

export { unified }

export default remarkParser
