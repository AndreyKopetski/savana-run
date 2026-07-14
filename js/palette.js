/* =========================================================
   palette.js
   Paleta de cores fixa para os elementos desenhados no canvas
   durante a corrida: tons quentes de savana (ceu, montanhas,
   chao) e as cores de silhueta (ink/paper) usadas pelos
   obstaculos e detalhes. Sem ciclo de dia/noite: a cor nao
   muda durante a partida.
   ========================================================= */
const Palette = {
  ink: function () { return '#231a12'; },
  paper: function () { return '#fbf3e3'; },

  skyTop: function () { return '#fdecc1'; },
  skyBottom: function () { return '#f6c877'; },
  cloud: function () { return '#fff8ea'; },
  mountain: function () { return '#b5703a'; },
  ground: function () { return '#ddaa63'; },
  groundLine: function () { return '#6b3f1c'; }
};
