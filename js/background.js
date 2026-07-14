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
    this.offsets = { mountains: 0, clouds: 0, bushes: 0, ground: 0 };
    this.mountains = this._gen(6, 260, 90);
    this.clouds = this._gen(5, 260, 40);
    this.bushes = this._gen(10, 140, 20);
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
    this.offsets.bushes += speed * 0.5 * dt;
    this.offsets.ground += speed * dt;
  }

  draw(ctx, w, h) {
    const ink = Palette.ink();
    const paper = Palette.paper();
    const groundY = h * 0.78;

    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);

    this._drawClouds(ctx, w, ink);
    this._drawMountains(ctx, w, groundY, ink);
    this._drawBushes(ctx, w, groundY, ink);
    this._drawGround(ctx, w, h, groundY, ink);
  }

  _drawClouds(ctx, w, ink) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    const off = this.offsets.clouds;
    this.clouds.forEach(c => {
      let x = (c.x - off) % (w + 200);
      if (x < -100) x += w + 200;
      const s = c.s;
      block(ctx, x, c.y, 24 * s, 8 * s, ink);
      block(ctx, x + 8 * s, c.y - 6 * s, 14 * s, 8 * s, ink);
    });
    ctx.restore();
  }

  _drawMountains(ctx, w, groundY, ink) {
    ctx.save();
    ctx.globalAlpha = 0.32;
    const off = this.offsets.mountains;
    this.mountains.forEach(m => {
      let x = (m.x - off) % (w + 320);
      if (x < -260) x += w + 320;
      const s = m.s;
      block(ctx, x, groundY - 30 * s, 100 * s, 30 * s, ink);
      block(ctx, x + 20 * s, groundY - 55 * s, 60 * s, 25 * s, ink);
      block(ctx, x + 36 * s, groundY - 75 * s, 28 * s, 20 * s, ink);
    });
    ctx.restore();
  }

  _drawBushes(ctx, w, groundY, ink) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    const off = this.offsets.bushes;
    this.bushes.forEach(b => {
      let x = (b.x - off) % (w + 160);
      if (x < -80) x += w + 160;
      const s = b.s;
      block(ctx, x, groundY - 14 * s, 16 * s, 14 * s, ink);
      block(ctx, x + 12 * s, groundY - 10 * s, 10 * s, 10 * s, ink);
    });
    ctx.restore();
  }

  _drawGround(ctx, w, h, groundY, ink) {
    block(ctx, 0, groundY, w, 4, ink);
  }

  reset() {
    Object.keys(this.offsets).forEach(k => this.offsets[k] = 0);
  }
}
