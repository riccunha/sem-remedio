/* Lamego, or a town a lot like it: granite, terraced hills, and a face behind every curtain. Everything that makes the game
   look like one place and not another is in this folder. See docs/CHANGE_THE_CITY.md */
import words from './words.js';

export default {
  words,
  /* on the council's signs, in pixel letters: capitals, about 15 letters */
  name: 'LAMEGO',
  /* an invented coat of arms: the evil eye. Not the real one of the town */
  crest: {
    rows: [
      'ggggggggggggg',
      'gwwwwwwwwwwwg',
      'gwwwwwwwwwwwg',
      'gwwwwwwwwwwwg',
      'gwwwbbbbbwwwg',
      'gwwbwwwwwbwwg',
      'gwbwwiiiwwbwg',
      'gbwwwikiwwwbg',
      'gwbwwiiiwwbwg',
      'gwwbwwwwwbwwg',
      'gwwwbbbbbwwwg',
      'gwwwwwwwwwwwg',
      '.gwwwwwwwwwg.',
      '..ggwwwwwgg..',
      '....ggggg....',
    ],
    colors: { g: '#7d7f83', w: '#ffffff', b: '#1f3f7a', i: '#3f8fd0', k: '#17182c' },
  },
  /* the billboards: the strip at the top, and the slogan under the photo */
  poster: { head: '#ffffff', headPaper: '#23808c', slogan: '#23404a', paper: '#f7f5ee' },
  sky: {
    /* from the top of the sky to the horizon */
    gradient: [
      [0, '#5f8fc4'],
      [0.2, '#8db4d8'],
      [0.36, '#bcd0de'],
      [0.46, '#efe3cf'],
      [0.54, '#ffe9bd'],
      [1, '#ffeec9'],
    ],
    fog: '#c4cfd6',
    sun: '#ffe2b4',
    light: '#dfe9f6',
    bounce: '#7d8478',
  },
  /* the houses, in the order they line up. Options: see house() in view/buildings.js */
  houses: [
    { wall: '#f1eee6', height: 6.4, trim: '#8b8d90', plinth: '#8b8d90', corners: '#8b8d90', shutters: '#6b2f2f', oldTiles: 1, balcony: 1 },
    {
      wall: '#e6cf94',
      height: 4,
      trim: '#8b8d90',
      plinth: '#7d7f83',
      cornice: '#8b8d90',
      stains: '#d3b878',
      doorColor: '#5b3a2a',
      doorPanels: '#4a2e21',
    },
    { wall: '#f4f1ea', height: 6.6, trim: '#8b8d90', plinth: '#7d7f83', lintels: 1, shutters: '#2f5a44', oldTiles: 1 },
    { wall: '#b9b6ad', height: 3.95, trim: '#8b8d90', plinth: '#7d7f83', chimney: 1, closed: 1, oldTiles: 1, stains: '#a3a097' },
    { wall: '#e3b7a2', height: 6.2, trim: '#f3f1ea', plinth: '#8b8d90', corners: '#8b8d90', balcony: 1, stains: '#cfa08a' },
    { wall: '#f1eee6', height: 4, trim: '#8b8d90', plinth: '#8b8d90', doorColor: '#7a2f38', doorPanels: '#5f232b' },
    /* town houses: granite all over, and yellow with a balcony */
    { wall: '#a39d90', height: 6.6, trim: '#c0b9aa', plinth: '#857f74', balcony: 1, lintels: 1, oldTiles: 1, stains: '#918b7f' },
    { wall: '#dfc07e', height: 6.8, trim: '#8f8a7f', plinth: '#8f8a7f', corners: '#8f8a7f', balcony: 1, lintels: 1, stains: '#cbab69' },
  ],
  /* the way down, drawn by view/slope.js. from: meters along the game's street. down: how steep, so 0.05 is 5 in 100.
     These are the slopes of the real streets, as well as elevation maps and a cyclists' record of the climb can tell:
     Praça do Comércio, Rua de Almacave, Rua da Olaria, and the avenue. The houses stand straight, in steps */
  slope: [
    { from: 34, down: 0.05 },
    { from: 64, down: 0.08 },
    { from: 126, down: 0.14 },
    { from: 168, down: 0 },
  ],
  /* the walk from the town hall to the school, in the order of the real streets. The game's street is shorter, so this keeps
     the proportions. See view/landmarks.js for everything that can be on it.
     meters: how long the real one is (from OpenStreetMap). name: on the sign where it starts, in pixel letters
     houses: which of the houses above. green: may have hedges. cobbles: granite cubes on the road. lamps: iron street lamps
     across: what is on the other side of the road, and how many meters wide. Without `wide` it takes all that is left
     above: what looks down on it from behind the houses */
  route: [
    { meters: 100, houses: [0, 2, 7], green: true, across: [{ is: 'garden' }] },
    { meters: 90, name: 'PRAÇA DO COMÉRCIO', houses: [6, 7, 0, 4], lamps: true, across: [] },
    {
      meters: 200,
      name: 'RUA DE ALMACAVE',
      houses: [6, 2, 1, 5, 0],
      cobbles: true,
      lamps: true,
      across: [
        { is: 'church', wide: 15 },
        { is: 'friary', wide: 13 },
      ],
      above: 'castle',
    },
    { meters: 120, name: 'RUA DA OLARIA', houses: [3, 1, 5, 6], cobbles: true, lamps: true, across: [{ is: 'stores' }] },
    { meters: 60, name: 'AVENIDA', houses: [7, 0, 6, 2], green: true, across: [{ is: 'avenue' }] },
  ],
  /* walls of granite: the mortar, the stones, and what grows on top */
  stone: {
    mortar: '#6b6c6a',
    stones: ['#8b8c8a', '#9a9b98', '#a8a7a1', '#7f807f', '#b3b1a9', '#93918a'],
    top: ['#7d7a62', '#6f7450', '#8a8670', '#77804e'],
  },
  /* camellias, on the sidewalk and across the road. In the window boxes too, with some leaves */
  flowers: {
    leaf: '#2f6a45',
    petals: ['#d8405f', '#e8708a', '#f3b6c4', '#fbeef0', '#c22f4a'],
    boxes: ['#d8405f', '#e8708a', '#fbeef0', '#3f7a52', '#c22f4a'],
  },
  /* what is at the end of the street: hills in terraces of vines. No sea here, so the "water" is the valley floor */
  horizon: {
    water: '#7d9a58',
    glints: ['#a9b866', '#6f8c4e', '#93a85c'],
    fields: ['#8fa14e', '#a89a4a', '#7c9048', '#b58a45', '#96a855', '#a06f42'],
    hedges: '#7a6a4c',
    walls: '#fbf6ee',
    roofs: '#c4694a',
    /* the church at the top of all those steps, on the hill at the end of the view */
    sanctuary: { x: 108, z: 11 },
    /* the castle, seen over the roofs from the town hall */
    tower: { x: 74, z: 0.6 },
    /* the hills. Each one: how high, where its top is (x, z), and how far it spreads each way */
    hills: [
      { high: 19, x: 112, z: 10, dx: 420, dz: 330 },
      { high: 16, x: 104, z: -40, dx: 520, dz: 380 },
      { high: 10, x: 122, z: -8, dx: 300, dz: 120 },
      { high: 9, x: 112, z: 74, dx: 600, dz: 300 },
    ],
  },
};
