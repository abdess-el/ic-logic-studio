import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, inv } from '../src/core/logic.js';
import { X } from '../src/core/constants.js';

test('inverter handles X', () => {
  assert.equal(inv(0), 1);
  assert.equal(inv(1), 0);
  assert.equal(inv(X), X);
});

test('two-input truth tables', () => {
  const rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const expect = {
    AND: [0, 0, 0, 1], NAND: [1, 1, 1, 0],
    OR: [0, 1, 1, 1], NOR: [1, 0, 0, 0],
    XOR: [0, 1, 1, 0],
  };
  for (const [type, out] of Object.entries(expect)) {
    rows.forEach((r, i) => assert.equal(evaluate(type, r), out[i], `${type}(${r})`));
  }
});

test('controlling values win over X', () => {
  assert.equal(evaluate('AND', [0, X]), 0);
  assert.equal(evaluate('AND', [1, X]), X);
  assert.equal(evaluate('OR', [1, X]), 1);
  assert.equal(evaluate('OR', [0, X]), X);
  assert.equal(evaluate('NOR', [1, X]), 0);
  assert.equal(evaluate('XOR', [1, X]), X);
});

test('non-combinational types are rejected', () => {
  assert.throws(() => evaluate('DFF', [0, 0]));
});
