import test from 'node:test';
import assert from 'node:assert/strict';
import { Circuit } from '../src/core/circuit.js';

test('auto-naming and ids', () => {
  const c = new Circuit();
  const a = c.add('NAND', 0, 0), b = c.add('NAND', 0, 0), q = c.add('DFF', 0, 0);
  assert.deepEqual([a.name, b.name, q.name], ['NAND1', 'NAND2', 'Q1']);
  assert.notEqual(a.id, b.id);
});

test('an input pin has a single driver', () => {
  const c = new Circuit();
  const a = c.add('IN', 0, 0), b = c.add('IN', 0, 0), g = c.add('NOT', 0, 0);
  c.connect(a.id, g.id, 0);
  c.connect(b.id, g.id, 0);
  assert.equal(c.wires.length, 1);
  assert.equal(c.wireInto(g.id, 0).a, b.id);
});

test('removing a cell removes its wires', () => {
  const c = new Circuit();
  const a = c.add('IN', 0, 0), g = c.add('NOT', 0, 0), o = c.add('OUT', 0, 0);
  c.connect(a.id, g.id, 0);
  c.connect(g.id, o.id, 0);
  c.remove(g);
  assert.equal(c.wires.length, 0);
  assert.equal(c.comps.length, 2);
});

test('batch emits one notification', () => {
  const c = new Circuit();
  let n = 0;
  c.onChange(() => n++);
  c.batch(() => { c.add('IN', 0, 0); c.add('OUT', 0, 0); c.clear(); });
  assert.equal(n, 1);
});

test('unknown cell type is rejected', () => {
  assert.throws(() => new Circuit().add('LATCH', 0, 0));
});
