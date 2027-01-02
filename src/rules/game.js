/* The rules, and nothing else. No drawing, no sound, no words: this runs without a browser (see tests/).
   create() gives a game G. Call G.step(input, seconds) sixty times a second, G.act(name) for a button,
   and G.take() to collect what happened, as events (see events.js). */
import { TUNE } from './tune.js';
import { EVENTS } from './events.js';
import { buildStreet, dice } from './street.js';
import { byId } from '../content/characters/index.js';
import { createMood } from './mood.js';
import { createSpace } from './space.js';
import { createActions } from './actions.js';
import { createWalking } from './walking.js';
import { createTraffic } from './traffic.js';
import { createCalls } from './calls.js';
import { createFinds } from './finds.js';
import { createOmens } from './omens.js';
import { createAskers } from './askers.js';
import { createGossips } from './gossips.js';
import { createGuests } from './guests.js';
import { createThings } from './things.js';
import { createWindows } from './windows.js';
import { ERRANDS } from '../content/errands.js';

export function create(opts = {}) {
  const character = byId[opts.who || 'child'];
  if (!character) throw new Error('No such character: ' + opts.who);
  const S = opts.street || buildStreet(opts.seed || 1, opts.goal),
    W = { ...character.body, ...character.traits },
    r = dice((opts.seed || 1) * 31 + 7);
  const errand = ERRANDS[S.goal] || {},
    idle = errand.idle ?? TUNE.drain.idle;
  const G = {
    who: character.id,
    W,
    S,
    x: 0,
    z: -1.3,
    vx: 0,
    vz: 0,
    face: 1,
    moving: false,
    onRoad: false,
    patience: W.patience ?? errand.patience ?? TUNE.start,
    charge: W.vip ? TUNE.charge.vipStart : TUNE.charge.start,
    /* seconds for the whole walk, and how many are left */
    time: errand.time ?? TUNE.time,
    left: errand.time ?? TUNE.time,
    t: 0,
    lock: 0,
    show: 0,
    cliff: false,
    steady: !!opts.steady,
    untimed: !!opts.untimed,
    /* the clock stood still at some point, so there is no bonus for saved time */
    unhurried: false,
    sway: 0,
    crowns: 0,
    powers: 0,
    tickets: 0,
    calls: 0,
    favorUsed: false,
    narrow: null,
    gap: null,
    roadTime: 0,
    phone: null,
    bills: 0,
    pastries: 0,
    omens: 0,
    /* what you carry for somebody else: {id, what, to, slow} */
    load: null,
    delivered: 0,
    /* the neighbors have a remark: {id, n, left, t, open, from, to}. See gossips.js */
    chat: null,
    questions: 0,
    comebacks: 0,
    /* by old ladies at windows, and whether the next gossips have heard */
    seen: 0,
    known: false,
    ducks: false,
    /* ideas: lit, and gone out. shields: what you have that takes the next blow. See content/things.js */
    ideas: 0,
    dimmed: 0,
    /* how many were talked about and stayed lit all the same */
    kept: 0,
    /* presents, so far */
    given: 0,
    shields: W.brings ? [W.brings] : [],
    found: 0,
    /* the special character of this street, once you have come across her */
    met: null,
    streak: 0,
    bestStreak: 0,
    bonus: 0,
    inside: null,
    over: null,
    traffic: [],
    /* where an accident puts you back */
    safe: { x: 0, z: -1.3 },
    ev: [],
  };
  /* somebody everybody asks for the same thing */
  if (W.asked) for (const a of S.askers) a.what = W.asked;
  const say = (t, o) => {
    if (!EVENTS[t]) throw new Error('Not in rules/events.js: ' + t);
    G.ev.push({ t, ...o });
  };
  let lastId = 999;
  /* the rules kit: every part takes what it needs from here, and adds what it makes. A part can only use the parts above it */
  const kit = { G, S, W, r, character, say, newId: () => ++lastId };
  for (const part of [
    createMood,
    createSpace,
    createActions,
    createCalls,
    createFinds,
    createThings,
    createWalking,
    createOmens,
    createAskers,
    createGossips,
    createGuests,
    createWindows,
    createTraffic,
  ]) {
    const made = part(kit);
    for (const name in made) if (name in kit) throw new Error('Two parts of the rules kit are called ' + name);
    Object.assign(kit, made);
  }
  const {
    feel,
    soothe,
    stepPhone,
    look,
    walk,
    restWalking,
    stepPlank,
    newPlank,
    crossingUnderfoot,
    restTraffic,
    stepTraffic,
    stepOmens,
    stepAskers,
    stepGossips,
    stepGuest,
    stepThings,
    stepWindows,
  } = kit;

  /* shutters stir when somebody comes into the gap beside them, open once, and stay shut after */
  const stepDoors = () => {
    const { lead, warn, swing, open } = TUNE.shutter;
    for (const d of S.doors) {
      if (d.done) continue;
      if (d.since === null) {
        const car = S.cars.find((c) => c.id === d.car);
        /* no car, no gap: a towed car takes the trap with it */
        if (car && car.state === 'solid' && Math.abs(d.x - G.x - W.ox) - W.hx < W.v * lead && G.z < car.z) d.since = G.t;
        continue;
      }
      const u = G.t - d.since - warn,
        was = d.open;
      d.warn = u < 0;
      d.open = u < 0 ? 0 : u < swing ? u / swing : u < swing + open ? 1 : Math.max(0, 1 - (u - swing - open) / (swing * 2));
      if (was === 0 && d.open > 0) say('door', { x: d.x });
      if (u > swing * 3 + open) d.done = true;
    }
  };
  /* through somebody's living room */
  const stepInside = (dt) => {
    const h = G.inside;
    h.t += dt;
    const k = Math.min(1, h.t / TUNE.visit);
    G.x = h.from + (h.to - h.from) * k;
    G.z = -1.3;
    G.gap = null;
    feel(-idle * dt);
    if (!G.cliff) stepTraffic(dt);
    if (k >= 1) {
      G.inside = null;
      G.safe = { x: G.x, z: G.z };
      soothe(TUNE.gain.visit);
      say('leave', { half: (h.x1 - h.x0) / 2 });
    }
  };
  const finish = () => {
    if (G.x + W.ox > S.shopX - 0.5 && !G.onRoad) {
      G.over = 'win';
      say('win');
    } else if (G.patience <= 0) {
      G.over = 'snap';
      say('snap');
    } else if (G.left <= 0) {
      G.over = 'closed';
      say('closed');
    }
  };

  G.step = (inp, dt) => {
    if (G.over) return;
    dt = dt || TUNE.dt;
    G.t += dt;
    if (G.untimed) G.unhurried = true;
    /* while a sign comes down, the clock and your patience wait */
    if (G.show > 0) G.show = Math.max(0, G.show - dt);
    else if (!G.untimed && !G.chat?.guest) G.left = Math.max(0, G.left - dt);
    if (G.lock > 0) G.lock = Math.max(0, G.lock - dt);
    restWalking(dt);
    restTraffic(dt);
    G.charge = Math.min(100, G.charge + (W.vip ? TUNE.charge.vip : TUNE.charge.others) * dt);
    stepDoors();
    if (G.inside) stepInside(dt);
    else {
      walk(inp, dt);
      look();
      stepGuest(dt);
      /* while the critic has you, the rest of the street waits */
      const held = !!G.chat?.guest;
      if (!held) {
        stepOmens();
        stepAskers(dt);
        stepGossips(dt);
        stepWindows();
      }
      stepThings();
      /* on a zebra crossing you are where you should be: only the honking wears you down */
      const crossing = !G.cliff && crossingUnderfoot() !== undefined;
      if (!crossing && !held) feel(-idle * dt);
      if (G.onRoad && !crossing) {
        G.roadTime += dt;
        feel(-TUNE.drain.road * (W.roadCost || 1) * dt);
      }
      /* the road: traffic, or an abyss */
      if (G.cliff) {
        G.traffic.length = 0;
        stepPlank(dt);
      } else {
        newPlank();
        stepTraffic(dt);
      }
    }
    stepPhone(dt);
    finish();
  };
  /* what the pictures, the buttons and the tests may ask */
  const { solids, wallAt, edge, clear, near, house, can, act, answer, plankLeft } = kit;
  Object.assign(G, { solids, wallAt, edge, clear, near, house, can, act, answer, plankLeft });
  G.take = () => {
    const e = G.ev;
    G.ev = [];
    return e;
  };
  G.setCliff = (v) => {
    if (v && !G.cliff) say('cliff');
    G.cliff = !!v;
    newPlank();
  };
  /* a still picture, for the title screen */
  if (opts.frozenAt) Object.assign(G, opts.frozenAt, { over: 'title' });
  G.score = () => {
    const s = TUNE.score,
      won = G.over === 'win';
    return Math.max(
      0,
      Math.round(
        (won ? s.win : 0) +
          /* without a clock there is no time to save */
          (won && !G.unhurried ? G.left * s.secondLeft : 0) +
          Math.max(0, G.x) * s.meter +
          (won ? G.ideas * s.idea : 0) +
          G.crowns * s.crown +
          G.bonus +
          G.patience * s.patience +
          (G.narrow ? Math.max(0, s.narrowFrom - G.narrow) * s.narrowCm : 0) -
          G.roadTime * s.roadSecond -
          G.bills * s.bill,
      ),
    );
  };
  return G;
}
