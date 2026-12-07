import { CELL_TYPES } from '../core/constants.js';
import { EXAMPLES, loadExample } from '../data/examples.js';

const $ = (id) => document.getElementById(id);

/** Wires the palette and the control bar to the circuit and simulator. */
export function setupToolbar({ circuit, sim, state }) {
  const palette = $('palette');
  for (const type of Object.keys(CELL_TYPES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `+ ${type}`;
    btn.addEventListener('click', () => {
      const n = circuit.comps.length; // next free slot on a 6 x 5 grid
      state.selected = circuit.add(type, 40 + (n % 6) * 100, 30 + (Math.floor(n / 6) % 5) * 70);
    });
    palette.appendChild(btn);
  }

  const run = $('btn-run');
  run.addEventListener('click', () => {
    sim.running = !sim.running;
    run.textContent = sim.running ? 'Pause' : 'Run';
  });
  $('btn-reset').addEventListener('click', () => sim.reset());
  $('btn-delete').addEventListener('click', () => {
    if (!state.selected) return;
    circuit.remove(state.selected);
    state.selected = null;
  });
  $('btn-clear').addEventListener('click', () => {
    circuit.clear();
    state.selected = null;
  });

  const speed = $('speed');
  sim.speed = Number(speed.value);
  speed.addEventListener('input', () => { sim.speed = Number(speed.value); });

  const examples = $('examples');
  for (const [key, ex] of Object.entries(EXAMPLES)) {
    examples.appendChild(new Option(ex.label, key));
  }
  examples.addEventListener('change', () => {
    const key = examples.value;
    examples.value = '';
    if (loadExample(circuit, key)) state.selected = null;
  });
}

/** Status bar text. */
export function updateStatus(sim, circuit) {
  $('status').textContent = [
    `T = ${sim.time.toFixed(1)} ns`,
    `${circuit.comps.length} instances`,
    `${circuit.wires.length} nets`,
    sim.running ? 'RUNNING' : 'PAUSED',
    '(c) 2026 EL OMARY ABDESSAMAD',
  ].join('   |   ');
}
