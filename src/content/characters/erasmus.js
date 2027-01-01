/* Here for one semester. Smiles at everything. */
export default {
  id: 'erasmus',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.27, hz: 0.27, ox: 0, v: 3.1, height: 1.75 },
  /* remarks cost half and put out no ideas, but she cannot ask them back either */
  traits: { stings: 0.5, aloof: true, mute: true },
  words: {
    en: {
      name: 'The Erasmus student',
      kind: 'Here for a semester, happy so far',
      good: 'She does not understand a word: remarks cost her half, and her ideas stay lit.',
      bad: 'She cannot answer back. All she can say is “I know, I know”.',
      remarks: [
        ['“And whose girl are you, then?” You smile.', ''],
        ['“So thin. Do they not eat over there?” You say thank you.', ''],
        ['“She understands everything, that one.” You do not.', ''],
      ],
    },
    pt: {
      name: 'A de Erasmus',
      kind: 'Está cá um semestre. Até agora, feliz',
      good: 'Não percebe uma palavra: os comentários custam-lhe metade, e as ideias ficam acesas.',
      bad: 'Não consegue responder à letra. Só sabe dizer «Pois é, pois é».',
      remarks: [
        ['“E tu, és filha de quem?” Sorris.', ''],
        ['“Tão magrinha. Lá não comem?” Dizes obrigada.', ''],
        ['“Esta percebe tudo.” Não percebeste.', ''],
      ],
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 1.03,
      top: '#f2c230',
      pants: '#4a6a8a',
      shoe: '#7a4a2a',
      sock: '#ffffff',
      skin: SKIN[0],
      hair: '#f0cf72',
      long: 1,
    });
    /* everything she owns, and the rolled mat on top */
    g.parts.body.add(
      new MeshBuilder()
        .box(0, 0.0, -0.3, 0.46, 0.66, 0.3, '#3f7a52')
        .box(0, 0.66, -0.3, 0.56, 0.15, 0.16, '#5aa0c8')
        .box(0, 0.14, -0.48, 0.3, 0.24, 0.08, '#2f5f40')
        .box(0.14, 0.06, 0.14, 0.07, 0.5, 0.02, '#2f5f40')
        .box(-0.14, 0.06, 0.14, 0.07, 0.5, 0.02, '#2f5f40')
        .done(),
    );
    /* the map, held open in front of her */
    g.parts.armL.rotation.set(-1.2, 0, 0.16);
    g.parts.armR.rotation.set(-1.2, 0, -0.16);
    g.parts.armL.fix = g.parts.armR.fix = 1;
    const map = new MeshBuilder()
      .box(0, 0, 0, 0.56, 0.02, 0.34, '#fff6df')
      .box(-0.12, 0.02, 0, 0.05, 0.008, 0.32, '#d8433c')
      .box(0.08, 0.02, 0.05, 0.34, 0.008, 0.04, '#6fb56a')
      .box(0.14, 0.02, -0.08, 0.12, 0.008, 0.1, '#5aa0c8')
      .done();
    map.position.set(0, 0.28, 0.6);
    map.rotation.x = 0.55;
    g.parts.body.add(map);
    return g;
  },
};
