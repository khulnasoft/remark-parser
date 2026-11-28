import { formatMarkdown, parseMarkdown } from '../src/index.js'

const markdown = `---
title: Parser example
---

# Hello, **remark**

A [useful link](https://remark.js.org) and a ~~deprecated~~ feature.

| Feature | Enabled |
| --- | --- |
| GFM | yes |

:note[Directives are available too.]
`

const tree = await parseMarkdown(markdown)
console.log(
  'AST node types:',
  tree.children.map((node) => node.type),
)

const formatted = await formatMarkdown(markdown)
console.log('\nFormatted Markdown:\n')
console.log(formatted)
