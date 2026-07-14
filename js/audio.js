/* =========================================================
   audio.js
   Gera todos os efeitos sonoros do jogo por síntese (Web Audio API),
   assim não precisamos de nenhum arquivo de áudio externo.
   ========================================================= */
const SavanaAudio = (() => {
  let ctx = null;

  // O AudioContext só pode ser criado/retomado após uma interação do usuário
  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Toca um "beep" simples com envelope de volume (evita cliques/estalos)
  function tone({ freq = 440, duration = 0.15, type = 'sine', volume = 0.2, slideTo = null, delay = 0 }) {
    const c = ensureCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    const startTime = c.currentTime + delay;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain).connect(c.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // Ruído branco curto (usado na colisão)
  function noiseBurst({ duration = 0.25, volume = 0.3 }) {
    const c = ensureCtx();
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter).connect(gain).connect(c.destination);
    src.start();
  }

  // ---------- Musica de fundo (loop simples, tocado durante a corrida) ----------
  let musicTimer = null;
  let musicStep = 0;
  const MUSIC_BASS = [98.00, 98.00, 116.54, 130.81];   // G2 G2 Bb2 C3 — andamento de savana
  const MUSIC_MELODY = [
    392, 0, 440, 392, 349, 0, 392, 0,
    440, 0, 523, 440, 392, 0, 349, 0
  ];
  const MUSIC_STEP_MS = 210;

  function musicStart() {
    if (musicTimer) return;
    ensureCtx();
    musicStep = 0;
    musicTimer = setInterval(() => {
      tone({ freq: MUSIC_BASS[musicStep % MUSIC_BASS.length], duration: 0.26, type: 'triangle', volume: 0.045 });
      const m = MUSIC_MELODY[musicStep % MUSIC_MELODY.length];
      if (m) tone({ freq: m, duration: 0.18, type: 'square', volume: 0.035 });
      musicStep++;
    }, MUSIC_STEP_MS);
  }

  function musicStop() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    unlock() { ensureCtx(); },

    jump() {
      tone({ freq: 380, slideTo: 720, duration: 0.16, type: 'square', volume: 0.15 });
    },
    duck() {
      tone({ freq: 220, duration: 0.08, type: 'triangle', volume: 0.1 });
    },
    hit() {
      noiseBurst({ duration: 0.3, volume: 0.35 });
      tone({ freq: 140, slideTo: 60, duration: 0.35, type: 'sawtooth', volume: 0.18 });
    },
    point() {
      tone({ freq: 900, duration: 0.06, type: 'square', volume: 0.06 });
    },
    record() {
      // pequeno arpejo ascendente comemorativo
      [523, 659, 784, 1047].forEach((f, i) => {
        tone({ freq: f, duration: 0.18, type: 'triangle', volume: 0.16, delay: i * 0.09 });
      });
    },
    victory() {
      // arpejo ascendente + acorde final "ta-da" de sucesso
      [392, 523, 659, 784, 988].forEach((f, i) => {
        tone({ freq: f, duration: 0.22, type: 'sine', volume: 0.18, delay: i * 0.1 });
      });
      [659, 784, 988, 1319].forEach((f) => {
        tone({ freq: f, duration: 0.5, type: 'triangle', volume: 0.14, delay: 0.55 });
      });
    },
    restart() {
      tone({ freq: 300, slideTo: 500, duration: 0.12, type: 'sine', volume: 0.12 });
    },
    music: { start: musicStart, stop: musicStop }
  };
})();
