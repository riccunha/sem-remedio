/* Gossips: they catch whoever does not look, and let through whoever does. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, reachable, run } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { TUNE } from '../src/rules/tune.js';

const T = TUNE.gossip;
const street = () => Object.assign(bare(), { cars: [], stone: null, crossings: [], gossips: [{ id: 1, x: 14, hx: T.half }] });
const names = (events) => events.map((e) => e.t).filter((t) => ['caught', 'question', 'released', 'sneak'].includes(t));

test('whoever walks in while they watch answers two questions, once', () => {
  for (const { id: who } of CHARACTERS) {
    const G = create({ who, street: street(), steady: true });
    G.S.gossips[0].since = 0;
    /* right in front of them, just as they start to watch */
    G.x = 14 - T.half - G.W.ox - G.W.hx - 0.1;
    G.patience = 100;
    const events = run(G, { x: 1, z: 0 }, 9);
    assert.deepEqual(names(events), ['caught', 'question', 'question', 'released'], who);
    const asked = events.filter((e) => e.t === 'question').map((e) => e.n);
    assert.notEqual(asked[0], asked[1]);
    assert.ok(Math.abs(100 - G.patience - 2 * T.hurt - 9 * TUNE.drain.idle) < 0.2, `${who}: ${G.patience}`);
    assert.ok(G.x > 16, `${who} is still there`);
  }
});

test('everybody can slip through while they whisper, even with a demijohn', () => {
  for (const { id: who } of CHARACTERS)
    for (const load of [null, { id: 9, what: 'demijohn', to: 90, slow: 0.55 }]) {
      const G = create({ who, street: street(), steady: true }),
        events = [];
      G.load = load;
      for (let k = 0; k < 60 * 25; k++) {
        const g = G.S.gossips[0],
          ahead = g.x - T.half - G.x - G.W.ox - G.W.hx,
          u = g.since === undefined ? 0 : (G.t - g.since) % (T.watch + T.whisper);
        /* wait in front of them, and go within half a second after they start */
        const go = g.done || ahead < -0.05 || ahead > 1 || (u > T.watch + 0.35 && u < T.watch + 0.5) || (g.going && ahead > -0.05);
        if (ahead < 1 && u > T.watch + 0.35 && u < T.watch + 0.5) g.going = true;
        G.step(go ? { x: 1, z: Math.max(-1, Math.min(1, (-1.3 - G.z) * 4)) } : null, 1 / 60);
        events.push(...G.take());
      }
      assert.deepEqual(names(events), ['sneak'], `${who}${load ? ' with a load' : ''}`);
    }
});

test('the road is out of their reach', () => {
  const G = create({ who: 'walker', street: street(), steady: true });
  G.z = 0.8;
  assert.deepEqual(names(run(G, { x: 1, z: 0 }, 8)), []);
});

test('every way to school has gossips, and room between them for everybody', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed, 'school');
    assert.ok(S.gossips.length >= 1, `street ${seed}`);
    for (const g of S.gossips)
      for (const o of [...S.omens, ...S.posts, ...S.pastries, ...S.askers, ...S.askers.map((a) => ({ x: a.to }))])
        assert.ok(Math.abs(o.x - g.x) > 2, `street ${seed}: something stands among the gossips`);
    for (const { id } of CHARACTERS) assert.ok(reachable(id, S).ok, `${id}, street ${seed}`);
  }
});
