/* Superstitions. None of them stops you: they cost patience, once each, if you walk into the bad luck.
   ladder: walk under it. salt: step in it. cat: it crosses in front of you, and its path is bad luck for a while.
   The road is always safe, at least from this. Needs from the rules kit: G, S, W, say, hurt, endStreak, box, shielded. */
import { TUNE } from './tune.js';
import { hit } from './space.js';

export function createOmens({ G, S, W, say, hurt, endStreak, box, shielded }) {
  const T = TUNE.omen;
  const badLuck = (o) => {
    o.done = true;
    if (shielded('omen')) return;
    endStreak();
    hurt(o.k, o.id, T.hurt[o.k] * (W.omens || 1));
    G.omens++;
    say('omen', { id: o.id, k: o.k, x: o.x });
  };
  const stepOmens = () => {
    const me = box(G.x, G.z);
    for (const o of S.omens) {
      if (o.k === 'cat') {
        /* it sets off when you come close, in time for the quick ones to stop */
        const ahead = o.x - o.hx - me.x - me.hx;
        if (o.since === undefined && ahead > 0 && ahead < T.cat.near + W.v * T.cat.lead) {
          o.since = G.t;
          /* a dog that settles it: the cat leaves in a hurry, and takes its bad luck along */
          if (W.chases) {
            o.done = o.chased = true;
            say('own');
            continue;
          }
          say('cat', { id: o.id, x: o.x });
        }
        if (o.since === undefined || G.t - o.since > T.cat.stays) continue;
      }
      if (!o.done && !G.onRoad && hit(me, o)) badLuck(o);
    }
  };
  return { stepOmens };
}
