/* The dry voice at the bottom of the screen. Picks a line for each event, one entry per event name. */
import { $, any, fill } from './dom.js';
import { i18n } from './i18n.js';

/* how many seconds a line stays: long lines take longer to read */
const stay = (text) => Math.max(3, text.length * 0.055);

/* every other remark is about you in particular, if the neighbors have some for you. Answer: the remark, and what the
   one who made it says when you ask it back */
const remark = ({ n }, me, words) => {
  const { question, comeback } = words(),
    own = me().remarks;
  if (own && n % 2 === 0) return own[(n / 2) % own.length];
  const i = own ? (n - 1) / 2 : n;
  return [question[i % question.length], comeback[i % comeback.length]];
};
/* what to say about each event */
export const createLines = ({ words, me, tell, recite, shout, first, onCliff, noParking = () => false }) => ({
  /* the poem, one verse per car, until the poet gives up */
  meet: (e) => recite(words().poem[e.n - 1]),
  /* here is something for the council. Said once for each kind of thing */
  tip: (e) => first('tip' + e.about) && shout(words().tip[e.about]),
  stone: () => recite(words().stone[0]),
  idle: (e) => shout(words().idle[e.why]),
  cliff: () => first('cliff') && tell(words().cliff[0]),
  /* special cars have lines of their own, told in order and then repeated from the last one */
  crown(e) {
    const own = words().crownkind[e.kind];
    shout(own ? own.find((_, i) => i === own.length - 1 || first(e.kind + i)) : fill(any(words().crown), e));
  },
  /* one line, or one for each turn of somebody with more than one power */
  power(e) {
    /* somebody whose power says it all has no line */
    if (!me().after) return;
    const after = [me().after].flat();
    shout(after[e.turn % after.length]);
  },
  favor: (e) => shout(e.by === 'captain' ? words().captain : e.on === 'sign' ? words().cousinsign : words().cousin),
  police: (e) => {
    if (e.garage) return shout(words().policegarage);
    shout(e.vip ? words().policevip : e.self ? words().policeself[Math.min(e.got, 2)] : e.legal ? words().policelegal : words().police[e.got]);
  },
  ticket: (e) =>
    shout(
      e.vip
        ? e.about === 'sign'
          ? words().ticketvip
          : words().ticketvipmind
        : fill(e.id ? any(e.about === 'sign' ? words().ticket : words().ticketmind) : words().ticketnone, e),
    ),
  deadend: (e) => shout(fill(e.vip ? words().deadendvip : any(words().deadend), e)),
  unpainted: (e) => shout(fill(words().unpainted, e)),
  enter: () => shout(any(words().enter)),
  leave: () => shout(me().leave || any(words().leave)),
  step: () => shout(words().step[0]),
  scratch: (e) => shout(words().scratch[e.n > 1 ? 1 : 0]),
  squeezed: (e) => tell(fill(any(words().squeezed), e)),
  pastry: () => first('pastry', 2) && tell(any(words().pastry)),
  /* a line for the exact thing (hydra, bollard...) if there is one, or for its family (post, door, car, sign) */
  bump(e) {
    const key = words()[e.kind] ? e.kind : e.on;
    if (words()[key] && first(key, 2)) tell(words()[key][0]);
  },
  hit: (e) => shout(words()[e.blind ? 'hidhit' : 'hit'][0]),
  fall: () => shout(words().fall[0]),
  curb: () => first('curb', 3) && tell(words().curb[0]),
  cat: () => first('cat', 2) && shout(words().cat[0]),
  omen: (e) => shout(any(words().omen[e.k])),
  thing(e) {
    /* each line once: the second bôla is only a bôla */
    const own = [words().found[e.what]].flat(),
      line = own.find((_, i) => first(e.what + i));
    if (line) tell(line);
  },
  shield: (e) => shout(words().used[e.what]),
  window: () => first('window') && shout(words().window[0]),
  seen: () => shout(any(words().seen)),
  dim: (e) => tell(words().dim[e.left ? 0 : 1]),
  gossips: () => first('gossips') && shout(words().gossips[0]),
  question: (e) => shout(remark(e, me, words)[0]),
  comeback: (e) => shout(remark(e, me, words)[1]),
  own: () => shout(me().own),
  rude: () => shout(any(words().rude)),
  released: () => tell(any(words().released)),
  sneak: () => tell(any(words().sneak)),
  grade: (e) => shout([words().grade[e.who]].flat()[e.n]),
  diva(e) {
    const line = words().diva[e.does];
    /* one line for each faint, and for each time she comes after you. What she does every time, she says once */
    if (e.does === 'pose' || e.does === 'near') first('diva' + e.does) && shout(line);
    else if (e.does === 'hide') shout(line[first('hide') ? 0 : 1]);
    else shout(Array.isArray(line) ? line[e.n - 1] : line);
  },
  load: (e) => shout(words().ask[e.what][0]),
  deliver: (e) => shout(words().ask[e.what][1]),
  dodge: () => tell(any(words().dodge)),
  honk: () => first('honk') && tell(words().honk[0]),
  unseen: () => first('unseen', 2) && tell(words().unseen[0]),
  road: () => first('road') && tell((!onCliff() && !noParking() && me().road) || words().road[0]),
});

/* the lines waiting for their turn. show(text) puts one on the screen, show(null) takes it away */
export function createQueue(show) {
  const KEEP = 2.5; /* a verse is never cut off before this many seconds */
  let queue = [],
    now = null,
    shown = 0;
  return {
    clear() {
      queue = [];
      now = null;
      show(null);
    },
    /* tell: wait your turn */
    tell(text) {
      if (text && queue.length < 2) queue.push({ text, for: stay(text) });
    },
    /* recite: also wait, but a poem deserves to be finished */
    recite(text) {
      if (text) queue.push({ text, for: stay(text), verse: true });
    },
    /* shout: right now, or as soon as a verse has been readable */
    shout(text) {
      if (!text) return;
      queue = [...queue.filter((line) => line.verse), { text, for: stay(text) }];
      if (now) now.for = now.verse ? Math.min(now.for, KEEP) : 0;
      for (const line of queue) if (line.verse) line.for = KEEP;
    },
    tick(dt) {
      shown += dt;
      if (now && shown < now.for) return;
      const next = queue.shift() || null;
      if (next || now) show(next && next.text);
      now = next;
      shown = 0;
    },
  };
}

export function createNarrator() {
  let told = {},
    G = null;
  const box = $('say'),
    words = () => i18n.words.say,
    me = () => i18n.who(G.who),
    queue = createQueue((text) => {
      if (text) box.textContent = text;
      box.classList.toggle('on', !!text);
    });
  /* true for the first `times` times only */
  const first = (key, times = 1) => {
    told[key] = (told[key] || 0) + 1;
    return told[key] <= times;
  };
  const lines = createLines({ words, me, ...queue, first, onCliff: () => G.cliff, noParking: () => G.S.noParking });

  return {
    start(game) {
      G = game;
      told = {};
      queue.clear();
      queue.tell(i18n.words.goals[G.S.goal].start);
      queue.tell(me().start);
    },
    hear(events) {
      for (const e of events) if (lines[e.t]) lines[e.t](e);
    },
    powerReady() {
      queue.tell(words().full[0]);
    },
    tick: queue.tick,
  };
}
