import { CELL_TYPES } from '../core/constants.js';

const TERMINALS = new Set(['IN', 'CLK', 'OUT']);

/** [width, height] of a cell in canvas units. */
export const cellSize = (c) => [
  TERMINALS.has(c.type) ? 54 : 70,
  Math.max(44, (CELL_TYPES[c.type].inputs + 1) * 22),
];

/**
 * Pin positions are never stored: they are derived from the cell position,
 * so moving a cell can never leave a wire behind.
 */
export const inputPin = (c, i) => {
  const [, h] = cellSize(c);
  return [c.x, c.y + ((i + 1) * h) / (CELL_TYPES[c.type].inputs + 1)];
};

export const outputPin = (c) => {
  const [w, h] = cellSize(c);
  return [c.x + w, c.y + h / 2];
};

export const containsPoint = (c, [px, py]) => {
  const [w, h] = cellSize(c);
  return px >= c.x && px <= c.x + w && py >= c.y && py <= c.y + h;
};
