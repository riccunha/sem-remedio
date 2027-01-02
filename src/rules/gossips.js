/* Gossips: three neighbors with the whole sidewalk between them. They take turns between watching the street and whispering.
   Walk in while they watch and you stay for two remarks. While they whisper they see nobody, so that is the time to slip
   through. The road is always safe. Each group catches you once.
   There are two answers to a remark. "I know, I know" always works: it is quick, and costs a little patience. "And you?"
   only works at the right moment, and then they have nothing more to say. At the wrong one, you are the rude one.
   If they have the last word, one of your ideas goes out.
   Needs from the rules kit: G, S, W, say, feel, hurt, soothe, streak, endStreak, box, dim, relight, shielded. */
import { TUNE } from './tune.js';

export function createGossips({ G, S, W, say, hurt, soothe, streak, endStreak, box, dim, relight, shielded }) {
  const T = TUNE.gossip,
    /* some are stared at for longer, and some make them cover their ears */
    watch = T.watch * (W.watched || 1),
    sting = (id, n) => hurt('gossip', id, n * (W.stings ?? 1));
  const remark = (c) => {
    /* another one each time, and not the same first one on every street */
    c.n = S.seed + G.questions++;
    c.t = 0;
    c.open = true;
    /* the right moment, as parts of the time there is: never at once, since the remark has to be read first */
    c.from = T.moment.from + (((c.n * 37) % 11) / 10) * T.moment.more;
    c.to = Math.min(0.98, c.from + (G.steady ? T.moment.steady : T.moment.wide) * (W.replies || 1));
    say('question', { id: c.id, n: c.n });
  };
  /* the remark is dealt with. A short silence, and then the next one, or you may go */
  const settle = (c, pause) => {
    c.open = false;
    c.left--;
    c.pause = pause;
  };
  const release = (c, quiet) => {
    G.chat = null;
    G.lock = 0;
    if (quiet) return;
    say('released', { id: c.id });
    dim();
  };
  const rightMoment = (c) => G.untimed || (c.t / T.each >= c.from - 0.03 && c.t / T.each <= c.to + 0.03);
  /* what the two buttons do. True if there was something to answer */
  const answer = (how) => {
    const c = G.chat;
    if (!c || !c.open) return false;
    /* somebody with answers of her own: see guests.js. Whoever has no words for it can still only nod */
    if (c.reply) return how !== 'nod' && W.mute ? false : c.reply(how);
    /* no words for that, in this language */
    if (how !== 'nod' && W.mute) return false;
    const { id, n } = c;
    if (how === 'nod') {
      sting(id, T.nod);
      say('nod', { id });
      settle(c, 0.35);
    } else if (rightMoment(c)) {
      G.comebacks++;
      S.gossips.find((g) => g.id === id).silenced = true;
      soothe(T.comeback);
      say('comeback', { id, n });
      streak();
      relight();
      release(c, true);
    } else {
      sting(id, T.rude);
      say('rude', { id });
      settle(c, 1.4);
    }
    return true;
  };
  const stepChat = (dt) => {
    const c = G.chat;
    G.lock = Math.max(G.lock, 0.1);
    if (c.open) {
      /* without a clock, they wait for you */
      if (!G.untimed) c.t += dt;
      if (c.t < T.each) return;
      sting(c.id, T.silent);
      settle(c, 0.2);
    } else {
      c.pause -= dt;
      if (c.pause > 0) return;
      if (c.left > 0) remark(c);
      else release(c);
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
        /* next to the critic, the neighbors are about to have something else on their minds */
        if (S.guest?.gossips !== g.id) say('gossips', { id: g.id });
      }
      /* watch, whisper, watch... `soon`: they are about to look up again */
      const u = (G.t - g.since) % (watch + T.whisper),
        /* busy with somebody else: nobody looks at you. See guests.js */
        mood = u < watch && !g.busy ? 'watch' : 'whisper';
      g.soon = !g.busy && mood === 'whisper' && u > watch + T.whisper - T.warn;
      if (mood !== g.mood) {
        g.mood = mood;
        if (mood === 'whisper' && !g.busy) say('whisper', { id: g.id });
      }
      const among = !G.onRoad && Math.abs(me.x - g.x) < g.hx + me.hx;
      if (among && mood === 'watch') {
        g.done = true;
        /* you cannot hear them */
        if (shielded('gossip')) continue;
        G.vx = G.vz = 0;
        G.lock = Math.max(G.lock, 0.1);
        G.chat = { id: g.id, left: T.questions + (W.asks || 0) + (G.known ? T.told : 0) };
        endStreak();
        say('caught', { id: g.id, known: G.known });
        G.known = false;
        remark(G.chat);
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
  return { stepGossips, answer };
}
