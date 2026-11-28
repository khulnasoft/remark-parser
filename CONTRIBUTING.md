# Contributing

Thanks for considering a contribution.

## Development setup

- Node.js 20 or newer
- npm

```sh
npm install
npm test
npm run check
npm run format:check
```

## Pull requests

1. Keep changes focused and explain the user-facing behavior.
2. Add or update tests for behavior changes.
3. Update the README when public APIs or defaults change.
4. Run the complete check suite before opening a pull request.
5. Do not add runtime dependencies without explaining why they are needed.

## Plugin changes

Preserve the registration order documented in `src/index.js`. Parser extensions must be installed before processing; AST transforms that generate reference definitions must run before the ordering transform. Filesystem-aware validation must remain opt-in.
