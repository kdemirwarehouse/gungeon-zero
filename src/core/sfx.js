import { isMuted, setMuted } from './storage.js';

/** Each sound is a short oscillator sweep, so the game ships without audio files. */
export const SOUNDS = {
  shoot: { type: 'square', from: 880, to: 220, duration: 0.07, gain: 0.04 },
  hit: { type: 'square', from: 320, to: 160, duration: 0.05, gain: 0.05 },
  explode: { type: 'sawtooth', from: 180, to: 40, duration: 0.25, gain: 0.1 },
  hurt: { type: 'sawtooth', from: 220, to: 60, duration: 0.3, gain: 0.14 },
  dash: { type: 'triangle', from: 200, to: 900, duration: 0.14, gain: 0.1 },
  pickup: { type: 'triangle', from: 520, to: 1040, duration: 0.18, gain: 0.12 },
  levelUp: { type: 'square', from: 330, to: 990, duration: 0.5, gain: 0.08 },
  gameOver: { type: 'sawtooth', from: 300, to: 50, duration: 0.9, gain: 0.12 },
};

let context = null;
let muted = isMuted();

export function toggleMute() {
  muted = !muted;
  setMuted(muted);
  return muted;
}

export const soundMuted = () => muted;

export function playSound(name) {
  const sound = SOUNDS[name];
  const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (muted || !sound || !AudioContext) return;

  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = sound.type;
  oscillator.frequency.setValueAtTime(sound.from, now);
  oscillator.frequency.exponentialRampToValueAtTime(sound.to, now + sound.duration);
  volume.gain.setValueAtTime(sound.gain, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + sound.duration);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + sound.duration);
}
