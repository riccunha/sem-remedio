/* Plays in the town band. Practices at home, so the whole street plays in the band. */
export default {
  id: 'tuba',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.34, hz: 0.37, ox: 0, v: 2.7, height: 1.75 },
  /* the neighbors watch this much of the time they otherwise would: the rest they spend covering their ears */
  traits: { watched: 0.5 },
  words: {
    en: {
      name: 'The one with the tuba',
      kind: 'Plays in the band. The street knows',
      good: 'The neighbors cover their ears, and watch half as long.',
      bad: 'With the tuba on his back, he takes up the sidewalk of two.',
      remarks: [
        ['“You practiced until eleven. I counted.”', '“So I was awake. The second one was rather nice.”'],
        ['“Is that an instrument, or plumbing?”', '“I played the triangle once, in the procession. In 1982.”'],
        ['“And one can live from music, can one?”', '“I live from my pension. One cannot either.”'],
      ],
    },
    pt: {
      name: 'O da tuba',
      kind: 'Toca na banda. A rua toda sabe',
      good: 'As vizinhas tapam os ouvidos, e vigiam metade do tempo.',
      bad: 'Com a tuba às costas, ocupa o passeio de dois.',
      remarks: [
        ['“Ontem ensaiaste até às onze. Contei eu.”', '“Estava acordada, e depois? A segunda até era bonita.”'],
        ['“Isso é um instrumento ou canalização?”', '“Eu toquei ferrinhos na procissão. Em 1982.”'],
        ['“E vive-se da música, é?”', '“Eu vivo da reforma. Também não se vive.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      tw: 0.5,
      top: '#27386e',
      pants: '#27386e',
      shoe: '#17182c',
      skin: SKIN[1],
      hair: '#2a1f1a',
      cap: '#27386e',
    });
    const GOLD = '#f0b429',
      DARK = '#c98a1c',
      m = new MeshBuilder();
    /* the uniform */
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) m.box(s * 0.09, 0.1 + i * 0.14, 0.14, 0.04, 0.04, 0.015, GOLD);
    for (const s of [-1, 1]) m.box(s * 0.25, 0.54, 0, 0.15, 0.04, 0.26, GOLD);
    m.box(0, 0.885, 0.19, 0.09, 0.07, 0.02, GOLD);
    /* the tuba, on his back: the coils, and the bell over his head */
    m.cyl(0, 0.04, -0.3, 0.27, 0.16, DARK, { n: 14, rx: Math.PI / 2 }).cyl(0, 0.04, -0.34, 0.17, 0.2, '#7a5212', { n: 12, rx: Math.PI / 2 });
    m.cyl(0.22, 0.42, -0.32, 0.09, 0.56, GOLD, { n: 12, r2: 0.13 }).cyl(0.22, 0.9, -0.3, 0.13, 0.42, GOLD, { n: 16, r2: 0.42 });
    m.cyl(0.22, 1.115, -0.3, 0.36, 0.02, '#8a5f14', { n: 16 });
    m.cyl(-0.2, 0.4, -0.32, 0.05, 0.5, GOLD, { n: 8 }).box(-0.2, 0.62, -0.2, 0.05, 0.05, 0.26, GOLD);
    for (let i = 0; i < 3; i++) m.cyl(-0.08 + i * 0.09, 0.3, -0.24, 0.03, 0.16, '#ffe9a8', { n: 8 });
    g.parts.body.add(m.done());
    return g;
  },
};
