import test from 'node:test';
import assert from 'node:assert/strict';
import { EventQueue } from '../src/core/event-queue.js';

test('pops events in time order', () => {
  const q = new EventQueue();
  [5, 1, 3, 2, 4].forEach((t) => q.push(t, `c${t}`, t));
  const times = [];
  while (q.size) times.push(q.pop().time);
  assert.deepEqual(times, [1, 2, 3, 4, 5]);
});

test('equal times keep insertion order', () => {
  const q = new EventQueue();
  ['a', 'b', 'c', 'd'].forEach((name) => q.push(7, name, 0));
  const order = [];
  while (q.size) order.push(q.pop().cell);
  assert.deepEqual(order, ['a', 'b', 'c', 'd']);
});

test('peek does not remove, clear empties', () => {
  const q = new EventQueue();
  q.push(2, 'x', 1);
  assert.equal(q.peek().cell, 'x');
  assert.equal(q.size, 1);
  q.clear();
  assert.equal(q.size, 0);
  assert.equal(q.pop(), undefined);
});
