/* Joins the parts: the rules on one side; pictures, sound and words on the other.
   Read this first. Each step, the rules move on and report events, and everyone else reacts to them. */
import { create } from './rules/game.js';
import { buildStreet } from './rules/street.js';
import { CAMERAS } from './content/cameras.js';
import { OPENINGS } from './content/openings.js';
import { PROPS } from './content/props.js';
import { RELEASE } from './content/release.js';
import { createStage } from './view/stage.js';
import { $, all, store, press } from './ui/dom.js';
import { keepForOffline } from './ui/offline.js';
import { i18n } from './ui/i18n.js';
import { createHud, ACTIONS } from './ui/hud.js';
import { createInput } from './ui/input.js';
import { createNarrator } from './ui/narrator.js';
import { createScreens, show, showing } from './ui/screens.js';
import { createShare } from './ui/share.js';
import { Sound } from './ui/sound.js';
import { createSpecials } from './ui/specials.js';

const STEP = 1 / 60; /* the rules always move in steps of this many seconds */
const PAUSE_BEFORE_END = { win: 2300, snap: 2300, closed: 700 };
/* the title street is written down, so that it never changes when new blocks are added */
const TITLE = { seed: 15, plan: ['full', 'flowers', 'sign', 'doors', 'doors', 'posts', 'lot', 'pinch', 'pair', 'half', 'full', 'sign'] };

const canvas = $('view');
const saved = (key, otherwise) => (store.get(key) === null ? otherwise : store.get(key) === '1');
const settings = {
  steady: saved('steady', false),
  untimed: saved('untimed', false),
  calm: saved('calm', matchMedia('(prefers-reduced-motion: reduce)').matches),
};
let goal = RELEASE.errands.includes(store.get('goal')) ? store.get('goal') : RELEASE.errands[0];
let view = Object.keys(CAMERAS)[0],
  cliff = false;
let stage = null,
  world = null,
  G = null,
  walk = null,
  paused = false,
  spare = 0,
  last = 0;
if (store.get('sound') === '0') Sound.set(false);
else if (store.get('sound') === '1') Sound.insist();

/* ---- the parts ---- */
const walking = () => showing() === 'play' && !paused;
const narrator = createNarrator();
const hud = createHud({ onAction: act, onPowerReady: narrator.powerReady });
const specials = createSpecials();
const share = createShare(canvas, () => G);
const screens = createScreens({
  goal: () => goal,
  onGoal(id) {
    goal = id;
    store.set('goal', id);
  },
  onChoose: (who) => begin(who, newSeed()),
  onList: () => specials.translate(),
});
const input = createInput({
  canvas,
  active: walking,
  keys: {
    ...Object.fromEntries(
      ACTIONS.flatMap((name, i) => [
        ['Digit' + (i + 1), () => act(name)],
        ['Numpad' + (i + 1), () => act(name)],
      ]),
    ),
    KeyV: nextView,
    KeyC: () => setCliff(!cliff),
    KeyM: () => setSound(!Sound.on),
    KeyP: pause,
    Escape: pause,
  },
});

/* ---- a walk ---- */
const newSeed = () => 1 + Math.floor(Math.random() * 99990);
/* let the loading message appear before the heavy work starts */
const afterPaint = (f) => requestAnimationFrame(() => setTimeout(f, 30));

function load(who, options) {
  G = create({ who, steady: settings.steady, untimed: settings.untimed, ...options });
  world = stage.load({ street: G.S, who, words: i18n.words.world, lang: i18n.lang, calm: settings.calm });
}

/* errand: for the console and the tests, which also walk the streets that are not in this release */
function begin(who, seed, errand = goal) {
  walk = { who, seed };
  paused = false;
  i18n.walker = who;
  translate();
  show('load');
  Sound.wake();
  afterPaint(() => {
    load(who, { seed, goal: errand });
    cliff &&= !G.S.noParking;
    world.setView(view);
    setCliff(cliff);
    show('play');
    /* once the first picture is up, which can take a moment */
    afterPaint(() => Sound.hello());
    canvas.focus();
    input.clear();
    share.forget();
    spare = 0;
    last = performance.now();
    narrator.start(G);
    specials.clear();
    hud.start(G);
  });
}

/* the opening scene is arranged for a wide or for an upright window */
const isWide = () => innerWidth > innerHeight;
let titleWide = null,
  opening = Number(store.get('opening') || 0) % OPENINGS.length;

