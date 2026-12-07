import { Circuit } from './core/circuit.js';
import { Simulator } from './core/simulator.js';
import { loadExample } from './data/examples.js';
import { SchematicView } from './render/schematic.js';
import { WaveformView } from './render/waveform.js';
import { attachInteraction } from './ui/interaction.js';
import { setupToolbar, updateStatus } from './ui/toolbar.js';

const circuit = new Circuit();
const sim = new Simulator(circuit);
const schematic = new SchematicView(document.getElementById('schematic'));
const waveform = new WaveformView(document.getElementById('waveform'));

const state = attachInteraction({
  canvas: document.getElementById('schematic'),
  view: schematic,
  circuit,
  sim,
});
setupToolbar({ circuit, sim, state });
loadExample(circuit, 'cnt');

function fit() {
  schematic.fit();
  waveform.fit();
}
addEventListener('resize', fit);
fit();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  sim.tick(dt);
  schematic.draw({
    circuit,
    selected: state.selected,
    wiringFrom: state.wiringFrom,
    pointer: state.pointer,
  });
  waveform.draw(circuit, sim);
  updateStatus(sim, circuit);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
