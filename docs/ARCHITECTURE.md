# Architecture

## Layers

```
main.js
  ui/        pointer + keyboard editing, toolbar, status bar
  render/    canvas drawing (read-only views of the circuit)
  core/      circuit model, event queue, logic functions, simulator   <- no DOM
  data/      example circuits
```

Imports only point downward. `tests/architecture.test.js` fails if anything in
`src/core` touches `document`/`window` or imports from `render/` or `ui/`.

## Data model (`core/circuit.js`)

```
cell = { id, type, x, y, sw, per, out, in: [...], name }
wire = { a: sourceId, b: destId, p: destPinIndex }
```

- Levels: `0` low, `1` high, `2` X (unknown).
- An input pin has at most one driver (`connect` replaces the old wire).
- Pin positions are derived in `render/geometry.js`, never stored.
- Any change notifies subscribers; the simulator restarts at t = 0.
  `circuit.batch(fn)` groups several edits into one notification.

## Simulation (`core/simulator.js`)

Event-driven, as in real EDA tools:

1. A cell output changes at time `t` (`#apply`).
2. Each cell it feeds gets the new input value and reacts (`#react`):
   - combinational gate: evaluate (`core/logic.js`) and schedule the result at `t + delay`
   - DFF: on a rising edge of the clock pin, schedule D at `t + clock-to-Q`
   - OUT: follows its input immediately
3. `advance(ns)` moves time forward and drains every event that is due.

`EventQueue` is a binary heap ordered by (time, insertion order), so simultaneous
events are deterministic. CLK cells reschedule themselves every half period.

X handling is pessimistic: a controlling value (0 for AND, 1 for OR) wins over X.

## Rendering

`SchematicView` and `WaveformView` only read the circuit and simulator.
Colors come from the CSS custom properties in `css/styles.css` (`render/theme.js`).

## Adding a new cell type

1. Add it to `CELL_TYPES` in `core/constants.js` (inputs, prefix, delay or probe flag).
2. Add its function to `evaluate()` in `core/logic.js` and a test in `tests/logic.test.js`.
3. Add its shape in `SchematicView.#drawGate` (or a `case` in `#drawCell`).

The palette picks it up automatically.

## Adding an example

Add an entry to `EXAMPLES` in `data/examples.js`; the dropdown is generated from it.
