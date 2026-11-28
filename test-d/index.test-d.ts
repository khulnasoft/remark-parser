import { expectAssignable, expectType } from 'tsd'
import type { Processor } from 'unified'
import type { Root } from 'mdast'
import {
  createParser,
  createProcessor,
  formatMarkdown,
  parseMarkdown,
  parseMarkdownSync,
  processMarkdown,
  remarkParser,
} from '../src/index.js'
import type {
  MarkdownFileInput,
  MarkdownInput,
  RemarkParserOptions,
} from '../src/index.js'
import { VFile } from 'vfile'

expectType<Promise<Root>>(parseMarkdown('# Hello'))
expectType<Root>(parseMarkdownSync('# Hello'))
expectType<Promise<VFile>>(processMarkdown('# Hello'))
expectType<Promise<string>>(formatMarkdown('# Hello'))
expectAssignable<Processor>(createParser())
expectAssignable<Processor>(createProcessor())
expectAssignable<(options?: RemarkParserOptions) => void>(remarkParser)

// All documented option shapes are accepted.
const options: RemarkParserOptions = {
  frontmatter: ['yaml', 'toml'],
  gfm: { singleTilde: true },
  directives: true,
  references: true,
  orderReferences: true,
  validateRelativeLinks: true,
  stringify: true,
  stringifyOptions: { bullet: '-' },
  prettier: { printWidth: 100 },
  plugins: [() => (tree) => tree, [() => (tree) => tree, { option: true }]],
}
expectAssignable<RemarkParserOptions>(options)

const disabled: RemarkParserOptions = {
  frontmatter: false,
  gfm: false,
  validateRelativeLinks: false,
  prettier: false,
}
expectAssignable<RemarkParserOptions>(disabled)

// MarkdownInput accepts strings, file-like objects, and VFiles.
const fileInput: MarkdownFileInput = { value: '# Hi', path: 'doc.md' }
expectAssignable<MarkdownInput>('text')
expectAssignable<MarkdownInput>(fileInput)
expectAssignable<MarkdownInput>(new VFile('# Hi'))
