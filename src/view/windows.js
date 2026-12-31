/* The old ladies at the windows: elbows on a cushion, and eyes on whoever passes. */
import { TUNE } from '../rules/tune.js';

export function createWindows(kit) {
  const { T, MeshBuilder, scene, street, SKIN, CURB } = kit;
  const { half, blind } = TUNE.window,
    SHAWL = ['#23262e', '#5a4a7a', '#7a2f38', '#4f5a3c'],
    CUSHION = ['#c8553a', '#d9a23a', '#3f6a8a', '#8a5a7a'];
  const all = street.windows.map((w, n) => {
    const pick = (list) => list[(street.seed + n) % list.length],
      skin = SKIN[[0, 3, 1][n % 3]],
      shawl = pick(SHAWL),
      hair = '#d8d4cf';
    /* from the waist up: the rest of her is indoors */
    const her = new T.Group(),
      m = new MeshBuilder();
    m.box(0, 0, 0, 0.52, 0.5, 0.3, shawl).box(0, 0.38, 0.05, 0.4, 0.12, 0.3, '#e8e2d4');
    /* arms folded on the sill */
    for (const s of [-1, 1]) m.box(s * 0.3, 0.12, 0.14, 0.14, 0.32, 0.16, shawl);
    m.box(0, 0.08, 0.3, 0.66, 0.13, 0.16, shawl).box(-0.24, 0.1, 0.39, 0.14, 0.09, 0.08, skin).box(0.24, 0.1, 0.4, 0.14, 0.09, 0.08, skin);
    her.add(m.done());
    /* the head turns by itself, after you */
    const head = new T.Group();
    head.add(
      new MeshBuilder()
        .box(0, 0, 0, 0.33, 0.33, 0.31, skin)
        .box(0, 0.23, -0.02, 0.38, 0.13, 0.36, hair)
        .box(0, 0.35, -0.11, 0.19, 0.16, 0.19, hair)
        .box(0, 0.1, -0.17, 0.38, 0.22, 0.08, hair)
        .box(-0.08, 0.13, 0.16, 0.12, 0.1, 0.02, '#ffffff')
        .box(0.08, 0.13, 0.16, 0.12, 0.1, 0.02, '#ffffff')
        .box(-0.08, 0.15, 0.17, 0.05, 0.06, 0.02, '#2a1f35')
        .box(0.08, 0.15, 0.17, 0.05, 0.06, 0.02, '#2a1f35')
        .box(0, 0.18, 0.165, 0.31, 0.02, 0.02, '#2a2540')
        .box(0, 0.07, 0.17, 0.05, 0.07, 0.06, skin)
        .box(0, 0.03, 0.165, 0.12, 0.025, 0.02, '#a34a4a')
        .done(),
    );
    head.position.set(0, 0.52, 0.05);
    her.add(head);
    scene.add(her);
    /* the cushion and the open leaves are always there: she only went to see to the pan */
    const color = pick(CUSHION);
    scene.add(
      new MeshBuilder()
        .box(w.x, 1.1, -2.52, 0.86, 0.14, 0.34, color)
        .box(w.x, 1.12, -2.34, 0.8, 0.09, 0.05, '#f1eee6')
        .box(w.x - 0.66, 1.12, -2.55, 0.06, 1.45, 0.42, '#6b2f2f', { ry: 0.5 })
        .box(w.x + 0.66, 1.12, -2.55, 0.06, 1.45, 0.42, '#6b2f2f', { ry: -0.5 })
        .done(),
    );
    /* what she sees: a band of light on the sidewalk, that stops short of the wall */
    const band = new MeshBuilder();
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 4; k++)
        if ((i + k) % 2)
          band.box(
            -half + (2 * half * (i + 0.5)) / 9,
            0,
            blind + ((0 - blind) * (k + 0.5)) / 4,
            (2 * half) / 9 - 0.05,
            0.015,
            -blind / 4 - 0.05,
            '#ffd23f',
            { e: 1 },
          );
    const sight = band.done();
    sight.position.set(w.x, CURB + 0.01, 0);
    sight.visible = false;
    scene.add(sight);
    return { w, her, head, sight };
  });
  const moveWindows = (G, now, calm) => {
    for (const { w, her, head, sight } of all) {
      const out = w.out || 0;
      her.visible = out > 0;
      her.position.set(w.x, 1.12, -3.02 + out * 0.36);
      her.rotation.x = out * 0.1;
      const to = Math.max(-1.25, Math.min(1.25, Math.atan2(G.x - w.x, G.z + 2.6)));
      head.rotation.y += (to - head.rotation.y) * 0.2;
      head.rotation.x = 0.28;
      /* it flickers while she is only on her way */
      sight.visible = out > 0 && !w.saw && (w.looks || calm || Math.sin(now * 20) > 0);
    }
  };
  return { moveWindows, windowPlace: (id) => ({ x: all.find((q) => q.w.id === id).w.x, y: 2.95, z: -2.1 }) };
}
