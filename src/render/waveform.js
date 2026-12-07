import { CELL_TYPES } from '../core/constants.js';
import { readTheme, signalColor } from './theme.js';

const WINDOW_NS = 60; // width of the visible time window
const ROW = 28;       // height of one trace
const LABEL_W = 70;   // left margin for signal names
const TICK_NS = 10;

/** Scrolling waveform viewer: the last 60 ns of every probed cell. */
export class WaveformView {
  theme = readTheme();
  #dpr = 1;
  #width = 600;

  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  fit() {
    this.theme = readTheme();
    this.#dpr = window.devicePixelRatio || 1;
    this.#width = this.canvas.parentElement.clientWidth;
    this.canvas.width = this.#width * this.#dpr;
    this.canvas.style.width = `${this.#width}px`;
  }

  /** @param {import('../core/circuit.js').Circuit} circuit
   *  @param {import('../core/simulator.js').Simulator} sim */
  draw(circuit, sim) {
    const { ctx, canvas, theme: t } = this;
    const dpr = this.#dpr;
    const W = this.#width;
    const probes = circuit.comps
      .filter((c) => CELL_TYPES[c.type].probe)
      .sort((a, b) => a.y - b.y || a.x - b.x);
    const H = Math.max(70, probes.length * ROW + 28);

    if (canvas.height !== H * dpr) {
      canvas.height = H * dpr;
      canvas.style.height = `${H}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = t.panel;
    ctx.fillRect(0, 0, W, H);

    const tEnd = Math.max(sim.time, WINDOW_NS);
    const t0 = tEnd - WINDOW_NS;
    const X = (time) => LABEL_W + ((time - t0) / WINDOW_NS) * (W - LABEL_W - 8);

    ctx.font = '12px Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineWidth = 1;
    ctx.strokeStyle = t.grid;
    ctx.fillStyle = t.mut;
    for (let tick = Math.ceil(t0 / TICK_NS) * TICK_NS; tick <= tEnd; tick += TICK_NS) {
      const x = X(tick);
      ctx.beginPath();
      ctx.moveTo(x, 16);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.fillText(`${tick}ns`, x, 8);
    }

    if (!probes.length) {
      ctx.textAlign = 'left';
      ctx.fillText('No signals. Add IN, CLK, DFF or OUT cells to probe them here.', 12, H / 2);
    }

    probes.forEach((c, i) => this.#drawTrace(c, i, sim.waves.get(c.id) || [], t0, tEnd, X));

    const xNow = X(sim.time);
    ctx.strokeStyle = t.acc;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(xNow, 16);
    ctx.lineTo(xNow, H);
    ctx.stroke();
  }

  #drawTrace(c, row, changes, t0, tEnd, X) {
    const { ctx, theme: t } = this;
    const yLow = 24 + row * ROW + ROW - 8;
    const yHigh = yLow - ROW + 12;
    const Y = (v) => (v === 1 ? yHigh : v === 0 ? yLow : (yLow + yHigh) / 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = t.fg;
    ctx.fillText(c.name, 6, (yLow + yHigh) / 2);

    // Level at the left edge of the window = last change at or before t0.
    let v = 2;
    let k = 0;
    while (k < changes.length && changes[k][0] <= t0) v = changes[k++][1];

    ctx.lineWidth = 2;
    let from = X(t0);
    const segment = (x1, x2, level) => {
      ctx.strokeStyle = signalColor(t, level);
      ctx.beginPath();
      ctx.moveTo(x1, Y(level));
      ctx.lineTo(x2, Y(level));
      ctx.stroke();
    };
    for (; k < changes.length; k++) {
      const x = X(changes[k][0]);
      const next = changes[k][1];
      segment(from, x, v);
      ctx.strokeStyle = signalColor(t, next); // edge takes the new level's color
      ctx.beginPath();
      ctx.moveTo(x, Y(v));
      ctx.lineTo(x, Y(next));
      ctx.stroke();
      from = x;
      v = next;
    }
    segment(from, X(tEnd), v);
  }
}
