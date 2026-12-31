/* What the game calls you at the end. The first one that fits wins; the words are under `titles`. */
export const TITLES = [
  ['homebody', (G) => G.S.noParking && G.over === 'snap'],
  ['parker', (G) => G.over === 'snap'],
  ['eel', (G) => G.narrow !== null && G.narrow <= G.W.hz * 200 + 6],
  ['danger', (G) => G.over === 'win' && G.ideas >= 3],
  ['soaked', (G) => G.splashes >= 2],
  ['mirror', (G) => G.comebacks >= 2],
  ['news', (G) => G.questions >= 4],
  ['courier', (G) => G.delivered >= 2],
  ['jinxed', (G) => G.omens >= 3],
  ['unstoppable', (G) => G.bestStreak >= 6],
  ['royalist', (G) => G.crowns >= 6],
  ['bureaucrat', (G) => G.tickets >= 2],
  ['gourmet', (G) => G.pastries >= 5],
  ['car', (G) => G.roadTime > 20],
  ['lucky', (G) => G.S.noParking && G.over === 'win' && G.omens === 0],
  ['saint', (G) => !G.S.noParking && G.over === 'win' && G.crowns === 0],
  ['pedestrian', () => true],
];
export const titleFor = (G) => TITLES.find(([, fits]) => fits(G))[0];
