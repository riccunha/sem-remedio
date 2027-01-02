/* Builds a street: the same number always gives the same street.
   x runs along the street, z across it: z < 0 is sidewalk, z = 0 is the edge of the curb, z > 0 is road. */
import { TUNE, CAR, PICKUP, SIGN } from './tune.js';
import { BLOCKS, OFTEN } from '../content/blocks.js';
import { PROPS } from '../content/props.js';
import { ERRANDS } from '../content/errands.js';
import { LOADS } from '../content/loads.js';
import { SHIELDS, THINGS, TREATS } from '../content/things.js';

export const dice = (seed) => {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) r();
  return r;
};

/* plan: an optional list of block names, for a street that never changes (the title screen) */
export function buildStreet(seed, goal = 'bakery', plan = null) {
  const S = {
    seed,
    goal,
    segs: [],
    cars: [],
    signs: [],
    ends: [],
    posts: [],
    doors: [],
    pastries: [],
    things: [],
    windows: [],
    omens: [],
    askers: [],
    gossips: [],
    ramps: [],
    crossings: [],
    bays: [],
    boards: [],
    guest: null,
    poles: [],
    stone: null,
    shopX: 0,
    end: 0,
  };
  const shuffle = dice(seed * 7919 + 13),
    errand = ERRANDS[goal];
  if (!errand) throw new Error('No such errand: ' + goal);
  if (errand.noParking) S.noParking = true;
  let id = 1,
    wide = false;
  /* what a block may do. Each place in the row has dice of its own, so changing one block leaves the others alone */
  const b = {
    x: -14,
    r: shuffle,
    seg(k, w, z = TUNE.wall) {
      const s = { k, x0: b.x, x1: b.x + w, z, v: Math.floor(b.r() * 1e6) };
      S.segs.push(s);
      b.x += w;
      return s;
    },
    plain: () => (b.r() < 0.5 ? 'house' : b.r() < 0.55 ? 'wall' : 'hedge'),
    car(x, z, more) {
      S.cars.push({ id: id++, x, z, tilt: false, state: 'solid', crowned: false, style: Math.floor(b.r() * 8), ...more });
    },
    /* cars. legal: in a painted space.  kind: a special one, with its own words.
       across: parked across the sidewalk. edge: how far out it reaches. turn: 1 nose to the road, -1 tail to the road */
    across(x, edge, turn, more) {
      b.car(x, edge - CAR.hx, { hx: CAR.hz, hz: CAR.hx, turn, ...more });
    },
    /* the same, but too long for its space */
    pickupAcross(x, edge) {
      b.across(x, edge, -1, { z: edge - PICKUP.hx, hx: PICKUP.hz, hz: PICKUP.hx, kind: 'big' });
    },
    prop(k, x, z, more) {
      S.posts.push({ x, z, hx: PROPS[k].hx, hz: PROPS[k].hz, k, ...more });
    },
    sign(x) {
      S.signs.push({ id: id++, x, ...SIGN, big: true, state: 'solid' });
    },
    pastry(x, z) {
      S.pastries.push({ id: id++, x, z, got: false });
    },
    /* a superstition: k is 'salt' or 'cat'. A ladder is also something solid, so it has its own */
    omen(k, x, z, hx, hz) {
      S.omens.push({ id: id++, k, x, z, hx, hz });
    },
    /* a freeloader. Who gets what they make you carry is decided when the whole street is there */
    asker(x) {
      const all = Object.keys(LOADS).filter((name) => !LOADS[name].special);
      S.askers.push({ id: id++, x, z: TUNE.asker.wall, what: all[Math.floor(b.r() * all.length)], state: 'waits' });
    },
    /* an old lady at her window */
    window(x) {
      S.windows.push({ id: id++, x });
    },
    /* three neighbors, with their middle at x */
    gossips(x) {
      S.gossips.push({ id: id++, x, hx: TUNE.gossip.half });
    },
    /* a ladder against the wall, with its feet at z. The bad luck is between them */
    ladder(x, z) {
      b.prop('ladder', x, z);
      const front = z - PROPS.ladder.hz;
      b.omen('ladder', x, (TUNE.wall + front) / 2, 0.2, (front - TUNE.wall) / 2);
    },
    ramp(x, more) {
      S.ramps.push({ x, hw: 0.85, ...more });
    },
    /* a zebra crossing that arrives at x */
    crossing(x) {
      S.crossings.push(x);
    },
    /* a painted parking space cut into the sidewalk: w long, and `inset` meters of the sidewalk gone */
    inset(x, w = 5, inset = 1.7) {
      S.bays.push({ x, w, inset });
      b.ramp(x, { hw: w / 2 - 0.2, flat: true });
    },
    bay(x) {
      S.bays.push({ x });
    },
    /* the place where the sidewalk stops. reported: the council knows */
    deadEnd(x) {
      S.ends.push({ id: id++, x, z: -1.3, reported: false });
    },
    needsRoom() {
      wide = true;
    },
  };
  if (errand.from && !plan) b.seg(errand.from, 27);
  else {
    b.seg('house', 14);
    b.seg(b.plain(), 5);
  }
  b.ramp(-3);
  const names = [...(errand.blocks || Object.keys(BLOCKS).filter((name) => !['asker', 'gossips', 'window'].includes(name))), ...OFTEN],
    order = plan ? [...plan] : [];
  const mix = (c) => {
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(shuffle() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  const deal = () => mix([...names]);
  /* what is on every street comes among the first, with two others to keep it guessing */
  if (!plan && errand.always) order.push(...mix([...errand.always, ...deal().slice(0, 2)]));
  const stop = (errand.length || TUNE.length) - 14;
  /* what must be on every street, and is not there yet. It still comes when the row is full */
  const owed = plan ? [] : [...(errand.always || [])];
  for (let slot = 0; b.x < stop || owed.length; slot++) {
    if (!order.length) order.push(...deal());
    b.r = dice(seed * 7919 + 101 * (slot + 1));
    wide = false;
    const name = b.x < stop ? order.shift() : owed[0];
    if (owed.includes(name)) owed.splice(owed.indexOf(name), 1);
    BLOCKS[name](b);
    /* some breathing space between blocks, now and then with a billboard */
    const k = b.r();
    if (k < 0.55) {
      const s = b.seg(b.r() < 0.6 ? 'wall' : 'hedge', 4.9);
      if (!S.boards.some((q) => b.x - q.x < 50)) S.boards.push({ x: (s.x0 + s.x1) / 2 });
    } else if (k < 0.8 || wide) b.seg(b.plain(), 3 + b.r() * 2.5);
  }
  b.r = shuffle;
  b.seg(b.plain(), 4);
  const end = b.x;
  const [frontage, door] = errand.front || [8.4, 6.7];
  b.seg('shop', frontage);
  S.shopX = end + door;
  b.ramp(end + 1);
  if (errand.door) errand.door(b, S.shopX);
  for (const [k, w] of [
    ['house', 12],
    ['hedge', 12],
    ['house', 12],
    ['wall', 14],
    ['house', 14],
  ])
    b.seg(k, w);
  S.end = b.x;
  for (let x = 23; x < S.end - 20; x += 36) if (!S.crossings.some((c) => Math.abs(c - x) < 15)) S.crossings.push(x);
  hangWires(S, b);
  placeTakers(S);
  if (S.noParking) {
    placeThings(S, dice(seed * 313 + 7));
    if (!plan) placeGuest(S, dice(seed * 131 + 17));
  }
  /* the stone is only there for the poem about the car */
  if (!S.noParking) S.stone = placeStone(S, dice(seed * 101 + 5));
  hangShutters(S);
  return S;
}

/* a window shutter wherever a parked car leaves a narrow way beside a house. `car`: which one */
function hangShutters(S) {
  const [low, high] = TUNE.shutter.gap;
  for (const car of S.cars) {
    if (car.turn) continue;
    const half = car.hz || CAR.hz,
      gap = car.z - half - TUNE.wall;
    if (gap < low || gap > high) continue;
    if (!S.segs.some((q) => q.k === 'house' && !q.garage && q.x0 < car.x - 1 && q.x1 > car.x + 1)) continue;
    S.doors.push({ x: car.x, z: TUNE.wall, reach: TUNE.shutter.reach, hx: 0.12, car: car.id, open: 0, since: null, done: false });
  }
}

/* overhead wires hang from poles that stand where they do the least harm */
function hangWires(S, b) {
  const near = (list, x, d) => list.some((q) => Math.abs(q.x - x) < d);
  const taken = (x) =>
    near(S.cars, x, 3.6) ||
    near(S.signs, x, 2.2) ||
    near(
      S.posts.filter((q) => !PROPS[q.k].byWall),
      x,
      2.7,
    ) ||
    near(S.ramps, x, 1.3) ||
    near(S.omens, x, 1.6) ||
    near(S.askers, x, 1.6) ||
    near(S.gossips, x, 2.4) ||
    near(S.windows, x, 1.8) ||
    S.segs.some((q) => q.z > -2.5 && x > q.x0 - 1.6 && x < q.x1 + 1.6);
  for (let x = -10; x < S.end; x += 19)
    for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5])
      if (!taken(x + d)) {
        S.poles.push(x + d);
        b.prop('pole2', x + d, -0.36);
        break;
      }
}

