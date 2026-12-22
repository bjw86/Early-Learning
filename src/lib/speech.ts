import { getProgress } from './store';

// Reads words aloud with the device's own voice, preferring a British one.

let voice: SpeechSynthesisVoice | null = null;

function chooseVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  const gb = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en-gb'));
  // Nicer-sounding iOS voices first, then any British voice, then any English one.
  const preferred = ['Serena', 'Kate', 'Daniel', 'Stephanie', 'Martha', 'Arthur'];
  voice =
    preferred.map((n) => gb.find((v) => v.name.includes(n))).find(Boolean) ??
    gb[0] ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    null;
}

if ('speechSynthesis' in window) {
  chooseVoice();
  speechSynthesis.addEventListener?.('voiceschanged', chooseVoice);
}

export function canSpeak(): boolean {
  return 'speechSynthesis' in window;
}

/** iOS only lets speech start from a tap, so call this inside the first button press. */
export function unlockSpeech(): void {
  if (!canSpeak()) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  speechSynthesis.speak(u);
}

let pending: ReturnType<typeof setTimeout> | undefined;

export function speak(parts: string | string[], opts: { rate?: number } = {}): void {
  if (!canSpeak()) return;
  const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
  const say = () => {
    for (const text of list) {
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? 'en-GB';
      u.rate = opts.rate ?? getProgress().speechRate;
      u.pitch = 1.05;
      speechSynthesis.speak(u);
    }
  };
  clearTimeout(pending);
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    // Safari can drop speech that starts straight after cancel(), so wait a moment.
    speechSynthesis.cancel();
    pending = setTimeout(say, 120);
  } else {
    say();
  }
}

export function stopSpeaking(): void {
  clearTimeout(pending);
  if (canSpeak()) speechSynthesis.cancel();
}

/** Reads a spelling word, then the sentence, then the word again. */
export function sayWord(word: string, sentence?: string): void {
  speak(sentence ? [word, sentence, word] : [word, word]);
}

export function spellOut(word: string): void {
  speak([word, word.split('').join(', '), word], { rate: 0.75 });
}

/** Turns "7 + ? = 10" into words that sound right when read aloud. */
export function mathsToSpeech(text: string): string {
  return text
    .replace(/\?/g, ' what ')
    .replace(/\+/g, ' plus ')
    .replace(/−/g, ' take away ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/=/g, ' equals ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is more than ');
}
