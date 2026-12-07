/**
 * Built-in example circuits.
 * cells: [type, x, y]      wires: [sourceIndex, destIndex, destPin]
 */
export const EXAMPLES = {
  ha: {
    label: 'Half adder',
    cells: [['IN', 50, 70], ['IN', 50, 200], ['XOR', 230, 60], ['AND', 230, 190], ['OUT', 400, 70], ['OUT', 400, 200]],
    wires: [[0, 2, 0], [1, 2, 1], [0, 3, 0], [1, 3, 1], [2, 4, 0], [3, 5, 0]],
  },
  sr: {
    label: 'SR latch (NOR)',
    cells: [['IN', 50, 50], ['IN', 50, 230], ['NOR', 250, 40], ['NOR', 250, 220], ['OUT', 430, 50], ['OUT', 430, 230]],
    wires: [[0, 2, 0], [3, 2, 1], [2, 3, 0], [1, 3, 1], [2, 4, 0], [3, 5, 0]],
  },
  cnt: {
    label: '2-bit counter',
    cells: [['CLK', 30, 170], ['NOT', 130, 40], ['DFF', 270, 40], ['XOR', 270, 240], ['DFF', 430, 240], ['OUT', 430, 60], ['OUT', 580, 260]],
    wires: [[0, 2, 1], [0, 4, 1], [2, 1, 0], [1, 2, 0], [4, 3, 0], [2, 3, 1], [3, 4, 0], [2, 5, 0], [4, 6, 0]],
  },
};

/** Replace the circuit with an example. Returns false for an unknown key. */
export function loadExample(circuit, key) {
  const ex = EXAMPLES[key];
  if (!ex) return false;
  circuit.batch(() => {
    circuit.clear();
    const cells = ex.cells.map(([type, x, y]) => circuit.add(type, x, y));
    ex.wires.forEach(([a, b, pin]) => circuit.connect(cells[a].id, cells[b].id, pin));
  });
  return true;
}
