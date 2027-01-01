/* The superstitions that need more than a drawing in content/props.js: the salt, and the cat with its trail. */
import { TUNE } from '../rules/tune.js';

export function createOmens(kit) {
  const { T, MeshBuilder, scene, street, part, CURB } = kit;
  const salt = (o) => {
    const m = new MeshBuilder();
    /* a heap, thinner toward the edges. The same grains every time: no dice of the street are used */
    for (let i = 0; i < 70; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 70),
        s = 0.17 - r * 0.09;
      m.box(Math.cos(a) * r * o.hx, 0.01, Math.sin(a) * r * o.hz, s, 0.02 + (1 - r) * 0.07, s, i % 4 ? '#ffffff' : '#dfe4ee', { ry: a });
    }
    /* the shaker, on its side */
    m.box(0.12, 0.08, -0.18, 0.34, 0.17, 0.17, '#bfd6e6', { ry: 0.5 }).box(-0.06, 0.07, -0.08, 0.1, 0.19, 0.19, '#8b8d90', { ry: 0.5 });
    const g = m.done();
    g.position.set(o.x, CURB, o.z);
    scene.add(g);
  };
  const FUR = '#1d1b26';
  const cat = (o) => {
    const g = new T.Group();
    g.add(
      new MeshBuilder()
        .box(0, 0.2, 0, 0.18, 0.2, 0.5, FUR)
        .box(0, 0.34, 0.3, 0.22, 0.2, 0.2, FUR)
        .box(-0.07, 0.53, 0.3, 0.06, 0.09, 0.06, FUR)
        .box(0.07, 0.53, 0.3, 0.06, 0.09, 0.06, FUR)
        .box(-0.05, 0.43, 0.4, 0.05, 0.05, 0.02, '#ffd23f', { e: 1 })
        .box(0.05, 0.43, 0.4, 0.05, 0.05, 0.02, '#ffd23f', { e: 1 })
        .box(0, 0.32, -0.27, 0.06, 0.4, 0.06, FUR)
        .done(),
    );
    g.legs = [0.18, 0.18, -0.18, -0.18].map((z, i) => {
      const leg = part((m) => m.box(0, -0.2, 0, 0.06, 0.2, 0.07, FUR), i % 2 ? 0.06 : -0.06, 0.21, z);
      g.add(leg);
      return leg;
    });
    /* its trail, which is the part to stay away from. As far as the curb: the road is safe */
    g.trail = [];
    for (let z = -2.35, i = 0; z < -0.1; z += 0.32, i++) {
      const paw = new MeshBuilder()
        .box(0, 0, 0, 0.17, 0.02, 0.15, '#b46bff', { e: 1 })
        .box(-0.08, 0, 0.13, 0.06, 0.02, 0.07, '#b46bff', { e: 1 })
        .box(0, 0, 0.16, 0.06, 0.02, 0.07, '#b46bff', { e: 1 })
        .box(0.08, 0, 0.13, 0.06, 0.02, 0.07, '#b46bff', { e: 1 })
        .done();
      paw.position.set(o.x + (i % 2 ? 0.17 : -0.17), CURB + 0.01, z);
      paw.scale.setScalar(1.5);
      paw.visible = false;
      scene.add(paw);
      g.trail.push(paw);
    }
    g.o = o;
    g.scale.setScalar(1.35);
    scene.add(g);
    return g;
  };
  const cats = [];
  for (const o of street.omens) {
    if (o.k === 'salt') salt(o);
    if (o.k === 'cat') cats.push(cat(o));
  }
  /* from the wall to the other side of the road, wherever the rules say it is by now */
  const TO = 11;
  const moveCats = (G) => {
    const { runs, stays } = TUNE.omen.cat;
    for (const g of cats) {
      const u = g.o.since === undefined ? 0 : G.t - g.o.since,
        k = Math.min(1, u / runs),
        /* it waits by the wall, unless the opening screen says otherwise */
        from = g.o.from ?? -2.2,
        z = from + (TO - from) * k;
      g.position.set(g.o.x, z < 0 || z > 10 ? CURB : 0, z);
      g.visible = u < runs + 1;
      g.legs.forEach((leg, i) => (leg.rotation.x = k > 0 && k < 1 ? Math.sin(u * 22 + (i % 3 ? 0 : Math.PI)) * 0.7 : 0));
      /* the prints appear behind it, and go out one by one when the bad luck is nearly over */
      g.trail.forEach((paw, i) => (paw.visible = !g.o.chased && u > 0 && z > paw.position.z && u < stays - (g.trail.length - 1 - i) * 0.07));
    }
  };
  return { moveCats };
}
