/* What there is to pick up on the sidewalk, and the ideas you keep lit above your head. */
import { THINGS } from '../content/things.js';

export function createThings(kit) {
  const { MeshBuilder, scene, street } = kit;
  const make = (what) => {
    const m = new MeshBuilder();
    THINGS[what].draw(m);
    const g = m.done();
    scene.add(g);
    return g;
  };
  const found = street.things.map((t) => {
    const g = make(t.what);
    g.scale.setScalar(1.3);
    return { t, g };
  });
  const lights = street.things
    .filter((t) => THINGS[t.what].idea)
    .map(() => {
      const g = make('lamp');
      g.scale.setScalar(0.62);
      g.visible = false;
      return g;
    });
  const moveThings = (G, me, now) => {
    for (const { t, g } of found) {
      g.visible = !t.got;
      g.position.set(t.x, 0.68 + Math.sin(now * 2.4 + t.x) * 0.07, t.z);
      /* some of them have only one good side: they swing, and never turn their back on you */
      g.rotation.y = -0.8 + Math.sin(now * 1.3 + t.x) * 0.7;
    }
    lights.forEach((g, n) => {
      const a = now * 0.9 + (n * Math.PI * 2) / Math.max(1, G.ideas);
      g.visible = n < G.ideas && me.visible;
      g.position.set(
        me.position.x + Math.cos(a) * 0.34,
        me.position.y + G.W.height + 0.4 + Math.sin(now * 2 + n) * 0.04,
        me.position.z + Math.sin(a) * 0.34,
      );
    });
  };
  return { moveThings };
}
