/* =========================================================
   player.js
   O Samuel controlado pelo jogador: fisica de pulo/abaixar e
   desenho a partir do sprite ilustrado (correndo / tropeçado),
   no espirito do dinossauro do jogo do Chrome.
   ========================================================= */
const SAMUEL_RUN_IMG = new Image();
SAMUEL_RUN_IMG.src = 'assets/personagem-samuel.png';
const SAMUEL_FALL_IMG = new Image();
SAMUEL_FALL_IMG.src = 'assets/personagem-samuel-tropecou.png';

class Player {
  constructor() {
    this.x = 90;
    this.baseWidth = 68;
    this.baseHeight = 56;
    this.duckHeight = 34;

    this.width = this.baseWidth;
    this.height = this.baseHeight;

    this.vy = 0;
    this.gravity = 2600;
    this.jumpForce = -980;

    this.isJumping = false;
    this.isDucking = false;
    this.groundY = 0;
    this.y = 0;

    this.frame = 0;          // 0 ou 1 — alterna a cada passo (estilo 2 quadros do dino)
    this.frameTimer = 0;
    this.squash = 1;
    this.duckHeld = false;
    this.fallen = false;
  }

  reset() {
    this.vy = 0;
    this.isJumping = false;
    this.isDucking = false;
    this.duckHeld = false;
    this.width = this.baseWidth;
    this.height = this.baseHeight;
    this.frame = 0;
    this.frameTimer = 0;
    this.squash = 1;
    this.fallen = false;
  }

  setFallen() {
    this.fallen = true;
  }

  jump(audio, particles) {
    if (this.isJumping) return;
    this.isJumping = true;
    this.vy = this.jumpForce;
    if (this.isDucking) this.setDuck(false);
    audio.jump();
    particles.spawnDust(this.x, this.groundY, 6);
  }

  setDuck(state) {
    this.duckHeld = state;
    if (this.isJumping) {
      if (state) this.vy = Math.max(this.vy, 650);
      return;
    }
    this.isDucking = state;
    this.height = state ? this.duckHeight : this.baseHeight;
  }

  update(dt, groundY, particles, speedFactor) {
    this.groundY = groundY;

    if (this.isJumping) {
      this.vy += this.gravity * dt;
      this.y += this.vy * dt;
      const floor = groundY - this.height;
      if (this.y >= floor) {
        this.y = floor;
        this.isJumping = false;
        this.vy = 0;
        this.squash = 1.2;
        particles.spawnDust(this.x, groundY, 8);
        this.isDucking = this.duckHeld;
        this.height = this.duckHeld ? this.duckHeight : this.baseHeight;
      }
    } else {
      this.y = groundY - this.height;
    }

    this.squash += (1 - this.squash) * Math.min(1, dt * 10);

    // animacao de 2 quadros (estilo 8-bit) — alterna a perna em intervalos fixos
    if (!this.isJumping) {
      this.frameTimer += dt * speedFactor;
      if (this.frameTimer > 0.11) {
        this.frameTimer = 0;
        this.frame = this.frame === 0 ? 1 : 0;
      }
    }
  }

  getHitbox() {
    const pad = 8;
    return {
      x: this.x - this.width / 2 + pad,
      y: this.y + pad * 0.6,
      w: this.width - pad * 2,
      h: this.height - pad * 0.8
    };
  }

  draw(ctx) {
    const footY = this.y + this.height;
    const img = this.fallen ? SAMUEL_FALL_IMG : SAMUEL_RUN_IMG;
    if (!img.complete || !img.naturalWidth) return;

    ctx.save();
    ctx.translate(this.x, footY);
    ctx.scale(1, this.squash);

    const aspect = img.naturalWidth / img.naturalHeight;
    const bob = (!this.isJumping && !this.fallen && this.frame === 1) ? -3 : 0;

    let visualH;
    if (this.fallen) {
      visualH = this.height * 1.35;
    } else if (this.isDucking) {
      visualH = this.height * 2.3;
    } else {
      visualH = this.height * 1.85;
    }
    const visualW = visualH * aspect;

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, -visualW / 2, -visualH + bob, visualW, visualH);
    ctx.imageSmoothingEnabled = false;

    ctx.restore();
  }
}
