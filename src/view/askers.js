/* Freeloaders, and whoever is waiting for what they make you carry. They stand where the rules say. */
import { LOADS } from '../content/loads.js';
import { TUNE } from '../rules/tune.js';

const LOOKS = [
  { top: '#5a4a7a', skirt: '#3d3355', pants: '#3a3444', skin: 0, hair: '#d8d4cf', bun: 1, scarf: '#8a7ab0' },
  { top: '#7a8a5a', pants: '#4a4438', skin: 3, hair: '#8d8a86', cap: '#4f5a3c', tache: 1 },
  { top: '#c8553a', skirt: '#7a2f38', pants: '#3a2c30', skin: 1, hair: '#2a2430', long: 1 },
  { top: '#3f6a8a', pants: '#2c2f3a', skin: 0, hair: '#5a3b2a', vneck: 1, belly: 1 },
  { top: '#2f3540', skirt: '#23262e', pants: '#23262e', skin: 3, hair: '#b9b4ae', bun: 1, specs: 1 },
  { top: '#d9a23a', pants: '#5a4634', skin: 2, hair: '#1d1b26', specs: 1 },
];

export function createAskers(kit) {
  const { T, MeshBuilder, scene, street, person, SKIN, CURB } = kit;
  const thing = (what) => {
    const m = new MeshBuilder();
    LOADS[what].draw(m);
    return m.done();
  };
  const somebody = (n, x, z) => {
    const look = LOOKS[n % LOOKS.length],
      g = person({ ...look, skin: SKIN[look.skin] });
    g.position.set(x, CURB, z);
    scene.add(g);
    return g;
  };
  /* both arms forward, as if holding a tray */
  const arms = (g, up) => {
    g.parts.armL.rotation.x = g.parts.armR.rotation.x = up;
  };
  const pairs = street.askers.map((a) => {
    const n = street.seed + a.id,
      from = somebody(n, a.x, a.z),
      to = somebody(n + 1 + (n % 4), a.to, TUNE.asker.wall),
      load = thing(a.what);
    scene.add(load);
    return { a, from, to, load, z: a.z };
  });
  const moveAskers = (G, dt, me, now) => {
    for (const p of pairs) {
      const { a, from, to, load } = p,
        moved = Math.abs(a.z - p.z) > 0.001;
      p.z = a.z;
      from.position.z = a.z;
      /* they look at you while they want something, and at the road the rest of the time */
      const want = a.state === 'comes' || a.state === 'gave' ? Math.atan2(G.x - a.x, G.z - a.z) : 0;
      from.rotation.y += Math.atan2(Math.sin(want - from.rotation.y), Math.cos(want - from.rotation.y)) * Math.min(1, dt * 8);
      const s = moved ? Math.sin(now * 9) * 0.5 : 0;
      from.parts.legL.rotation.x = s;
      from.parts.legR.rotation.x = -s;
      const mine = a.state === 'gave',
        done = a.state === 'given';
      arms(from, mine || done ? 0 : -1.25);
      /* waving, so that you know who this is for */
      to.parts.armR.rotation.z = mine ? 2.5 + Math.sin(now * 8) * 0.35 : 0;
      arms(to, done ? -1.25 : 0);
      /* the thing goes from one to the other, by way of you */
      const who = done ? to : mine ? me : from,
        ang = who.rotation.y,
        far = mine ? 0.3 + G.W.hz : 0.42,
        high = mine ? Math.min(1.05, G.W.height * 0.62) : 1.02;
      load.position.set(
        who.position.x + Math.sin(ang) * far,
        who.position.y + high + (LOADS[a.what].hen ? Math.abs(Math.sin(now * 7)) * 0.05 : 0),
        who.position.z + Math.cos(ang) * far,
      );
      load.rotation.y = ang;
      load.visible = !mine || me.visible;
    }
  };
  /* where the arrow goes: over whoever is waiting for what you carry */
  const waiting = (G) => (G.load ? new T.Vector3(G.load.to, 0, TUNE.asker.wall) : null);
  const place = (id) => pairs.find((p) => p.a.id === id);
  return { moveAskers, waiting, askerPlace: (id) => place(id).from.position, takerPlace: (id) => place(id).to.position };
}
