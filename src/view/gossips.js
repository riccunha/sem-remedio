/* The neighbors: two against the wall and one at the curb. They look at you, or at each other. */
import { GOSSIPS } from '../content/gossips.js';

export function createGossips(kit) {
  const { T, scene, street, person, tex, SKIN, CURB } = kit;
  const groups = street.gossips.map((g) => {
    const women = GOSSIPS.map(({ dx, z, look }) => {
      const w = person({ ...look, skin: SKIN[look.skin] });
      w.position.set(g.x + dx, CURB, z);
      scene.add(w);
      return w;
    });
    /* watch out: they are looking. It faces the camera, and nothing hides it */
    const map = tex(['!'], '#2a1f45', '#ffd23f', 2, '#2a1f45'),
      warn = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false, fog: false, transparent: true }));
    warn.scale.set(0.8 * map.asp, 0.8, 1);
    warn.position.set(g.x, 2.55, -1.3);
    warn.renderOrder = 98;
    warn.visible = false;
    scene.add(warn);
    return { g, women, warn };
  });
  const turn = (w, to, dt) => {
    const d = to - w.rotation.y;
    w.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 7);
  };
  const moveGossips = (G, dt, now, calm) => {
    for (const { g, women, warn } of groups) {
      const chat = G.chat?.id === g.id,
        /* they have nothing more to say to you, and suddenly the wall is interesting */
        away = g.silenced,
        watching = chat || (!g.done && g.mood === 'watch');
      warn.visible = !g.done && !g.busy && (g.mood === 'watch' || (!!g.soon && (calm || Math.sin(now * 18) > 0)));
      women.forEach((w, i) => {
        const p = w.position,
          argue = g.busy === 'argue',
          talks = argue ? true : away || g.busy ? false : watching ? chat && Math.floor(now * 1.2) % 3 === i : Math.floor(now * 1.6) % 3 === i;
        /* at you, or at the middle of the three */
        /* hurt by the critic, they have eyes for nobody else */
        turn(
          w,
          g.busy === 'hurt'
            ? Math.atan2(street.guest.x - p.x, -2.25 - p.z)
            : away
              ? i === 2
                ? 0
                : Math.PI
              : watching
                ? Math.atan2(G.x - p.x, G.z - p.z)
                : Math.atan2(g.x - p.x, -1.3 - p.z),
          dt,
        );
        w.parts.body.rotation.x = watching ? 0 : 0.16;
        w.parts.armR.rotation.x = talks ? -1.3 + Math.sin(now * (argue ? 15 : 9) + i * 2) * (argue ? 0.6 : 0.35) : -0.35;
        w.parts.armL.rotation.x = -0.35;
      });
    }
  };
  return { moveGossips, gossipPlace: (id) => ({ x: groups.find((q) => q.g.id === id).g.x, y: 2.5, z: -1.3 }) };
}
