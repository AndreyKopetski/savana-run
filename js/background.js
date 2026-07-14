/* =========================================================
   background.js
   Cenario da corrida em estilo "pixel art" monocromatico,
   igual ao jogo do dinossauro do Chrome: fundo claro fixo,
   chao, montanhas e nuvens em blocos retos. As telas de
   menu usam a ilustracao colorida (via CSS); isto aqui e
   so o que aparece durante a corrida em si.
   ========================================================= */
class Background {
  constructor() {
    this.offsets = { mountains: 0, clouds: 0, ground: 0 };
    this.mountains = this._gen(6, 260, 90);
    this.clouds = this._gen(5, 260, 40);
  }

  _rand(seed) {
    const x = Math.sin(seed * 999) * 10000;
    return x - Math.floor(x);
  }

  _gen(count, spacing, yRange) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({ x: i * spacing + this._rand(i) * spacing * 0.6, y: this._rand(i + 40) * yRange, s: 0.7 + this._rand(i + 80) * 0.7 });
    }
    return arr;
  }

  update(dt, speed) {
    this.offsets.mountains += speed * 0.10 * dt;
    this.offsets.clouds += speed * 0.06 * dt;
    this.offsets.ground += speed * dt;
  }

  draw(ctx, w, h) {
    const groundY = h * 0.78;

    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, Palette.skyTop());
    sky.addColorStop(1, Palette.skyBottom());
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    this._drawClouds(ctx, w, Palette.cloud());
    this._drawMountains(ctx, w, groundY, Palette.mountain());
    this._drawGround(ctx, w, h, groundY);
  }

  _drawClouds(ctx, w, color) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    const off = this.offsets.clouds;
    this.clouds.forEach(c => {
      let x = (c.x - off) % (w + 200);
      if (x < -100) x += w + 200;
      const s = c.s;
      block(ctx, x, c.y, 24 * s, 8 * s, color);
      block(ctx, x + 8 * s, c.y - 6 * s, 14 * s, 8 * s, color);
    });
    ctx.restore();
  }

  _drawMountains(ctx, w, groundY, color) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    const off = this.offsets.mountains;
    this.mountains.forEach(m => {
      let x = (m.x - off) % (w + 320);
      if (x < -260) x += w + 320;
      const s = m.s;
      block(ctx, x, groundY - 30 * s, 100 * s, 30 * s, color);
      block(ctx, x + 20 * s, groundY - 55 * s, 60 * s, 25 * s, color);
      block(ctx, x + 36 * s, groundY - 75 * s, 28 * s, 20 * s, color);
    });
    ctx.restore();
  }

  _drawGround(ctx, w, h, groundY) {
    block(ctx, 0, groundY, w, h - groundY, Palette.ground());
    block(ctx, 0, groundY, w, 4, Palette.groundLine());
  }

  reset() {
    Object.keys(this.offsets).forEach(k => this.offsets[k] = 0);
  }
}
