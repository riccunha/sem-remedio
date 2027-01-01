/* Has never said no. The whole street knows. */
export default {
  id: 'helper',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.26, hz: 0.28, ox: 0, v: 2.9, height: 1.8 },
  /* freeloaders see him from further away and come faster, in place of the numbers in rules/tune.js. Carrying costs him
     little, and handing it over does him good */
  traits: { willing: { sees: 6.5, speed: 2.1, hurt: 5, drain: 0.3, thanks: 5 } },
  words: {
    en: {
      name: 'The helpful one',
      kind: 'Has never learned to say no',
      good: 'Carrying things hardly bothers him, and handing them over does him good.',
      bad: 'Freeloaders see him from far away, and come faster.',
      remarks: [
        ['“You are a good boy. Take this to my sister, will you?”', '“Fine, I will go myself. I do have legs.”'],
        ['“So good that people take advantage of you. Poor thing.”', '“Me? Never! That was only the wardrobe. And the stove.”'],
        ['“You still owe me for that favor in 2009.”', '“I cannot remember what it was. But you owe me.”'],
      ],
    },
    pt: {
      name: 'O prestável',
      kind: 'Nunca aprendeu a dizer que não',
      good: 'Carregar quase não lhe custa, e entregar faz-lhe bem.',
      bad: 'Os aproveitadores veem-no de longe, e vêm mais depressa.',
      remarks: [
        ['“És tão bom rapaz. Levas isto à minha irmã?”', '“Pronto, vou lá eu. Também tenho pernas.”'],
        ['“És tão bom que abusam de ti, coitado.”', '“Eu? Nunca! Foi só o roupeiro. E o fogão.”'],
        ['“Ainda me deves aquele favor de 2009.”', '“Já não me lembro do que foi. Mas deves.”'],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 1.04,
      tw: 0.5,
      top: '#5f8f4e',
      stripe: '#f2e6c0',
      pants: '#4a5568',
      shoe: '#5a3b2a',
      skin: SKIN[3],
      hair: '#3a2618',
    });
    /* a smile, and somebody else's shopping in both hands */
    g.parts.body.add(
      new MeshBuilder().box(-0.05, 0.67, 0.165, 0.03, 0.03, 0.02, '#a34a4a').box(0.05, 0.67, 0.165, 0.03, 0.03, 0.02, '#a34a4a').done(),
    );
    const bag = (color, extra) => {
      const m = new MeshBuilder().box(0, -0.94, 0, 0.16, 0.3, 0.28, color).box(0, -0.64, 0, 0.03, 0.1, 0.16, color);
      extra(m);
      return m.done();
    };
    g.parts.armL.add(bag('#f4f1ea', (m) => m.box(0, -0.68, 0.05, 0.05, 0.2, 0.05, '#3f9a4f').box(0, -0.68, -0.05, 0.05, 0.16, 0.05, '#3f9a4f')));
    g.parts.armR.add(bag('#e8a33a', (m) => m.box(0, -0.66, 0.02, 0.07, 0.26, 0.07, '#d99a45', { rz: 0.2 })));
    return g;
  },
};
