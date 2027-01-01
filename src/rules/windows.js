/* An old lady with her elbows on the sill. She does nothing at all, except look. She sees the whole width of the street but for the strip
   right under her own sill. If she sees you, that costs patience, and the next neighbors down the street already know.
   Needs from the rules kit: G, S, W, say, hurt, soothe, endStreak, box, shielded. */
import { TUNE } from './tune.js';

export function createWindows({ G, S, W, say, hurt, soothe, endStreak, box, shielded }) {
  const T = TUNE.window;
  const stepWindows = () => {
    const me = box(G.x, G.z);
    /* under a sill with somebody at it, you go on tiptoe, bent double */
    G.ducks = false;
    for (const w of S.windows) {
      const ahead = w.x - T.half - me.x - me.hx;
      if (w.since === undefined) {
        if (ahead < 0 || ahead > W.v * T.lead) continue;
        w.since = G.t;
        say('window', { id: w.id });
      }
      const u = G.t - w.since;
      /* out: how far she leans out, from 0 to 1. looks: she has her elbows on the cushion and misses nothing */
      w.out = Math.max(0, Math.min(1, u / 0.5, (T.warn + T.looks + 0.7 - u) / 0.5));
      w.looks = u > T.warn && u < T.warn + T.looks;
      if (w.out > 0.2 && Math.abs(me.x - w.x) < T.half && me.z + me.hz <= T.blind) G.ducks = true;
      if (!w.looks || w.saw) continue;
      if (Math.abs(me.x - w.x) < T.half + me.hx && me.z + me.hz > T.blind) {
        w.saw = true;
        /* she saw somebody. She will wonder all afternoon who it was */
        if (shielded('eyes')) continue;
        /* or she knew at once, and was glad */
        if (W.greeted) {
          soothe(T.greets);
          say('own');
          continue;
        }
        endStreak();
        hurt('window', w.id, T.hurt);
        G.seen++;
        G.known = true;
        say('seen', { id: w.id });
      }
    }
  };
  return { stepWindows };
}
