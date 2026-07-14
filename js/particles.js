/* =========================================================
   particles.js
   Sistema simples de particulas em estilo pixel art: poeira
   quadrada sob os pes da zebra e confete quando bate um novo
   recorde ou a corrida e concluida.
   ========================================================= */
const CONFETTI_COLORS = ['#e2574c', '#f2a93b', '#f5d547', '#6ea645', '#3f8f8a', '#f7f1e1'];

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  spawnDust(x, y, count = 2) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'dust',
        x: x + (Math.random() * 10 - 5),
        y: y + (Math.random() * 4 - 2),
        vx: -(Math.random() * 60 + 40),
        vy: -(Math.random() * 40 + 10),
        life: 0.4 + Math.random() * 0.2,
        age: 0,
        size: 4 + Math.random() * 4
      });
    }
  }

  spawnConfetti(x, y, count = 40) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'confetti',
        x, y,
        vx: (Math.random() * 2 - 1) * 220,
        vy: -(Math.random() * 260 + 120),
        life: 1.2 + Math.random() * 0.6,
        age: 0,
        size: 4 + Math.random() * 4,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
      });
    }
  }

  update(dt) {
    const gravity = 500;
    this.particles.forEach(p => {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.type === 'confetti' ? gravity : 120) * dt;
    });
    this.particles = this.particles.filter(p => p.age < p.life);
  }

  draw(ctx) {
    const dustColor = Palette.groundLine();
    this.particles.forEach(p => {
      const t = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = p.type === 'dust' ? t * 0.5 : t;
      const color = p.type === 'dust' ? dustColor : p.color;
      block(ctx, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, color);
      ctx.restore();
    });
  }

  clear() { this.particles.length = 0; }
}
