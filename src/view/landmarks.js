/* What makes one stretch of the walk look different from the next: the town hall, the garden, two churches, the castle, the
   shops and the avenue. Each one is drawn into a kit mesh `m`. The town folder says which goes where, under `route`.
   They are simple versions of old buildings, and the fountain on the avenue is invented. */
import { CITY } from '../content/city.js';
import { rise } from './slope.js';

const GRANITE = ['#8f8a7f', '#9c968a', '#a8a194', '#857f74', '#b0a99b'],
  WHITE = '#f3f1ea',
  STONE = '#9a9488',
  IRON = '#2f4f47',
  GLASS = '#5d6f82';

export function createLandmarks(kit) {
  const { T, words, scene, plate, random, pick, house, bush } = kit;

  /* blocks of granite over a flat front. from the ground y0 up to y1; z is the front and f where it faces */
  function ashlar(m, x0, x1, y0, y1, z, f) {
    for (let y = y0, row = 0; y < y1 - 0.1; y += 0.5, row++)
      for (let x = x0 - (row % 2) * 0.4; x < x1; x += 0.85) {
        const a = Math.max(x, x0),
          b = Math.min(x + 0.82, x1);
        if (b - a > 0.1) m.box((a + b) / 2, y, z + f * 0.03, b - a, Math.min(0.47, y1 - y), 0.08, pick(GRANITE));
      }
  }
  const cross = (m, x, y, z) => m.box(x, y, z, 0.14, 1.1, 0.14, STONE).box(x, y + 0.65, z, 0.7, 0.14, 0.14, STONE);
  const urn = (m, x, y, z) => m.box(x, y, z, 0.4, 0.4, 0.4, STONE).box(x, y + 0.4, z, 0.5, 0.75, 0.5, STONE, { tx: 0.15, tz: 0.15 });

  function lamp(m, x, z) {
    m.cyl(x, 0.3, z, 0.16, 0.5, IRON, { n: 8 }).cyl(x, 1.7, z, 0.06, 3, IRON, { n: 6 });
    m.box(x, 3.15, z, 0.26, 0.42, 0.26, '#ffe9b0', { e: 1 }).box(x, 3.57, z, 0.42, 0.26, 0.42, IRON, { tx: 0.2, tz: 0.2 });
  }
  function bench(m, x, z) {
    m.box(x, 0.5, z, 1.7, 0.08, 0.5, '#8a5f3a').box(x, 0.7, z + 0.26, 1.7, 0.4, 0.07, '#8a5f3a');
    for (const s of [-0.7, 0.7]) m.box(x + s, 0.12, z, 0.1, 0.4, 0.5, IRON);
  }
  /* a round tree on a straight trunk */
  function crown(m, x, z, high, wide, colors) {
    m.box(x, 0.1, z, 0.26, high, 0.26, '#6b5442');
    for (let i = 0; i < 30; i++) {
      const a = random() * 6.3,
        up = random(),
        r = Math.sin(Math.PI * (0.2 + up * 0.7)) * wide * Math.sqrt(random()),
        q = wide * (0.5 + random() * 0.35);
      m.box(x + Math.cos(a) * r, high - 0.5 + up * wide * 1.7, z + Math.sin(a) * r, q, q * 0.7, q, pick(colors));
    }
  }
  const BLOSSOM = ['#c98aa8', '#d9a0ba', '#b87796', '#6f8f5a', '#5f8250'],
    LIME = ['#4f7f3e', '#5d8f45', '#46733a', '#6a9a4c'];

  /* the ground behind the sidewalk across the road */
  const lawn = (m, x0, x1, color) => m.box((x0 + x1) / 2, -0.3, 23, x1 - x0, 0.42, 18, color);
  /* what closes the view behind a garden */
  function backdrop(m, x0, x1) {
    for (let a = x0; a < x1 - 3; a += 9) {
      const w = Math.min(9, x1 - a),
        look = CITY.houses[(random() * CITY.houses.length) | 0];
      house(m, a + w / 2, w - 0.1, look.height, look.wall, { ...look, z: 32, f: -1 });
    }
  }

  /* a sign on a bracket across the sidewalk, above everybody's head, to be read from both sides */
  function hang(m, lines, x, w, paper) {
    m.box(x, 4.4, -1.75, 0.06, 0.06, 1.9, IRON);
    for (const d of [-1, 1]) {
      const p = plate(lines, '#ffffff', paper, w, { glow: 1, pad: 3, border: '#ffffff' });
      p.position.set(x + d * 0.04, 4.38 - p.geometry.parameters.height / 2, -1.45);
      p.rotation.y = (d * Math.PI) / 2;
      scene.add(p);
    }
  }
  const streetSign = (m, name, x) => hang(m, [name], x, 2.6, '#23508a');

  /* the town hall, on this side: long, white and granite, with a balcony for whoever has something to announce */
  function hall(m, s) {
    const { x0, x1 } = s,
      x = (x0 + x1) / 2,
      w = x1 - x0,
      z = -2.8,
      h = 7;
    m.box(x, 0, z - 4, w - 0.1, h, 8, WHITE);
    m.box(x, 0.12, z + 0.04, w, 0.8, 0.1, STONE)
      .box(x, 3.5, z + 0.05, w, 0.22, 0.12, STONE)
      .box(x, h - 0.4, z + 0.12, w, 0.4, 0.34, STONE);
    m.box(x, h, z - 1.9, w + 0.2, 0.16, 4.4, '#b0573f', { rx: 0.36 }).box(x, h, z - 6.1, w + 0.2, 0.16, 4.4, '#b0573f', { rx: -0.36 });
    for (const X of [x0 + 0.25, x1 - 0.25, x - 4.2, x + 4.2]) m.box(X, 0.12, z + 0.08, 0.5, h - 0.4, 0.16, pick(GRANITE));
    const n = Math.round(w / 2.7);
    for (let i = 0; i < n; i++) {
      const X = x0 + (w * (i + 0.5)) / n,
        middle = Math.abs(X - x) < 4;
      for (const y of [1.15, 4.35]) {
        if (middle && y < 2) continue;
        m.box(X, y - 0.18, z + 0.06, 1.35, 1.95, 0.12, STONE)
          .box(X, y, z + 0.12, 1, 1.6, 0.06, '#eef0ee')
          .box(X, y + 0.08, z + 0.15, 0.86, 1.44, 0.05, GLASS);
        m.box(X, y, z + 0.18, 0.05, 1.6, 0.03, '#eef0ee');
        for (const k of [0.5, 1]) m.box(X, y + k, z + 0.18, 0.9, 0.05, 0.03, '#eef0ee');
      }
    }
    /* the middle: three doors with round tops, the balcony, the crest and the flag */
    for (const d of [-2.6, 0, 2.6]) {
      m.box(x + d, 0.12, z + 0.08, 1.7, 2.3, 0.14, STONE).cyl(x + d, 2.42, z + 0.08, 0.85, 0.14, STONE, { rx: Math.PI / 2, n: 18 });
      m.box(x + d, 0.14, z + 0.14, 1.2, 2.25, 0.1, d ? GLASS : '#3a2a22').cyl(x + d, 2.4, z + 0.14, 0.6, 0.1, d ? GLASS : '#3a2a22', {
        rx: Math.PI / 2,
        n: 18,
      });
    }
    m.box(x, 3.6, z + 0.45, 7.6, 0.16, 0.9, STONE).box(x, 4.62, z + 0.85, 7.6, 0.07, 0.08, '#23282c');
    for (let k = 0; k <= 25; k++) m.box(x - 3.75 + k * 0.3, 3.76, z + 0.85, 0.04, 0.88, 0.04, '#23282c');
    m.box(x, h, z - 0.1, 8.6, 0.9, 0.5, STONE).box(x, h + 0.9, z - 0.1, 4.4, 1.1, 0.5, STONE, { tx: 0.45 });
    for (const d of [-4.2, 4.2]) urn(m, x + d, h + 0.9, z - 0.1);
    m.box(x + 1.3, 4.7, z + 1.35, 0.06, 0.06, 1.3, '#d8d4c6', { rx: -0.7 });
    m.box(x + 0.95, 4.3, z + 1.8, 0.6, 1.05, 0.03, '#2c7a3f').box(x + 1.7, 4.3, z + 1.8, 0.9, 1.05, 0.03, '#c8322e');
    const p = plate([words.hall], '#3a3f46', '#d9d4c6', 4.8, { pad: 3, border: '#8a8478' });
    p.position.set(x, 3.24, z + 0.22);
    scene.add(p);
  }

  /* the school: two long floors of pale granite under a tiled roof, and in the middle a gable over three round doors */
  function school(m, s) {
    const { x0, x1 } = s,
      x = (x0 + x1) / 2,
      w = x1 - x0 - 0.1,
      z = -2.8,
      h = 7,
      half = 4.7,
      front = z + 0.22,
      pale = ['#cfc8b8', '#c6beae', '#d6cfc0', '#bfb7a6', '#cbc3b2'],
      wood = '#7c3f2a',
      edge = '#dcd6c8';
    m.level(x);
    const blocks = (a, b, top, at) => {
      m.box((a + b) / 2, 0, at - 0.3, b - a, top, 0.6, '#b3ab9a');
      for (let y = 0.1, row = 0; y < top - 0.05; y += 0.55, row++)
        for (let X = a - (row % 2) * 0.6; X < b; X += 1.2) {
          const l = Math.max(X, a),
            r = Math.min(X + 1.18, b);
          if (r - l > 0.08) m.box((l + r) / 2, y, at + 0.01, r - l, Math.min(0.53, top - y), 0.04, pick(pale));
        }
    };
    m.box(x, 0, z - 5, w, h, 9.6, '#c9c1b0');
    blocks(x - w / 2, x - half, h, z);
    blocks(x + half, x + w / 2, h, z);
    blocks(x - half, x + half, h + 0.2, front);
    m.box(x, 0.1, z + 0.05, w, 0.7, 0.12, '#a59d8c').box(x, h - 0.1, z + 0.12, w + 0.5, 0.26, 0.5, edge);
    m.box(x, h + 0.16, z - 4.8, w + 0.9, 2.5, 10.4, '#c2633d', { tx: 0.74, tz: 0.03 });
    /* the gable, with its own bit of roof */
    m.box(x, h + 0.1, front - 0.5, half * 2 + 0.5, 0.24, 1.2, edge).box(x, h + 0.34, front - 0.35, half * 2, 1.7, 0.6, pale[2], { tx: 0.01 });
    const tilt = Math.atan2(1.7, half),
      long = Math.hypot(1.7, half) + 0.35;
    for (const d of [-1, 1]) m.box(x + (d * half) / 2, h + 1.16, front - 1.4, long, 0.2, 3.2, '#b8583a', { rz: -d * tilt });

    /* tall windows, three by three, with a ledge under those upstairs */
    const three = (X, y, high, at) => {
      m.box(X, y - 0.12, at + 0.03, 2.75, high + 0.26, 0.1, edge);
      for (const d of [-0.88, 0, 0.88]) {
        m.box(X + d, y, at + 0.08, 0.72, high, 0.06, wood).box(
          X + d,
          y + 0.07,
          at + 0.1,
          0.56,
          high - 0.14,
          0.05,
          pick([GLASS, '#6d8093', '#7c8fa0']),
        );
        m.box(X + d, y, at + 0.13, 0.05, high, 0.03, wood).box(X + d, y + high * 0.66, at + 0.13, 0.6, 0.06, 0.03, wood);
      }
    };
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const X = x + side * (half + 2 + i * 3.6);
        three(X, 1.15, 1.75, z);
        three(X, 4.5, 1.8, z);
        for (const d of [-0.88, 0, 0.88]) {
          m.box(X + d, 4.14, z + 0.2, 0.8, 0.2, 0.44, edge).box(X + d, 3.98, z + 0.14, 0.6, 0.16, 0.3, edge);
          for (const k of [-0.2, 0, 0.2]) m.box(X + d + k, 3.2, z + 0.05, 0.08, 0.78, 0.05, '#a59d8c');
        }
      }
    for (const d of [-3.1, 0, 3.1]) {
      m.box(x + d, 4.55, front + 0.04, 1.75, 1.95, 0.1, edge);
      for (const k of [-0.4, 0.4])
        m.box(x + d + k, 4.65, front + 0.08, 0.72, 1.75, 0.06, wood)
          .box(x + d + k, 4.72, front + 0.1, 0.56, 1.6, 0.05, GLASS)
          .box(x + d + k, 5.8, front + 0.13, 0.6, 0.06, 0.03, wood);
      m.box(x + d, 4.3, front + 0.14, 1.95, 0.18, 0.34, edge);
      /* one arch of stone, one of wood, and the light of the hall behind the glass */
      m.box(x + d, 0.12, front + 0.03, 2.3, 1.95, 0.1, edge).cyl(x + d, 2.07, front + 0.03, 1.15, 0.1, edge, { rx: Math.PI / 2, n: 22 });
      m.box(x + d, 0.14, front + 0.08, 1.8, 1.93, 0.1, wood).cyl(x + d, 2.07, front + 0.08, 0.9, 0.1, wood, { rx: Math.PI / 2, n: 22 });
      m.cyl(x + d, 2.12, front + 0.12, 0.74, 0.08, '#dfe6e2', { rx: Math.PI / 2, n: 22, e: 1 }).box(x + d, 1.3, front + 0.16, 1.6, 0.82, 0.08, wood);
      for (const k of [-0.42, 0.42]) m.box(x + d + k, 0.35, front + 0.18, 0.6, 1.5, 0.05, d ? '#8fa3a8' : '#ffe9b8', { e: d ? 0 : 1 });
      for (const k of [-0.36, 0.36]) m.box(x + d + k, 2.12, front + 0.18, 0.05, 0.62, 0.04, wood);
      m.box(x + d, 0.1, front + 0.25, 2, 0.08, 0.5, '#a59d8c');
      /* three poles, one flag */
      m.box(x + d * 0.5, 4.5, front + 0.9, 0.05, 2.7, 0.05, '#3a3f46', { rx: 0.3 });
    }
    m.box(x - 0.19, 5.7, front + 1.02, 0.3, 0.85, 0.04, '#2c7a3f').box(x + 0.2, 5.7, front + 1.02, 0.48, 0.85, 0.04, '#c8322e');

    /* the name: letters on the stone, and a sign that people see coming from up the street */
    const name = plate([words.shopSign.school], '#43281c', null, 8.2, { glow: 1, pad: 1 });
    name.position.set(x, 3.76, front + 0.09);
    scene.add(name);
    m.level(null);
    hang(m, words.shopSign.school.split(' '), x - half - 3.8, 2.3, '#7c3f2a');
    const l = new T.PointLight('#ffeccc', 0.45, 9, 1.6);
    l.position.set(x, 1.9 + rise(x), -0.9);
    scene.add(l);
  }

  /* what can be across the road. a and b: from where to where */
  const across = {
    /* the garden opposite the town hall */
    garden(m, a, b) {
      lawn(m, a, b, '#83a862');
      m.box((a + b) / 2, 0.1, 19, b - a, 0.04, 2.2, '#cdbf9e');
      for (let x = a + 0.4; x < b; x += 0.7) m.box(x, 0.1, 14.3, 0.72, 0.55 + random() * 0.12, 0.6, pick(LIME));
      for (let x = a + 3, i = 0; x < b - 1; x += 6, i++) {
        crown(m, x, 16, 2.1, 1.7, BLOSSOM);
        crown(m, x + 3, 25, 3.2, 2.4, LIME);
        if (i % 2) bench(m, x + 3, 17.3);
        else lamp(m, x + 3, 17.2);
      }
      backdrop(m, a, b);
    },
    /* an old parish church, whitewashed, with its bell tower in granite */
    church(m, a, b) {
      const x = a + (b - a) * 0.6,
        w = (b - a) * 0.72,
        z = 14;
      m.level(x);
      m.box((a + b) / 2, -1.8, z + 5, b - a - 0.4, 1.8, 9.9, STONE);
      m.box(x, 0, z + 5, w, 5.2, 10, WHITE).box(x, 5.2, z + 5, w, 2.7, 10, WHITE, { tx: 0.01 });
      m.box(x, 0.1, z - 0.04, w, 0.7, 0.12, STONE);
      const tilt = Math.atan2(2.7, w / 2),
        long = Math.hypot(2.7, w / 2) + 0.3;
      for (const s of [-1, 1]) {
        m.box(x + s * (w / 2 - 0.3), 0.1, z - 0.06, 0.6, 5.1, 0.2, pick(GRANITE));
        m.box(x + (s * w) / 4, 6.5, z + 5, long, 0.18, 10.4, '#b8603f', { rz: -s * tilt }).box(
          x + (s * w) / 4,
          6.38,
          z - 0.12,
          long,
          0.32,
          0.3,
          STONE,
          { rz: -s * tilt },
        );
        urn(m, x + s * (w / 2 - 0.3), 5.3, z + 0.1);
      }
      cross(m, x, 7.95, z);
      /* one arch inside another, down to the door */
      for (const [r, d, c] of [
        [1.65, 0.06, GRANITE[1]],
        [1.35, 0.12, GRANITE[3]],
        [1.05, 0.18, GRANITE[4]],
        [0.78, 0.24, '#4a3325'],
      ])
        m.box(x, 0.12, z - d, r * 2, 2.1, 0.1, c).cyl(x, 2.2, z - d, r, 0.1, c, { rx: Math.PI / 2, n: 20 });
      m.box(x, 4.75, z - 0.06, 0.9, 1.3, 0.12, STONE).box(x, 4.9, z - 0.1, 0.5, 1, 0.1, GLASS);
      const X = a + 1.9;
      m.box(X, 0, z + 4, 3.4, 10.4, 3.4, STONE);
      for (let y = 0.1; y < 10.3; y += 0.55) m.box(X, y, z + 4, 3.5, 0.5, 3.5, pick(GRANITE));
      for (const d of [-0.75, 0.75]) {
        m.box(X + d, 7.9, z + 2.2, 0.85, 1.2, 0.16, '#26241f').cyl(X + d, 9.1, z + 2.2, 0.42, 0.16, '#26241f', { rx: Math.PI / 2, n: 14 });
        m.cyl(X + d, 8.35, z + 2.12, 0.28, 0.55, '#8a7238', { r2: 0.16, n: 10 });
      }
      m.box(X, 7.9, z + 2.2 + 1.8, 3.7, 0.16, 3.7, STONE)
        .box(X, 10.4, z + 4, 3.9, 0.2, 3.9, STONE)
        .box(X, 10.6, z + 4, 3.9, 1, 3.9, '#b8603f', { tx: 0.05, tz: 0.05 });
      m.level(null);
      m.box((a + b) / 2, 0, z + 8, b - a, 3.4, 2, STONE).box((a + b) / 2, -0.2, z + 4, b - a, 0.35, 10, '#8d887c');
    },
    /* a friars' church: a great flat front of granite between two heavy pillars, round at the top */
    friary(m, a, b) {
      const x = (a + b) / 2 - 0.8,
        w = b - a - 3,
        z = 14;
      m.level(x);
      m.box(x, -1.8, z + 4, w + 2, 1.8, 8.6, STONE);
      m.box(x, 0, z + 4, w, 7.4, 8, STONE);
      ashlar(m, x - w / 2, x + w / 2, 0.1, 7.2, z, -1);
      m.cyl(x, 7.2, z + 0.5, w * 0.37, 1, STONE, { rx: Math.PI / 2, n: 26 }).box(x, 7.2, z - 0.1, w + 0.3, 0.3, 0.5, STONE);
      m.cyl(x, 8.6, z - 0.04, 0.5, 0.1, '#34322c', { rx: Math.PI / 2, n: 16 });
      m.box(x, 3.6, z - 0.1, 1.5, 2.8, 0.14, '#b8b1a2').box(x, 3.8, z - 0.16, 0.95, 2.3, 0.1, '#34322c');
      m.box(x, 0.12, z - 0.1, 2.3, 2.9, 0.14, '#b8b1a2').box(x, 0.14, z - 0.16, 1.6, 2.5, 0.1, '#4a3325');
      cross(m, x, 7.2 + w * 0.37 + 0.45, z + 0.2);
      for (const s of [-1, 1]) {
        const X = x + s * (w / 2 + 0.35),
          top = s > 0 ? 10.4 : 8;
        for (let y = 0.1; y < top; y += 0.6) m.box(X, y, z, 1.3, 0.5, 1.3, pick(GRANITE)).box(X, y + 0.48, z, 1.1, 0.14, 1.1, '#6f6a60');
        for (let k = 0; k < 3; k++) m.box(X, top + 0.1 + k * 0.4, z, 1.5 - k * 0.45, 0.3, 1.5 - k * 0.45, STONE);
        if (s > 0) m.box(X, 8.6, z - 0.62, 0.6, 1.1, 0.12, '#26241f').cyl(X, 8.95, z - 0.72, 0.22, 0.45, '#8a7238', { r2: 0.13, n: 10 });
      }
      m.level(null);
    },
    /* narrow houses with a shop below: hams in one window, bread in the next */
    stores(m, a, b) {
      const n = Math.max(1, Math.round((b - a) / 5.6)),
        w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const x = a + (i + 0.5) * w,
          look = CITY.houses[(random() * CITY.houses.length) | 0],
          [c1, c2] = pick([
            ['#a8433a', '#f1e6d0'],
            ['#2f6b58', '#f1e6d0'],
            ['#3f5f8a', '#eef0ee'],
          ]);
        house(m, x, w - 0.1, 6.4, look.wall, { ...look, shop: 1, z: 14, f: -1 });
        m.level(x);
        m.box(x, 0.3, 13.9, w - 0.9, 2.4, 0.16, '#4a3a30')
          .box(x - 0.5, 0.8, 13.82, w - 2.6, 1.7, 0.1, '#ffe7b4', { e: 1 })
          .box(x + w / 2 - 1.1, 0.15, 13.82, 0.85, 2.3, 0.1, c1);
        const stripes = Math.round(w / 0.4);
        for (let k = 0; k < stripes; k++)
          m.box(x - w / 2 + 0.3 + ((w - 0.6) * (k + 0.5)) / stripes, 2.7, 13.35, (w - 0.6) / stripes, 0.09, 1.2, k % 2 ? c1 : c2, { rx: -0.3 });
        for (let k = 0; k < 4; k++) {
          const X = x - w / 2 + 1 + k * 0.62;
          if (i % 2) m.box(X, 1, 13.74, 0.5, 0.24, 0.12, pick(['#c98a3a', '#b9772e', '#d9a052']), { tx: 0.7 });
          else m.box(X, 1.55, 13.74, 0.3, 0.7, 0.14, '#8a4030', { tx: 0.35 }).box(X, 2.22, 13.74, 0.05, 0.3, 0.05, '#e8dcc4');
        }
        m.level(null);
      }
    },
    /* the avenue with a garden down the middle: two rows of trees, a pool, and even the statues are talking about you */
    avenue(m, a, b, at) {
      lawn(m, a, b, '#b9b2a0');
      for (let x = a + 2; x < b; x += 5.2)
        for (const z of [15.2, 23.5]) {
          const off = Math.abs(x - at);
          if (z < 20 && off < 4.4) continue;
          crown(m, x, z, 3.3, 2.1, LIME);
        }
      for (let x = a + 4.6; x < b; x += 10.4) if (Math.abs(x - at) > 5) (bench(m, x, 16.6), lamp(m, x + 2.6, 14.6));
      m.box(at, 0.1, 18.6, 9.4, 0.5, 5, STONE).box(at, 0.52, 18.6, 8.7, 0.12, 4.3, '#5f9fb0');
      for (let i = 0; i < 26; i++) m.box(at - 4 + random() * 8, 0.64, 16.8 + random() * 3.6, 0.5, 0.02, 0.08, '#cfe6ea', { e: 1 });
      /* two neighbors in stone, scarves and all. One leans over with her hand up to her mouth, the other holds the jug */
      const light = '#f4f1e8',
        fold = '#c9c4b6',
        deep = '#a39d8e',
        Z = 17.2;
      m.box(at, 0.5, Z, 3.4, 0.9, 1.5, STONE).box(at, 1.4, Z, 3.6, 0.14, 1.7, deep);
      for (const s of [-1, 1]) {
        const X = at + s * 0.78,
          lean = s * (s > 0 ? 0.22 : 0.06),
          head = X - s * (s > 0 ? 0.42 : 0.12);
        m.box(X, 1.54, Z, 1.05, 1.5, 0.85, light, { tx: 0.62, tz: 0.7 });
        for (const k of [-0.28, 0, 0.28]) m.box(X + k, 1.54, Z - 0.36, 0.07, 1.2, 0.14, fold);
        m.box(X, 2.9, Z, 0.72, 0.85, 0.52, light, { rz: lean, tx: 0.85 }).box(X, 2.9, Z, 0.78, 0.12, 0.58, deep, { rz: lean });
        m.box(head, 3.72, Z, 0.5, 0.52, 0.5, light, { rz: lean }).box(head + s * 0.06, 3.86, Z + 0.08, 0.66, 0.52, 0.6, fold, {
          rz: lean,
          tx: 0.75,
          tz: 0.8,
        });
        m.box(head - s * 0.1, 3.9, Z - 0.26, 0.07, 0.07, 0.04, deep).box(head + s * 0.1, 3.9, Z - 0.26, 0.07, 0.07, 0.04, deep);
      }
      m.box(at + 0.2, 3.35, Z - 0.34, 0.2, 0.62, 0.18, light, { rz: 0.35 }).box(at + 0.06, 3.78, Z - 0.32, 0.12, 0.3, 0.34, light);
      m.box(at - 1.25, 2.5, Z - 0.3, 0.2, 0.75, 0.2, light, { rz: -0.3 }).cyl(at - 1.5, 2.35, Z - 0.35, 0.26, 0.6, deep, { n: 10, r2: 0.16 });
      for (const d of [-3, 3])
        for (let k = 0; k < 9; k++) m.box(at + d + (random() - 0.5) * 0.3 * k * 0.2, 0.6 + k * 0.2, 18.8, 0.1, 0.18, 0.1, '#dff0f4', { e: 1 });
      backdrop(m, a, b);
    },
  };

  /* what looks down on the houses on this side of the street */
  const above = {
    /* a hill with walls round it and one square tower */
    castle(m, x) {
      const z = -13.5;
      m.level(x);
      m.box(x, -4, z - 1, 46, 19, 9, '#5f7f4c', { tx: 0.6, tz: 0.5 });
      for (let i = 0; i < 26; i++) bush(m, x - 18 + random() * 36, 4 + random() * 9, z + 1 + random() * 2, 1.3);
      m.box(x, 14.4, z - 2, 25, 3.4, 5, STONE);
      ashlar(m, x - 12.5, x + 12.5, 14.4, 17.8, z + 0.5, 1);
      for (let k = 0; k < 16; k++) m.box(x - 12 + k * 1.6, 17.8, z + 0.3, 0.85, 0.8, 0.5, pick(GRANITE));
      m.box(x, 14, z - 1, 7, 15.5, 7, '#7d6f60');
      for (let y = 14; y < 29.3; y += 0.8) m.box(x, y, z - 1, 7.1, 0.75, 7.1, pick(['#857566', '#8f7f6e', '#79695a', '#978674']));
      for (let k = 0; k < 5; k++)
        for (const s of [-1, 1])
          m.box(x - 3.1 + k * 1.55, 29.4, z - 1 + s * 3.2, 0.9, 1, 0.6, '#857566').box(x + s * 3.2, 29.4, z - 4.1 + k * 1.55, 0.6, 1, 0.9, '#857566');
      m.box(x - 3.6, 25, z - 1, 0.12, 1.6, 0.6, '#26241f').box(x, 25, z + 2.6, 0.6, 1.6, 0.12, '#26241f');
      m.level(null);
    },
  };

  /* the castle from far away, over the roofs at the end of the street. The one above the houses is only seen from close by */
  function tower(sky, { x, z }) {
    sky.box(x, -3, z - 2, 8, 17, 15, '#5f7f4c', { e: 1, tz: 0.55 });
    for (let i = 0; i < 9; i++)
      sky.box(x - 4.5, 7 + random() * 6, z - 7 + random() * 10, 2, 1.8, 2.4, pick(['#4c6f42', '#587d49', '#6a8c55']), { e: 1 });
    sky.box(x - 1, 13.2, z - 1.5, 4, 1.7, 9, '#a39a8b', { e: 1 });
    sky.box(x, 13.2, z, 5, 8, 4.2, '#8c7b6a', { e: 1 }).box(x - 2.55, 17.4, z, 0.1, 1.5, 0.5, '#3a3530', { e: 1 });
    for (const d of [-1.75, -0.6, 0.6, 1.75]) sky.box(x, 21.2, z + d, 5, 0.8, 0.65, '#8c7b6a', { e: 1 });
  }
  /* a church on top of a hill far away, and all of its steps */
  function sanctuary(sky, x, z, ground) {
    const top = ground(x, z);
    for (let i = 0; i < 22; i++) {
      const X = x - 2 - i * 1.15,
        y = ground(X, z);
      sky.box(X, y - 0.2, z, 1.2, 0.75, i % 4 ? 1.3 : 3, i % 2 ? '#e4dfd2' : '#c9c3b4', { e: 1 });
      for (const s of [-1, 1])
        sky.box(X, y - 0.4, z + s * (2.4 + random() * 1.4), 1.6, 1.4 + random(), 2.2, pick(['#4c6f42', '#587d49', '#436339']), { e: 1 });
    }
    sky.box(x, top - 0.5, z, 5, 3.6, 3.4, '#fbf6ee', { e: 1 }).box(x, top + 3.1, z, 5, 1.2, 3.4, '#c9c3b4', { e: 1, tz: 0.1 });
    for (const s of [-1, 1])
      sky
        .box(x - 0.6, top - 0.5, z + s * 2.2, 1.6, 5.8, 1.3, '#f3ecdf', { e: 1 })
        .box(x - 1.5, top + 3.8, z + s * 2.2, 0.1, 1, 0.5, '#6f6a60', { e: 1 })
        .box(x - 0.6, top + 5.3, z + s * 2.2, 1.7, 1.5, 1.5, '#b3ab9b', { e: 1, tx: 0.1, tz: 0.1 });
    sky.box(x - 2.6, top + 0.2, z, 0.1, 1.6, 0.8, '#6a4a3a', { e: 1 });
  }

  return { hall, school, across, above, streetSign, sanctuary, tower, lamp };
}

/* The stretches of the walk, in this street's meters. The town gives the real ones, and the street is shorter: same shape, smaller.
   Before the start it is still the first, and after the door the last */
export function stretches(route, start, door, end) {
  const total = route.reduce((n, r) => n + r.meters, 0);
  let walked = 0;
  return route.map((r, i) => {
    const x0 = i ? (door * walked) / total : start;
    walked += r.meters;
    return { ...r, x0, x1: i === route.length - 1 ? end : (door * walked) / total };
  });
}
