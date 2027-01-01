/* Gossips: they catch whoever does not look, and let through whoever does. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bare, buildStreet, create, reachable, run, without } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { FORMAL, LANGUAGES } from '../src/ui/i18n.js';
import { TUNE } from '../src/rules/tune.js';

const T = TUNE.gossip;
const street = () => Object.assign(bare(), { cars: [], stone: null, crossings: [], gossips: [{ id: 1, x: 14, hx: T.half }] });
const names = (events) => events.map((e) => e.t).filter((t) => ['caught', 'question', 'released', 'sneak'].includes(t));

test('whoever walks in while they watch hears two remarks, once', () => {
  for (const { id: who } of without('brings', 'asks', 'stings')) {
    const G = create({ who, street: street(), steady: true });
    G.S.gossips[0].since = 0;
    /* right in front of them, just as they start to watch */
    G.x = 14 - T.half - G.W.ox - G.W.hx - 0.1;
    G.patience = 100;
    const events = run(G, { x: 1, z: 0 }, 12);
    assert.deepEqual(names(events), ['caught', 'question', 'question', 'released'], who);
    const asked = events.filter((e) => e.t === 'question').map((e) => e.n);
    assert.notEqual(asked[0], asked[1]);
    assert.ok(Math.abs(100 - G.patience - 2 * T.silent * TUNE.firstTime - 12 * TUNE.drain.idle) < 0.2, `${who}: ${G.patience}`);
    assert.ok(G.x > 16, `${who} is still there`);
  }
});

test('everybody can slip through while they whisper, even with a demijohn', () => {
  for (const { id: who } of without('watched'))
    for (const load of [null, { id: 9, what: 'demijohn', to: 90, slow: 0.55 }]) {
      const G = create({ who, street: street(), steady: true }),
        events = [];
      G.load = load;
      for (let k = 0; k < 60 * 25; k++) {
        const g = G.S.gossips[0],
          ahead = g.x - T.half - G.x - G.W.ox - G.W.hx,
          u = g.since === undefined ? 0 : (G.t - g.since) % (T.watch + T.whisper);
        /* wait in front of them, and go within half a second after they start */
        const go = g.done || ahead < -0.05 || ahead > 0.75 || (u > T.watch + 0.35 && u < T.watch + 0.5) || (g.going && ahead > -0.05);
        if (ahead < 0.75 && u > T.watch + 0.35 && u < T.watch + 0.5) g.going = true;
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

/* caught by a group, with the first remark waiting. taught: this is not the first group on this street */
function caught(options = {}, taught = true) {
  const S = street();
  if (taught) S.gossips.unshift({ id: 0, x: -6, hx: T.half });
  const G = create({ who: 'walker', street: S, steady: true, ...options });
  S.gossips.at(-1).since = 0;
  if (taught) {
    G.x = -6.4;
    S.gossips[0].since = 0;
    G.step(null, 1 / 60);
    G.answer('nod');
    run(G, null, 0.5);
    G.answer('nod');
    run(G, null, 0.5);
    S.gossips.at(-1).since = G.t;
  }
  G.x = 13.5;
  G.patience = 60;
  G.take();
  G.step(null, 1 / 60);
  assert.ok(G.chat.open);
  G.take();
  return G;
}
const until = (G, part) => {
  while (G.chat.t / T.each < part) G.step(null, 1 / 60);
};

test('"and you?" at the right moment ends it, and gives patience back', () => {
  for (const steady of [false, true]) {
    const G = caught({ steady });
    until(G, (G.chat.from + G.chat.to) / 2);
    G.take();
    const before = G.patience,
      { n } = G.chat;
    assert.equal(G.answer('back'), true);
    assert.deepEqual(G.take()[0], { t: 'comeback', id: 1, n });
    assert.equal(G.patience, before + T.comeback);
    assert.equal(G.chat, null);
    assert.equal(G.comebacks, 1);
    run(G, { x: 1, z: 0 }, 1);
    assert.ok(G.vx > 2, 'not free to go');
  }
});

test('at the wrong moment it is rude, and there is still a remark to come', () => {
  const G = caught(),
    before = G.patience;
  G.answer('back');
  assert.equal(before - G.patience, T.rude);
  assert.equal(G.answer('back'), false, 'only one answer for each remark');
  assert.equal(names(run(G, null, 2)).filter((t) => t === 'question').length, 1);
});

test('agreeing costs less than silence, and is quicker', () => {
  const G = caught(),
    before = G.patience;
  G.answer('nod');
  run(G, null, 0.5);
  G.answer('nod');
  const events = run(G, null, 0.5);
  assert.deepEqual(names(events), ['released']);
  assert.ok(Math.abs(before - G.patience - 2 * T.nod) < 0.5);
  assert.ok(T.nod < T.silent && T.silent < T.rude);
});

test('the first group on a street costs half', () => {
  const G = caught({}, false),
    before = G.patience;
  G.answer('back');
  assert.ok(Math.abs(before - G.patience - T.rude * TUNE.firstTime) < 1e-6);
});

test('without a clock they wait, and any moment is right', () => {
  const G = caught({ untimed: true });
  run(G, null, 20);
  assert.ok(G.chat.open);
  G.answer('back');
  assert.equal(G.comebacks, 1);
});

test('the right moment is never at once, and always fits', () => {
  for (let n = 0; n < 40; n++) {
    const from = T.moment.from + (((n * 37) % 11) / 10) * T.moment.more;
    assert.ok(from * T.each > 1.3 && from + T.moment.steady <= 1.001, `${from}`);
  }
});

test('every remark has its comeback, in every language', () => {
  for (const [lang, { say }] of Object.entries({ ...LANGUAGES, formal: FORMAL.pt })) {
    assert.equal(say.question.length, say.comeback.length, lang);
    assert.ok(say.question.length >= 10, lang);
  }
});
