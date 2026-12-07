/**
 * Time-ordered event queue (binary min-heap).
 * Events with equal time pop in insertion order, so simultaneous
 * changes are processed deterministically.
 */
export class EventQueue {
  #heap = [];
  #seq = 0;

  get size() { return this.#heap.length; }

  /** Next event without removing it, or undefined when empty. */
  peek() { return this.#heap[0]; }

  clear() { this.#heap.length = 0; }

  /** Schedule: at `time`, `cell` takes `value`. */
  push(time, cell, value) {
    const h = this.#heap;
    h.push({ time, cell, value, seq: this.#seq++ });
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!EventQueue.#before(h[i], h[p])) break;
      [h[i], h[p]] = [h[p], h[i]];
      i = p;
    }
  }

  pop() {
    const h = this.#heap;
    if (!h.length) return undefined;
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < h.length && EventQueue.#before(h[l], h[m])) m = l;
        if (r < h.length && EventQueue.#before(h[r], h[m])) m = r;
        if (m === i) break;
        [h[i], h[m]] = [h[m], h[i]];
        i = m;
      }
    }
    return top;
  }

  static #before(a, b) {
    return a.time < b.time || (a.time === b.time && a.seq < b.seq);
  }
}
