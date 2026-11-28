# Changelog

## Unreleased

- Added `parseMarkdownSync()` for synchronous parsing and transforms.
- Added `processMarkdown()` returning the processed `VFile` with diagnostics.
- Added `plugins` option for custom unified plugins, including `[plugin, ...params]` tuples.
- Relative-link validation now runs before reference-link conversion.
- `RemarkParserOptions` now uses each plugin's exported option types.
- Added `tsd` type tests, wired into `npm run check`.

## 0.1.0

- Initial unified-based Markdown parser and formatter preset.
- Added frontmatter, GFM, directive, reference-link, and optional relative-link validation plugins.
- Added mdast parsing and Markdown formatting helpers.
