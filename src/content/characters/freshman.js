/* Retired at 66, enrolled at 67. */
export default {
  id: 'freshman',
  /* addressed formally, in languages that make the difference */
  formal: true,
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.27, hz: 0.26, ox: 0, v: 2.4, height: 1.7 },
  /* the old ladies at the windows went to school with him */
  traits: { greeted: true },
  words: {
    en: {
      name: 'The freshman, 67',
      kind: 'Retired. First year',
      good: 'The old ladies at the windows went to school with him, and only say good morning.',
      bad: 'He is the slowest of all, and class will not wait.',
      own: '“Good morning! Do you still copy from the girl next to you?” She saw you, and she was glad.',
      remarks: [
        ['“Studying, at your age?”', '“I stopped after fourth grade. I was good with numbers.”'],
        ['“What for, if you are retired already?”', '“I retired and came to stand here. Do not ask me which is worse.”'],
        ['“And the young ones, do they not laugh at you?”', '“Nobody wants me for group work either.”'],
      ],
    },
    pt: {
      name: 'O caloiro de 67',
      kind: 'Reformado. Está no 1.º ano',
      good: 'As velhotas à janela andaram com ele na escola: só lhe dão os bons dias.',
      bad: 'É o mais vagaroso de todos, e a aula não espera.',
      own: '“Bom dia! Ainda copia pela colega do lado?” Ela viu-o, e ficou contente.',
      remarks: [
        ['“A estudar, com essa idade?”', '“Eu fiquei-me pela quarta classe. Era boa a contas.”'],
        ['“Para quê, se já está reformado?”', '“Eu reformei-me e vim para aqui. Não sei o que é pior.”'],
        ['“E os novos não se riem de si?”', '“A mim também ninguém me quer nos trabalhos de grupo.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 0.98,
      top: '#c9a14e',
      vneck: 1,
      pants: '#5a4a42',
      shoe: '#3a2f28',
      skin: SKIN[0],
      hair: '#eeeae2',
      tache: 1,
      pack: '#d8433c',
    });
    /* his grandson's backpack, his own tie, and a cap that says "freshman" to those who know */
    g.parts.body.add(
      new MeshBuilder()
        .box(0, 0.24, 0.15, 0.06, 0.26, 0.015, '#2f5f8f')
        .box(0, 0.87, 0, 0.4, 0.1, 0.4, '#2f6fe0')
        .box(0, 0.96, -0.01, 0.3, 0.07, 0.3, '#2f6fe0')
        .box(0, 0.87, -0.24, 0.3, 0.04, 0.14, '#1f4fb0')
        .box(0.17, 0.12, -0.42, 0.09, 0.09, 0.04, '#9be08a')
        .done(),
    );
    g.stride = 2.9;
    return g;
  },
};
