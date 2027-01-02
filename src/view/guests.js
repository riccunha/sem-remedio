/* The two special characters: the critic with her grades, and the diva with her spotlight. See rules/guests.js. */
import { GOSSIPS } from '../content/gossips.js';
import { TUNE } from '../rules/tune.js';

const CRITIC = { k: 0.97, tw: 0.38, leg: 0.84, top: '#d9dde2', pants: '#39486a', shoe: '#ffffff', skin: 0, hair: '#2f1f1a', long: 1, vneck: 1 };
const DIVA = { k: 0.97, top: '#7a2f5a', skirt: '#3d2340', pants: '#23202c', skin: 0, hair: '#17151c' };
/* what is on her card. For you, one for each thing that is wrong with you; the neighbors get theirs over their heads */
const GRADE = { selfie: '10', you0: '4', you1: '3', you2: '2', asks: '3', nod: '3,5', back: '10', road: '0', over: '10' };
const THEIRS = ['2', '1', '2'];

export function createGuests(kit) {
  const { T, MeshBuilder, scene, street, person, plate, SKIN, CURB } = kit;
  const g = street.guest;
  if (!g) return { moveGuest() {}, guestPlace: () => null };
  const wall = TUNE.guest.wall,
    look = g.k === 'critic' ? CRITIC : DIVA,
    her = person({ ...look, skin: SKIN[look.skin] }),
    extra = new MeshBuilder(),
    { armL, armR, legL, legR, body } = her.parts,
    signs = {},
    theirs = [];
  her.position.set(g.x, CURB, wall);
  scene.add(her);
  let light = null,
    tail = null;
  if (g.k === 'critic') {
    /* a watch, pinned on upside down */
    extra.box(0.12, 0.27, 0.15, 0.08, 0.03, 0.02, '#c98f1c').box(0.12, 0.21, 0.15, 0.03, 0.08, 0.015, '#8b8d90');
    extra
      .cyl(0.12, 0.155, 0.155, 0.055, 0.025, '#8b8d90', { rx: Math.PI / 2, n: 12 })
      .cyl(0.12, 0.155, 0.17, 0.042, 0.012, '#ffffff', { rx: Math.PI / 2, n: 12, e: 1 });
    /* a stethoscope, worn like a necklace: she listens to nobody's heart but her own */
    const TUBE = '#2f8f8a';
    for (const s of [-1, 1])
      extra.box(s * 0.13, 0.46, 0.02, 0.045, 0.045, 0.3, TUBE).box(s * 0.095, 0.33, 0.165, 0.035, 0.28, 0.03, TUBE, { rz: s * -0.3 });
    extra.box(0, 0.47, -0.15, 0.3, 0.045, 0.04, TUBE).box(0.0, 0.14, 0.17, 0.035, 0.16, 0.03, TUBE);
    extra
      .cyl(0, 0.05, 0.175, 0.06, 0.035, '#cfd4da', { rx: Math.PI / 2, n: 12 })
      .cyl(0, 0.05, 0.195, 0.035, 0.012, '#8b8d90', { rx: Math.PI / 2, n: 12 });
    /* three pens in one pocket, all of them red */
    extra.box(-0.13, 0.2, 0.145, 0.11, 0.1, 0.02, '#f6f8fa');
    for (const i of [0, 1, 2]) extra.box(-0.165 + i * 0.035, 0.275, 0.15, 0.018, 0.08, 0.018, i === 1 ? '#8c2320' : '#c8322e');
    /* the phone she looks at herself in */
    armL.add(new MeshBuilder().box(0, -0.66, 0.07, 0.11, 0.2, 0.02, '#23262e').box(0, -0.65, 0.083, 0.09, 0.17, 0.01, '#8fb0d0', { e: 1 }).done());
    const paperOf = (grade) =>
      plate([grade], '#17182c', '#ffffff', grade.length > 1 ? 0.62 + (grade.length - 2) * 0.12 : 0.46, {
        glow: 1,
        pad: 2,
        border: '#c8322e',
        two: 1,
      });
    for (const [mood, grade] of Object.entries(GRADE)) {
      const card = new T.Group(),
        paper = paperOf(grade);
      paper.position.y = 0.34;
      card.add(paper, new MeshBuilder().box(0, -0.12, -0.01, 0.035, 0.3, 0.02, '#8a5f3a').done());
      scene.add(card);
      signs[mood] = card;
    }
    const group = street.gossips.find((q) => q.id === g.gossips);
    GOSSIPS.forEach(({ dx, z }, i) => {
      const paper = paperOf(THEIRS[i]);
      paper.position.set(group.x + dx, CURB + 2.15, z);
      paper.rotation.y = -Math.PI / 2 + 0.2;
      paper.visible = false;
      scene.add(paper);
      theirs.push(paper);
    });
  } else {
    /* a lot of hair, and a nose that points at the sky */
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        up = (i % 12) / 12,
        r = 0.2 + ((i * 7) % 5) * 0.018;
      if (Math.cos(a) > 0.35 && up < 0.72) continue;
      extra.box(Math.sin(a) * r, 0.5 + up * 0.5, Math.cos(a) * r * 0.85 - 0.04, 0.13, 0.11, 0.13, i % 4 ? DIVA.hair : '#2a2733', { ry: a });
    }
    extra.box(0, 0.72, 0.2, 0.055, 0.1, 0.06, SKIN[DIVA.skin], { rx: -0.6 });
    /* the scarf: round the neck, and the rest of it flying behind her */
    extra.box(0, 0.5, 0, 0.36, 0.11, 0.36, '#ffd05a');
    tail = new T.Group();
    for (let i = 0; i < 5; i++) {
      const piece = new MeshBuilder().box(0, 0, 0, 0.17, 0.13, 0.03, i % 2 ? '#ffd05a' : '#f0b83a').done();
      piece.position.x = -0.24 - i * 0.16;
      tail.add(piece);
    }
    tail.position.y = 0.52;
    body.add(tail);
    /* wherever she is, somebody has the spotlight on her. Nobody knows who */
    const glow = (shape, opacity) => {
      const m = new T.Mesh(
        shape,
        new T.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity, depthWrite: false, side: T.BackSide, fog: false }),
      );
      m.renderOrder = 5;
      return m;
    };
    light = new T.Group();
    const beam = glow(new T.CylinderGeometry(0.12, 0.85, 5, 20, 1, true), 0.16),
      pool = glow(new T.CircleGeometry(0.85, 24), 0.4);
    beam.position.y = 2.5;
    pool.rotation.x = Math.PI / 2;
    pool.position.y = 0.05;
    light.add(beam, pool);
    scene.add(light);
  }
  body.add(extra.done());

  const towards = (to, dt, quick = 8) => {
    her.rotation.y += Math.atan2(Math.sin(to - her.rotation.y), Math.cos(to - her.rotation.y)) * Math.min(1, dt * quick);
  };
  const ease = (o, key, to, dt, quick = 7) => (o[key] += (to - o[key]) * Math.min(1, dt * quick));
  function critic(G, dt, now) {
    const group = street.gossips.find((q) => q.id === g.gossips),
      judged = g.mood === 'them' || g.mood === 'over',
      at = g.mood === 'selfie' ? [g.x - 1, 0] : judged ? [group.x, -1.5] : [G.x, G.z];
    towards(Math.atan2(at[0] - g.x, at[1] - wall), dt);
    /* the phone is up while there is nobody else to look at */
    ease(armL.rotation, 'x', g.mood === 'selfie' ? -1.5 : -0.3, dt);
    ease(armR.rotation, 'x', -2.6 + Math.sin(now * 2) * 0.05, dt);
    body.rotation.z = Math.sin(now * 1.4) * 0.03;
    /* from head to toe, and back up */
    ease(body.rotation, 'x', g.mood === 'looks' || g.mood === 'you' ? 0.14 + Math.sin(now * 2.2) * 0.12 : 0, dt, 5);
    theirs.forEach((card, i) => {
      card.visible = g.mood === 'over' || (g.mood === 'them' && g.t > i * 0.45);
      card.position.y = CURB + 2.15 + Math.sin(now * 3 + i) * 0.03;
    });
    for (const [mood, card] of Object.entries(signs)) {
      card.visible = mood === (g.mood === 'you' ? 'you' + g.n : g.mood);
      /* always toward you: a grade is for reading */
      card.position.set(g.x + 0.27, CURB + 1.78 + Math.sin(now * 2) * 0.02, wall + 0.3);
      card.rotation.y = -Math.PI / 2 + 0.75;
    }
  }
  function diva(G, dt, now, calm) {
    const runs = g.mood === 'runs',
      down = g.mood === 'down',
      hides = g.mood === 'hides',
      /* behind you, or caught at it */
      after = g.mood === 'follows' || hides,
      walks = runs || (after && g.walks);
    her.position.x = g.x;
    /* past everybody, along the gutter */
    ease(her.position, 'z', runs ? TUNE.guest.gutter : after ? g.z : wall, dt, runs ? 9 : 6);
    towards(walks ? Math.PI / 2 : hides ? Math.PI : down ? 0 : Math.atan2(G.x - g.x, G.z - wall), dt);
    ease(her.rotation, 'z', down ? 1.5 : 0, dt, down ? 5 : 9);
    ease(her.position, 'y', (her.position.z > 0 ? 0 : CURB) + (down ? 0.16 : 0), dt, 9);
    const s = runs ? Math.sin(now * 16) * 0.9 : walks ? Math.sin(now * 9) * 0.6 : 0;
    legL.rotation.x = s;
    legR.rotation.x = -s;
    /* the back of one hand to her forehead, and the other arm out for whoever may want to catch her */
    ease(armR.rotation, 'x', runs ? -s : hides ? 0 : down ? -2.9 : -2.5, dt);
    ease(armR.rotation, 'z', runs || hides ? 0 : down ? 0.3 : -0.45, dt);
    ease(armL.rotation, 'x', runs ? s : 0, dt);
    ease(armL.rotation, 'z', runs || hides ? 0 : down ? -0.4 : -1.2 + Math.sin(now * 3) * 0.12, dt);
    ease(body.rotation, 'x', runs ? 0.25 : down || hides ? 0 : -0.16, dt);
    const wind = calm ? 0.3 : 1;
    tail.children.forEach((piece, i) => {
      piece.position.y = Math.sin(now * 6 - i * 0.9) * 0.05 * (i + 1) * 0.6 * wind;
      piece.position.z = -0.1 - i * 0.03 + Math.cos(now * 5 - i) * 0.02 * wind;
    });
    light.position.set(g.x + (down ? -0.6 : 0), her.position.z > 0 ? 0 : CURB, her.position.z);
  }
  return {
    moveGuest: (G, dt, now, still) => (g.k === 'critic' ? critic(G, dt, now) : diva(G, dt, now, still)),
    guestPlace: () => her.position,
  };
}
