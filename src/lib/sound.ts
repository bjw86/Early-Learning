import { getProgress } from './store';

// Sound effects made on the fly with Web Audio, so there are no files to load.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (!getProgress().sound) return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a tap so iOS allows sound later. */
export function unlockAudio(): void {
  audio();
}

function tone(freq: number, start: number, length: number, type: OscillatorType = 'sine', volume = 0.18) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

/** A rumble that rises for a launch, or falls for a landing. */
function rumble(length: number, falling = false) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(falling ? 200 : 55, t);
  osc.frequency.exponentialRampToValueAtTime(falling ? 50 : 220, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export const sfx = {
  /** Two quick clicks, like a brick snapping on. */
  brick() {
    tone(1800, 0, 0.025, 'square', 0.07);
    tone(1100, 0.045, 0.04, 'square', 0.06);
  },
  launch() {
    rumble(2.6);
  },
  /** One beep of the countdown. */
  beep() {
    tone(520, 0, 0.18, 'square', 0.06);
  },
  hover() {
    for (let i = 0; i < 13; i++) tone(i % 2 ? 520 : 390, i * 0.2, 0.22, 'sine', 0.12);
  },
  drive() {
    for (let i = 0; i < 26; i++) tone(70 + (i % 2) * 14 + i, i * 0.1, 0.11, 'sawtooth', 0.07);
    tone(740, 0.1, 0.12, 'square', 0.06);
    tone(740, 0.28, 0.16, 'square', 0.06);
  },
  dance() {
    [523, 523, 784, 659, 523, 659, 784, 1047, 880, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.2, 0.17, 'square', 0.06));
  },
  float() {
    [392, 494, 587, 784, 988, 784].forEach((f, i) => tone(f, i * 0.42, 0.8, 'sine', 0.12));
  },
  land() {
    rumble(1.5, true);
  },
  tap() {
    tone(660, 0, 0.06, 'triangle', 0.08);
  },
  correct() {
    tone(784, 0, 0.15, 'triangle');
    tone(1175, 0.1, 0.25, 'triangle');
  },
  wrong() {
    tone(330, 0, 0.18, 'sine', 0.12);
    tone(262, 0.15, 0.25, 'sine', 0.12);
  },
  star(i: number) {
    tone(880 + i * 220, 0, 0.3, 'triangle', 0.2);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.18));
  },
  coin() {
    tone(988, 0, 0.08, 'square', 0.06);
    tone(1319, 0.07, 0.2, 'square', 0.06);
  },
};
