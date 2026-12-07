/**
 * Shared constants for the simulation core.
 * Nothing in src/core may touch the DOM (enforced by tests/architecture.test.js).
 */

/** Three-valued logic levels. Small integers keep every signal a plain number. */
export const LOW = 0;
export const HIGH = 1;
export const X = 2; // unknown

/** Simulated time, in nanoseconds. */
export const DFF_CLK_TO_Q = 2;
export const DEFAULT_CLOCK_PERIOD = 10;
export const DEFAULT_SPEED = 8; // simulated ns per real second

/**
 * Cell library. Single source of truth: the palette, the simulator and the
 * renderer all read from this table.
 *
 *  inputs  number of input pins (DFF: pin 0 = D, pin 1 = clock)
 *  prefix  prefix used to auto-name instances (IN1, NAND2, Q1 ...)
 *  delay   propagation delay of combinational gates, in ns
 *  probe   true if the cell is shown in the waveform viewer
 */
export const CELL_TYPES = Object.freeze({
  IN: { inputs: 0, prefix: 'IN', probe: true },
  CLK: { inputs: 0, prefix: 'CLK', probe: true },
  NOT: { inputs: 1, prefix: 'NOT', delay: 1 },
  AND: { inputs: 2, prefix: 'AND', delay: 2 },
  OR: { inputs: 2, prefix: 'OR', delay: 2 },
  NAND: { inputs: 2, prefix: 'NAND', delay: 1.5 },
  NOR: { inputs: 2, prefix: 'NOR', delay: 1.5 },
  XOR: { inputs: 2, prefix: 'XOR', delay: 3 },
  DFF: { inputs: 2, prefix: 'Q', probe: true },
  OUT: { inputs: 1, prefix: 'OUT', probe: true },
});
