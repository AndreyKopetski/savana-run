/* =========================================================
   invite.js
   Dados do convite de aniversario (preenchidos na tela de
   vitoria) e download do arquivo final do convite (imagem
   pronta em assets/). Para editar os dados exibidos no jogo,
   mude o objeto INVITE_CONFIG abaixo.
   ========================================================= */
const INVITE_CONFIG = {
  dateLabel: '08/08',
  timeLabel: '15h00',
  address: 'R. Siqueira Campos, 2013',
  fileName: 'convite-aniversario-samuel.png',
  imageSrc: 'assets/convite-samuel.png'
};

function fillInviteDOM() {
  document.getElementById('invite-date').textContent = INVITE_CONFIG.dateLabel;
  document.getElementById('invite-time').textContent = INVITE_CONFIG.timeLabel;
  document.getElementById('invite-address').textContent = INVITE_CONFIG.address;
}

function downloadInvite() {
  const a = document.createElement('a');
  a.href = INVITE_CONFIG.imageSrc;
  a.download = INVITE_CONFIG.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
