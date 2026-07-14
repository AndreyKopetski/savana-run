/* =========================================================
   game.js
   Orquestra o jogo: loop principal, estados (início / jogando /
   game over / vitória), pontuação, recorde no localStorage,
   controles de teclado e toque, e o gatilho do convite ao
   completar a "corrida" até a festa.
   ========================================================= */
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const wrap = document.getElementById('game-wrap');

  const els = {
    hud: document.getElementById('hud'),
    score: document.getElementById('score'),
    progressFill: document.getElementById('progress-fill'),
    screenStart: document.getElementById('screen-start'),
    screenGameover: document.getElementById('screen-gameover'),
    screenVictory: document.getElementById('screen-victory'),
    finalScore: document.getElementById('final-score'),
    btnStart: document.getElementById('btn-start'),
    btnRetry: document.getElementById('btn-retry'),
    btnAgain: document.getElementById('btn-again'),
    btnDownload: document.getElementById('btn-download'),
    btnJump: document.getElementById('btn-jump'),
    btnDuck: document.getElementById('btn-duck'),
  };

  // ---------- Config de dificuldade / ritmo ----------
  const SPEED_START = 440;      // velocidade inicial já alta, para gerar adrenalina
  const SPEED_MAX = 920;
  const SPEED_ACCEL = 5.2;      // px/s a mais, por segundo
  const DISTANCE_TARGET = 9000; // "distância" até a festa — completar = vitória

  const inviteIconImg = new Image();
  inviteIconImg.src = 'assets/icon-convite.png';

  // ---------- Estado do jogo ----------
  let state = 'start'; // start | playing | gameover | victory
  let player = new Player();
  let obstacles = new ObstacleManager();
  let particles = new ParticleSystem();
  let background = new Background();

  let speed = SPEED_START;
  let distance = 0;
  let score = 0;

  let groundY = 0;
  let cw = 0, ch = 0;
  let lastTime = 0;

  // ---------- Responsividade do canvas ----------
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = wrap.clientWidth;
    ch = wrap.clientHeight;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    groundY = ch * 0.78;
  }
  window.addEventListener('resize', resize);
  resize();

  function pad(n) {
    return String(Math.floor(n)).padStart(4, '0');
  }

  // ---------- Controle de telas ----------
  function showScreen(name) {
    els.screenStart.classList.toggle('hidden', name !== 'start');
    els.screenGameover.classList.toggle('hidden', name !== 'gameover');
    els.screenVictory.classList.toggle('hidden', name !== 'victory');
  }

  // áudio nunca deve poder travar o fluxo do jogo (ex.: cache antigo do
  // arquivo audio.js, navegador bloqueando autoplay, etc.) — por isso toda
  // chamada de som fica isolada num try/catch, depois da troca de tela/estado.
  function safeAudio(fn) {
    try { fn(); } catch (e) { console.warn('[audio]', e); }
  }

  // ---------- Início / reinício ----------
  function startGame() {
    player.reset();
    player.groundY = groundY;
    player.y = groundY - player.height;
    obstacles.reset();
    particles.clear();
    speed = SPEED_START;
    distance = 0;
    score = 0;
    state = 'playing';
    showScreen('none');
    safeAudio(() => {
      SavanaAudio.unlock();
      SavanaAudio.restart();
      SavanaAudio.music.start();
    });
  }

  function endGame() {
    state = 'gameover';
    player.setFallen();
    particles.spawnDust(player.x, groundY, 20);
    els.finalScore.textContent = pad(score);
    showScreen('gameover');
    safeAudio(() => {
      SavanaAudio.music.stop();
      SavanaAudio.hit();
    });
  }

  function winGame() {
    state = 'victory';
    particles.spawnConfetti(cw / 2, ch * 0.3, 70);
    showScreen('victory');
    safeAudio(() => {
      SavanaAudio.music.stop();
      SavanaAudio.victory();
    });
  }

  // ---------- Linha de chegada (mastro quadriculado + convite flutuando) ----------
  function drawFinishLine(ctx, t) {
    const remaining = DISTANCE_TARGET - distance;
    const finishX = player.x + remaining;
    if (finishX < -80 || finishX > cw + 80) return;

    const ink = Palette.ink();
    const paper = Palette.paper();
    const poleH = 140;
    const topY = groundY - poleH;

    // mastro
    block(ctx, finishX - 3, topY, 6, poleH, ink);

    // bandeira quadriculada
    const flagW = 28, flagH = 20, cell = flagW / 4;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const isInk = (row + col) % 2 === 0;
        block(ctx, finishX + 3 + col * cell, topY + row * (flagH / 2), cell, flagH / 2, isInk ? ink : paper);
      }
    }

    // papel do convite flutuando acima do mastro
    if (inviteIconImg.complete && inviteIconImg.naturalWidth) {
      const bob = Math.sin(t / 450) * 8;
      const size = 60;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(inviteIconImg, finishX - size / 2, topY - size - 16 + bob, size, size);
      ctx.imageSmoothingEnabled = false;
      ctx.restore();
    }
  }

  // ---------- Loop principal ----------
  function loop(t) {
    const dt = Math.min(0.035, (t - lastTime) / 1000 || 0);
    lastTime = t;

    const bgSpeed = state === 'playing' ? speed : 90;
    background.update(dt, bgSpeed);

    if (state === 'playing') {
      speed = Math.min(SPEED_MAX, speed + SPEED_ACCEL * dt);
      distance += speed * dt;
      score = Math.floor(distance / 10);

      player.update(dt, groundY, particles, speed / SPEED_START);
      obstacles.update(dt, speed, groundY, cw);

      // colisão
      const pBox = player.getHitbox();
      for (const o of obstacles.list) {
        if (rectsOverlap(pBox, o.getHitbox())) {
          endGame();
          break;
        }
      }

      // poeira contínua nos pés enquanto corre no chão
      if (!player.isJumping && Math.random() < 0.6) {
        particles.spawnDust(player.x - player.width * 0.3, groundY, 1);
      }

      // HUD
      els.score.textContent = pad(score);
      const progress = Math.min(1, distance / DISTANCE_TARGET);
      els.progressFill.style.width = (progress * 100).toFixed(1) + '%';

      if (distance >= DISTANCE_TARGET) {
        winGame();
      }
    }

    particles.update(dt);

    // ---------- desenho ----------
    ctx.clearRect(0, 0, cw, ch);
    background.draw(ctx, cw, ch);
    drawFinishLine(ctx, t);
    obstacles.draw(ctx);
    if (state === 'playing' || state === 'gameover') player.draw(ctx);
    particles.draw(ctx);

    requestAnimationFrame(loop);
  }

  // ---------- Input: teclado ----------
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();

    if (state === 'start' && (e.code === 'Space' || e.code === 'ArrowUp')) {
      startGame();
      return;
    }
    if (state === 'gameover' && (e.code === 'Space' || e.code === 'ArrowUp')) {
      startGame();
      return;
    }
    if (state !== 'playing') return;

    if (e.code === 'Space' || e.code === 'ArrowUp') player.jump(SavanaAudio, particles);
    if (e.code === 'ArrowDown') {
      if (!player.isDucking) SavanaAudio.duck();
      player.setDuck(true);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') player.setDuck(false);
  });

  // ---------- Input: botões de UI ----------
  els.btnStart.addEventListener('click', startGame);
  els.btnRetry.addEventListener('click', startGame);
  els.btnAgain.addEventListener('click', startGame);
  els.btnDownload.addEventListener('click', () => {
    downloadInvite();
  });

  // ---------- Input: toque (mobile) ----------
  function bindHold(el, onStart, onEnd) {
    el.addEventListener('touchstart', (e) => { e.preventDefault(); onStart(); }, { passive: false });
    el.addEventListener('touchend', (e) => { e.preventDefault(); onEnd && onEnd(); }, { passive: false });
    el.addEventListener('mousedown', (e) => { e.preventDefault(); onStart(); });
    el.addEventListener('mouseup', (e) => { e.preventDefault(); onEnd && onEnd(); });
  }
  bindHold(els.btnJump, () => {
    if (state === 'start' || state === 'gameover') { startGame(); return; }
    if (state === 'playing') player.jump(SavanaAudio, particles);
  });
  bindHold(els.btnDuck, () => {
    if (state !== 'playing') return;
    SavanaAudio.duck();
    player.setDuck(true);
  }, () => player.setDuck(false));

  // toque na própria área de jogo também pula (mais natural em mobile)
  wrap.addEventListener('touchstart', (e) => {
    if (e.target.closest('#touch-controls') || e.target.closest('.screen')) return;
    e.preventDefault();
    if (state === 'playing') player.jump(SavanaAudio, particles);
  }, { passive: false });

  // ---------- Inicialização ----------
  fillInviteDOM();
  showScreen('start');
  requestAnimationFrame(loop);
})();
