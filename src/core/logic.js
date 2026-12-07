import { X } from './constants.js';

/** Invert a three-valued level (X stays X). */
export const inv = (v) => (v === X ? X : 1 - v);

const and = (v) => (v.includes(0) ? 0 : v.every((x) => x === 1) ? 1 : X);
const or = (v) => (v.includes(1) ? 1 : v.every((x) => x === 0) ? 0 : X);

/**
 * Combinational function of a gate, with pessimistic X handling:
 * a controlling value (0 for AND, 1 for OR) wins over X.
 * @param {string} type  NOT | AND | NAND | OR | NOR | XOR
 * @param {number[]} v   input levels
 */
export function evaluate(type, v) {
  switch (type) {
    case 'NOT': return inv(v[0]);
    case 'AND': return and(v);
    case 'NAND': return inv(and(v));
    case 'OR': return or(v);
    case 'NOR': return inv(or(v));
    case 'XOR': return v.includes(X) ? X : v[0] ^ v[1];
    default: throw new Error(`No combinational function for cell type "${type}"`);
  }
}
