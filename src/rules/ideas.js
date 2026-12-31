/* Ideas: books and lamps on the way. Each one you pick up stays lit. A talk with the neighbors that ends their way puts
   one out, and one that ends your way lights it again. And there is one person on every street who wishes you well.
   Needs from the rules kit: G, S, W, say, soothe, streak. */
import { TUNE } from './tune.js';

export function createIdeas({ G, S, W, say, soothe, streak }) {
  const T = TUNE.ideas;
  /* somebody talked one out of you */
  const dim = () => {
    if (!G.ideas) return;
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
  const stepIdeas = () => {
    for (const i of S.ideas)
      if (!i.got && Math.abs(i.x - G.x - W.ox * 0.5) < W.hx + 0.42 && Math.abs(i.z - G.z) < W.hz + 0.34) {
        i.got = true;
        G.ideas++;
        soothe(T.found);
        say('idea', { id: i.id, what: i.what });
        streak();
      }
    const f = S.friend;
    if (f && !G.cheered && !G.onRoad && Math.abs(f.x - G.x - W.ox) < W.hx + T.near) {
      G.cheered = true;
      soothe(T.cheer);
      say('cheer', { x: f.x });
      relight();
    }
  };
  return { stepIdeas, dim, relight };
}
