/* What lies on the way to school: ideas, treats, and what takes a blow for you. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, run, without } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { SHIELDS, THINGS, TREATS } from '../src/content/things.js';
import { FORMAL, LANGUAGES } from '../src/ui/i18n.js';
import { TUNE } from '../src/rules/tune.js';

const street = (more) => Object.assign(bare(), { cars: [], stone: null, crossings: [] }, more);
const thing = (what, x, id = x) => ({ id, x, z: -1.3, what, got: false });
const count = (events, t) => events.filter((e) => e.t === t).length;

test('everybody picks up what is on their way, once', () => {
  for (const { id: who } of without('brings')) {
    const G = create({ who, street: street({ things: [thing('lamp', 4), thing('bola', 7), thing('rue', 10)] }), steady: true }),
      events = run(G, { x: 1, z: 0 }, 7);
    assert.equal(count(events, 'thing'), 3, who);
    assert.deepEqual([G.ideas, G.shields, G.found], [1, ['rue'], 3], who);
  }
});

test('an idea goes out when the neighbors have the last word, and is lit again when you do', () => {
  const S = street({ gossips: [5, 12].map((x, i) => ({ id: i + 1, x, hx: TUNE.gossip.half })) }),
    G = create({ who: 'walker', street: S, steady: true, untimed: true });
  const meet = (n) => {
    S.gossips[n].since = G.t;
    G.x = S.gossips[n].x - 0.5;
    G.z = -1.3;
    run(G, null, 0.1);
    assert.ok(G.chat.open);
  };
  G.ideas = 2;
  meet(0);
  G.answer('nod');
  run(G, null, 0.6);
  G.answer('nod');
  assert.equal(count(run(G, null, 0.6), 'dim'), 1);
  assert.deepEqual([G.ideas, G.dimmed], [1, 1]);
  meet(1);
  G.answer('back');
  assert.deepEqual([G.ideas, G.dimmed], [2, 0]);
});

/* one of each trouble, and the thing against it */
const TROUBLE = {
  phones: [{ gossips: [{ id: 1, x: 9, hx: TUNE.gossip.half, since: -0.1 }] }, 'caught'],
  rue: [{ omens: [{ id: 1, k: 'salt', x: 9, z: -1.3, hx: 0.4, hz: 0.4 }] }, 'omen'],
  call: [{ askers: [{ id: 1, x: 9, z: TUNE.asker.wall, what: 'hen', state: 'waits', to: 30 }] }, 'load'],
  glasses: [{ windows: [{ id: 1, x: 9 }] }, 'seen'],
};
test('each protection takes one blow of its own sort, and is gone', () => {
  assert.deepEqual(Object.keys(TROUBLE).toSorted(), SHIELDS.toSorted());
  for (const [what, [more, blow]] of Object.entries(TROUBLE)) {
    const walk = (shields) => {
      const G = create({ who: 'walker', street: street(structuredClone(more)), steady: true });
      /* the gossips are watching when she gets there */
      if (what === 'phones') G.x = 7.2;
      G.shields = [...shields];
      return [G, run(G, { x: 1, z: -0.1 }, 6)];
    };
    const [, hurt] = walk([]);
    assert.equal(count(hurt, blow), 1, `${what}: no trouble at all`);
    const [G, safe] = walk([...SHIELDS]);
    assert.equal(count(safe, blow), 0, `${what} did not help`);
    assert.equal(count(safe, 'shield'), 1, what);
    assert.deepEqual(
      G.shields,
      SHIELDS.filter((s) => s !== what),
    );
  }
});

test('she sees whoever walks past, in the road too, and nobody against her wall', () => {
  for (const { id: who } of without('greeted')) {
    const open = create({ who, street: street({ windows: [{ id: 1, x: 9 }] }), steady: true });
    assert.equal(count(run(open, { x: 1, z: 0 }, 6), 'seen'), 1, who);
    const hidden = create({ who, street: street({ windows: [{ id: 1, x: 9 }] }), steady: true });
    hidden.z = -2.57 + hidden.W.hz;
    assert.equal(count(run(hidden, { x: 1, z: 0 }, 6), 'seen'), 0, who);
  }
});

