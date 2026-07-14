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

const INVITE_SHARE_TEXT = 'Convite: Aniversário de 1 Ano do Samuel! 🦓🎉';

// Compartilha o convite pelo WhatsApp: no celular, abre o menu nativo de
// compartilhamento (com a imagem já anexada) via Web Share API, e o
// WhatsApp aparece como uma das opções. Se o navegador não suportar
// compartilhar arquivos, cai para um link wa.me com o convite anexado.
async function shareInvite() {
  try {
    const response = await fetch(INVITE_CONFIG.imageSrc);
    const blob = await response.blob();
    const file = new File([blob], INVITE_CONFIG.fileName, { type: blob.type });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: INVITE_SHARE_TEXT });
      return;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return; // usuário cancelou o compartilhamento
  }

  const imageUrl = new URL(INVITE_CONFIG.imageSrc, location.href).href;
  const waText = encodeURIComponent(INVITE_SHARE_TEXT + ' ' + imageUrl);
  window.open('https://wa.me/?text=' + waText, '_blank');
}
