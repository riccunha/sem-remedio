/* What lies on the sidewalk on the way to school. The words are under `say.found`, and `say.used` for what protects you.
   gain: patience for picking it up.
   idea: it stays lit above your head, until the neighbors talk it out of you. There are never more than three.
   shield: you keep it, and it takes the next blow of that sort: 'gossip', 'omen', 'asker' or 'eyes'.
   draw(m) adds boxes to the mesh m, around the middle of the thing, about 40 cm wide. e: 1 makes them glow. */
export const THINGS = {
  lamp: {
    gain: 4,
    idea: true,
    draw(m) {
      m.cyl(0, 0.03, 0, 0.15, 0.2, '#ffe27a', { n: 10, e: 1 }).cyl(0, -0.1, 0, 0.09, 0.08, '#ffd23f', { n: 10, r2: 0.13, e: 1 });
      m.cyl(0, -0.2, 0, 0.08, 0.1, '#8b8d90', { n: 8 }).cyl(0, -0.25, 0, 0.05, 0.04, '#4a4d55', { n: 8 });
    },
  },
  book: {
    gain: 4,
    idea: true,
    draw(m) {
      m.box(0, -0.19, 0, 0.3, 0.38, 0.05, '#fff6df', { e: 1 }).box(-0.16, -0.21, 0, 0.03, 0.42, 0.1, '#2f6fe0');
      for (const z of [-0.035, 0.035]) m.box(0, -0.21, z, 0.32, 0.42, 0.03, '#2f6fe0');
      m.box(0.02, 0.03, 0.055, 0.18, 0.05, 0.01, '#ffd23f', { e: 1 });
    },
  },
  /* a slice of the pie this town is known for */
  bola: {
    gain: 7,
    draw(m) {
      m.box(0, -0.12, 0, 0.44, 0.08, 0.26, '#e0a552').box(0, -0.04, 0, 0.42, 0.05, 0.25, '#e58a7a').box(0, 0.01, 0, 0.44, 0.08, 0.26, '#d99a45');
      for (let i = 0; i < 3; i++) m.box(-0.13 + i * 0.13, 0.09, 0, 0.04, 0.02, 0.25, '#a8672a');
      m.box(0, -0.16, 0, 0.54, 0.03, 0.34, '#ffffff');
    },
  },
  /* a jar of silence. It looks empty, which is how you know it is real */
  jar: {
    gain: 8,
    draw(m) {
      m.cyl(0, -0.05, 0, 0.17, 0.34, '#cfe6ee', { n: 12, e: 1 }).cyl(0, 0.15, 0, 0.18, 0.08, '#c8553a', { n: 12 });
      m.box(0, -0.12, 0.165, 0.2, 0.14, 0.02, '#fff6df').box(0, -0.06, 0.178, 0.12, 0.02, 0.01, '#7a7f8a');
    },
  },
  /* a compliment without a "but", framed */
  praise: {
    gain: 7,
    draw(m) {
      m.box(0, -0.2, 0, 0.5, 0.42, 0.05, '#c98f1c').box(0, -0.16, 0.02, 0.42, 0.34, 0.04, '#fff6df', { e: 1 });
      m.box(-0.06, 0.02, 0.045, 0.1, 0.09, 0.02, '#d8405f', { e: 1 }).box(0.06, 0.02, 0.045, 0.1, 0.09, 0.02, '#d8405f', { e: 1 });
      m.box(0, -0.05, 0.045, 0.16, 0.08, 0.02, '#d8405f', { e: 1 }).box(0, -0.1, 0.045, 0.07, 0.06, 0.02, '#d8405f', { e: 1 });
    },
  },
  /* full signal */
  signal: {
    gain: 6,
    draw(m) {
      for (let i = 0; i < 4; i++) m.box(-0.2 + i * 0.135, -0.2, 0, 0.1, 0.12 + i * 0.1, 0.1, '#5fd38a', { e: 1 });
    },
  },
  /* a paper with every stamp on it */
  stamps: {
    gain: 7,
    draw(m) {
      m.box(0, -0.22, 0, 0.36, 0.48, 0.03, '#ffffff', { e: 1 });
      [
        [-0.08, 0.1, '#d8433c'],
        [0.08, 0.04, '#2f6fe0'],
        [-0.05, -0.05, '#7a4fb0'],
        [0.07, -0.12, '#d8433c'],
      ].forEach(([x, y, c], i) => m.box(x, y, 0.02, 0.12, 0.1, 0.01, c, { rz: (i - 1.5) * 0.3, e: 1 }));
    },
  },
  phones: {
    gain: 2,
    shield: 'gossip',
    draw(m) {
      for (const s of [-1, 1]) m.cyl(s * 0.19, -0.16, 0, 0.1, 0.2, '#d8433c', { n: 10 }).box(s * 0.19, 0, 0, 0.05, 0.16, 0.06, '#2a2540');
      m.box(0, 0.14, 0, 0.4, 0.05, 0.08, '#2a2540');
    },
  },
  /* a sprig of rue, against the evil eye */
  rue: {
    gain: 2,
    shield: 'omen',
    draw(m) {
      m.box(0, -0.24, 0, 0.04, 0.34, 0.04, '#3f7a52');
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        m.box(Math.cos(a) * 0.13, -0.06 + i * 0.035, Math.sin(a) * 0.1, 0.12, 0.07, 0.1, i % 3 ? '#6fb56a' : '#ffe27a', { ry: a, e: i % 3 ? 0 : 1 });
      }
      m.box(0, -0.16, 0, 0.12, 0.05, 0.12, '#d8433c');
    },
  },
  /* a phone that is switched off, for calls you are not having */
  call: {
    gain: 2,
    shield: 'asker',
    draw(m) {
      m.box(0, -0.22, 0, 0.24, 0.44, 0.05, '#2a2540')
        .box(0, -0.16, 0.025, 0.19, 0.33, 0.02, '#5a6a8a')
        .box(0, -0.2, 0.03, 0.05, 0.03, 0.02, '#ffffff');
    },
  },
  /* dark glasses. A perfect disguise, where everybody knows you */
  glasses: {
    gain: 2,
    shield: 'eyes',
    draw(m) {
      for (const s of [-1, 1])
        m.box(s * 0.14, -0.1, 0, 0.23, 0.18, 0.04, '#17182c').box(s * 0.17, 0.02, 0.022, 0.06, 0.03, 0.01, '#8fb0d0', { rz: 0.5, e: 1 });
      m.box(0, -0.01, 0, 0.1, 0.04, 0.04, '#17182c').box(0, 0.06, 0, 0.52, 0.04, 0.05, '#c98f1c');
      for (const s of [-1, 1]) m.box(s * 0.25, 0.04, -0.15, 0.03, 0.04, 0.3, '#c98f1c');
    },
  },
};
const names = (test) => Object.keys(THINGS).filter((name) => test(THINGS[name]));
export const SHIELDS = names((t) => t.shield);
export const TREATS = names((t) => !t.shield && !t.idea && t !== THINGS.bola);
