// Synthesised sound for Tidelight. No audio files are shipped: every effect is
// built with the Web Audio API, so the game stays silent on the network and
// plays identically offline. All sound starts only after the first user
// gesture, as browsers require.

let context = null;
let masterGain = null;
let ambientNodes = null;
let muted = false;

function ensureContext() {
  if (context !== null) return context;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  context = new AudioContextClass();
  masterGain = context.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(context.destination);
  return context;
}

function tone({ frequency, endFrequency, duration, type, volume, delay }) {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  const start = ctx.currentTime + (delay || 0);
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type || 'sine';
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume || 0.15, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

/** A soft click for footsteps, buttons and hotspot use. */
export function playClick() {
  tone({ frequency: 660, endFrequency: 520, duration: 0.07, type: 'triangle', volume: 0.12 });
}

/** A bright two-note chime when Mara picks something up. */
export function playPickup() {
  tone({ frequency: 880, duration: 0.16, type: 'sine', volume: 0.16 });
  tone({ frequency: 1318, duration: 0.24, type: 'sine', volume: 0.14, delay: 0.09 });
}

/** A low wooden creak for doors and drawers. */
export function playCreak() {
  tone({ frequency: 180, endFrequency: 70, duration: 0.5, type: 'sawtooth', volume: 0.08 });
  tone({ frequency: 90, endFrequency: 55, duration: 0.5, type: 'triangle', volume: 0.1 });
}

/** A short page rustle for reading the letter. */
export function playPaper() {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  const duration = 0.25;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const gain = ctx.createGain();
  gain.gain.value = 0.2;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start();
}

/** A warm four-note arpeggio when the great lamp is lit. */
export function playSuccess() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((frequency, index) => {
    tone({ frequency, duration: 0.5, type: 'sine', volume: 0.16, delay: index * 0.12 });
  });
}

/** A low gull cry, heard now and then on the cliff. */
export function playGull() {
  tone({ frequency: 1200, endFrequency: 900, duration: 0.22, type: 'sine', volume: 0.05 });
  tone({ frequency: 1400, endFrequency: 1000, duration: 0.18, type: 'sine', volume: 0.04, delay: 0.16 });
}

/**
 * Start the looping sea ambience: filtered noise that swells and falls like
 * waves. Safe to call repeatedly; it starts only once.
 */
export function startAmbient() {
  if (muted || ambientNodes !== null) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  const duration = 4;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start();
  lfo.start();
  ambientNodes = { source, lfo, gain };
}

export function stopAmbient() {
  if (ambientNodes === null) return;
  try {
    ambientNodes.source.stop();
    ambientNodes.lfo.stop();
  } catch (error) {
    // Already stopped; nothing to do.
  }
  ambientNodes = null;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  if (muted) {
    stopAmbient();
  } else {
    startAmbient();
  }
}

/** Unlock audio on the first gesture; call from any pointer or key handler. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx !== null && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  startAmbient();
}
