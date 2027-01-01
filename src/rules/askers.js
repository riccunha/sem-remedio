/* Freeloaders. They see you coming, step out from the wall and head for you. If they reach you, you carry something for
   them: slower, and less patient with every step, until you hand it over a few houses on. They are slower than you, so
   draw them to one side and pass on the other. The road is safe, and so are full hands.
   Needs from the rules kit: G, S, W, say, feel, hurt, soothe, streak, endStreak, shielded. */
import { TUNE } from './tune.js';
import { LOADS } from '../content/loads.js';

export function createAskers({ G, S, W, say, feel, hurt, soothe, streak, endStreak, shielded }) {
  /* somebody who cannot say no is seen from further away, and carries gladly */
  const T = { ...TUNE.asker, ...W.willing };
  const toward = (from, to, most) => from + Math.max(-most, Math.min(most, to - from));
  const stepAskers = (dt) => {
    const load = G.load;
    if (load) {
      feel(-T.drain * dt);
      if (!G.onRoad && Math.abs(load.to - G.x - W.ox) < W.hx + T.give) {
        G.load = null;
        G.delivered++;
        S.askers.find((a) => a.id === load.id).state = 'given';
        soothe(T.thanks);
        say('deliver', { id: load.id, what: load.what });
        streak();
      }
    }
    for (const a of S.askers) {
      /* how far they still are in front of your nose. Below zero, you are side by side */
      const ahead = a.x - G.x - W.ox - W.hx;
      if (a.state === 'waits') {
        if (!G.load && ahead > 0 && ahead < T.sees) {
          /* they wanted something, and got something */
          if (G.given < (W.gives || 0)) {
            G.given++;
            a.state = 'done';
            say('own');
            continue;
          }
          /* sorry, you are on the phone */
          if (shielded('asker')) {
            a.state = 'done';
            continue;
          }
          a.state = 'comes';
          say('ask', { id: a.id, what: a.what });
        }
      } else if (a.state === 'comes') {
        const past = G.x + W.ox - W.hx - a.x;
        if (past > T.arm || G.load) {
          a.state = 'done';
          if (!G.load) {
            soothe(T.dodged);
            say('dodge', { id: a.id });
            streak();
          }
        } else if (!G.onRoad) {
          /* once you are nearly side by side it is too late for them to change their mind */
          if (ahead > T.late) a.z = toward(a.z, Math.min(-0.3, G.z), T.speed * dt);
          if (ahead < T.arm && Math.abs(a.z - G.z) < W.hz + T.arm) {
            a.state = 'gave';
            G.load = { id: a.id, what: a.what, to: a.to, slow: LOADS[a.what].slow };
            G.lock = Math.max(G.lock, T.talk);
            G.vx = G.vz = 0;
            endStreak();
            hurt('asker', a.id, T.hurt);
            say('load', { id: a.id, what: a.what });
          }
        }
      } else a.z = toward(a.z, T.wall, T.speed * dt);
    }
  };
  return { stepAskers };
}
