import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createParser,
  createProcessor,
  formatMarkdown,
  parseMarkdown,
} from '../src/index.js'

test('parses CommonMark headings and paragraphs', async () => {
  const tree = await parseMarkdown('# Hello\n\nA paragraph.')
  assert.equal(tree.type, 'root')
  assert.equal(tree.children[0].type, 'heading')
  assert.equal(tree.children[1].type, 'paragraph')
})

test('recognizes YAML and TOML frontmatter', async () => {
  const yaml = await parseMarkdown('---\ntitle: Example\n---\n\n# Body')
  const toml = await parseMarkdown('+++\ntitle = "Example"\n+++\n\n# Body')
  assert.equal(yaml.children[0].type, 'yaml')
  assert.equal(toml.children[0].type, 'toml')
})

test('parses GFM tables and strikethrough', async () => {
  const tree = await parseMarkdown('| A | B |\n| - | - |\n| 1 | 2 |\n\n~~old~~')
  assert.equal(tree.children[0].type, 'table')
  assert.equal(tree.children[1].children[0].type, 'delete')
})

test('parses generic directives', async () => {
  const tree = await parseMarkdown(':note[Read this]')
  assert.equal(tree.children[0].children[0].type, 'textDirective')
})

test('converts inline links to ordered references', async () => {
  const output = await formatMarkdown('[remark](https://remark.js.org)')
  assert.match(output, /\[remark\]\[1\]/)
  assert.match(output, /\[1\]: https:\/\/remark\.js\.org/)
})

test('allows individual syntax features to be disabled', async () => {
  const processor = createParser({
    frontmatter: false,
    gfm: false,
    directives: false,
    references: false,
    orderReferences: false,
  })
  const tree = processor.parse('~~text~~')
  const transformed = await processor.run(tree)
  assert.equal(transformed.children[0].type, 'paragraph')
  assert.equal(transformed.children[0].children[0].type, 'text')
})

test('createProcessor returns a compiler-enabled processor', () => {
  assert.equal(typeof createProcessor().stringify, 'function')
})

test('can format Markdown without Prettier when disabled', async () => {
  const output = await formatMarkdown('# Title', { prettier: false })
  assert.match(output, /^# Title/)
})
