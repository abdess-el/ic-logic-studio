import {
  CELL_TYPES, X, DFF_CLK_TO_Q, DEFAULT_SPEED,
} from './constants.js';
import { evaluate } from './logic.js';
import { EventQueue } from './event-queue.js';

/**
 * Event-driven logic simulator.
 *
 * Nothing is recomputed on a timer. When a cell output changes, every cell it
 * feeds is re-evaluated and its new output is scheduled one gate delay later.
 * The simulator knows nothing about the screen.
 */
export class Simulator {
  /** Simulated time in ns. */
  time = 0;
  running = true;
  /** Simulated ns per real second. */
  speed = DEFAULT_SPEED;
  /** Output history of probed cells: id -> [[time, value], ...] */
  waves = new Map();

  #queue = new EventQueue();

  constructor(circuit) {
    this.circuit = circuit;
    circuit.onChange(() => this.reset());
    this.reset();
  }

  /** Restart from t = 0: every output is X, then sources are applied. */
  reset() {
    this.time = 0;
    this.#queue.clear();
    this.waves.clear();
    const { comps } = this.circuit;
    for (const c of comps) {
      c.out = X;
      c.in.fill(X);
    }
    for (const c of comps) {
      if (c.type === 'IN') this.#queue.push(0, c, c.sw);
      else if (c.type === 'CLK' || c.type === 'DFF') this.#queue.push(0, c, 0);
    }
    this.#drain();
  }

  /** Advance simulated time by `ns` and process everything that became due. */
  advance(ns) {
    this.time += ns;
    this.#drain();
  }

  /** Called once per animation frame with the real elapsed seconds. */
  tick(dtSeconds) {
    if (this.running) this.advance(this.speed * dtSeconds);
  }

  /** Flip an input switch at the current time. */
  toggleInput(cell) {
    cell.sw ^= 1;
    this.#queue.push(this.time, cell, cell.sw);
    this.#drain();
  }

  #drain() {
    const q = this.#queue;
    while (q.size && q.peek().time <= this.time) {
      const e = q.pop();
      this.#apply(e.time, e.cell, e.value);
    }
  }

  #apply(t, cell, value) {
    if (cell.out === value) return;
    cell.out = value;

    if (CELL_TYPES[cell.type].probe) {
      if (!this.waves.has(cell.id)) this.waves.set(cell.id, []);
      this.waves.get(cell.id).push([t, value]);
    }
    if (cell.type === 'CLK') this.#queue.push(t + cell.per / 2, cell, 1 - value);

    for (const w of this.circuit.fanout(cell.id)) {
      const dst = this.circuit.byId(w.b);
      const old = dst.in[w.p];
      dst.in[w.p] = value;
      if (old !== value) this.#react(dst, w.p, old, t);
    }
  }

  /** An input of `dst` changed from `old` at time `t`. */
  #react(dst, pin, old, t) {
    if (dst.type === 'OUT') {
      this.#apply(t, dst, dst.in[0]);
    } else if (dst.type === 'DFF') {
      // Rising edge on the clock pin (1) samples D (0) after clock-to-Q delay.
      if (pin === 1 && old === 0 && dst.in[1] === 1) {
        this.#queue.push(t + DFF_CLK_TO_Q, dst, dst.in[0]);
      }
    } else {
      this.#queue.push(t + CELL_TYPES[dst.type].delay, dst, evaluate(dst.type, dst.in));
    }
  }
}
