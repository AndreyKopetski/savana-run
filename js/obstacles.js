/* =========================================================
   obstacles.js
   Obstaculos da savana em estilo "pixel art" (silhuetas
   solidas com blocos retos), no espirito dos cactos e
   pterodatilos do jogo do Chrome: arbustos, troncos, rochas
   e cupinzeiros no chao; abutres e aguias no ar. Contem o
   "spawner" que decide quando e quais obstaculos surgem.
   ========================================================= */

const GROUND_TYPES = ['bush', 'log', 'rock', 'mound', 'lion'];
const OBSTACLE_COLOR = '#c0271d';

class Obstacle {
  constructor(kind, x, groundY, opts = {}) {
    this.kind = kind;
    this.x = x;
    this.passed = false;
    this.frame = 0;
    this.flapTimer = 0;

    if (kind === 'bush') { this.w = 34; this.h = 40; }
    else if (kind === 'log') { this.w = 70; this.h = 22; }
    else if (kind === 'rock') { this.w = 36; this.h = 34; }
    else if (kind === 'mound') { this.w = 26; this.h = 54; }
    else if (kind === 'lion') { this.w = 52; this.h = 36; }
    else { this.w = 44; this.h = 26; }

    if (kind === 'vulture' || kind === 'eagle') {
      this.tier = opts.tier || 'high';
      this.y = this.tier === 'high' ? groundY - 92 : groundY - 44;
    } else {
      this.y = groundY - this.h;
    }
  }

  update(dt, speed, groundY) {
    this.x -= speed * dt;
    if (this.kind === 'vulture' || this.kind === 'eagle') {
      this.flapTimer += dt;
      if (this.flapTimer > 0.13) { this.flapTimer = 0; this.frame = this.frame === 0 ? 1 : 0; }
    } else {
      this.y = groundY - this.h;
    }
  }

  getHitbox() {
    const pad = this.kind === 'vulture' || this.kind === 'eagle' ? 6 : 3;
    return { x: this.x - this.w / 2 + pad, y: this.y + pad, w: this.w - pad * 2, h: this.h - pad * 2 };
  }

  draw(ctx) {
    const ink = OBSTACLE_COLOR;
    const paper = Palette.paper();
    ctx.save();
    ctx.translate(this.x, this.y);
    switch (this.kind) {
      case 'bush': this._drawBush(ctx, ink); break;
      case 'log': this._drawLog(ctx, ink, paper); break;
      case 'rock': this._drawRock(ctx, ink); break;
      case 'mound': this._drawMound(ctx, ink, paper); break;
      case 'lion': this._drawLion(ctx, ink, paper); break;
      case 'vulture':
      case 'eagle': this._drawFlyer(ctx, ink); break;
    }
    ctx.restore();
  }

  _drawBush(ctx, ink) {
    // arbusto espinhoso — blocos empilhados, como os cactos do dino
    block(ctx, -this.w / 2, this.h - 22, this.w, 22, ink);
    block(ctx, -this.w / 2 - 6, this.h - 14, 10, 14, ink);
    block(ctx, this.w / 2 - 4, this.h - 16, 10, 16, ink);
    // espinhos
    block(ctx, -6, this.h - 34, 4, 14, ink);
    block(ctx, 4, this.h - 30, 4, 12, ink);
  }

  _drawLog(ctx, ink, paper) {
    block(ctx, -this.w / 2, 4, this.w, this.h - 4, ink);
    for (let i = 0; i < 3; i++) {
      block(ctx, -this.w / 2 + 8 + i * 22, 7, 4, this.h - 8, paper);
    }
  }

  _drawRock(ctx, ink) {
    block(ctx, -this.w / 2, this.h - 18, this.w, 18, ink);
    block(ctx, -this.w / 2 + 4, this.h - 28, this.w - 12, 10, ink);
    block(ctx, -6, this.h - 34, 12, 8, ink);
  }

