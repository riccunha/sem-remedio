/* The two special characters, never on the same street. They cost nobody any patience or time: they are there for whoever
   finds them. Where they stand is decided in street.js, and how long everything takes in tune.js.
   The critic stops you and gives you a grade for each thing that is wrong with you. You may answer at any moment. Then it is
   the neighbors' turn, and they forget about you. Whoever takes the road gets a zero in passing.
   The diva needs to be looked at. Ignore her and she faints, and then comes after you, sighing. Turn around and it was not
   her. After a while she runs ahead and starts again. Any neighbors she runs past start arguing with each other.
   Needs from the rules kit: G, S, say, box. */
import { TUNE } from './tune.js';

const THINGS_WRONG = 3;

export function createGuests({ G, S, say, box }) {
  const T = TUNE.guest,
    her = S.guest;
  /* the first time she is near: this is somebody special */
  const meet = () => {
    G.met = her.k;
    say('special', { k: her.k });
  };

  const grade = (mood, who = mood, n = 0) => {
    her.mood = mood;
    her.n = n;
    her.t = 0;
    say('grade', { who, n });
  };
  /* your answer to all that. She has one for each, and it ends the list early */
  const reply = (how) => {
    if (!G.chat.open) return false;
    G.chat.open = false;
    grade(how);
    return true;
  };
  const critic = (me, dt) => {
    const group = S.gossips.find((g) => g.id === her.gossips),
      mood = her.mood;
    her.t += dt;
    if (G.chat?.guest) G.lock = Math.max(G.lock, 0.1);
    if (mood === 'selfie') {
      if (me.x <= her.x - T.sees) return;
      meet();
      grade('looks');
    } else if (mood === 'looks') {
      if (!G.onRoad && !G.chat && !G.inside && me.x > her.x - T.stops) {
        G.vx = G.vz = 0;
        G.lock = Math.max(G.lock, 0.1);
        G.chat = { id: 'critic', guest: true, open: true, t: 0, left: 0, from: 0, to: 1, reply };
        if (!group.done) group.busy = 'hurt';
        grade('you', 'you', 0);
      } else if (me.x > her.x + 0.3) grade('road');
    } else if (mood === 'you') {
      if (her.t < T.each) return;
      if (her.n + 1 < THINGS_WRONG) grade('you', 'you', her.n + 1);
      else grade('asks');
    } else if (mood === 'asks') {
      /* saying nothing is also an answer */
      if (her.t > T.waits && !G.untimed) reply('nod');
    } else if (['nod', 'back', 'road'].includes(mood)) {
      if (her.t < T.answer) return;
      if (!group.done) group.busy = 'hurt';
      grade('them');
    } else if (mood === 'them') {
      /* you may go as soon as they have heard theirs */
      if (G.chat?.guest && her.t > T.shock) G.chat = null;
      if (her.t > T.each) grade('over');
    }
  };

  const act = (mood, does) => {
    her.mood = mood;
    if (does) say('diva', { does, n: her.faints });
  };
  /* she walks where you have walked, so there is always room for her */
  const follow = (me, dt) => {
    const last = her.trail.at(-1);
    if (!last || me.x > last.x + 0.1) her.trail.push({ x: me.x, z: G.z });
    const to = Math.min(me.x - T.behind, her.x + T.hurries * dt);
    her.walks = to > her.x + 0.001;
    if (!her.walks) return;
    her.x = to;
    while (her.trail.length > 1 && her.trail[1].x <= her.x) her.trail.shift();
    if (her.trail[0].x <= her.x) her.z = her.trail[0].z;
  };
  const diva = (me, dt) => {
    const mood = her.mood;
    if (mood === 'waits') {
      if (me.x <= her.x - T.sees) return;
      if (!G.met) meet();
      act('poses', 'pose');
    } else if (mood === 'poses') {
      if (!her.near && !G.onRoad && Math.abs(me.x - her.x) < 0.9 && me.z - me.hz < T.close) {
        her.near = true;
        say('diva', { does: 'near', n: her.faints });
      } else if (me.x - me.hx > her.x + T.passed) {
        her.faints++;
        act('down', 'faint');
      }
    } else if (mood === 'down') {
      if (!her.stops.length || me.x < her.x + T.gone) return;
      her.from = me.x;
      her.z = T.wall;
      her.trail = [];
      act('follows', 'follow');
    } else if (mood === 'follows') {
      if (G.face < 0) {
        her.walks = false;
        act('hides', 'hide');
        her.hid++;
        return;
      }
      follow(me, dt);
      if (me.x < her.from + T.tires) return;
      /* ahead of you again, where there is room to faint */
      while (her.stops.length && her.stops[0] < me.x + 3) her.stops.shift();
      if (!her.stops.length) return;
      her.to = her.stops.shift();
      her.near = her.walks = false;
      act('runs');
    } else if (mood === 'hides') {
      /* the coast is clear */
      if (G.face > 0 && me.x > her.x + T.behind) act('follows');
    } else if (mood === 'runs') {
      her.x = Math.min(her.to, her.x + T.runs * dt);
      for (const g of S.gossips)
        if (!g.busy && !g.done && !G.chat && Math.abs(g.x - her.x) < 0.5) {
          g.busy = 'argue';
          say('diva', { does: 'stir', n: her.faints });
        }
      if (her.x === her.to) her.mood = 'waits';
    }
  };
  const stepGuest = (dt) => {
    if (!her) return;
    const me = box(G.x, G.z);
    if (her.k === 'critic') critic(me, dt);
    else diva(me, dt);
  };
  return { stepGuest };
}