/* is there open sidewalk here, with nothing and nobody else around? taken: places already given away */
function roomy(S, x, taken = []) {
  return (
    S.segs.every((q) => q.z < -2.5 || x < q.x0 - 1.5 || x > q.x1 + 1.5) &&
    [S.cars, S.signs, S.posts, S.pastries, S.omens, S.boards].every((list) =>
      list.every((q) => Math.abs(q.x - x) > (q.hx || (list === S.cars ? CAR.hx : list === S.boards ? 1.6 : 0)) + 1),
    ) &&
    /* the next freeloader does not see you coming while you are busy here */
    S.askers.every((q) => q.x < x - 2 || q.x > x + TUNE.asker.sees + 1) &&
    S.gossips.every((q) => Math.abs(q.x - x) > 3.2) &&
    S.windows.every((q) => Math.abs(q.x - x) > 2.8) &&
    taken.every((q) => Math.abs(q - x) > 3)
  );
}

/* somebody to take each load, some houses on, with nothing else around. No place, no freeloader */
function placeTakers(S) {
  const [least, most] = TUNE.asker.far,
    taken = [];
  S.askers = S.askers.filter((a) => {
    for (let x = a.x + least; x < Math.min(a.x + most, S.shopX - 8); x += 0.5)
      if (roomy(S, x, taken)) {
        taken.push((a.to = x));
        return true;
      }
    return false;
  });
}

