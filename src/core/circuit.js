import { CELL_TYPES, X, DEFAULT_CLOCK_PERIOD } from './constants.js';

/**
 * The netlist: a list of cells and a list of wires.
 *
 *   cell = { id, type, x, y, sw, per, out, in: [...], name }
 *   wire = { a: sourceId, b: destId, p: destPinIndex }
 *
 * Every mutation notifies listeners (the simulator restarts on change).
 * Use batch() to group several edits into one notification.
 */
export class Circuit {
  comps = [];
  wires = [];

  #nextId = 1;
  #counts = {};
  #listeners = new Set();
  #batchDepth = 0;
  #dirty = false;

  /** Subscribe to structural changes. Returns an unsubscribe function. */
  onChange(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  }

  batch(fn) {
    this.#batchDepth++;
    try {
      fn();
    } finally {
      this.#batchDepth--;
      if (this.#batchDepth === 0 && this.#dirty) this.#emit();
    }
  }

  byId(id) { return this.comps.find((c) => c.id === id); }

  /** The wire that drives input pin `pin` of cell `id`, if any. */
  wireInto(id, pin) { return this.wires.find((w) => w.b === id && w.p === pin); }

  /** Wires leaving the output of cell `id`. */
  fanout(id) { return this.wires.filter((w) => w.a === id); }

  add(type, x, y) {
    const spec = CELL_TYPES[type];
    if (!spec) throw new Error(`Unknown cell type "${type}"`);
    const n = (this.#counts[type] = (this.#counts[type] || 0) + 1);
    const cell = {
      id: this.#nextId++,
      type, x, y,
      sw: 0,
      per: DEFAULT_CLOCK_PERIOD,
      out: X,
      in: Array(spec.inputs).fill(X),
      name: spec.prefix + n,
    };
    this.comps.push(cell);
    this.#changed();
    return cell;
  }

  /** Connect an output to an input pin; an input has at most one driver. */
  connect(srcId, dstId, pin) {
    this.wires = this.wires.filter((w) => !(w.b === dstId && w.p === pin));
    this.wires.push({ a: srcId, b: dstId, p: pin });
    this.#changed();
  }

  disconnect(wire) {
    this.wires = this.wires.filter((w) => w !== wire);
    this.#changed();
  }

  /** Remove a cell together with every wire attached to it. */
  remove(cell) {
    this.wires = this.wires.filter((w) => w.a !== cell.id && w.b !== cell.id);
    this.comps = this.comps.filter((c) => c !== cell);
    this.#changed();
  }

  clear() {
    this.comps = [];
    this.wires = [];
    this.#counts = {};
    this.#nextId = 1;
    this.#changed();
  }

  #changed() {
    if (this.#batchDepth > 0) this.#dirty = true;
    else this.#emit();
  }

  #emit() {
    this.#dirty = false;
    this.#listeners.forEach((fn) => fn());
  }
}
