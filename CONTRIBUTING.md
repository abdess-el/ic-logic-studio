# Contributing

1. Fork, create a branch, make your change.
2. Run `npm test` (Node 20+). Add a test for any change in `src/core`.
3. Keep the layering: `src/core` must not use the DOM or import from `render/` or `ui/`.
4. Open a pull request describing what changed and why.

Style: ES modules, 2-space indent (see `.editorconfig`), no runtime dependencies.
