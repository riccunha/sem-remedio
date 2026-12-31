/* Reasons to leave the house. The words for each one are in words/en.js and words/pt.js, under `goals` and `world`.
   opens: the clock at the start, in minutes. length: of the street in meters, if not the usual. blocks: the only blocks on this street, or all of them but the freeloaders, the gossips and the old ladies.
   patience, idle, time: how much you start with, how much of it goes every second, and how many seconds there are, if not as in rules/tune.js.
   always: blocks that are on every street, somewhere.
   noParking: nobody parks here, so there is nothing to crown, call about or move, and those buttons are gone. door: what stands at the door itself (x). building: what waits at the end.
   from: the building where the walk starts, if it is not a house like the others. */
export const ERRANDS = {
  bakery: {
    opens: 12 * 60 + 57,
    /* half on the sidewalk, right at the door: somebody else came for bread */
    door(b, x) {
      b.car(x - 1.2, -0.55, { tilt: true, kind: 'bread' });
      b.prop('baskets', x - 5.7, -2.35);
    },
    building(kit, m, s, x, w) {
      const { T, scene, words, house, shop, plate } = kit;
      house(m, x, w - 0.1, 6.5, '#eeebe3', {
        trim: '#5a5c62',
        plinth: '#35b3c4',
        shop: 1,
        shutters: '#2a6b52',
        corners: '#35b3c4',
        mailbox: 1,
        z: -2.8,
      });
      shop(m, x, 6.8, '#c8553a', '#fff3dc', { frame: '#2b4a4c', in: '#fff0c0', door: '#2a6b52', aw: 1 });
      /* loaves in the window, seen from the street: the baskets outside are solid, so props.js draws them */
      const crust = ['#c98a3a', '#b9772e', '#d9a052'];
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 7; i++)
          m.box(x - 2.4 + i * 0.56, 0.95 + row * 0.62, -2.52, 0.42, 0.24, 0.24, crust[(i + row) % 3], { tx: 0.7, tz: 0.7, e: 1 }).box(
            x - 2.4 + i * 0.56,
            1.12 + row * 0.62,
            -2.42,
            0.06,
            0.06,
            0.12,
            '#f0d29a',
            { e: 1 },
          );
      const p = plate([words.shopSign.bakery], '#fff3dc', '#8a3a24', 3, { glow: 1, pad: 2, border: '#ffffff' });
      p.position.set(x, 3.32, -2.2);
      scene.add(p);
      const l = new T.PointLight('#ffd9a0', 0.55, 8, 1.6);
      l.position.set(x, 1.9, -0.9);
      scene.add(l);
    },
  },
  /* Instituto Horizonte, a school that does not exist: the calm, modern end of a street full of gossip. The first class is at nine */
  school: {
    opens: 8 * 60 + 58,
    length: 193,
    from: 'hall',
    /* less patience and less time than usual: this is not a street for beginners */
    patience: 60,
    idle: 0.55,
    time: 120,
    noParking: true,
    always: ['gossips', 'gossips', 'window', 'window', 'asker', 'asker', 'ladder', 'salt', 'cat'],
    blocks: ['gossips', 'window', 'asker', 'ladder', 'salt', 'cat', 'posts', 'doors', 'pinch', 'flowers'],
    building(kit, m, s, x, w) {
      const { T, scene, words, house, shop, plate } = kit;
      house(m, x, w - 0.1, 6.8, '#efece2', { trim: '#8b8d90', plinth: '#8b8d90', corners: '#8b8d90', lintels: 1, shop: 1, z: -2.8 });
      shop(m, x, 6.8, '#4f6d8a', '#e8edf0', { frame: '#39444f', in: '#dfeaf0', door: '#39444f' });
      const p = plate([words.shopSign.school], '#ffffff', '#39506b', 3, { glow: 1, pad: 2, border: '#ffffff' });
      p.position.set(x, 3.32, -2.2);
      scene.add(p);
      const l = new T.PointLight('#e6f0ff', 0.45, 8, 1.6);
      l.position.set(x, 1.9, -0.9);
      scene.add(l);
    },
  },
};
