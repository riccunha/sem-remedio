/* Superstitions: bad luck for whoever walks into it, and always a way not to. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, reachable, run, without } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { TUNE } from '../src/rules/tune.js';

const CAT = { id: 1, k: 'cat', x: 12, z: -1.3, hx: 0.2, hz: 1.3 };
const street = (...omens) => Object.assign(bare(), { cars: [], stone: null, crossings: [], omens: omens.map((o) => ({ ...o })) });
const on = (events, t) => events.filter((e) => e.t === t);

test('each superstition costs patience once, and stops nobody', () => {
  for (const k of ['ladder', 'salt'])
    for (const { id: who } of without('omens')) {
      const S = street({ id: 1, k, x: 5, z: -1.3, hx: 0.4, hz: 0.4 }),
        G = create({ who, street: S, steady: true });
      G.patience = 100;
      const events = run(G, { x: 1, z: 0 }, 5);
      assert.equal(on(events, 'omen').length, 1, `${who} ${k}`);
      assert.equal(G.omens, 1);
      const idle = 5 * TUNE.drain.idle;
      assert.ok(Math.abs(100 - G.patience - TUNE.omen.hurt[k] * TUNE.firstTime - idle) < 0.1, `${who} ${k}: ${G.patience}`);
      assert.ok(G.x > 7, `${who} was stopped`);
    }
});

test('everybody has time to stop for the cat, and may pass when its trail is gone', () => {
  for (const { id: who } of without('chases')) {
    const G = create({ who, street: street(CAT), steady: true });
    let seen = null;
    for (let k = 0; k < 60 * 12; k++) {
      /* a quarter of a second to notice */
      const wait = seen !== null && G.t - seen > 0.25 && G.t - seen < TUNE.omen.cat.stays + 0.1;
      G.step(wait ? null : { x: 1, z: 0 }, 1 / 60);
      for (const e of G.take()) {
        assert.notEqual(e.t, 'omen', `${who} could not stop in time`);
        if (e.t === 'cat') seen = G.t;
      }
    }
    assert.ok(seen !== null && G.x > CAT.x + 1, `${who} is at ${G.x}`);
  }
});

test('whoever does not wait for the cat has bad luck, but not in the road', () => {
  const G = create({ who: 'child', street: street(CAT), steady: true });
  assert.equal(on(run(G, { x: 1, z: 0 }, 6), 'omen').length, 1);
  const R = create({ who: 'child', street: street(CAT), steady: true });
  R.z = 0.7;
  const events = run(R, { x: 1, z: 0 }, 6);
  assert.equal(on(events, 'cat').length, 1);
  assert.equal(on(events, 'omen').length, 0);
});

test('there is always a way around the ladder and the salt', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const S = buildStreet(seed);
    /* as if they were solid */
    S.posts.push(...S.omens.filter((o) => o.k !== 'cat').map((o) => ({ ...o, k: 'pole' })));
    for (const { id } of CHARACTERS) assert.ok(reachable(id, S).ok, `${id}, street ${seed}`);
  }
});

test('nearly every street has a superstition, and nothing is parked on it', () => {
  let without = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed);
    if (!S.omens.length) without++;
    for (const o of S.omens) for (const c of S.cars) assert.ok(Math.abs(c.x - o.x) > (c.hx || 2.05) + o.hx, `street ${seed}`);
  }
  assert.ok(without < 10, `${without} of 100 streets have none`);
});

test('the way to school has superstitions and nothing parked', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed, 'school');
    assert.deepEqual([S.cars.length, S.signs.length, S.ends.length, S.stone], [0, 0, 0, null], `street ${seed}`);
    assert.ok(S.omens.length >= 3, `street ${seed} has ${S.omens.length}`);
    for (const { id } of CHARACTERS) assert.ok(reachable(id, S).ok, `${id}, street ${seed}`);
  }
});
