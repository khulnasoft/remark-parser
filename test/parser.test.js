import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { VFile } from 'vfile'
import {
  createParser,
  createProcessor,
  formatMarkdown,
  parseMarkdown,
  parseMarkdownSync,
  processMarkdown,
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

test('default formatting preserves TOML frontmatter, directives, and GFM', async () => {
  const input = [
    '+++',
    'title = "Example"',
    '+++',
    '',
    ':note[Read this]',
    '',
    '| A | B |',
    '| - | - |',
    '| 1 | 2 |',
    '',
  ].join('\n')
  const output = await formatMarkdown(input)
  assert.match(output, /^\+\+\+/m)
  assert.match(output, /title = "Example"/)
  assert.match(output, /:note\[Read this\]/)
  assert.match(output, /\| A \| B \|/)
})

test('accepts VFile and file-like inputs', async () => {
  const fromObject = await formatMarkdown(
    { value: '# Hi', path: 'virtual.md' },
    { prettier: false },
  )
  assert.match(fromObject, /# Hi/)

  const fromVFile = await parseMarkdown(new VFile('# Hi'))
  assert.equal(fromVFile.children[0].type, 'heading')
})

test('handles empty input and CRLF line endings', async () => {
  const empty = await parseMarkdown('')
  assert.equal(empty.children.length, 0)

  const crlf = await parseMarkdown('# Title\r\n\r\nText.\r\n')
  assert.equal(crlf.children[0].type, 'heading')
  assert.equal(crlf.children[1].type, 'paragraph')
})

test('validateRelativeLinks reports missing files and headings', async () => {
  const indexPath = fileURLToPath(
    new URL('./fixtures/index.md', import.meta.url),
  )
  const processor = createProcessor({
    validateRelativeLinks: true,
    prettier: false,
  })
  const file = await processor.process({
    path: indexPath,
    value: [
      '[ok](./target.md#section-one)',
      '',
      '[missing](./missing.md)',
      '',
      '[bad heading](#nope)',
      '',
      '[external](https://example.com)',
      '',
    ].join('\n'),
  })

  const rules = file.messages.map(
    (message) => `${message.source}:${message.ruleId}`,
  )
  assert.ok(rules.includes('remark-validate-relative-links:missing-file'))
  assert.ok(rules.includes('remark-validate-relative-links:missing-heading'))
  // One message for the missing file, one for the missing `#nope` heading.
  // The valid `./target.md#section-one` link and the external URL are ignored.
  assert.equal(file.messages.length, 2)
})

test('parseMarkdownSync parses and transforms synchronously', () => {
  const tree = parseMarkdownSync('# Sync\n\nA paragraph.')
  assert.equal(tree.type, 'root')
  assert.equal(tree.children[0].type, 'heading')
})

test('processMarkdown returns a VFile with diagnostics', async () => {
  const indexPath = fileURLToPath(
    new URL('./fixtures/index.md', import.meta.url),
  )
  const file = await processMarkdown(
    { path: indexPath, value: '[broken](./missing.md)' },
    { validateRelativeLinks: true, prettier: false },
  )
  assert.equal(file.path, indexPath)
  assert.equal(file.messages.length, 1)
  assert.equal(file.messages[0].ruleId, 'missing-file')
  assert.match(String(file), /\[broken\]/)
})

test('supports custom plugins and parameter tuples', async () => {
  const withSuffix =
    (suffix = '!') =>
    (tree) => {
      tree.children[0].children[0].value += suffix
    }
  const withPrefix =
    (prefix = '> ') =>
    (tree) => {
      tree.children[0].children[0].value =
        prefix + tree.children[0].children[0].value
    }

  const tree = await parseMarkdown('hello', {
    plugins: [withSuffix, [withPrefix, '? ']],
  })
  assert.equal(tree.children[0].children[0].value, '? hello!')
})
