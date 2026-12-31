/* Books and lamps on the sidewalk, the ones you carry lit above your head, and the person who wishes you well. */
import { TUNE } from '../rules/tune.js';

export function createIdeas(kit) {
  const { MeshBuilder, scene, street, person, SKIN, CURB } = kit;
  const lamp = (m = new MeshBuilder()) =>
    m
      .cyl(0, 0.16, 0, 0.15, 0.2, '#ffe27a', { n: 10, e: 1 })
      .cyl(0, 0.03, 0, 0.09, 0.08, '#ffd23f', { n: 10, r2: 0.13, e: 1 })
      .cyl(0, -0.08, 0, 0.08, 0.1, '#8b8d90', { n: 8 })
      .cyl(0, -0.13, 0, 0.05, 0.04, '#4a4d55', { n: 8 });
  const COVERS = ['#2f6fe0', '#c8553a', '#2a8a62', '#7a4fb0'];
  const book = (id) =>
    new MeshBuilder()
      .box(0, -0.14, 0, 0.3, 0.38, 0.05, '#fff6df', { e: 1 })
      .box(0, -0.16, 0.035, 0.32, 0.42, 0.03, COVERS[id % 4])
      .box(0, -0.16, -0.035, 0.32, 0.42, 0.03, COVERS[id % 4])
      .box(-0.16, -0.16, 0, 0.03, 0.42, 0.1, COVERS[id % 4])
      .box(0.02, 0.08, 0.055, 0.18, 0.05, 0.01, '#ffd23f', { e: 1 });
  const found = street.ideas.map((i) => {
    const g = (i.what === 'lamp' ? lamp() : book(i.id)).done();
    g.scale.setScalar(1.35);
    scene.add(g);
    return { i, g };
  });
  /* one little light for each idea you could have */
  const lights = street.ideas.map(() => {
    const g = lamp().done();
    g.scale.setScalar(0.62);
    g.visible = false;
    scene.add(g);
    return g;
  });
  let friend = null;
  if (street.friend) {
    friend = person({ top: '#ff8a3a', pants: '#2f4f7a', skin: SKIN[2], hair: '#1d1b26', shoe: '#f3f1ea', pack: '#2a8a62', vneck: 1 });
    friend.position.set(street.friend.x, CURB, TUNE.asker.wall);
    scene.add(friend);
  }
  let rise = 0;
  const moveIdeas = (G, dt, me, now) => {
    for (const { i, g } of found) {
      g.visible = !i.got;
      g.position.set(i.x, 0.62 + Math.sin(now * 2.4 + i.x) * 0.07, i.z);
      g.rotation.y = now * 1.5 + i.x;
    }
    /* once you arrive they go up, like lanterns */
    rise = G.over === 'win' ? rise + dt : 0;
    lights.forEach((g, n) => {
      const a = now * 0.9 + (n * Math.PI * 2) / Math.max(1, G.ideas),
        r = 0.36 + rise * (0.5 + (n % 3) * 0.25);
      g.visible = n < G.ideas && (me.visible || rise > 0);
      g.position.set(
        me.position.x + Math.cos(a) * r,
        me.position.y + G.W.height + 0.38 + Math.sin(now * 2 + n) * 0.04 + rise * rise * (0.42 + (n % 4) * 0.12),
        me.position.z + Math.sin(a) * r,
      );
    });
    if (friend) {
      const near = Math.abs(friend.position.x - G.x) < 7,
        to = near ? Math.atan2(G.x - friend.position.x, G.z - friend.position.z) : 0;
      friend.rotation.y += Math.atan2(Math.sin(to - friend.rotation.y), Math.cos(to - friend.rotation.y)) * Math.min(1, dt * 5);
      friend.parts.armR.rotation.z = near ? 2.6 + Math.sin(now * 9) * 0.35 : 0;
    }
  };
  return { moveIdeas };
}