  _drawMound(ctx, ink, paper) {
    block(ctx, -this.w / 2, this.h - 16, this.w, 16, ink);
    block(ctx, -this.w / 2 + 3, this.h - 34, this.w - 6, 18, ink);
    block(ctx, -this.w / 2 + 6, this.h - 48, this.w - 12, 14, ink);
    block(ctx, -3, this.h - 30, 6, 3, paper);
    block(ctx, -3, this.h - 16, 6, 3, paper);
  }

  _drawLion(ctx, ink, paper) {
    const w = this.w, h = this.h;
    // corpo agachado, baixo e comprido
    block(ctx, -w / 2 + 4, h - 14, w - 14, 14, ink);
    // pernas
    block(ctx, -w / 2 + 8, h - 4, 7, 4, ink);
    block(ctx, w / 2 - 20, h - 4, 7, 4, ink);
    // cauda
    block(ctx, -w / 2 - 8, h - 22, 8, 5, ink);
    block(ctx, -w / 2 - 12, h - 28, 6, 6, ink);
    // cabeca erguida
    block(ctx, w / 2 - 22, h - 28, 18, 18, ink);
    // juba em blocos ao redor da cabeca
    block(ctx, w / 2 - 28, h - 32, 8, 8, ink);
    block(ctx, w / 2 - 18, h - 36, 9, 8, ink);
    block(ctx, w / 2 - 6, h - 32, 8, 10, ink);
    block(ctx, w / 2 - 30, h - 22, 8, 8, ink);
    block(ctx, w / 2 - 6, h - 20, 8, 8, ink);
    // focinho e olho
    block(ctx, w / 2 - 6, h - 20, 6, 6, ink);
    block(ctx, w / 2 - 14, h - 22, 3, 3, paper);
  }

  _drawFlyer(ctx, ink) {
    const up = this.frame === 0;
    // corpo
    block(ctx, -8, 6, 16, 8, ink);
    // cabeca/bico
    block(ctx, 6, 4, 8, 6, ink);
    block(ctx, 13, 6, 6, 3, ink);
    // asas — 2 quadros (para cima / para baixo), como o pterodatilo do dino
    if (up) {
      block(ctx, -this.w / 2, -6, 16, 8, ink);
      block(ctx, this.w / 2 - 16, -6, 16, 8, ink);
    } else {
      block(ctx, -this.w / 2, 10, 16, 8, ink);
      block(ctx, this.w / 2 - 16, 10, 16, 8, ink);
    }
  }
}

class ObstacleManager {
  constructor() {
    this.list = [];
    this.timer = 0;
    this.nextGap = 1.1;
  }

  reset() {
    this.list = [];
    this.timer = 0;
    this.nextGap = 1.1;
  }

  _rollGap(speed) {
    const base = Math.max(0.62, 1.35 - speed / 1400);
    return base + Math.random() * 0.5;
  }

  update(dt, speed, groundY, canvasWidth) {
    this.timer += dt;
    if (this.timer >= this.nextGap) {
      this.timer = 0;
      this.nextGap = this._rollGap(speed);
      this._spawn(canvasWidth, groundY, speed);
    }
    this.list.forEach(o => o.update(dt, speed, groundY));
    this.list = this.list.filter(o => o.x > -80);
  }

  _spawn(canvasWidth, groundY, speed) {
    const flyingChance = Math.min(0.42, 0.18 + speed / 2600);
    const spawnX = canvasWidth + 60;

    if (Math.random() < flyingChance) {
      const kind = Math.random() < 0.5 ? 'vulture' : 'eagle';
      const tier = Math.random() < 0.5 ? 'high' : 'low';
      this.list.push(new Obstacle(kind, spawnX, groundY, { tier }));
    } else {
      const kind = GROUND_TYPES[Math.floor(Math.random() * GROUND_TYPES.length)];
      this.list.push(new Obstacle(kind, spawnX, groundY));
      if (speed > 620 && Math.random() < 0.22) {
        const kind2 = GROUND_TYPES[Math.floor(Math.random() * GROUND_TYPES.length)];
        this.list.push(new Obstacle(kind2, spawnX + 46, groundY));
      }
    }
  }

  draw(ctx) {
    this.list.forEach(o => o.draw(ctx));
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