/* again: the same opening as a moment ago, because only the window or the language changed */
function title(again) {
  if (!again && titleWide !== null) opening = (opening + 1) % OPENINGS.length;
  /* the next visit starts with the next one */
  store.set('opening', String((opening + 1) % OPENINGS.length));
  walk = null;
  paused = false;
  i18n.walker = null;
  translate();
  Sound.stop();
  show('load');
  afterPaint(() => {
    const street = buildStreet(TITLE.seed, 'school', TITLE.plan),
      /* everything is placed from here: the middle of the first wall */
      { x: middle } = street.cars[0],
      at = (dx, y, z) => [middle + dx, y, z],
      wide = (titleWide = isWide());
    const scene = OPENINGS[opening],
      poster = scene.poster && scene.poster[wide ? 'wide' : 'tall'],
      shot = scene[wide ? 'wide' : 'tall'];
    /* nothing else to read, and no wires in the way */
    Object.assign(street, {
      boards: [],
      cars: [],
      signs: [],
      doors: [],
      bays: [],
      pastries: [],
      omens: [],
      things: [],
      windows: [],
      askers: [],
      gossips: [],
    });
    for (const { k, x, ...more } of scene.omens) {
      if (k === 'ladder') street.posts.push({ k, x: middle + x, z: -1.15, ...PROPS.ladder });
      else street.omens.push({ id: -1, k, x: middle + x, ...more });
    }
    street.poles = null;
    street.poster = poster ? { ...poster, x: middle + poster.x } : null;
    street.farBoards = false;
    load('walker', { street, frozenAt: { x: middle + scene.walker.x, z: scene.walker.z } });
    world.setFixed({ p: at(...shot.p), t: at(...shot.t), f: shot.f });
    world.face(scene.face);
    show('title');
    $('bPlay').focus({ preventScroll: true });
    /* only now, so that saving the game does not slow down its start */
    keepForOffline();
  });
}

function finish(done) {
  if (done !== G || showing() !== 'play') return; /* a new walk has started meanwhile */
  Sound.stop();
  screens.end(G);
}

