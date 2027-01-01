/* What freeloaders ask you to carry, "since you are going that way". The words are under `loads` and `say.ask`.
   slow: how much of your speed is left. hen: it moves. special: nobody is
   asked for it, except somebody with this in `asked`.
   draw(m) adds boxes to the mesh m, around the middle of the thing, about 40 cm wide. */
export const LOADS = {
  potatoes: {
    slow: 0.6,
    draw(m) {
      m.box(0, -0.2, 0, 0.42, 0.42, 0.34, '#b08a55', { tx: 0.8, tz: 0.8 }).box(0, 0.2, 0, 0.2, 0.1, 0.16, '#8d6c40');
      for (const [x, z] of [
        [-0.1, 0.05],
        [0.08, -0.04],
        [0.02, 0.1],
      ])
        m.box(x, 0.19, z, 0.13, 0.12, 0.12, '#d9b36a', { ry: x * 9 });
    },
  },
  /* the pie this town is known for */
  bola: {
    slow: 0.78,
    draw(m) {
      m.box(0, -0.06, 0, 0.56, 0.04, 0.42, '#c9cdd4').box(0, -0.02, 0, 0.48, 0.13, 0.35, '#d99a45');
      for (let i = 0; i < 4; i++) m.box(-0.17 + i * 0.115, 0.1, 0, 0.04, 0.02, 0.33, '#a8672a');
      m.box(0, 0.03, 0.18, 0.47, 0.04, 0.01, '#e58a7a');
    },
  },
  demijohn: {
    slow: 0.55,
    draw(m) {
      m.cyl(0, -0.05, 0, 0.21, 0.32, '#c79a55', { n: 10, r2: 0.19 }).cyl(0, 0.17, 0, 0.13, 0.14, '#3f7a52', { n: 10, r2: 0.06 });
      m.cyl(0, 0.28, 0, 0.05, 0.12, '#3f7a52', { n: 8 }).cyl(0, 0.36, 0, 0.04, 0.05, '#8a5b3a', { n: 8 });
    },
  },
  papers: {
    slow: 0.82,
    draw(m) {
      for (let i = 0; i < 7; i++)
        m.box((i % 3) * 0.02 - 0.02, -0.16 + i * 0.05, 0, 0.36, 0.045, 0.27, i % 2 ? '#ffffff' : '#e4e6ea', { ry: (i % 4) * 0.09 });
      m.box(0, -0.17, 0.01, 0.05, 0.37, 0.3, '#c22f4a');
    },
  },
  hen: {
    slow: 0.7,
    hen: true,
    draw(m) {
      m.box(0, -0.14, 0, 0.36, 0.26, 0.25, '#f4efe4').box(-0.21, 0, 0, 0.1, 0.2, 0.18, '#e2d9c4', { rz: 0.4 });
      m.box(0.17, 0.06, 0, 0.15, 0.22, 0.15, '#f4efe4')
        .box(0.17, 0.27, 0, 0.12, 0.08, 0.04, '#d8433c')
        .box(0.27, 0.14, 0, 0.09, 0.05, 0.06, '#e8a33a');
      m.box(0.2, 0.18, 0.08, 0.04, 0.04, 0.01, '#17182c').box(0.2, 0.18, -0.08, 0.04, 0.04, 0.01, '#17182c');
    },
  },
  /* only for somebody who is known to be good with computers */
  printer: {
    slow: 0.68,
    special: true,
    draw(m) {
      m.box(0, -0.18, 0, 0.54, 0.26, 0.4, '#d9dce2')
        .box(0, 0.08, -0.04, 0.5, 0.06, 0.3, '#a9aeb8')
        .box(0, 0.1, -0.16, 0.3, 0.28, 0.03, '#ffffff', { rx: -0.25 });
      m.box(0, -0.1, 0.24, 0.3, 0.02, 0.18, '#ffffff').box(0.18, 0, 0.205, 0.08, 0.05, 0.01, '#d8433c', { e: 1 });
      m.box(0, -0.06, 0.203, 0.36, 0.04, 0.01, '#2a2540');
    },
  },
};
