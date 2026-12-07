import test from 'node:test';
import assert from 'node:assert/strict';
import { Circuit } from '../src/core/circuit.js';
import { Simulator } from '../src/core/simulator.js';
import { loadExample } from '../src/data/examples.js';
import { X } from '../src/core/constants.js';

function setup(example) {
  const circuit = new Circuit();
  const sim = new Simulator(circuit);
  loadExample(circuit, example);
  const cell = (name) => circuit.comps.find((c) => c.name === name);
  return { circuit, sim, cell };
}

test('half adder truth table', () => {
  const { sim, cell } = setup('ha');
  const a = cell('IN1'), b = cell('IN2');
  const sum = cell('XOR1'), carry = cell('AND1');
  sim.advance(10);
  assert.deepEqual([sum.out, carry.out], [0, 0]);

  const cases = [[1, 0, 1, 0], [1, 1, 0, 1], [0, 1, 1, 0]];
  for (const [x, y, s, c] of cases) {
    if (a.sw !== x) sim.toggleInput(a);
    if (b.sw !== y) sim.toggleInput(b);
    sim.advance(10);
    assert.deepEqual([sum.out, carry.out], [s, c], `a=${x} b=${y}`);
  }
});

test('SR latch holds its state', () => {
  const { sim, cell } = setup('sr');
  const r = cell('IN1'), s = cell('IN2');
  const q = cell('NOR1'), qn = cell('NOR2');
  sim.advance(10);
  assert.equal(q.out, X, 'latch starts unknown');

  sim.toggleInput(r); sim.advance(10);          // reset
  assert.deepEqual([q.out, qn.out], [0, 1]);
  sim.toggleInput(r); sim.advance(10);          // release: state is held
  assert.deepEqual([q.out, qn.out], [0, 1]);

  sim.toggleInput(s); sim.advance(10);          // set
  assert.deepEqual([q.out, qn.out], [1, 0]);
  sim.toggleInput(s); sim.advance(10);
  assert.deepEqual([q.out, qn.out], [1, 0]);
});

test('2-bit counter counts 0,1,2,3,0', () => {
  const { sim, cell } = setup('cnt');
  const q1 = cell('Q1'), q2 = cell('Q2');
  const seen = [];
  for (let i = 0; i < 4; i++) {
    sim.advance(10); // sample once per clock period
    seen.push(q2.out * 2 + q1.out);
  }
  assert.deepEqual(seen, [1, 2, 3, 0]);
});

test('circuit edits restart the simulation', () => {
  const { circuit, sim } = setup('cnt');
  sim.advance(50);
  assert.ok(sim.time > 0);
  circuit.add('NOT', 0, 0);
  assert.equal(sim.time, 0);
});

test('paused simulator does not advance on tick', () => {
  const { sim } = setup('cnt');
  sim.running = false;
  sim.tick(1);
  assert.equal(sim.time, 0);
  sim.running = true;
  sim.tick(1);
  assert.equal(sim.time, sim.speed);
});

test('waveform history is recorded for probed cells only', () => {
  const { circuit, sim, cell } = setup('ha');
  sim.advance(10);
  assert.ok(sim.waves.has(cell('IN1').id));
  assert.ok(!sim.waves.has(cell('XOR1').id));
  assert.equal(circuit.comps.length, 6);
});
