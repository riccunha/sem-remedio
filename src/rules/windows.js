/* An old lady at a window, with a bucket. She hears you coming, says so, and empties it on whoever is under her.
   Keep to the curb, or let it rain. Needs from the rules kit: G, S, W, say, hurt, endStreak, box, shielded. */
import { TUNE } from './tune.js';
import { hit } from './space.js';

export function createWindows({ G, S, W, say, hurt, endStreak, box, shielded }) {
  const T = TUNE.window;
  const stepWindows = () => {
    const me = box(G.x, G.z);
    for (const w of S.windows) {
      const ahead = w.x - T.half - me.x - me.hx;
      if (w.since === undefined) {
        if (ahead < 0 || ahead > W.v * T.lead) continue;
        w.since = G.t;
        say('window', { id: w.id });
      }
      const u = G.t - w.since;
      /* out: how far she leans out, from 0 to 1. wet: the water is coming down */
      w.out = Math.max(0, Math.min(1, u / 0.35, (T.warn + T.pours + 0.8 - u) / 0.35));
      w.wet = u > T.warn && u < T.warn + T.pours;
      if (!w.wet || w.hit || G.onRoad) continue;
      if (hit(me, { x: w.x, z: (TUNE.wall + T.reach) / 2, hx: T.half, hz: (T.reach - TUNE.wall) / 2 })) {
        w.hit = true;
        if (shielded('water')) continue;
        endStreak();
        hurt('window', w.id, T.hurt);
        G.splashes++;
        say('splash', { id: w.id });
      }
    }
  };
  return { stepWindows };
}
