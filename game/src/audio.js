// WebAudio bleeps generated in code — no audio files. Deal swish, play snap,
// combo chime rising, counter thunk, win fanfare, loss sigh. M mutes.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playDealSwish() { tone(900, 0.09, 'triangle', 0.04, 0, 420); }
export function playCardSnap() { tone(240, 0.07, 'square', 0.05); tone(720, 0.1, 'triangle', 0.06, 0.02); }
export function playComboChime(step = 0) {
  const base = 523 * Math.pow(1.122, step);
  tone(base, 0.14, 'sine', 0.09);
  tone(base * 1.5, 0.18, 'sine', 0.09, 0.07);
  tone(base * 2, 0.22, 'sine', 0.07, 0.14);
}
export function playCounterThunk() { tone(140, 0.16, 'square', 0.09, 0, 80); tone(980, 0.08, 'triangle', 0.05, 0.03); }
export function playDamageThud() { tone(110, 0.14, 'sawtooth', 0.06, 0, 70); }
export function playEndTurnBell() { tone(660, 0.2, 'sine', 0.07); tone(990, 0.26, 'sine', 0.05, 0.1); }
export function playWinFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.13));
  tone(1318, 0.5, 'sine', 0.08, 0.55);
}
export function playLossSigh() {
  [392, 330, 262].forEach((f, i) => tone(f, 0.34, 'sine', 0.08, i * 0.2, f * 0.94));
}
export function playIllegalBuzz() { tone(180, 0.12, 'square', 0.05); tone(170, 0.12, 'square', 0.05, 0.1); }
