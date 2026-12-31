/* Ideas: found on the way, put out by talk, and worth more than being early. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, run } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { FORMAL, LANGUAGES } from '../src/ui/i18n.js';
import { TUNE } from '../src/rules/tune.js';

const street = (more) => Object.assign(bare(), { cars: [], stone: null, crossings: [] }, more);
const idea = (id, x) => ({ id, x, z: -1.3, what: id % 2 ? 'book' : 'lamp', got: false });
const count = (events, t) => events.filter((e) => e.t === t).length;

test('everybody picks up what is on their way, once', () => {
  for (const { id: who } of CHARACTERS) {
    const G = create({ who, street: street({ ideas: [idea(1, 4), idea(2, 7)] }), steady: true }),
      events = run(G, { x: 1, z: 0 }, 6);
    assert.equal(count(events, 'idea'), 2, who);
    assert.equal(G.ideas, 2, who);
  }
});

test('one goes out when the neighbors have the last word, and is lit again when you do', () => {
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

test('nothing goes out when there is nothing lit', () => {
  const S = street({ gossips: [{ id: 1, x: 5, hx: TUNE.gossip.half }] }),
    G = create({ who: 'child', street: S, steady: true });
  G.x = 4.5;
  const events = run(G, null, 12);
  assert.equal(count(events, 'released'), 1);
  assert.equal(count(events, 'dim'), 0);
  assert.deepEqual([G.ideas, G.dimmed], [0, 0]);
});

test('a kind word gives patience, lights one again, and is said once', () => {
  const G = create({ who: 'chair', street: street({ friend: { x: 8 } }), steady: true });
  G.patience = 40;
  G.dimmed = 1;
  const events = run(G, { x: 1, z: 0 }, 5);
  assert.equal(count(events, 'cheer'), 1);
  assert.equal(count(events, 'relight'), 1);
  assert.ok(G.patience > 48 && G.ideas === 1);
});

test('ideas are worth more than being early', () => {
  const at = (ideas, left) => {
    const G = create({ who: 'walker', street: street() });
    return Object.assign(G, { ideas, left, over: 'win' }).score();
  };
  /* four ideas and hardly any time, or no ideas and running all the way */
  assert.ok(at(4, 5) > at(0, 130));
});

test('every way to school has ideas and somebody kind, and nobody stands on them', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const S = buildStreet(seed, 'school');
    assert.ok(S.ideas.length >= 5 && S.ideas.length <= 9, `street ${seed}: ${S.ideas.length} ideas`);
    assert.equal(S.pastries.length, 0);
    assert.ok(S.friend, `street ${seed}: nobody kind`);
    for (const { x, z } of S.ideas)
      for (const q of [S.friend.x, ...S.askers.flatMap((a) => [a.x, a.to])])
        assert.ok(Math.abs(q - x) > 0.9 || z > -1.7, `street ${seed}: an idea inside somebody`);
  }
  assert.equal(buildStreet(3).ideas.length, 0);
});

test('there is a sentence for every way to arrive', () => {
  for (const { arrived } of [...Object.values(LANGUAGES), FORMAL.pt]) {
    assert.equal(arrived.length, 4);
    assert.ok(arrived[2].includes('{n}'));
  }
});
