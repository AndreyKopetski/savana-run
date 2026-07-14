# Zebra Run — Aniversário do Samuel 🦓

Jogo estilo "Chrome Dino" com tema de savana africana, criado em HTML, CSS e
JavaScript puro (sem frameworks, sem bibliotecas externas, sem internet
necessária). As telas de menu usam as ilustrações da festa; a corrida em si
é desenhada em pixel art, no estilo do dinossauro do Google Chrome. Ao
completar a corrida, aparece o convite de aniversário com opção de baixar
como imagem — pensado para ser compartilhado pelo WhatsApp.

## Estrutura de pastas

```
savana-run/
├── index.html                 # página principal (telas de menu + canvas do jogo)
├── README.md                   # este arquivo
├── assets/
│   ├── bg-savana.jpg             # fundo ilustrado das telas de menu
│   ├── letreiro-samuel.png        # logo "Aniversário do Samuel"
│   ├── madeira.png                  # placa de madeira usada como cartão
│   ├── btn-play.png                   # botão "PLAY" (tela inicial)
│   ├── btn-jogar-novamente.png         # botão "JOGAR NOVAMENTE"
│   └── btn-baixar-convite.png           # botão "BAIXAR CONVITE"
├── css/
│   └── style.css              # visual das telas de menu, HUD e botões
└── js/
    ├── palette.js               # cor de tinta/papel do jogo em pixel art
    ├── pixel.js                   # helper para desenhar blocos "pixel art"
    ├── audio.js                     # efeitos sonoros gerados por código (Web Audio API)
    ├── particles.js                   # poeira e confete (em blocos)
    ├── background.js                    # cenário da corrida em pixel art
    ├── player.js                          # a zebra: física, 2 quadros de corrida
    ├── obstacles.js                         # obstáculos e aves em pixel art
    ├── invite.js                              # dados do convite + imagem para download
    └── game.js                                  # loop principal, estados, controles
```

## Como executar localmente

Não precisa instalar nada. Basta abrir o arquivo `index.html` diretamente no
navegador (duplo clique, ou clique com o botão direito → Abrir com →
seu navegador). Extraia o zip inteiro antes — os arquivos `css/`, `js/` e
`assets/` precisam estar juntos do `index.html`.

Se preferir rodar por um servidor local (opcional, útil em alguns navegadores
mais restritivos), na pasta `savana-run` rode:

```
python3 -m http.server 8080
```

e acesse `http://localhost:8080` no navegador.

## Como editar os dados do convite

Abra `js/invite.js` e edite o objeto `INVITE_CONFIG` no topo do arquivo:

```js
const INVITE_CONFIG = {
  dateLabel: '08/08',
  timeLabel: '15h00',
  address: 'R. Siqueira Campos, 2013',
  fileName: 'convite-aniversario-samuel.png'
};
```

O mesmo texto aparece na tela de vitória e na imagem gerada para download.

## Como jogar

- Pensado para celular: os botões de toque (▲ pular, ▼ abaixar) ficam
  sempre visíveis, e a tela se ajusta a um formato de app mobile mesmo se
  aberta num computador.
- Funciona também com teclado no desktop: `Espaço`/`↑` pular, `↓` abaixar.
- Desvie de arbustos, troncos, rochas e cupinzeiros no chão, e de abutres e
  águias no ar.
- A barra "Rumo à festa 🎉" no topo mostra o progresso. Ao completá-la, a
  zebra encontra o convite da festa.
- O recorde de pontuação fica salvo no navegador (localStorage).

## Personalização rápida

- **Dificuldade:** ajuste `SPEED_START`, `SPEED_MAX`, `SPEED_ACCEL` e
  `DISTANCE_TARGET` no topo de `js/game.js`.
- **Visual da corrida (pixel art):** cores em `js/palette.js`, tamanho do
  "pixel" em `js/pixel.js`.
- **Telas de menu:** textos em `index.html`, cores/layout em `css/style.css`.
- **Convite:** `js/invite.js` → objeto `INVITE_CONFIG`.