/* what there is to find on the way to school. First in the tempting places, where a bakery street has pastries: under a
   ladder, under a window, on a ledge. Then in the longest gaps between those */
function placeThings(S, r) {
  const T = TUNE.things,
    mix = (list) => {
      const c = [...list];
      for (let i = c.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [c[i], c[j]] = [c[j], c[i]];
      }
      return c;
    };
  const ideas = Array.from({ length: T.ideas }, () => (r() < 0.5 ? 'lamp' : 'book')),
    all = mix([...ideas, ...Array(T.bolas).fill('bola'), ...mix(TREATS).slice(0, T.treats), ...mix(SHIELDS).slice(0, T.shields)]),
    spots = mix(S.pastries).slice(0, all.length),
    people = S.askers.map((a) => a.to),
    lanes = [-1.9, -0.8, -1.4];
  S.pastries = [];
  while (spots.length < all.length) {
    let best = null,
      most = 2.5;
    for (let x = 8; x < S.shopX - 8; x += 0.5) {
      const gap = Math.min(...spots.map((i) => Math.abs(i.x - x)), x);
      if (gap > most && roomy(S, x) && people.every((q) => Math.abs(q - x) > 1.2)) {
        most = gap;
        best = x;
      }
    }
    if (best === null) break;
    spots.push({ x: best, z: lanes[spots.length % 3] });
  }
  /* ideas first, so that a street without room for everything still has those */
  const ranked = [...all.filter((what) => THINGS[what].idea), ...all.filter((what) => !THINGS[what].idea)].slice(0, spots.length);
  S.things = mix(ranked).map((what, i) => ({ id: 9000 + i, x: spots[i].x, z: spots[i].z, what, got: false }));
}

/* on some streets, one of the two special characters. Who they are and what they do is in guests.js */
function placeGuest(S, r) {
  const T = TUNE.guest,
    luck = r() * T.rare,
    near = (list, x, d) => list.some((q) => Math.abs(q.x - x) < d),
    free = (x) => !near(S.things, x, 1.6) && !near(S.posts, x, 1.4) && !S.askers.some((a) => Math.abs(a.to - x) < 2);
  if (luck < 1) {
    /* next to the first neighbors, just before you get to them */
    for (const g of S.gossips)
      for (let d = 3.9; d <= 4.6; d += 0.1)
        if (!S.guest && free(g.x - d) && S.segs.some((q) => q.k === 'house' && q.x0 < g.x - d - 0.4 && q.x1 > g.x))
          S.guest = { k: 'critic', x: g.x - d, gossips: g.id, mood: 'selfie', n: 0, t: 0 };
  } else if (luck < 2) {
    const stops = [];
    for (let x = 16; x < S.shopX - 14 && stops.length < 3; x += 0.5)
      if (roomy(S, x) && free(x) && (!stops.length || x - stops[stops.length - 1] >= T.apart)) stops.push(x);
    if (stops.length === 3) S.guest = { k: 'diva', x: stops.shift(), stops, mood: 'waits', faints: 0, hid: 0 };
  }
}

/* one small stone in the middle of the way, with nothing else around it. It stops nobody. It comes early, before
   most of the cars, because the poem about the car only makes sense after the one about the stone */
function placeStone(S, r) {
  const free = [];
  for (let x = 11; x < S.shopX - 14; x += 0.5)
    if (
      S.segs.every((q) => q.z < -2.5 || x < q.x0 - 2 || x > q.x1 + 2) &&
      [S.cars, S.signs, S.posts, S.pastries, S.omens].every((list) =>
        list.every((q) => Math.abs(q.x - x) > (q.hx || (list === S.cars ? CAR.hx : 0)) + 1.6),
      ) &&
      S.bays.every((q) => Math.abs(q.x - x) > 4)
    )
      free.push(x);
  const early = free.filter((x) => x < free[0] + 6);
  return early.length ? { x: early[Math.floor(r() * early.length)], z: -1.25 } : null;
}
