// Plays user-uploaded /audio/flute.mp3 (or .m4a/.wav) in a continuous loop,
// with automatic fallback to synthesized Little Krishna Bansuri flute melody.

export type FluteTrackId = 'little-krishna' | 'peaceful-long' | 'custom';

let sharedAudioCtx: AudioContext | null = null;
let loopTimerId: number | null = null;
let isFluteLooping = false;
let customAudioEl: HTMLAudioElement | null = null;
let focusAmbientEl: HTMLAudioElement | null = null;
let customUploadedUrl: string | null = null;

export function setCustomUploadedAudioUrl(url: string | null): void {
  customUploadedUrl = url;
  if (focusAmbientEl) {
    focusAmbientEl.pause();
    focusAmbientEl = null;
  }
  if (customAudioEl) {
    customAudioEl.pause();
    customAudioEl = null;
  }
}

export function resolveTrackSrc(track: FluteTrackId, fallbackSrc: string): string {
  if (track === 'custom' && customUploadedUrl) return customUploadedUrl;
  if (track === 'peaceful-long') return 'audio/focus-flute.mp3';
  if (track === 'little-krishna') return 'audio/flute.mp3';
  return fallbackSrc;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockFluteAudio(): void {
  getAudioContext();
  if (typeof window !== 'undefined') {
    if (!customAudioEl) {
      const audio = new Audio('audio/flute.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      customAudioEl = audio;
    }
    if (!focusAmbientEl) {
      const amb = new Audio('audio/focus-flute.mp3');
      amb.loop = true;
      amb.preload = 'metadata';
      focusAmbientEl = amb;
    }
  }
}

function playFluteNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  glideFromFreq?: number,
  volume = 0.17
) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const vibrato = ctx.createOscillator();
  const vibratoGain = ctx.createGain();
  const noteGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc1.type = 'sine';
  osc2.type = 'triangle';

  if (glideFromFreq) {
    osc1.frequency.setValueAtTime(glideFromFreq, startTime);
    osc1.frequency.exponentialRampToValueAtTime(freq, startTime + 0.09);
    osc2.frequency.setValueAtTime(glideFromFreq * 2, startTime);
    osc2.frequency.exponentialRampToValueAtTime(freq * 2, startTime + 0.09);
  } else {
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
  }

  vibrato.type = 'sine';
  vibrato.frequency.setValueAtTime(5.5, startTime);
  vibratoGain.gain.setValueAtTime(3.2, startTime);
  vibrato.connect(vibratoGain);
  vibratoGain.connect(osc1.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1950, startTime);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.14, startTime);

  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.09);
  noteGain.gain.exponentialRampToValueAtTime(volume * 0.78, startTime + duration * 0.72);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(noteGain);
  noteGain.connect(ctx.destination);

  osc1.start(startTime);
  osc2.start(startTime);
  vibrato.start(startTime);

  osc1.stop(startTime + duration + 0.06);
  osc2.stop(startTime + duration + 0.06);
  vibrato.stop(startTime + duration + 0.06);
}

export function playSimpleBellChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + 0.02;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.18);
    g.gain.setValueAtTime(0.001, now + i * 0.18);
    g.gain.linearRampToValueAtTime(0.14, now + i * 0.18 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.65);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + i * 0.18);
    osc.stop(now + i * 0.18 + 0.7);
  });
}

export function startSimpleBellLoop(): void {
  if (isFluteLooping) return;
  isFluteLooping = true;
  playSimpleBellChime();
  loopTimerId = window.setInterval(() => {
    if (isFluteLooping) {
      playSimpleBellChime();
    }
  }, 2400);
}

export function playFluteMelody(track: FluteTrackId = 'little-krishna'): void {
  if (typeof window !== 'undefined') {
    const src = resolveTrackSrc(track, 'audio/flute.mp3');
    if (!customAudioEl || !customAudioEl.src.endsWith(src)) {
      if (customAudioEl) customAudioEl.pause();
      customAudioEl = new Audio(src);
    }
    customAudioEl.loop = false;
    customAudioEl.currentTime = 0;
    customAudioEl.play().catch(() => {
      playSynthFluteMelody();
    });
    return;
  }
  playSynthFluteMelody();
}

