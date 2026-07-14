/* =========================================================
   palette.js
   Paleta de cores fixa para os elementos desenhados no canvas
   (zebra e obstaculos), usada como silhueta escura sobre o
   cenario ilustrado. Sem ciclo de dia/noite: a cor nao muda
   durante a partida (isso causava a tela escurecer e
   atrapalhar o jogo).
   ========================================================= */
const Palette = {
  ink: function () { return '#231a12'; },
  paper: function () { return '#fbf3e3'; }
};
