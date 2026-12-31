/* What changes in pt.js when the walker is addressed formally (`formal: true` in the character's file).
   Only the lines that differ. A list here replaces the whole list. */
export default {
  goals: {
    bakery: {
      win: ['Trouxe o pão', 'A padaria estava quase a fechar. O passeio já tinha fechado.'],
      closed: ['A padaria fechou', 'Perdeu contra 140 metros. A carrinha do pão está no passeio.'],
    },
    school: {
      start: 'Da Câmara ao Instituto Horizonte. São 140 metros e todos sabem quem lá vem.',
      win: ['Chegou à aula', 'Está a horas. Em Lamego já se comenta.'],
      snap: ['Voltou para casa', 'A paciência chegou a zero. Amanhã sai com o pé direito.'],
      closed: ['A aula começou', 'Entra a meio. Viram-se todos. Amanhã já a sua tia sabe.'],
    },
  },
  tooNarrow: 'Estreito demais para si',
  say: {
    crownkind: {
      painted: ['A lei diz cinco metros antes da passadeira. A câmara pintou zero.', 'Pode atravessar aqui. Não pode é chegar.'],
    },
    enter: ['O passeio acabou. Vai pela sala de estar.', 'Entra. Ninguém estranha. É assim o dia todo.'],
    leave: ['Deram-lhe sopa. Melhor serviço do que a câmara.', 'Sai pelo outro lado. Pediram-lhe que trouxesse pão, da próxima vez.'],
    scratch: [
      'O carro riscou-se ao passar por si. A pintura fica por sua conta: 340 €.',
      'Outro risco. O seguro dele não cobre passeios. A conta é sua.',
    ],
    cousin: 'O seu primo tirou-o dali. Nove segundos, sem motor.',
    cousinsign: 'O seu primo levou o sinal. A câmara vai dar por isso na primavera.',
    captain: 'O Capitão Passadeira pintou uma passadeira por cima. Tem prioridade.',
    policeself: [
      'Há um telefone a tocar dentro daquele carro.',
      'Atenderam. “Estamos aqui em serviço.”',
      '“Foi você que nos chamou.” Metem-se no carro e vão-se embora.',
    ],
    idle: { nocar: 'Guarde-o para um carro.', nothing: 'Nada a participar. Aproveite.' },
    fall: ['A estrada não está ali para si.'],
    ask: {
      potatoes: ['“Já agora, leva-me este saco de batatas? É já ali à frente.”', '“Só isto? Costumavam ser dois sacos.”'],
      bola: ['“Entregue-me esta bôla ali à frente. E não coma nenhum bocado.”', '“Falta aqui um bocado. Não digo nada, mas reparei.”'],
      papers: ['“Entrega-me estes papéis? Fica-lhe em caminho. Fica sempre.”', '“Falta uma assinatura. Volte cá amanhã.”'],
      hen: ['“Segure-me aqui na galinha. É só até ao fundo da rua.”', '“Esta não é a minha galinha. Mas eu fico com ela.”'],
    },
    dodge: ['Escapou. O favor continua à procura de alguém.', 'Fez que não ouviu. De mestre.', '“Tanta pressa!” Ouviu-se na rua toda.'],
    person: ['Foi contra alguém que só ali estava.'],
    cat: ['Um gato preto. Espere que o azar passe, ou vá pela estrada.'],
    omen: {
      ladder: ['Passou por baixo da escada. Uma senhora benzeu-se à janela.', 'Por baixo da escada. Logo hoje.'],
      salt: ['Pisou o sal. Atire uma pitada por cima do ombro esquerdo.', 'Sal entornado é zanga certa. Já há quem escolha lados.'],
      cat: [
        'Não esperou pelo gato. Na aula, ninguém se vai querer sentar ao seu lado.',
        'O gato passou e convinha ter esperado. O gato também reparou.',
      ],
    },
    curb: ['Rodas precisam de rampa. Procure o lancil amarelo.'],
    post: ['Um poste, mesmo onde ia passar.'],
    car: ['Tocou no carro. O carro está bem. Você não.'],
    sign: ['O sinal dá-lhe as boas-vindas.'],
    road: ['Está na estrada, com o trânsito.'],
  },
  end: { snap: ['Comprou um carro', 'A paciência chegou a zero. Já sabe onde o estacionar.'] },
  news: {
    '0.9.0': 'Aproveitadores: já agora, leva-me isto?',
    '0.7.0': 'Superstições: uma escada, sal entornado e um gato preto. Não que acredite nisso.',
  },
  title: 'Hoje foi',
  stats: { bills: 'Pinturas pagas por si' },
  savehow: 'Para guardar, prima a imagem sem largar ou clique com o botão direito.',
  howto: [
    'Chegue a horas, e antes de perder a paciência.',
    'Passe por onde couber. Quando não cabe, resta a estrada, e a estrada tem trânsito.',
    'Não tente a sorte: contorne as escadas e o sal entornado, e espere que se apague o rasto do gato preto.',
    'Finte quem lhe diz «já agora»: atraia essa pessoa para um lado e passe pelo outro. Se o recado lhe calhar, siga a seta amarela para se livrar dele.',
    'Onde uma casa ocupa o passeio todo, entre por uma porta e saia pela outra.',
    'Rodas não sobem lancis: use as rampas amarelas.',
  ],
  touchhow: 'No telemóvel: arraste na rua para andar.',
  world: { say: { look: 'OLHE PARA OS DOIS LADOS!' } },
};
