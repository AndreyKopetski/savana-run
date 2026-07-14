/* =========================================================
   pixel.js
   Pequeno helper para desenhar no estilo "pixel art" (blocos
   grandes e retos, sem curvas), inspirado no dinossauro do
   Google Chrome. Usado apenas durante a corrida (o menu usa
   as ilustrações fornecidas).
   ========================================================= */
const PIXEL = 4; // tamanho de cada "pixel" do jogo, em px de canvas

function block(ctx, x, y, w, h, color) {
  const px = Math.round(x / PIXEL) * PIXEL;
  const py = Math.round(y / PIXEL) * PIXEL;
  const pw = Math.max(PIXEL, Math.round(w / PIXEL) * PIXEL);
  const ph = Math.max(PIXEL, Math.round(h / PIXEL) * PIXEL);
  ctx.fillStyle = color;
  ctx.fillRect(px, py, pw, ph);
}

// desenha uma matriz de pixels (0 = vazio, 1 = ink, 2 = paper/recorte claro)
// a partir do canto (x,y), cada célula tem "scale" pixels de lado
function blockMatrix(ctx, x, y, matrix, scale, ink, paper) {
  for (let row = 0; row < matrix.length; row++) {
    for (let col = 0; col < matrix[row].length; col++) {
      const v = matrix[row][col];
      if (v === 0) continue;
      block(ctx, x + col * scale, y + row * scale, scale, scale, v === 1 ? ink : paper);
    }
  }
}
