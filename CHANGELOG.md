# Changelog

## 0.2.0

### Changed
- Split the single `index.html` into modules: `core`, `render`, `ui`, `data`, plus `css/`.
- The simulation core no longer depends on the DOM and is covered by unit tests.
- Event queue is now a binary heap (was: full array sort on every event).
- Canvas colors are read once per resize instead of on every frame.
- Cell properties (inputs, delay, probe) live in one table instead of four.
- Page now loads as ES modules; serve it over HTTP (`npm start`).

### Fixed
- Dropping a wire between two pins no longer connects to both; the nearest pin wins.
- A tiny mouse jitter no longer cancels an IN-switch click (3 px drag threshold).
- Backspace/Delete in the speed slider or dropdown no longer deletes the selected cell.

### Added
- `package.json` scripts (`start`, `test`), GitHub Actions for CI and Pages,
  architecture docs, roadmap, contributing guide.

## 0.1.0
- Initial single-file release.
