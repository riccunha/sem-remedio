/* The old ladies at the windows: each one leans out, tips her bucket, and leaves the sidewalk wet. */
import { TUNE } from '../rules/tune.js';

export function createWindows(kit) {
  const { T, MeshBuilder, scene, street, SKIN, CURB } = kit;
  const { half, reach } = TUNE.window,
    SHAWL = ['#23262e', '#5a4a7a', '#7a2f38', '#4f5a3c'];
  const all = street.windows.map((w, n) => {
    /* from the waist up: the rest of her is indoors */
    const her = new T.Group(),
      skin = SKIN[[0, 3, 1][n % 3]],
      shawl = SHAWL[(street.seed + n) % 4],
      m = new MeshBuilder();
    m.box(0, 0, 0, 0.5, 0.5, 0.3, shawl).box(0, 0.36, 0.06, 0.38, 0.14, 0.32, '#e8e2d4');
    m.box(0, 0.5, 0.05, 0.33, 0.33, 0.31, skin).box(0, 0.72, 0.03, 0.38, 0.13, 0.36, '#d8d4cf').box(0, 0.84, -0.06, 0.18, 0.15, 0.18, '#d8d4cf');
    m.box(0, 0.6, -0.12, 0.38, 0.22, 0.08, '#d8d4cf');
    for (const s of [-1, 1])
      m.box(s * 0.08, 0.64, 0.21, 0.06, 0.06, 0.02, '#2a1f35')
        .box(s * 0.08, 0.63, 0.225, 0.13, 0.02, 0.01, '#2a2540')
        .box(s * 0.09, 0.73, 0.22, 0.1, 0.03, 0.02, '#a9a49c', { rz: s * 0.35 });
    m.box(0, 0.56, 0.22, 0.05, 0.07, 0.06, skin).box(0, 0.52, 0.215, 0.12, 0.025, 0.02, '#a34a4a');
    for (const s of [-1, 1]) m.box(s * 0.3, 0.22, 0.24, 0.13, 0.14, 0.44, shawl).box(s * 0.26, 0.22, 0.48, 0.11, 0.11, 0.12, skin);
    her.add(m.done());
    const bucket = new T.Group();
    bucket.add(
      new MeshBuilder().cyl(0, -0.14, 0, 0.15, 0.28, '#8f9aa4', { n: 10, r2: 0.2 }).cyl(0, 0.13, 0, 0.17, 0.02, '#6fb4e8', { n: 10, e: 1 }).done(),
    );
    bucket.position.set(0, 0.32, 0.6);
    her.add(bucket);
    scene.add(her);
    /* where not to stand */
    const puddle = new MeshBuilder();
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 26);
      puddle.box(Math.cos(a) * r * half, 0, Math.sin(a) * r * 0.55, 0.34, 0.015, 0.26, i % 3 ? '#4f9ad8' : '#8cc6f0', { ry: a, e: 1 });
    }
    const wet = puddle.done();
    wet.position.set(w.x, CURB + 0.01, (TUNE.wall + reach) / 2);
    wet.visible = false;
    scene.add(wet);
    const drops = Array.from({ length: 12 }, (_, i) => {
      const d = new MeshBuilder().box(0, 0, 0, 0.13, 0.3, 0.13, i % 3 ? '#6fb4e8' : '#d6eefb', { e: 1 }).done();
      d.visible = false;
      scene.add(d);
      return d;
    });
    return { w, her, bucket, wet, drops };
  });
  const moveWindows = (G, now) => {
    for (const { w, her, bucket, wet, drops } of all) {
      const out = w.out || 0;
      her.visible = out > 0;
      her.position.set(w.x, 1.55, -3 + out * 0.42);
      her.rotation.x = out * 0.16;
      bucket.rotation.x = w.wet ? 1.7 : 0;
      wet.visible = w.since !== undefined && out > 0;
      drops.forEach((d, i) => {
        d.visible = !!w.wet;
        const k = (now * 2.1 + i / 12) % 1;
        d.position.set(w.x + Math.sin(i * 5.1) * half * 0.55, 1.75 - k * k * 1.6, -2.15 + Math.cos(i * 3.7) * 0.22 + k * 0.25);
      });
    }
  };
  return { moveWindows, windowPlace: (id) => ({ x: all.find((q) => q.w.id === id).w.x, y: 2.95, z: -2.1 }) };
}
