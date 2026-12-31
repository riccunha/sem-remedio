/* The numbers that decide how the game feels. Distances in meters, times in seconds, patience from 0 to 100. */
export const TUNE = {
  start: 70,
  time: 180,
  length: 128,
  wall: -2.6,
  /* a window shutter beside a parked car. reach: how far it swings out. gap: the car-to-wall distances that get one.
     lead: it stirs when your body is this many seconds of walking away, so the quick ones do not slip past. warn, open, swing: seconds */
  shutter: { reach: 0.5, gap: [0.55, 1.25], lead: 0.6, warn: 0.45, swing: 0.2, open: 2 },
  dt: 1 / 60,
  drain: { idle: 0.25, road: 3, phone: 0.6 },
  hurt: { bump: 2, door: 5, traffic: 16, fall: 14, curb: 1, honk: 2 },
  gain: { crown: 6, kingInUniform: 10, visit: 8, towed: 12, power: 14, favor: 12, pastry: 9, squeeze: 3, stone: 3 },
  /* power, in points a second */
  charge: { vip: 9, others: 0.6, start: 60, vipStart: 100, scratch: 25 },
  chargePerCrown: 34,
  reach: 2.4,
  police: [0.6, 0.35, 0.15],
  /* called about their own car, they take it away this often */
  policeOwnCar: 0.6,
  /* how often a call they will not come to gets the garage question, and seconds for each of its three lines */
  garageAsk: 0.5,
  garageLine: 1.3,
  ring: 2.1,
  lock: { crown: 1.0, favor: 3.9, sign: 3.4, police: 3.0 },
  visit: 3.0,
  bill: 8,
  lane: [
    { z: 1.75, dir: -1 },
    { z: 5.2, dir: 1 },
  ],
  trafficSpeed: 9.5,
  /* drivers, in meters a second, each second */
  brake: 14,
  /* a driver waiting for you honks after this many seconds, and again after as many */
  temper: 4,
  /* slower than this, in meters a second, a car is only in the way. From here up it hits you */
  harmless: 1.5,
  /* how long a stopped driver takes to notice that the crossing is free */
  react: 0.7,
  pickUp: 6,
  /* a zebra crossing is this far each way from its middle */
  crossing: 1.5,
  /* a car parked this close before a crossing hides whoever is shorter than seenOver, in meters.
     0: drivers always see you. Infinity: a parked car hides everybody */
  blind: 5,
  seenOver: 1.5,
  /* superstitions. hurt: patience, once each. cat: it sets off when you are `near` meters away, plus `lead` seconds of walking.
     It takes `runs` seconds to cross the street, and its path is bad luck until `stays` seconds after it set off */
  omen: { hurt: { ladder: 7, salt: 5, cat: 9 }, cat: { near: 0.8, lead: 1.2, runs: 3.2, stays: 4 } },
  /* freeloaders. sees: from how far, in meters. speed: meters a second. late: closer than this they stop turning. arm: how close they must get. wall: where they stand.
     talk: seconds you stand there listening. hurt: patience for that. drain: patience a second while you carry it.
     far: how many meters on it has to go, at least and at most. give: how close is close enough to hand it over */
  asker: { sees: 4.2, speed: 0.9, late: 0.5, arm: 0.25, wall: -2.3, talk: 1.5, hurt: 3, drain: 1, thanks: 5, dodged: 3, far: [12, 26], give: 0.5 },
  /* gossips. sees: they start this many meters before you arrive. watch, whisper: seconds of each, in turns.
     warn: the last seconds of whispering, when they are about to look up. half: how far their circle goes each way.
     unseen: patience back for slipping through. questions: how many remarks, and `each`: seconds to answer one.
     nod, silent, rude: patience for agreeing, for saying nothing, and for answering back at the wrong moment.
     comeback: patience back for the right one. moment: when that is, in parts of the time: it starts at `from` plus up to
     `more`, and is this `wide`, or this wide with steady hands */
  gossip: {
    sees: 9,
    watch: 2.8,
    whisper: 3.4,
    warn: 0.8,
    half: 0.9,
    unseen: 4,
    questions: 2,
    each: 3.6,
    nod: 3,
    silent: 4,
    rude: 6,
    comeback: 6,
    moment: { from: 0.42, more: 0.28, wide: 0.2, steady: 0.3 },
  },
  /* ideas. found, cheer: patience for picking one up, and for a kind word. near: how close the kind word is said, in meters.
     many: at least this many on every street, `apart` meters from each other */
  ideas: { found: 8, cheer: 12, near: 1.2, many: 6, apart: 9 },
  /* the first obstacle of each kind costs this much of its price: you had no way to know */
  firstTime: 0.5,
  /* a hit this soon after a driver could not see you, in seconds, is put down to the parked car */
  lateSight: 1,
  /* good things in a row, each within so many seconds of the last one, score more and more */
  streak: { within: 9, points: 15 },
  /* seconds between cars: at least, and up to this much more */
  trafficEvery: { least: 2.6, more: 3.2 },
  plank: 2.6,
  /* points. narrowFrom: gaps below this many centimeters count */
  score: { win: 500, idea: 150, secondLeft: 3, meter: 4, crown: 60, patience: 3, narrowFrom: 120, narrowCm: 3, roadSecond: 4, bill: 20 },
  /* where the sidewalk stops: from how far you can report it, and how far before it the sign goes */
  deadEnd: 9.5,
  endSign: 7.1,
};
/* half length and half width of a car */
export const CAR = { hx: 2.05, hz: 0.93 };
/* a pickup, longer and wider than any parking space in town */
export const PICKUP = { hx: 3.1, hz: 1.02 };

/* half length and half width of the council's sign, and where it stands */
export const SIGN = { hx: 0.27, hz: 0.475, z: -1.36 };
