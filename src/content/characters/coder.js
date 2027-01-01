/* Studies computers, which here means printers. */
export default {
  id: 'coder',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.25, hz: 0.25, ox: 0, v: 2.9, height: 1.75 },
  /* leaves home with this, and is always asked for that (content/things.js and loads.js) */
  traits: { brings: 'phones', asked: 'printer' },
  words: {
    en: {
      name: 'The computer guy',
      kind: 'Takes a degree. Fixes printers',
      good: 'Leaves home with his headphones on: the first neighbors talk to themselves.',
      bad: 'Everybody has a printer for him to fix, and printers are heavy.',
      remarks: [
        ['“All day at the computer. That is not work.”', '“My nephew makes good money with it. I do not know how.”'],
        ['“Why is my phone so slow?”', '“Nine thousand good morning pictures. I need every one.”'],
        ['“That artificial intelligence will take your job.”', '“Mine? Let it come and stand here all day, then.”'],
      ],
    },
    pt: {
      name: 'O informático',
      kind: 'Tira um curso. Arranja impressoras',
      good: 'Sai de casa com os fones postos: as primeiras vizinhas falam para o boneco.',
      bad: 'Toda a gente tem uma impressora para ele arranjar, e pesam.',
      remarks: [
        ['“O dia todo ao computador. Isso não é trabalho.”', '“O meu sobrinho ganha bem com isso. Não sei é como.”'],
        ['“Vê-me lá porque é que o telemóvel está lento.”', '“São nove mil fotografias de bom dia. Fazem-me falta todas.”'],
        ['“A inteligência artificial ainda te tira o lugar.”', '“O meu? Que venha ela estar aqui em pé o dia todo.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      top: '#4f6f5f',
      pants: '#3b3f4c',
      shoe: '#f4f1ea',
      skin: SKIN[3],
      hair: '#4a3022',
      specs: 1,
      pack: '#2a2540',
    });
    /* a hood, and the headphones over his hair. The mark on his chest is a prompt */
    g.parts.body.add(
      new MeshBuilder()
        .box(0, 0.44, -0.16, 0.36, 0.16, 0.16, '#41604f')
        .box(-0.21, 0.69, 0, 0.08, 0.17, 0.15, '#d8433c')
        .box(0.21, 0.69, 0, 0.08, 0.17, 0.15, '#d8433c')
        .box(0, 0.965, 0, 0.44, 0.05, 0.08, '#2a2540')
        .box(-0.21, 0.84, 0, 0.04, 0.15, 0.08, '#2a2540')
        .box(0.21, 0.84, 0, 0.04, 0.15, 0.08, '#2a2540')
        .box(-0.04, 0.27, 0.14, 0.09, 0.03, 0.01, '#b6f29a', { rz: -0.6, e: 1 })
        .box(-0.04, 0.22, 0.14, 0.09, 0.03, 0.01, '#b6f29a', { rz: 0.6, e: 1 })
        .box(0.06, 0.19, 0.14, 0.08, 0.03, 0.01, '#b6f29a', { e: 1 })
        .done(),
    );
    return g;
  },
};
