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

/** A rising rumble for a rocket launch. */
function rumble(length: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(55, t);
  osc.frequency.exponentialRampToValueAtTime(220, t + length);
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
