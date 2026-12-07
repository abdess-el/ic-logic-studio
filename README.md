# IC Logic Studio

A digital logic editor and event-driven simulator that runs entirely in the browser.
Plain JavaScript (ES modules), no dependencies, no build step.

**Author:** EL OMARY ABDESSAMAD

## Features

- Schematic editor: NOT, AND, OR, NAND, NOR, XOR, D flip-flop, input switch, clock, output lamp
- Event-driven simulation with gate delays and three-valued logic (0, 1, X)
- Live waveform viewer (last 60 ns)
- Built-in examples: half adder, SR latch, 2-bit counter
- Unit-tested simulation core (`npm test`)

## Run it

ES modules are blocked on `file://` URLs, so serve the folder over HTTP:

```bash
npm start            # http://localhost:8080  (Node 20+, no install needed)
# or any static server, e.g.  python3 -m http.server 8080
```

**GitHub Pages:** push the repository, then Settings > Pages > Source: *GitHub Actions*.
The included workflow deploys the site on every push to `main`.

## Usage

- Click a `+` button to add a cell, drag to move it.
- Drag from an output pin (right edge) to an input pin (left edge) to draw a wire.
- Click a connected input pin to remove its wire.
- Click an IN cell to toggle it. Select a cell and press Delete to remove it.

## Project structure

```
index.html            page shell
css/styles.css        theme and layout
src/
  core/               simulation, no DOM (circuit, simulator, event queue, logic)
  render/             canvas drawing (schematic, waveform, theme, geometry)
  ui/                 pointer/keyboard editing, toolbar, status bar
  data/examples.js    built-in circuits
  main.js             wires the layers together
tests/                node:test unit tests
docs/                 architecture notes, roadmap, original code notes (PDF)
scripts/serve.mjs     local dev server
```

Dependency rule: `core` <- `render` <- `ui` <- `main`. The core never imports from
the layers above it. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tests

https://abdess-el.github.io/ic-logic-studio/

or

```bash
npm test
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](CHANGELOG.md), [Contributing](CONTRIBUTING.md)
- `docs/IC-Logic-Studio-Code-Notes.pdf` explains the original single-file version (v0.1);
  the algorithms are unchanged, the code now lives in the modules above.

## License

MIT, see `LICENSE`.
