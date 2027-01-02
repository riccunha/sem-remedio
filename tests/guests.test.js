/* The two special characters: they are extra, for whoever finds them, and never in the way. */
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

test('each of them is on more than one street in four, and never on the title screen or the way to the bakery', () => {
  for (const k of ['critic', 'diva']) {
    const n = withA(k).length / streets.length;
    assert.ok(n > 0.22 && n < 0.36, `${k}: ${n}`);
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

/* the critic, her neighbors, and you, a few meters before her */
function judged(seed, options = {}) {
  const S = quiet(seed),
    group = S.gossips.find((g) => g.id === S.guest.gossips),
    G = create({ who: 'walker', street: S, seed, ...options });
  S.gossips = [group];
  G.x = S.guest.x - 8;
  return { S, G, group };
}
const said = (events) => events.filter((e) => e.t === 'grade').map((e) => (e.who === 'you' ? e.n : e.who));
/* walks along z and answers with `how` when she gets to `when`, or never */
function listen({ G, group }, { how, when = 'asks', z = -1.3 } = {}) {
  const events = [];
  for (let k = 0; k < 60 * 60 && G.x < group.x + 3; k++) {
    const now = said(events).at(-1);
    if (how && G.chat?.open && now === when) assert.ok(G.answer(how));
    if (!G.chat) G.z = z;
    G.step({ x: 1, z: 0 }, 1 / 60);
    events.push(...G.take());
  }
  return events;
}

test('she gives you three grades and waits for your answer. Then the neighbors get theirs, and forget about you', () => {
  for (const seed of withA('critic').slice(0, 10))
    for (const how of ['nod', 'back']) {
      const all = judged(seed),
        events = listen(all, { how });
      assert.deepEqual(said(events).slice(0, 7), ['looks', 0, 1, 2, 'asks', how, 'them'], `street ${seed}`);
      assert.equal(events.filter((e) => e.t === 'special').length, 1);
      assert.ok(!events.some((e) => e.t === 'caught'), `street ${seed}: caught all the same`);
      assert.ok(events.some((e) => e.t === 'sneak'));
      assert.equal(all.G.met, 'critic');
    }
});

test('you can answer her at once, or not at all, and she takes neither time nor patience', () => {
  const seed = withA('critic')[0];
  assert.deepEqual(said(listen(judged(seed), { how: 'back', when: 0 })).slice(0, 4), ['looks', 0, 'back', 'them']);
  assert.deepEqual(said(listen(judged(seed))).slice(4, 7), ['asks', 'nod', 'them']);
  const { G } = judged(seed);
  while (!G.chat) G.step({ x: 1, z: 0 }, 1 / 60);
  const before = [G.left, G.patience, G.x];
  for (let k = 0; k < 60 * 8; k++) G.step({ x: 1, z: 0 }, 1 / 60);
  assert.ok(G.chat);
  assert.deepEqual([G.left, G.patience, G.x], before);
  /* without a clock, she waits as well */
  const slow = judged(seed, { untimed: true }).G;
  for (let k = 0; k < 60 * 60; k++) slow.step({ x: 1, z: 0 }, 1 / 60);
  assert.equal(slow.S.guest.mood, 'asks');
});

test('whoever does not speak the language can only nod at her, too', () => {
  const { G } = judged(withA('critic')[0], { who: 'erasmus' });
  while (!G.chat) G.step({ x: 1, z: 0 }, 1 / 60);
  assert.equal(G.answer('back'), false);
  assert.equal(G.answer('nod'), true);
});

test('from the road, there is a zero in passing, and nobody is stopped', () => {
  const all = judged(withA('critic')[0]);
  all.S.gossips[0].hx = 0;
  const events = listen(all, { z: 0.6 });
  assert.deepEqual(said(events).slice(0, 2), ['looks', 'road']);
});

test('ignored, the diva faints three times, and comes after you in between', () => {
  for (const seed of withA('diva').slice(0, 10)) {
    const S = quiet(seed),
      G = create({ who: 'walker', street: S, seed }),
      places = [S.guest.x, ...S.guest.stops];
    for (const [i, x] of places.entries()) if (i) assert.ok(x - places[i - 1] >= TUNE.guest.apart, `street ${seed}`);
    S.gossips = [];
    const does = walkTo(G, S.shopX - 2, -0.9)
      .filter((e) => e.t === 'diva')
      .map((e) => e.does);
    assert.deepEqual(does, ['pose', 'faint', 'follow', 'pose', 'faint', 'follow', 'pose', 'faint'], `street ${seed}`);
  }
});

/* walks until she is right behind you */
function followed() {
  const seed = withA('diva')[0],
    S = quiet(seed),
    G = create({ who: 'walker', street: S, seed }),
    steps = (x, n) => {
      const events = [];
      for (let k = 0; k < n; k++) {
        G.patience = 80;
        G.step({ x, z: 0 }, 1 / 60);
        events.push(...G.take());
      }
      return events.filter((e) => e.t === 'diva').map((e) => e.does);
    };
  S.gossips = [];
  G.x = S.guest.x - 6;
  while (S.guest.mood !== 'follows') steps(1, 1);
  steps(1, 70);
  return { S, G, steps, her: S.guest };
}

test('she walks behind you, where you have walked, and when you turn around it was not her', () => {
  const { G, her, steps } = followed();
  assert.ok(G.x - her.x > 1 && G.x - her.x < 3.2, `${G.x - her.x} m`);
  assert.ok(Math.abs(her.z - G.z) < 0.1);
  assert.deepEqual(steps(-1, 5), ['hide']);
  const at = her.x;
  steps(0, 60);
  assert.equal(her.x, at, 'she does not move while you look');
  /* and off she goes again */
  steps(1, 80);
  assert.equal(her.mood, 'follows');
  assert.deepEqual(steps(-1, 5), ['hide']);
});

test('before she has come after you, she does not hide, not even if you walk right up to her', () => {
  const seed = withA('diva')[0],
    S = quiet(seed),
    G = create({ who: 'walker', street: S, seed });
  S.gossips = [];
  G.x = S.guest.x - 6;
  const does = walkTo(G, S.guest.x + 6, -2.2)
    .filter((e) => e.t === 'diva')
    .map((e) => e.does);
  assert.deepEqual(does, ['pose', 'near', 'faint', 'follow']);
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
