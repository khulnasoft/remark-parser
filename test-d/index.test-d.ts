import { expectAssignable, expectType } from 'tsd'
import type { Processor } from 'unified'
import type { Root } from 'mdast'
import {
  createParser,
  createProcessor,
  formatMarkdown,
  parseMarkdown,
  remarkParser,
} from '../src/index.js'
import type {
  MarkdownFileInput,
  MarkdownInput,
  RemarkParserOptions,
} from '../src/index.js'
import { VFile } from 'vfile'

expectType<Promise<Root>>(parseMarkdown('# Hello'))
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
