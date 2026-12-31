/* The opening screen takes turns between these, one each time you come back to it. The first is for first visits.
     walker: where she is, in meters from the middle of the wall. face: which way she looks, in radians
     omens: what she is thinking twice about. The cat waits at `from`, across the street
     poster: the billboard behind the wall
     wide, tall: the camera for a wide and for an upright window, also from the middle. {p: place, t: looks at, f: lens} */
const LUCK = [
  { k: 'cat', x: 0, z: -1.3, from: -1.1 },
  { k: 'salt', x: 1.35, z: -0.75, hx: 0.55, hz: 0.45 },
  { k: 'ladder', x: 2.7 },
];
export const OPENINGS = [
  /* a black cat, spilled salt and a ladder, under the billboard that says it all */
  {
    walker: { x: -2.3, z: -0.8 },
    face: 1.9,
    omens: LUCK,
    poster: { wide: { x: -2.1, y: 3.05, z: -3.2, w: 4.3 }, tall: { x: -1.4, y: 3.5, z: -3.2, w: 6.4 } },
    wide: { p: [-3.2, 1.7, 8.6], t: [-0.4, 2, -2], f: 47 },
    tall: { p: [-0.6, 2, 11], t: [-0.6, 2.2, -2], f: 50 },
  },
  /* over her shoulder, with all of it still to come */
  {
    walker: { x: -3.2, z: -1 },
    face: 1.5,
    omens: LUCK,
    wide: { p: [-7.4, 2.3, 1.6], t: [0.6, 0.6, -1], f: 46 },
    tall: { p: [-8, 2.6, 1.2], t: [0.4, 0.9, -1], f: 48 },
  },
  /* the cat's side of the story */
  {
    walker: { x: -2.6, z: -1.2 },
    face: 1.3,
    omens: LUCK,
    wide: { p: [1.6, 0.7, 3.4], t: [-1.5, 1, -1.4], f: 56 },
    tall: { p: [1.4, 0.9, 4.6], t: [-1.2, 1, -1.4], f: 56 },
  },
];
