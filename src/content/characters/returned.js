/* Went away, got a master's degree, and came back. They only ask about the last part. */
export default {
  id: 'returned',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.25, hz: 0.25, ox: 0, v: 3, height: 1.7 },
  /* this many ideas survive a talk that should have put them out, and every remark costs more */
  traits: { keeps: 1, stings: 1.35 },
  words: {
    en: {
      name: 'The one who came back',
      kind: 'Has a master’s, and her old room',
      good: 'The first time they talk an idea out of her, it stays lit.',
      bad: 'Every remark hits home, and costs her more.',
      own: 'They tried to talk an idea out of you. You have defended it before, in front of a jury.',
      remarks: [
        ['“All that studying, for this.”', '“I left school at ten. Nobody asked me if I wanted to.”'],
        ['“So it did not work out, over there?”', '“Me? I went to Spain once. For candy. That was enough.”'],
        ['“And what do you do with a master’s, here?”', '“I am here too, am I not? And nobody pays me either.”'],
      ],
    },
    pt: {
      name: 'A que voltou',
      kind: 'Tem mestrado, e o quarto de sempre',
      good: 'A primeira ideia que lhe tentam apagar fica acesa.',
      bad: 'Cada comentário acerta em cheio, e custa-lhe mais.',
      own: 'Tentaram apagar-te uma ideia. Já a tinhas defendido perante um júri.',
      remarks: [
        ['“Tanto estudo para isto.”', '“Eu saí da escola aos dez. Ninguém me perguntou se queria.”'],
        ['“Então lá fora não te safaste?”', '“Eu? Fui uma vez a Espanha, aos caramelos. Chegou-me.”'],
        ['“E com o mestrado, aqui, fazes o quê?”', '“Eu também estou aqui, não estou? E também ninguém me paga.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      top: '#8c3048',
      vneck: 1,
      pants: '#2f3446',
      shoe: '#3a2a24',
      skin: SKIN[1],
      hair: '#5a2f22',
      bun: 1,
      specs: 1,
    });
    g.parts.body.add(
      new MeshBuilder().box(-0.13, 0.28, 0.14, 0.07, 0.28, 0.015, '#6f2438').box(0.13, 0.28, 0.14, 0.07, 0.28, 0.015, '#6f2438').done(),
    );
    /* the diploma, held where everybody can see it. Nobody asks */
    g.parts.armL.rotation.set(-1.1, 0, 0.25);
    g.parts.armL.fix = 1;
    g.parts.armL.add(
      new MeshBuilder().box(0.03, -0.62, 0.02, 0.1, 0.1, 0.5, '#fff6df').box(0.03, -0.625, 0.02, 0.115, 0.115, 0.08, '#d8433c').done(),
    );
    return g;
  },
};
