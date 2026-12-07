import { CELL_TYPES } from '../core/constants.js';
import { containsPoint, inputPin, outputPin } from '../render/geometry.js';

const OUTPUT_HIT = 10;  // px: start a wire from an output pin
const INPUT_HIT = 9;    // px: click an input pin to cut its wire
const DROP_RADIUS = 14; // px: how close a wire must be dropped to an input pin
const DRAG_THRESHOLD = 3;
const SNAP = 10;

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const isFormControl = (el) => el instanceof Element && el.closest('input, select, textarea');

/**
 * Pointer and keyboard editing on the schematic canvas.
 * Returns the live editor state that the view draws:
 *   { selected, wiringFrom, pointer }
 */
export function attachInteraction({ canvas, view, circuit, sim }) {
  const state = { selected: null, wiringFrom: null, pointer: [0, 0] };
  let drag = null;

  /** Nearest input pin within `radius` of p (a DFF may not drive itself). */
  function inputPinAt(p, radius, source) {
    let best = null;
    let bestDist = radius;
    for (const c of circuit.comps) {
      if (c === source && c.type === 'DFF') continue;
      for (let i = 0; i < CELL_TYPES[c.type].inputs; i++) {
        const d = dist(p, inputPin(c, i));
        if (d < bestDist) { best = { cell: c, pin: i }; bestDist = d; }
      }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = view.toWorld(e);
    state.pointer = p;
    canvas.setPointerCapture(e.pointerId);

    for (const c of circuit.comps) {
      if (c.type !== 'OUT' && dist(p, outputPin(c)) < OUTPUT_HIT) {
        state.wiringFrom = c;
        return;
      }
    }
    for (const c of circuit.comps) {
      for (let i = 0; i < CELL_TYPES[c.type].inputs; i++) {
        if (dist(p, inputPin(c, i)) < INPUT_HIT) {
          const wire = circuit.wireInto(c.id, i);
          if (wire) circuit.disconnect(wire);
          return;
        }
      }
    }

    state.selected = null;
    for (const c of [...circuit.comps].reverse()) {
      if (containsPoint(c, p)) {
        state.selected = c;
        drag = { cell: c, dx: p[0] - c.x, dy: p[1] - c.y, start: p, moved: false };
        break;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = view.toWorld(e);
    state.pointer = p;
    if (!drag) return;
    if (!drag.moved && dist(p, drag.start) > DRAG_THRESHOLD) drag.moved = true;
    if (drag.moved) {
      drag.cell.x = Math.round((p[0] - drag.dx) / SNAP) * SNAP;
      drag.cell.y = Math.round((p[1] - drag.dy) / SNAP) * SNAP;
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const p = view.toWorld(e);
    if (state.wiringFrom) {
      const target = inputPinAt(p, DROP_RADIUS, state.wiringFrom);
      if (target) circuit.connect(state.wiringFrom.id, target.cell.id, target.pin);
      state.wiringFrom = null;
    }
    if (drag && !drag.moved && drag.cell.type === 'IN') sim.toggleInput(drag.cell);
    drag = null;
  });

  canvas.addEventListener('pointercancel', () => {
    state.wiringFrom = null;
    drag = null;
  });

  addEventListener('keydown', (e) => {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || isFormControl(e.target)) return;
    if (!state.selected) return;
    e.preventDefault();
    circuit.remove(state.selected);
    state.selected = null;
  });

  return state;
}
