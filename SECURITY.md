# Security Policy

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues. Use GitHub's private vulnerability reporting for this repository when enabled by the repository owner.

## Security notes

- Parsing Markdown produces an mdast tree; it does not sanitize arbitrary HTML.
- Do not render untrusted HTML without an explicit sanitization step in the downstream HTML pipeline.
- `remark-validate-relative-links` reads local filesystem paths. Enable it only for trusted repository content and provide a controlled working directory.