function playSynthFluteMelody(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.05;
  const phrase: Array<{ freq: number; offset: number; dur: number; glide?: number }> = [
    { freq: 587.33, offset: 0.0, dur: 0.42 },
    { freq: 659.25, offset: 0.38, dur: 0.52, glide: 587.33 },
    { freq: 783.99, offset: 0.88, dur: 0.65, glide: 659.25 },
    { freq: 880.0, offset: 1.52, dur: 0.45, glide: 783.99 },
    { freq: 783.99, offset: 1.95, dur: 0.48 },
    { freq: 659.25, offset: 2.42, dur: 0.55 },
    { freq: 587.33, offset: 2.95, dur: 0.42 },
    { freq: 523.25, offset: 3.35, dur: 0.75, glide: 587.33 },
    { freq: 659.25, offset: 4.18, dur: 0.45, glide: 523.25 },
    { freq: 783.99, offset: 4.62, dur: 0.55 },
    { freq: 659.25, offset: 5.15, dur: 0.42 },
    { freq: 523.25, offset: 5.55, dur: 0.85, glide: 587.33 },
  ];

  for (const n of phrase) {
    playFluteNote(ctx, n.freq, now + n.offset, n.dur, n.glide);
  }
}

function startSynthFluteLoop(): void {
  playSynthFluteMelody();
  loopTimerId = window.setInterval(() => {
    if (isFluteLooping) {
      playSynthFluteMelody();
    }
  }, 6450);
}

export function startFluteLoop(track: FluteTrackId = 'little-krishna'): void {
  if (isFluteLooping) return;
  isFluteLooping = true;

  if (typeof window !== 'undefined') {
    const src = resolveTrackSrc(track, 'audio/flute.mp3');
    if (!customAudioEl || !customAudioEl.src.endsWith(src)) {
      if (customAudioEl) customAudioEl.pause();
      customAudioEl = new Audio(src);
    }
    customAudioEl.loop = true;
    customAudioEl.currentTime = 0;
    customAudioEl.play().catch(() => {
      if (isFluteLooping && loopTimerId === null) {
        startSynthFluteLoop();
      }
    });
  } else {
    startSynthFluteLoop();
  }
}

export function startFocusAmbientLoop(track: FluteTrackId = 'peaceful-long'): void {
  if (typeof window === 'undefined') return;
  const src = resolveTrackSrc(track, 'audio/focus-flute.mp3');
  if (!focusAmbientEl || !focusAmbientEl.src.endsWith(src)) {
    if (focusAmbientEl) focusAmbientEl.pause();
    focusAmbientEl = new Audio(src);
  }
  focusAmbientEl.loop = true;
  focusAmbientEl.play().catch(() => {});
}

export function stopFocusAmbientLoop(): void {
  if (focusAmbientEl) {
    focusAmbientEl.pause();
  }
}

export function stopFluteLoop(): void {
  isFluteLooping = false;
  if (customAudioEl) {
    customAudioEl.pause();
    customAudioEl.currentTime = 0;
  }
  stopFocusAmbientLoop();
  if (loopTimerId !== null) {
    window.clearInterval(loopTimerId);
    loopTimerId = null;
  }
}

export function playKanhaGiggle(variant: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const trigger = () => {
    const now = ctx.currentTime + 0.02;
    const mode = variant % 3;

    if (mode === 0) {
      const chirps = [
        { f1: 620, f2: 880, t: 0.0, d: 0.12 },
        { f1: 700, f2: 960, t: 0.13, d: 0.12 },
        { f1: 780, f2: 1060, t: 0.26, d: 0.13 },
        { f1: 860, f2: 1200, t: 0.40, d: 0.18 },
      ];
      for (const c of chirps) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(c.f1, now + c.t);
        osc.frequency.exponentialRampToValueAtTime(c.f2, now + c.t + c.d * 0.7);
        g.gain.setValueAtTime(0.001, now + c.t);
        g.gain.linearRampToValueAtTime(0.36, now + c.t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.d);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + c.t);
        osc.stop(now + c.t + c.d + 0.02);
      }
    } else if (mode === 1) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.48);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.38, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    } else {
      const notes = [
        { f: 780, t: 0.0, d: 0.14 },
        { f: 980, t: 0.14, d: 0.16 },
        { f: 1175, t: 0.30, d: 0.24 },
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.001, now + n.t);
        g.gain.linearRampToValueAtTime(0.35, now + n.t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      }
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
