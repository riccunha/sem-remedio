/* Gossips: three neighbors with the whole sidewalk between them. They take turns between watching the street and whispering.
   Walk in while they watch and you stay for the questions. While they whisper they see nobody, so that is the time to
   slip through. The road is always safe. Each group asks once.
   Needs from the rules kit: G, S, say, feel, soothe, streak, endStreak, box. */
import { TUNE } from './tune.js';

export function createGossips({ G, S, say, feel, soothe, streak, endStreak, box }) {
  const T = TUNE.gossip;
  const question = (id) => {
    feel(-T.hurt);
    /* a different one each time, and not the same first one on every street */
    say('question', { id, n: S.seed + G.questions });
    G.questions++;
  };
  /* the questions, one after the other, while you stand there */
  const stepChat = (dt) => {
    const c = G.chat;
    c.t += dt;
    if (c.t < T.each) return;
    c.t = 0;
    if (--c.left > 0) question(c.id);
    else {
      G.chat = null;
      say('released', { id: c.id });
    }
  };
  const stepGossips = (dt) => {
    if (G.chat) stepChat(dt);
    const me = box(G.x, G.z);
    for (const g of S.gossips) {
      if (g.done) continue;
      const ahead = g.x - me.x - me.hx;
      if (g.since === undefined) {
        if (ahead > T.sees) continue;
        g.since = G.t;
        g.mood = 'watch';
        say('gossips', { id: g.id });
      }
      /* watch, whisper, watch... `soon`: they are about to look up again */
      const u = (G.t - g.since) % (T.watch + T.whisper),
        mood = u < T.watch ? 'watch' : 'whisper';
      g.soon = mood === 'whisper' && u > T.watch + T.whisper - T.warn;
      if (mood !== g.mood) {
        g.mood = mood;
        if (mood === 'whisper') say('whisper', { id: g.id });
      }
      const among = !G.onRoad && Math.abs(me.x - g.x) < g.hx + me.hx;
      if (among && mood === 'watch') {
        g.done = true;
        G.vx = G.vz = 0;
        G.lock = Math.max(G.lock, T.each * T.questions);
        G.chat = { id: g.id, left: T.questions, t: 0 };
        endStreak();
        say('caught', { id: g.id });
        question(g.id);
      } else if (among) g.near = true;
      else if (g.near && me.x > g.x) {
        /* out on the other side, and nobody noticed */
        g.done = true;
        if (!G.onRoad) {
          soothe(T.unseen);
          say('sneak', { id: g.id });
          streak();
        }
      } else g.near = false;
    }
  };
  return { stepGossips };
}
