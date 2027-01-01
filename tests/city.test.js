/* A town must be complete, and nothing about it may live anywhere else. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CITY } from '../src/content/city.js';
import { LANGUAGES } from '../src/ui/i18n.js';
import { createKit } from '../src/view/kit.js';
import { createLandmarks, stretches } from '../src/view/landmarks.js';
import { buildStreet } from '../src/rules/street.js';
import { ERRANDS } from '../src/content/errands.js';

const src = new URL('../src/', import.meta.url),
  cities = readdirSync(new URL('content/cities/', src));
/* what every town must have. The list is here, and not taken from a town, so that a missing part is always noticed */
const NEEDS = {
  poster: { head: 'string', headPaper: 'string', slogan: 'string', paper: 'string' },
  sky: { gradient: 'list', fog: 'string', sun: 'string', light: 'string', bounce: 'string' },
  stone: { mortar: 'string', stones: 'list', top: 'list' },
  flowers: { leaf: 'string', petals: 'list', boxes: 'list' },
  horizon: { water: 'string', glints: 'list', fields: 'list', hedges: 'string', walls: 'string', roofs: 'string', hills: 'list' },
};
const HOUSE = [
  'wall',
  'height',
  'trim',
  'plinth',
  'cornice',
  'corners',
  'frames',
  'closed',
  'doorColor',
  'doorPanels',
  'stains',
  'shutters',
  'chimney',
  'balcony',
  'lintels',
  'mailbox',
  'oldTiles',
];
const shape = (v) =>
  Array.isArray(v) ? 'list' : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map((k) => [k, shape(v[k])])) : typeof v;
const kit = createKit({ T: new Proxy({}, { get: () => class {} }), street: { seed: 1 } }),
  { F } = kit,
  landmarks = createLandmarks(kit),
  { across, above } = landmarks;
/* a town may have these on its horizon, or not */
const MAYBE = ['sanctuary', 'tower'];

for (const name of cities) {
  const { default: city } = await import(`../src/content/cities/${name}/index.js`);
  test(`${name} has everything a town needs`, () => {
    for (const lang of Object.keys(LANGUAGES)) {
      const { sender, slogans, flowers } = city.words[lang] || {};
      assert.ok(sender && flowers, `words.${lang}: sender and flowers`);
      assert.ok(slogans.length >= 5, `words.${lang}: five slogans or more, so that no street repeats one`);
      for (const lines of slogans) assert.equal(lines.length, 2, `two lines: ${lines}`);
      for (const letter of [sender, ...slogans.flat()].join('').toUpperCase())
        assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}"`);
    }
    const long = [...city.name].reduce((n, letter) => n + (F[letter] ? F[letter].length / 5 : 3) + 1, 0);
    assert.ok(long <= 66, `the name does not fit on the sign: ${long} pixels of 66`);
    for (const letter of city.name) assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}" in the name`);
    const { rows, colors } = city.crest;
    for (const row of rows) {
      assert.equal(row.length, rows[0].length, `the crest should be a rectangle: ${row}`);
      for (const letter of row) assert.ok(letter === '.' || colors[letter], `no color for "${letter}" in the crest`);
    }
    assert.ok(rows.length <= 18 && rows[0].length <= 18, 'the crest does not fit on the sign');
    for (const [part, needs] of Object.entries(NEEDS)) {
      assert.ok(city[part], `${part} is missing`);
      const found = Object.fromEntries(Object.entries(city[part]).filter(([key]) => !MAYBE.includes(key)));
      assert.deepEqual(shape(found), needs, part);
      for (const [key, v] of Object.entries(city[part])) if (Array.isArray(v) && key !== 'hills') assert.ok(v.length, `${part}.${key} is empty`);
    }
    assert.ok(city.houses.length > 3 && city.houses.every((h) => h.wall && h.height), 'houses');
    const code = readFileSync(new URL('view/buildings.js', src), 'utf8') + readFileSync(new URL('view/scenery.js', src), 'utf8');
    for (const house of city.houses)
      for (const option of Object.keys(house)) {
        assert.ok(HOUSE.includes(option), `houses have no option "${option}"`);
        assert.ok(new RegExp(`\\.${option}\\b`).test(code), `nothing draws the option "${option}"`);
      }
  });
}

for (const name of cities) {
  const { default: city } = await import(`../src/content/cities/${name}/index.js`);
  test(`the walk through ${name} can be drawn`, () => {
    for (const { meters, name: sign, houses, across: there, above: up } of city.route) {
      assert.ok(meters > 0 && houses.length, 'meters and houses');
      for (const i of houses) assert.ok(city.houses[i], `there is no house number ${i}`);
      for (const letter of sign || '') assert.ok(letter === ' ' || F[letter], `no pixel letter for "${letter}" in ${sign}`);
      for (const { is } of there) assert.ok(across[is], `nothing draws "${is}" across the road`);
      if (up) assert.ok(above[up], `nothing draws "${up}" above the houses`);
    }
    const { shopX, end } = buildStreet(1, 'school'),
      parts = stretches(city.route, -40, shopX, end);
    assert.equal(parts[0].x0, -40);
    assert.equal(parts[parts.length - 1].x1, end);
    for (const [i, part] of parts.entries()) {
      if (i) assert.ok(Math.abs(part.x0 - parts[i - 1].x1) < 1e-9, 'one stretch starts where the last one stops');
      const wide = part.across.reduce((n, q) => n + (q.wide || 0), 0);
      assert.ok(wide <= part.x1 - part.x0, `${part.name}: more across the road than fits`);
    }
  });
}

test('something draws the building at the end of every errand', () => {
  for (const { building } of Object.values(ERRANDS)) assert.equal(typeof (typeof building === 'string' ? landmarks[building] : building), 'function');
});

test('the walk to school starts at the town hall and ends in the middle of the school', () => {
  for (const seed of [1, 2, 3]) {
    const [first] = buildStreet(seed, 'school').segs;
    assert.equal(first.k, 'hall');
    assert.ok(first.x0 < 0 && first.x1 > 0, 'right behind you');
    const S = buildStreet(seed, 'school'),
      school = S.segs.find((s) => s.k === 'shop');
    assert.ok(Math.abs((school.x0 + school.x1) / 2 - S.shopX) < 0.01, 'at the middle door');
  }
});

test('the name, the slogans and the sender of the billboards are only in the town folder', () => {
  const own = Object.values(CITY.words).flatMap(({ sender, slogans, flowers }) => [sender, flowers, ...slogans.map((lines) => lines[0])]);
  own.push(CITY.name);
  for (const file of readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js') && !f.includes('cities'))) {
    const code = readFileSync(new URL(file, src), 'utf8').toLowerCase();
    for (const words of own) assert.ok(words.length < 10 || !code.includes(words.toLowerCase()), `"${words}" is also in src/${file}`);
  }
});
