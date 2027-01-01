/* The street goes downhill in the picture only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CITY } from '../src/content/city.js';
import { rise, SHADER } from '../src/view/slope.js';
import { createKit } from '../src/view/kit.js';
import { buildStreet } from '../src/rules/street.js';

const src = new URL('../src/', import.meta.url);

test('the street only goes down, without folds, and is level at both ends', () => {
  const steepest = Math.max(...CITY.slope.map(({ down }) => down));
  for (let x = -40; x < 300; x += 0.5) {
    const step = rise(x) - rise(x + 0.5),
      next = rise(x + 0.5) - rise(x + 1);
    assert.ok(step >= -1e-9 && step <= steepest * 0.5 + 1e-9, `at ${x}: ${step}`);
    assert.ok(Math.abs(next - step) < 0.003, `a fold at ${x}`);
  }
  for (let x = -40; x <= 13; x++) assert.ok(rise(x) === 0, 'level in front of the town hall');
  for (let seed = 1; seed <= 100; seed++) {
    const { shopX } = buildStreet(seed, 'school');
    assert.ok(Math.abs(rise(shopX - 2) - rise(shopX + 16)) < 1e-9, `street ${seed}: the school door is on a slope`);
  }
});

test('the graphics card and the camera agree about how high the street is', () => {
  const code = SHADER.replace('float rise(float x){float y=0.0,t;', 'let y=0,t;').replace(/\}\s*$/, '');
  const card = new Function('x', 'clamp', 'max', code);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  for (let x = -40; x < 300; x += 1.7) assert.ok(Math.abs(card(x, clamp, Math.max) - rise(x)) < 1e-9, `at ${x}`);
});

test('a building stands straight on a street that goes down, and a wall leans with it', () => {
  const V3 = class {
      set(x, y, z) {
        return Object.assign(this, { x, y, z });
      }
      fromBufferAttribute(a, i) {
        return this.set(...a.at(i));
      }
      applyMatrix4() {
        return this;
      }
      applyMatrix3() {
        return this;
      }
      normalize() {
        return this;
      }
    },
    any = new Proxy(function () {}, { get: (_, key) => (key === 'prototype' ? {} : any), apply: () => any, construct: () => any }),
    { MeshBuilder } = createKit({ T: new Proxy({}, { get: (_, key) => (key === 'Vector3' ? V3 : any) }), street: { seed: 1 } }),
    /* two corners of a roof, one at each end of a house on the steepest street */
    corners = [
      [136, 6, 0],
      [146, 6, 0],
    ],
    at = (i) => corners[i],
    shape = { index: null, computeVertexNormals() {}, attributes: { position: { count: 2, at }, normal: { count: 2, at } } },
    drawn = (m) => [1, 4].map((i, k) => m.geo(shape, 0, 0, 0, '#fff').a[0][i] + rise(corners[k][0]));
  const [up, down] = drawn(new MeshBuilder().level(141));
  assert.ok(Math.abs(up - down) < 1e-9, 'straight');
  assert.ok(Math.abs(up - 6 - rise(141)) < 1e-9, 'at the height of the street in its middle');
  const [high, low] = drawn(new MeshBuilder());
  assert.ok(high - low > 1, 'leaning');
});

test('the rules know nothing about the slope', () => {
  for (const file of readdirSync(new URL('rules/', src)))
    assert.doesNotMatch(readFileSync(new URL(`rules/${file}`, src), 'utf8'), /slope|rise\(/, file);
});
