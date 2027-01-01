/* What each character is good at, and what the town makes them pay for it. One test for each thing their card promises. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, run } from './helpers.js';
import { byId, CHARACTERS } from '../src/content/characters/index.js';
import { LOADS } from '../src/content/loads.js';
import { RELEASE } from '../src/content/release.js';
import { LANGUAGES } from '../src/ui/i18n.js';
import { createLines } from '../src/ui/narrator.js';
import { TUNE } from '../src/rules/tune.js';

const T = TUNE.gossip;
const street = (more) => Object.assign(bare(), { cars: [], stone: null, crossings: [] }, structuredClone(more));
const GOSSIPS = { gossips: [{ id: 1, x: 9, hx: T.half }] };
const WINDOW = { windows: [{ id: 1, x: 9 }] };
const CAT = { omens: [{ id: 1, k: 'cat', x: 9, z: -1.3, hx: 0.2, hz: 1.3 }] };
const SALT = { omens: [{ id: 1, k: 'salt', x: 5, z: -1.3, hx: 0.4, hz: 0.4 }] };
const ASKER = { askers: [{ id: 1, x: 12, z: TUNE.asker.wall, what: 'hen', state: 'waits', to: 26 }] };
const start = (who, more) => Object.assign(create({ who, street: street(more), steady: false }), { patience: 90 });
const count = (events, t) => events.filter((e) => e.t === t).length;
const east = { x: 1, z: 0 };

/* among the neighbors, with the first remark waiting */
function caught(who, set = {}) {
  const G = Object.assign(start(who, GOSSIPS), set);
  G.shields = [];
  G.S.gossips[0].since = 0;
  G.x = 8.6;
  const events = run(G, null, 0.1);
  assert.ok(G.chat?.open, `${who} was not caught`);
  return [G, events];
}
/* how much patience the whole talk costs somebody who only nods */
function talk(who, set) {
  const [G, events] = caught(who, { ideas: 2, ...set }),
    before = G.patience;
  while (G.chat && G.t < 30) {
    G.answer('nod');
    events.push(...run(G, null, 0.1));
  }
  return { G, events, cost: before - G.patience - G.t * TUNE.drain.idle };
}

test('blue hair: one more remark, and more time to ask it back', () => {
  assert.equal(count(talk('blue').events, 'question'), T.questions + 1);
  assert.equal(count(talk('child').events, 'question'), T.questions);
  const wide = ({ chat }) => chat.to - chat.from;
  assert.ok(wide(caught('blue')[0]) > 1.7 * wide(caught('child')[0]));
  /* the moment never runs past the end, not even with steady feet */
  for (let seed = 1; seed < 30; seed++) {
    const S = Object.assign(street(GOSSIPS), { seed });
    S.gossips[0].since = 0;
    const G = create({ who: 'blue', street: S, steady: true });
    G.x = 8.6;
    run(G, null, 0.1);
    assert.ok(G.chat.to < 1 && G.chat.from < G.chat.to);
  }
});

test('the computer guy: headphones from home, and a printer from everybody', () => {
  const G = create({ who: 'coder', street: buildStreet(3, 'school'), seed: 3 });
  assert.deepEqual(G.shields, ['phones']);
  assert.ok(G.S.askers.length && G.S.askers.every((a) => a.what === 'printer'));
  for (let seed = 1; seed <= 60; seed++)
    for (const a of buildStreet(seed, 'school').askers) assert.notEqual(a.what, 'printer', 'nobody else is asked');
  assert.ok(LOADS.printer.special);
});

test('the one who came back: the first idea stays lit, and remarks cost more', () => {
  const { G, events, cost } = talk('returned');
  assert.deepEqual([G.ideas, count(events, 'own'), count(events, 'dim')], [2, 1, 0]);
  assert.ok(cost > 1.25 * talk('child').cost);
  /* only the first one */
  const again = talk('returned', { kept: 1 });
  assert.deepEqual([again.G.ideas, count(again.events, 'dim')], [1, 1]);
});

test('the freshman: old ladies are glad to see him, and nobody is slower', () => {
  const G = start('freshman', WINDOW),
    events = run(G, east, 7);
  assert.deepEqual([count(events, 'seen'), count(events, 'own'), G.seen, G.known], [0, 1, 0, false]);
  for (const id of RELEASE.characters) if (id !== 'freshman') assert.ok(byId[id].body.v > byId.freshman.body.v, id);
});

