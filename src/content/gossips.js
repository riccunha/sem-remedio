/* The three neighbors: where each one stands (dx: along the street from their middle, z: across it) and what she wears.
   The rules make them solid here, and the way between them stays wide enough for everybody. */
export const GOSSIPS = [
  { dx: -0.55, z: -2.32, look: { k: 0.95, top: '#23262e', skirt: '#23262e', pants: '#23262e', skin: 0, hair: '#b9b4ae', bun: 1, scarf: '#5a2f45' } },
  { dx: 0.6, z: -2.32, look: { k: 0.92, top: '#4f7a8a', skirt: '#e8e2d4', pants: '#4a4a55', skin: 3, hair: '#d8d4cf', specs: 1 } },
  { dx: 0.1, z: -0.3, look: { k: 0.98, top: '#a8485a', skirt: '#4a3344', pants: '#3a2c30', skin: 1, hair: '#6a4a3a', bun: 1, scarf: '#e8c86a' } },
];
