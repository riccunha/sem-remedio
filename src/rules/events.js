/* The only thing the rules tell the outside world: a list of events, each with a name and a few numbers or ids.
   Pictures (view/reactions.js), sounds (ui/sound.js) and the narrator (ui/narrator.js) each react to the ones they
   care about, ignore the rest, and never change the game. The rules refuse to send an event that is not listed here. */
export const EVENTS = {
  meet: ['id', 'n'],
  stone: [],
  tip: ['about'],
  cliff: [],
  idle: ['why'],
  crown: ['id', 'n', 'kind', 'quiet'],
  power: ['id', 'who', 'turn'],
  favor: ['id', 'on', 'by'],
  phone: ['to'],
  /* the police start asking about a garage */
  garage: [],
  police: ['got', 'id', 'vip', 'res', 'legal', 'self', 'garage'],
  ticket: ['id', 'n', 'vip', 'back', 'about'],
  unpainted: ['x', 'n'],
  deadend: ['id', 'n', 'vip', 'back'],
  enter: ['x0', 'x1'],
  leave: ['half'],
  step: [],
  door: ['x'],
  bump: ['on', 'id', 'kind'],
  scratch: ['id', 'x', 'n'],
  squeezed: ['cm'],
  pastry: ['id'],
  curb: [],
  /* you pick something up, an idea goes out, one is lit again, or something takes a blow for you */
  thing: ['id', 'what'],
  dim: ['left'],
  relight: ['lit'],
  shield: ['what'],
  /* what this character is good at has just helped. The line is their own, under `own` */
  own: [],
  /* an old lady comes to her window, and she sees you */
  window: ['id'],
  seen: ['id'],
  /* gossips: you see them, they start whispering, they catch you, each question, they let you go, or you slip through */
  gossips: ['id'],
  whisper: ['id'],
  /* known: the old lady at the window told them */
  caught: ['id', 'known'],
  question: ['id', 'n'],
  /* your answer: you agree, you ask it back at the right moment, or at the wrong one */
  nod: ['id'],
  comeback: ['id', 'n'],
  rude: ['id'],
  released: ['id'],
  sneak: ['id'],
  /* a special character turns up: k is 'critic' or 'diva' */
  special: ['k'],
  /* the critic says something. who: 'looks' (at you), 'you' (grade number n), 'asks', 'nod' or 'back' (her answer to yours),
     'road' (you got away), 'them' (the neighbors) and 'over'.
     The diva does something: pose, near, faint, follow, hide or stir. n: faints */
  grade: ['who', 'n'],
  diva: ['does', 'n'],
  /* freeloaders: one heads for you, you carry something for them, you hand it over, or you got past */
  ask: ['id', 'what'],
  load: ['id', 'what'],
  deliver: ['id', 'what'],
  dodge: ['id'],
  /* a black cat sets off, about to cross in front of you */
  cat: ['id', 'x'],
  /* bad luck. k: ladder, salt or cat */
  omen: ['id', 'k', 'x'],
  road: [],
  sidewalk: [],
  honk: ['id'],
  /* a parked car keeps this driver from seeing you on the crossing */
  unseen: ['id'],
  /* blind: this driver did not see you because of a parked car */
  hit: ['id', 'x', 'z', 'blind'],
  fall: [],
  streak: ['n'],
  win: [],
  snap: [],
  closed: [],
};
