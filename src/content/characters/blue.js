/* Studies here. All the town has noticed so far is the hair. */
export default {
  id: 'blue',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.25, hz: 0.25, ox: 0, v: 3, height: 1.7 },
  /* the right moment to ask it back is this much longer, and there is one more remark every time */
  traits: { replies: 1.8, asks: 1 },
  words: {
    en: {
      name: 'The blue-haired one',
      kind: 'She studies. They only see the hair',
      good: 'Quick with an answer: her “And you?” works for longer.',
      bad: 'The neighbors always have one more remark for her.',
      remarks: [
        ['“That hair, did you promise it to a saint?”', '“Mine? Dyed since 1980. But black, like decent people.”'],
        ['“Your poor mother.”', '“My daughter? Oh, she does not talk to me either.”'],
        ['“Who will give you a job with that hair?”', '“My son has normal hair. He is at home.”'],
      ],
    },
    pt: {
      name: 'A do cabelo azul',
      kind: 'Estuda. Só lhe veem o cabelo',
      good: 'Tem resposta pronta: o «E a senhora?» dela dá mais tempo.',
      bad: 'As vizinhas têm sempre mais um comentário a fazer.',
      remarks: [
        ['“Esse cabelo é promessa?”', '“O meu? Pinto desde 1980. Mas de preto, como as pessoas.”'],
        ['“Coitada da tua mãe.”', '“A minha filha? Essa também não me fala.”'],
        ['“E quem é que te dá emprego com esse cabelo?”', '“O meu filho tem o cabelo normal. Está em casa.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      top: '#2b2d3a',
      stripe: '#e8d9f2',
      pants: '#3d4a6a',
      shoe: '#8c3048',
      skin: SKIN[0],
      hair: '#2f8fe8',
      long: 1,
      pack: '#c8553a',
    });
    /* a fringe, a lighter streak and big earrings */
    g.parts.body.add(
      new MeshBuilder()
        .box(-0.04, 0.83, 0.16, 0.27, 0.09, 0.05, '#2f8fe8')
        .box(0.12, 0.66, 0.165, 0.06, 0.24, 0.03, '#7fd0ff')
        .box(-0.2, 0.63, 0.04, 0.03, 0.1, 0.06, '#ffd23f')
        .box(0.2, 0.63, 0.04, 0.03, 0.1, 0.06, '#ffd23f')
        .done(),
    );
    return g;
  },
};
