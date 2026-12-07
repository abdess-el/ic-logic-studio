import { CELL_TYPES } from '../core/constants.js';
import { cellSize, inputPin, outputPin } from './geometry.js';
import { readTheme, signalColor } from './theme.js';

const HEIGHT = 400;
const DESIGN_WIDTH = 720; // below this width the drawing is scaled down
const GRID = 20;
const TAU = Math.PI * 2;
const BOXED = new Set(['IN', 'CLK', 'OUT', 'DFF']);

/** Draws the schematic. Read-only: it never changes the circuit. */
export class SchematicView {
  scale = 1;
  theme = readTheme();
  #dpr = 1;
  #width = 0;

  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  /** Match the canvas to its container (call on load and on resize). */
  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.parentElement.clientWidth;
    this.theme = readTheme();
    this.#dpr = dpr;
    this.#width = w;
    this.scale = Math.min(1, w / DESIGN_WIDTH);
    const { canvas, scale } = this;
    canvas.width = w * dpr;
    canvas.height = HEIGHT * scale * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${HEIGHT * scale}px`;
    this.ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  }

  /** Pointer event -> schematic coordinates. */
  toWorld(e) {
    const r = this.canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / this.scale, (e.clientY - r.top) / this.scale];
  }

  /**
   * @param {{circuit: import('../core/circuit.js').Circuit,
   *          selected: object|null, wiringFrom: object|null, pointer: number[]}} s
   */
  draw({ circuit, selected, wiringFrom, pointer }) {
    const { ctx, theme: t } = this;
    const W = this.#width / this.scale;

    ctx.clearRect(0, 0, W, HEIGHT);
    ctx.fillStyle = t.pcb;
    ctx.fillRect(0, 0, W, HEIGHT);
    ctx.fillStyle = t.grid;
    for (let x = 0; x < W; x += GRID) {
      for (let y = 0; y < HEIGHT; y += GRID) ctx.fillRect(x, y, 1.5, 1.5);
    }

    this.#drawWires(circuit);

    if (wiringFrom) {
      const [x1, y1] = outputPin(wiringFrom);
      ctx.strokeStyle = t.mut;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(pointer[0], pointer[1]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of circuit.comps) this.#drawCell(c, c === selected);
  }

  #drawWires(circuit) {
    const { ctx, theme: t } = this;
    ctx.lineWidth = 1.6;
    for (const w of circuit.wires) {
      const a = circuit.byId(w.a);
      const b = circuit.byId(w.b);
      const [x1, y1] = outputPin(a);
      const [x2, y2] = inputPin(b, w.p);
      ctx.strokeStyle = signalColor(t, a.out);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1 + 45, y1, x2 - 45, y2, x2, y2);
      ctx.stroke();
    }
  }

  #drawCell(c, isSelected) {
    const { ctx, theme: t } = this;
    const [w, h] = cellSize(c);
    const cx = c.x + w / 2;
    const cy = c.y + h / 2;

    ctx.fillStyle = t.panel;
    ctx.strokeStyle = isSelected ? t.acc : t.line;
    ctx.lineWidth = isSelected ? 2.5 : 1.5;
    if (BOXED.has(c.type)) {
      ctx.beginPath();
      ctx.rect(c.x, c.y, w, h);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = t.fg;

    switch (c.type) {
      case 'OUT':
        ctx.fillStyle = signalColor(t, c.out);
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, TAU);
        ctx.fill();
        ctx.fillStyle = t.fg;
        ctx.fillText(c.name, cx, c.y - 8);
        break;
      case 'IN':
        ctx.fillStyle = signalColor(t, c.sw);
        ctx.beginPath();
        ctx.roundRect(c.x + 8, c.y + 10, w - 16, h - 20, 5);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText(String(c.sw), cx, cy);
        ctx.fillStyle = t.fg;
        ctx.fillText(c.name, cx, c.y - 8);
        break;
      case 'CLK':
        ctx.fillText('CLK', cx, cy);
        ctx.fillText(c.name, cx, c.y - 8);
        break;
      case 'DFF':
        ctx.fillText('DFF', cx, cy);
        ctx.fillText('D', c.x + 10, c.y + h / 3);
        ctx.fillText('>', c.x + 9, c.y + (2 * h) / 3);
        ctx.fillText('Q', c.x + w - 10, cy);
        ctx.fillText(c.name, cx, c.y - 8);
        break;
      default:
        this.#drawGate(c);
    }

    for (let i = 0; i < CELL_TYPES[c.type].inputs; i++) {
      const [x, y] = inputPin(c, i);
      this.#dot(x, y, c.in[i]);
    }
    if (c.type !== 'OUT') {
      const [x, y] = outputPin(c);
      this.#dot(x, y, c.out);
    }
  }

  #drawGate(c) {
    const { ctx, theme: t } = this;
    const [w, h] = cellSize(c);
    const { x, y, type } = c;
    const bubble = type === 'NAND' || type === 'NOR' || type === 'NOT';
    const xEnd = x + w - (bubble ? 8 : 0);
    const mid = y + h / 2;

    ctx.lineWidth = 1.6;
    ctx.fillStyle = t.fg;
    for (let i = 0; i < CELL_TYPES[type].inputs; i++) {
      const [px, py] = inputPin(c, i);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x + (type === 'XOR' ? 12 : 8), py);
      ctx.stroke();
    }

    ctx.beginPath();
    if (type === 'AND' || type === 'NAND') {
      const k = x + (xEnd - x) * 0.5;
      ctx.moveTo(x + 6, y + 3);
      ctx.lineTo(k, y + 3);
      ctx.arc(k, mid, h / 2 - 3, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x + 6, y + h - 3);
      ctx.closePath();
    } else if (type === 'NOT') {
      ctx.moveTo(x + 8, y + 4);
      ctx.lineTo(xEnd, mid);
      ctx.lineTo(x + 8, y + h - 4);
      ctx.closePath();
    } else { // OR, NOR, XOR
      const x0 = x + (type === 'XOR' ? 12 : 6);
      const cxp = x0 + (xEnd - x0) * 0.7;
      ctx.moveTo(x0, y + 3);
      ctx.quadraticCurveTo(cxp, y + 3, xEnd, mid);
      ctx.quadraticCurveTo(cxp, y + h - 3, x0, y + h - 3);
      ctx.quadraticCurveTo(x0 + 14, mid, x0, y + 3);
    }
    ctx.fill();
    ctx.stroke();

    if (type === 'XOR') {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 3);
      ctx.quadraticCurveTo(x + 20, mid, x + 6, y + h - 3);
      ctx.stroke();
    }
    if (bubble) {
      ctx.beginPath();
      ctx.arc(xEnd + 4, mid, 4, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = t.mut;
    ctx.fillText(type, x + w / 2, y + h + 10);
    ctx.fillStyle = t.fg;
  }

  #dot(x, y, v) {
    const { ctx, theme: t } = this;
    ctx.fillStyle = signalColor(t, v);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, TAU);
    ctx.fill();
  }
}
