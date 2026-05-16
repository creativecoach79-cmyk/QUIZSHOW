let audioContext = null;
let audioUnlocked = false;

export const unlockAudio = () => {
  audioUnlocked = true;
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
};

const getCtx = () => {
  if (!audioContext) return null;
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
};

const note = (ctx, freq, start, dur, type = 'sine', gain = 0.3) => {
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g);
    g.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.start(start);
    osc.stop(start + dur + 0.01);
  } catch (e) {}
};

const play = (fn) => {
  if (!audioUnlocked) return;
  const ctx = getCtx();
  if (!ctx) return;
  try { fn(ctx, ctx.currentTime); } catch (e) {}
};

export const sounds = {
  select: () => play((ctx, t) => {
    note(ctx, 523, t, 0.08);
    note(ctx, 659, t + 0.09, 0.12);
    note(ctx, 784, t + 0.20, 0.15);
  }),

  correct: () => play((ctx, t) => {
    note(ctx, 523, t, 0.1);
    note(ctx, 659, t + 0.1, 0.1);
    note(ctx, 784, t + 0.2, 0.1);
    note(ctx, 1047, t + 0.3, 0.35, 'sine', 0.4);
  }),

  wrong: () => play((ctx, t) => {
    note(ctx, 220, t, 0.12, 'sawtooth', 0.35);
    note(ctx, 180, t + 0.14, 0.25, 'sawtooth', 0.35);
  }),

  scoreGain: () => play((ctx, t) => {
    [440, 554, 659, 880].forEach((f, i) => note(ctx, f, t + i * 0.09, 0.18));
  }),

  victory: () => play((ctx, t) => {
    const melody = [523, 523, 659, 523, 784, 740, 523, 523, 659, 523, 880, 784];
    melody.forEach((f, i) => note(ctx, f, t + i * 0.18, 0.16, 'sine', 0.35));
    [261, 329, 392, 523].forEach((f, i) => note(ctx, f, t + i * 0.1, 1.8, 'triangle', 0.12));
  }),

  timerEnd: () => play((ctx, t) => {
    note(ctx, 330, t, 0.12, 'square', 0.3);
    note(ctx, 330, t + 0.18, 0.12, 'square', 0.3);
    note(ctx, 220, t + 0.36, 0.4, 'square', 0.3);
  }),

  tick: () => play((ctx, t) => {
    note(ctx, 1000, t, 0.04, 'square', 0.08);
  }),
};
