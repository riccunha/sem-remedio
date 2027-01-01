/* What you pick up: treats, ideas, and things that take the next blow for you. An idea stays lit until a talk with the
   neighbors ends their way. One that ends your way lights it again.
   Needs from the rules kit: G, S, W, say, soothe, streak. */
import { THINGS } from '../content/things.js';

export function createThings({ G, S, W, say, soothe, streak }) {
  /* they talked one out of you */
  const dim = () => {
    if (!G.ideas || W.aloof) return;
    if (G.kept < (W.keeps || 0)) {
      G.kept++;
      say('own');
      return;
    }
    G.ideas--;
    G.dimmed++;
    say('dim', { left: G.ideas });
  };
  const relight = () => {
    if (!G.dimmed) return;
    G.dimmed--;
    G.ideas++;
    say('relight', { lit: G.ideas });
  };
  /* do you have something against this? Then it is used up, and nothing happens to you */
  const shielded = (against) => {
    const i = G.shields.findIndex((what) => THINGS[what].shield === against);
    if (i < 0) return false;
    const [what] = G.shields.splice(i, 1);
    say('shield', { what });
    return true;
  };
  const stepThings = () => {
    for (const t of S.things)
      if (!t.got && Math.abs(t.x - G.x - W.ox * 0.5) < W.hx + 0.42 && Math.abs(t.z - G.z) < W.hz + 0.34) {
        const { gain, idea, shield } = THINGS[t.what];
        t.got = true;
        G.found++;
        if (idea) G.ideas++;
        if (shield) G.shields.push(t.what);
        soothe(gain);
        say('thing', { id: t.id, what: t.what });
        streak();
      }
  };
  return { stepThings, dim, relight, shielded };
}
