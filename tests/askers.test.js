/* Freeloaders: they can be dodged, by everybody, and what they give you can always be handed over. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, reachable, run, without } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { LOADS } from '../src/content/loads.js';
import { LANGUAGES } from '../src/ui/i18n.js';
import { TUNE } from '../src/rules/tune.js';

const T = TUNE.asker;
const street = () =>
  Object.assign(bare(), { cars: [], stone: null, crossings: [], askers: [{ id: 1, x: 12, z: T.wall, what: 'hen', state: 'waits', to: 28 }] });
const names = (events) => events.map((e) => e.t).filter((t) => ['ask', 'load', 'deliver', 'dodge'].includes(t));

test('whoever walks straight on gets the load, is slower, and is thanked for it', () => {
  for (const { id: who } of without('gives', 'asked')) {
    const G = create({ who, street: street(), steady: true });
    const events = [];
    while (!G.load && G.t < 20) events.push(...run(G, { x: 1, z: 0 }, 0.1));
    assert.ok(G.load, `${who} was not caught`);
    run(G, { x: 1, z: 0 }, 3);
    assert.ok(Math.abs(G.vx - G.W.v * LOADS.hen.slow) < 0.05, `${who}: ${G.vx}`);
    while (G.load && G.t < 40) events.push(...run(G, { x: 1, z: 0 }, 0.1));
    assert.deepEqual(names(events), ['ask', 'load', 'deliver'], who);
    assert.equal(G.delivered, 1);
    assert.equal(G.S.askers[0].state, 'given', 'who gets it does not have it');
    run(G, { x: 1, z: 0 }, 2);
    assert.ok(G.vx > G.W.v * 0.95, `${who} is still slow`);
  }
});

test('everybody can dodge: along the curb first, then past on the inside', () => {
  for (const { id: who } of without('gives', 'willing')) {
    const caught = [];
    /* there must be a comfortable moment to turn, not only one lucky instant */
    for (const turn of [1.2, 1.5, 1.8, 2.1, 2.4, 2.7]) {
      const G = create({ who, street: street(), steady: true }),
        curb = Math.min(-0.3, G.edge - 0.02);
      G.z = curb;
      const events = [];
      for (let k = 0; k < 60 * 9; k++) {
        const near = 12 - G.x - G.W.ox - G.W.hx,
          to = near < turn ? -2.6 + G.W.hz + 0.03 : curb;
        /* slow down for the one at the wall to come all the way out */
        const x = near < T.sees && near > turn && G.S.askers[0].z < -0.75 ? 0.25 : 1;
        G.step({ x: near < turn && Math.abs(to - G.z) > 0.25 && near < 0.6 ? 0 : x, z: Math.max(-1, Math.min(1, (to - G.z) * 6)) }, 1 / 60);
        events.push(...G.take());
      }
      if (names(events).join() !== 'ask,dodge') caught.push(turn);
    }
    assert.ok(caught.length <= 3, `${who} is caught when turning at ${caught}`);
  }
});

test('nobody is asked in the road, or with full hands', () => {
  const G = create({ who: 'walker', street: street(), steady: true });
  G.z = 0.8;
  assert.ok(!names(run(G, { x: 1, z: 0 }, 7)).includes('load'));
  const S = street();
  S.askers.push({ ...S.askers[0], id: 2, x: 20 });
  const H = create({ who: 'walker', street: S, steady: true });
  assert.deepEqual(names(run(H, { x: 1, z: 0 }, 16)), ['ask', 'load', 'deliver']);
});

test('on the way to school there are freeloaders, and room for whoever takes the load', () => {
  let none = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed, 'school');
    if (!S.askers.length) none++;
    for (const a of S.askers) {
      assert.ok(a.to - a.x > T.far[0] - 0.01 && a.to < S.shopX - 7, `street ${seed}`);
      for (const o of [...S.omens, ...S.posts]) assert.ok(Math.abs(o.x - a.to) > o.hx + 0.9, `street ${seed}: ${o.k} at the delivery`);
    }
    for (const { id } of CHARACTERS) assert.ok(reachable(id, S).ok, `${id}, street ${seed}`);
  }
  assert.ok(none <= 5, `${none} of 100 streets have nobody`);
});

test('every load has its words', () => {
  for (const words of Object.values(LANGUAGES))
    for (const what of Object.keys(LOADS)) {
      assert.ok(words.loads[what], what);
      assert.equal(words.say.ask[what].length, 2, what);
    }
});
