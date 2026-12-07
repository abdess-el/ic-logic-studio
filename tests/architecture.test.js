import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Layering rule: src/core is pure logic. It must not use the DOM
// or import from the render/ui layers, so it stays testable in Node.
test('src/core is free of DOM and upper-layer imports', () => {
  const dir = new URL('../src/core/', import.meta.url).pathname;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(join(dir, file), 'utf8');
    assert.doesNotMatch(code, /\b(document|window|canvas)\b/, `${file} touches the DOM`);
    assert.doesNotMatch(code, /from\s+['"]\.\.\/(render|ui)\//, `${file} imports an upper layer`);
  }
});
