/* Home for August, with a full suitcase and a year's worth of patience. */
export default {
  id: 'emigrant',
  /* the only month he is in town */
  season: 8,
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.28, hz: 0.31, ox: 0, v: 2.8, height: 1.75 },
  /* patience to start with, in place of what the walk gives. Bad luck costs this many times as much */
  traits: { patience: 80, omens: 2 },
  words: {
    en: {
      name: 'The emigrant',
      kind: 'Here in August, for the holidays',
      good: 'He is on holiday, and leaves home with more patience than anybody.',
      bad: 'He missed everything, even the bad luck. It costs him double.',
      remarks: [
        ['“So when are you coming back for good?”', '“Me? If I had left, I would not be back.”'],
        ['“They pay well over there, do they?”', '“My brother said so. He never said how much.”'],
        ['“Such a big house, closed all year.”', '“I water your plants. And the closets are fine too.”'],
      ],
    },
    pt: {
      name: 'O emigrante',
      kind: 'Está cá em agosto, de férias',
      good: 'Vem de férias, e sai de casa com mais paciência do que ninguém.',
      bad: 'Teve saudades de tudo, até dos azares. Custam-lhe o dobro.',
      remarks: [
        ['“Então quando é que voltas de vez?”', '“Eu? Se tivesse ido, também não voltava.”'],
        ['“Lá ganha-se bem, não ganha?”', '“O meu irmão dizia que sim. Nunca disse quanto.”'],
        ['“Uma casa tão grande, fechada o ano todo.”', '“Eu rego-te as plantas. E os armários também estão bons.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      tw: 0.48,
      top: '#4f9fc4',
      pants: '#c8a878',
      shoe: '#7a4a2a',
      skin: SKIN[1],
      hair: '#3a2a22',
      scarf: '#2f7a3f',
    });
    g.parts.body.add(
      new MeshBuilder()
        /* a shirt for the beach, which is two hours away */
        .box(0.15, 0.12, 0.14, 0.1, 0.1, 0.012, '#ffd23f')
        .box(-0.16, 0.05, 0.14, 0.09, 0.09, 0.012, '#f4f1ea')
        .box(0.03, 0.06, 0.14, 0.08, 0.08, 0.012, '#ff8a5a')
        .box(0.17, 0.33, 0.14, 0.08, 0.08, 0.012, '#f4f1ea')
        /* the other half of the scarf, and sunglasses on his head */
        .box(-0.1, 0.22, 0.165, 0.1, 0.3, 0.05, '#c8352f')
        .box(-0.09, 0.91, 0.17, 0.14, 0.08, 0.04, '#17182c')
        .box(0.09, 0.91, 0.17, 0.14, 0.08, 0.04, '#17182c')
        .box(0, 0.93, 0.165, 0.34, 0.03, 0.03, '#c98f1c')
        .done(),
    );
    /* the suitcase, with a strap around it, because you never know */
    g.parts.armL.add(
      new MeshBuilder()
        .box(-0.03, -1.04, 0, 0.2, 0.42, 0.56, '#3f5a8a')
        .box(-0.03, -1.045, 0, 0.21, 0.43, 0.06, '#d8433c')
        .box(0, -0.62, 0, 0.04, 0.06, 0.2, '#2a2540')
        .done(),
    );
    g.parts.armL.fix = 1;
    return g;
  },
};