test('the Erasmus student: remarks cost half and put nothing out, but there is no asking back', () => {
  const { G, cost } = talk('erasmus');
  assert.equal(G.ideas, 2);
  assert.ok(cost < 0.6 * talk('child').cost);
  const [H] = caught('erasmus'),
    before = H.patience;
  assert.equal(H.answer('back'), false);
  assert.ok(H.chat.open && H.patience === before, 'trying costs nothing');
});

test('the helpful one: seen from further, caught sooner, and better for it', () => {
  const seenAt = (who) => {
    const G = start(who, ASKER);
    while (!run(G, east, 1 / 60).some((e) => e.t === 'ask')) assert.ok(G.t < 20);
    return G.S.askers[0].x - G.x;
  };
  assert.ok(seenAt('helper') > seenAt('child') + 2);
  const carried = (who) => {
    const G = start(who, ASKER);
    while (!G.load) run(G, east, 0.1);
    G.patience = 50;
    const since = G.t;
    while (G.load) run(G, east, 0.1);
    return (G.patience - 50) / (G.t - since);
  };
  assert.ok(carried('helper') > 0, 'better off than before');
  assert.ok(carried('child') < 0);
});

test('the tuba: they watch half as long. The dog: they watch longer', () => {
  const watching = (who) => {
    const G = start(who, GOSSIPS);
    G.S.gossips[0].since = 0;
    G.S.gossips[0].mood = 'watch';
    while (G.S.gossips[0].mood === 'watch') run(G, null, 1 / 60);
    return G.t;
  };
  assert.ok(Math.abs(watching('tuba') - T.watch / 2) < 0.1);
  assert.ok(watching('walker') > T.watch * 1.3);
  for (const id of RELEASE.characters) if (id !== 'tuba') assert.ok(byId[id].body.hz < byId.tuba.body.hz, `${id} is wider`);
});

test('the dog sees to the cat', () => {
  const G = start('walker', CAT),
    events = run(G, east, 5);
  assert.deepEqual([count(events, 'own'), count(events, 'omen'), G.omens], [1, 0, 0]);
  assert.ok(G.x > 11, 'nobody had to wait');
});

test('the wheelchair is the fastest', () => {
  for (const id of RELEASE.characters) if (id !== 'chair') assert.ok(byId[id].body.v < byId.chair.body.v, id);
});

test('the emigrant: patience to spare, and bad luck counts double', () => {
  const patience = (who) => create({ who, street: buildStreet(3, 'school') }).patience;
  for (const id of RELEASE.characters) if (id !== 'emigrant') assert.ok(patience('emigrant') > patience(id), id);
  const cost = (who) => {
    const G = start(who, SALT);
    run(G, east, 4);
    return 90 - G.patience - 4 * TUNE.drain.idle;
  };
  assert.ok(Math.abs(cost('emigrant') - 2 * cost('child')) < 0.1);
});

test('Santa: a present for the first one, and nothing for the second', () => {
  const two = { askers: [ASKER.askers[0], { ...ASKER.askers[0], id: 2, x: 20, to: 40 }] },
    events = run(start('santa', two), east, 11);
  assert.deepEqual([count(events, 'own'), count(events, 'ask'), count(events, 'load')], [1, 1, 1]);
  assert.equal(events.find((e) => e.t === 'ask').id, 2);
});

/* on the way to school, where all of them walk, every line about them is there, and remarks come with their own answers */
for (const [lang, words] of Object.entries(LANGUAGES))
  test(`the narrator has a line for all of them on the way to school (${lang})`, () => {
    for (const { id, words: own } of CHARACTERS) {
      const heard = [],
        lines = createLines({
          words: () => words.say,
          me: () => own[lang],
          tell: (l) => heard.push(l),
          shout: (l) => heard.push(l),
          first: () => true,
        });
      for (let n = 0; n < 24; n++) {
        lines.question({ n });
        if (!byId[id].traits?.mute) lines.comeback({ n });
      }
      for (const l of heard) assert.ok(typeof l === 'string' && l.length, `${id}: ${l}`);
      for (const [remark, answer] of own[lang].remarks || []) {
        const at = heard.indexOf(remark);
        assert.ok(at >= 0, `${id}: nobody says ${remark}`);
        if (answer) assert.equal(heard[at + 1], answer);
      }
      const helps = ['keeps', 'greeted', 'chases', 'gives'].some((t) => byId[id].traits?.[t]);
      assert.equal(Boolean(own[lang].own), helps, `${id}: a line for when it helps`);
      if (helps) {
        lines.own({});
        assert.equal(heard.at(-1), own[lang].own);
      }
    }
  });
