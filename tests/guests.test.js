/* The two who turn up now and then: they are a present for whoever notices, and never in the way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStreet, create, reachable } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { TUNE } from '../src/rules/tune.js';

const streets = Array.from({ length: 300 }, (_, i) => [i + 1, buildStreet(i + 1, 'school')]);
const withA = (k) => streets.filter(([, S]) => S.guest?.k === k).map(([seed]) => seed);
/* walks to x along z, without anything else to worry about, and gives back what happened */
function walkTo(G, x, z) {
  const events = [];
  for (let k = 0; k < 60 * 60 && G.x < x && !G.over; k++) {
    G.patience = 80;
    if (G.chat?.open) G.answer('nod');
    G.z = z;
    G.step({ x: 1, z: 0 }, 1 / 60);
    events.push(...G.take());
  }
  return events;
}
/* only her and the neighbors, on a street where no house is in the way */
const quiet = (seed) => {
  const S = Object.assign(buildStreet(seed, 'school'), { posts: [], omens: [], askers: [], things: [], windows: [] });
  for (const q of S.segs) q.z = TUNE.wall;
  return S;
};

test('each of them is on about one street in six, and never on the title screen or the way to the bakery', () => {
  for (const k of ['critic', 'diva']) {
    const n = withA(k).length / streets.length;
    assert.ok(n > 0.1 && n < 0.22, `${k}: ${n}`);
  }
  for (let seed = 1; seed < 40; seed++) {
    assert.equal(buildStreet(seed).guest, null);
    assert.equal(buildStreet(seed, 'school', ['doors', 'salt']).guest, null);
  }
});

test('the critic never closes the way for anybody', () => {
  for (const seed of withA('critic').slice(0, 12))
    for (const { id } of CHARACTERS) assert.ok(reachable(id, buildStreet(seed, 'school')).ok, `${id}, street ${seed}`);
});

test('she grades you, and then the neighbors, who forget about you', () => {
  for (const seed of withA('critic').slice(0, 10)) {
    const S = quiet(seed),
      { gossips: id } = S.guest,
      group = S.gossips.find((g) => g.id === id),
      G = create({ who: 'walker', street: S, seed });
    S.gossips = [group];
    G.x = S.guest.x - 8;
    const events = walkTo(G, group.x + 3, -1.3);
    assert.deepEqual(
      events.filter((e) => e.t === 'grade').map((e) => e.who),
      ['you', 'them'],
      `street ${seed}`,
    );
    assert.ok(!events.some((e) => e.t === 'caught'), `street ${seed}: caught all the same`);
    assert.ok(events.some((e) => e.t === 'sneak'));
  }
});

test('ignored, the diva faints three times, each time further on', () => {
  for (const seed of withA('diva').slice(0, 10)) {
    const S = quiet(seed),
      G = create({ who: 'walker', street: S, seed }),
      places = [S.guest.x, ...S.guest.stops];
    for (const [i, x] of places.entries()) if (i) assert.ok(x - places[i - 1] >= TUNE.guest.apart, `street ${seed}`);
    S.gossips = [];
    const events = walkTo(G, S.shopX - 2, -0.9);
    assert.deepEqual(
      events.filter((e) => e.t === 'diva' && e.does === 'faint').map((e) => e.n),
      [1, 2, 3],
      `street ${seed}`,
    );
  }
});

test('walk right up to her, and it was not her', () => {
  const seed = withA('diva')[0],
    S = quiet(seed),
    G = create({ who: 'walker', street: S, seed });
  S.gossips = [];
  G.x = S.guest.x - 6;
  const does = walkTo(G, S.guest.x + 30, -2.2)
    .filter((e) => e.t === 'diva')
    .map((e) => e.does);
  assert.deepEqual(does, ['pose', 'hide']);
});

test('neighbors she runs past argue with each other, and catch nobody', () => {
  let seen = 0;
  for (const seed of withA('diva')) {
    const S = quiet(seed),
      G = create({ who: 'walker', street: S, seed });
    const events = walkTo(G, S.shopX - 2, -1.3);
    const busy = S.gossips.filter((g) => g.busy === 'argue').map((g) => g.id);
    seen += busy.length;
    for (const e of events) if (e.t === 'caught') assert.ok(!busy.includes(e.id), `street ${seed}`);
  }
  assert.ok(seen > 5, `only ${seen}`);
});