/* ---- what the player can do ---- */
function act(name) {
  if (!walking()) return;
  if (G.chat) {
    if (name === 'crown' || name === 'power') G.answer(name === 'crown' ? 'nod' : 'back');
    hud.update(G, true);
    canvas.focus({ preventScroll: true });
    return;
  }
  if (name === 'crown' && G.can().enter) name = 'enter';
  else if (G.S.noParking) return;
  if (G.act(name)) {
    hud.update(G, true);
    canvas.focus({ preventScroll: true });
  }
}
function nextView() {
  const names = Object.keys(CAMERAS);
  view = names[(names.indexOf(view) + 1) % names.length];
  world.setView(view);
  $('bView').textContent = i18n.words.views[view];
}
function setCliff(on) {
  if (G.S.noParking) return;
  cliff = on;
  world.setCliff(on);
  G.setCliff(on);
  $('bCliff').setAttribute('aria-pressed', String(on));
}
/* browsers start silent, and phones fall silent again after a call or another app: any tap brings the sound back */
for (const type of ['pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(type, () => walk && Sound.wake(), { capture: true, passive: true });
function setSound(on) {
  Sound.set(on);
  store.set('sound', on ? '1' : '0');
  $('bSound').setAttribute('aria-pressed', String(on));
}
function pause() {
  if (!walking() || G.over) return;
  paused = true;
  input.clear();
  Sound.stop();
  $('oSteady').checked = settings.steady;
  $('oCalm').checked = settings.calm;
  $('oUntimed').checked = settings.untimed;
  $('dPause').showModal();
}
function translate() {
  screens.translate();
  specials.translate();
  hud.translate();
  $('bView').textContent = i18n.words.views[view];
}

/* ---- buttons ---- */
const click = (id, f) => {
  $(id).onclick = f;
};
const backToWalk = (f) => () => {
  f();
  canvas.focus();
};
click('bPlay', () => {
  Sound.wake();
  screens.choose();
});
click('bBack', () => (walk ? title() : titleWide !== isWide() ? title(true) : show('title')));
click('bHow', () => $('dHow').showModal());
click('bLang', () => {
  i18n.next();
  translate();
  title(true);
});
press($('bView'), backToWalk(nextView));
press(
  $('bCliff'),
  backToWalk(() => setCliff(!cliff)),
);
press(
  $('bSound'),
  backToWalk(() => setSound(!Sound.on)),
);
press($('bPause'), pause);
click('bResume', () => $('dPause').close());
click('bRestart', () => {
  $('dPause').close();
  begin(walk.who, walk.seed);
});
click('bSwap', () => {
  $('dPause').close();
  screens.choose();
});
click('bQuit', () => {
  $('dPause').close();
  title();
});
click('bAgain', () => begin(walk.who, newSeed()));
click('bSame', () => begin(walk.who, walk.seed));
click('bWho', screens.choose);
all('[data-close]').forEach((button) => {
  button.onclick = () => button.closest('dialog').close();
});
$('oSteady').onchange = (e) => {
  settings.steady = G.steady = e.target.checked;
  store.set('steady', settings.steady ? '1' : '0');
};
$('oUntimed').onchange = (e) => {
  settings.untimed = G.untimed = e.target.checked;
  store.set('untimed', settings.untimed ? '1' : '0');
};
$('oCalm').onchange = (e) => {
  settings.calm = e.target.checked;
  world.setCalm(settings.calm);
  store.set('calm', settings.calm ? '1' : '0');
};
$('dPause').addEventListener('close', () => {
  paused = false;
  if (G.phone && G.phone.asked === undefined && showing() === 'play') Sound.hold();
  last = performance.now();
  if (showing() === 'play') canvas.focus();
});
$('bSound').setAttribute('aria-pressed', String(Sound.on));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

/* ---- the picture fills the window, in chunky pixels ---- */
function fitCanvas() {
  const w = innerWidth,
    h = innerHeight,
    pixel = Math.max(1, Math.round(Math.min(h / 400, Math.max(w, h * 1.2) / 560)));
  const size = { w: Math.ceil(w / pixel), h: Math.ceil(h / pixel) };
  canvas.style.width = size.w * pixel + 'px';
  canvas.style.height = size.h * pixel + 'px';
  return size;
}
let resizing = 0;
addEventListener('resize', () => {
  clearTimeout(resizing);
  resizing = setTimeout(() => {
    if (!stage) return;
    const size = fitCanvas();
    stage.resize(size.w, size.h);
    if (world) world.cut();
    /* somebody turned the tablet, or opened a panel next to the game */
    if (showing() === 'title' && titleWide !== isWide()) title(true);
  }, 120);
});

/* ---- the loop: rules at a steady 60 steps a second, pictures whenever the screen is ready ---- */
function deliver(events) {
  /* a broken picture must never stop the game */
  try {
    world.play(events);
  } catch (error) {
    console.error(error);
  }
  narrator.hear(events);
  for (const e of events) {
    Sound.play(e.t, e);
    if (e.t === 'special') specials.meet(e.k);
    if (PAUSE_BEFORE_END[e.t]) setTimeout(finish, PAUSE_BEFORE_END[e.t], G);
  }
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, Math.max(0, (t - last) / 1000));
  last = t;
  if (!world || showing() === 'load') return;
  if (walking()) {
    const from = G.x + G.z;
    for (spare += dt; spare >= STEP; spare -= STEP) G.step(input.direction(view), STEP);
    if (G.moving && !G.inside && !G.lock) Sound.walk(Math.min(0.4, Math.abs(G.x + G.z - from)), G.W.wheels);
    const events = G.take();
    if (events.length) deliver(events);
    hud.update(G);
    narrator.tick(dt);
    specials.tick(dt);
  }
  if (!paused) world.sync(G, dt);
  world.frame(dt);
}

async function boot() {
  translate();
  /* the share picture needs the fonts, but the game does not wait long for them */
  await Promise.race([
    Promise.allSettled([document.fonts.load('700 20px Barlow'), document.fonts.load('20px Archivo')]),
    new Promise((done) => setTimeout(done, 1500)),
  ]);
  try {
    stage = createStage(window.THREE, canvas, fitCanvas());
  } catch (error) {
    console.error(error);
    $('load').firstElementChild.textContent = i18n.words.nogl;
    return;
  }
  title();
  requestAnimationFrame(loop);
}
/* for the browser console: Game.G is the running game */
window.Game = {
  get G() {
    return G;
  },
  get world() {
    return world;
  },
  begin,
  act,
  nextView,
  setCliff,
};
boot();