test('everybody has time to get out of her sight', () => {
  for (const { id: who } of CHARACTERS) {
    const G = create({ who, street: street({ windows: [{ id: 1, x: 12 }] }), steady: true });
    let seen = null;
    for (let k = 0; k < 60 * 8; k++) {
      /* a quarter of a second to notice, and then to the wall */
      const move = seen !== null && G.t - seen > 0.25;
      G.step({ x: 1, z: move ? Math.max(-1, Math.min(1, (-2.57 + G.W.hz - G.z) * 6)) : 0 }, 1 / 60);
      for (const e of G.take()) {
        assert.notEqual(e.t, 'seen', who);
        if (e.t === 'window') seen = G.t;
      }
    }
    assert.ok(seen !== null && G.x > 14, who);
  }
});

test('every way to school has three ideas at most, bôla, and two old ladies', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed, 'school'),
      of = (test) => S.things.filter((t) => test(THINGS[t.what], t.what)).length;
    assert.equal(
      of((t) => t.idea),
      TUNE.things.ideas,
      `street ${seed}`,
    );
    assert.ok(of((_, what) => what === 'bola') >= 1, `street ${seed}: no bôla`);
    assert.ok(S.things.length >= 7, `street ${seed}: ${S.things.length} things`);
    assert.ok(S.windows.length >= 2, `street ${seed}: ${S.windows.length} windows`);
    for (const { x, z } of S.things)
      for (const a of S.askers) for (const q of [a.x, a.to]) assert.ok(Math.abs(q - x) > 0.9 || z > -1.7, `street ${seed}: a thing inside somebody`);
  }
  assert.ok(TUNE.things.ideas <= 3);
  assert.deepEqual([buildStreet(3).things.length, buildStreet(3).windows.length], [0, 0]);
});

test('everything has its words, in every language', () => {
  assert.ok(TREATS.length > TUNE.things.treats, 'so that not every street has the same ones');
  for (const words of [...Object.values(LANGUAGES), FORMAL.pt]) {
    assert.deepEqual(Object.keys(words.say.found).toSorted(), Object.keys(THINGS).toSorted());
    assert.deepEqual(Object.keys(words.say.used).toSorted(), SHIELDS.toSorted());
    assert.deepEqual(Object.keys(words.shields).toSorted(), SHIELDS.toSorted());
    assert.equal(words.arrived.length, TUNE.things.ideas + 1);
  }
});

test('what she saw reaches the next neighbors, once', () => {
  const G = create({
    who: 'walker',
    street: street({ windows: [{ id: 1, x: 6 }], gossips: [16, 26].map((x, i) => ({ id: i + 2, x, hx: TUNE.gossip.half })) }),
    steady: true,
  });
  assert.equal(count(run(G, { x: 1, z: 0 }, 2.5), 'seen'), 1);
  const asked = [0, 1].map((n) => {
    G.x = G.S.gossips[n].x - 0.5;
    G.S.gossips[n].since = G.t;
    G.patience = 100;
    const events = run(G, null, 16);
    assert.equal(events.find((e) => e.t === 'caught').known, n === 0);
    return count(events, 'question');
  });
  assert.deepEqual(asked, [TUNE.gossip.questions + TUNE.gossip.told, TUNE.gossip.questions]);
});

test('nobody measures the sidewalk on the way to school', () => {
  for (const who of ['walker', 'chair', 'santa']) {
    const G = create({ who, street: buildStreet(5, 'school'), seed: 5 });
    for (let k = 0; k < 60 * 90 && !G.over; k++) {
      G.step({ x: 1, z: G.t % 6 < 3 ? -1 : 1 }, 1 / 60);
      for (const e of G.take()) assert.notEqual(e.t, 'squeezed', who);
    }
    assert.equal(G.narrow, null, who);
  }
});
