// Hafif Web Audio API efektleri (harici ses dosyası gerektirmez)
let audioCtx = null;
let muted = false;

try {
  muted = localStorage.getItem('elit_akademi_muted') === 'true';
} catch {
  muted = false;
}

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(nextMuted) {
  muted = Boolean(nextMuted);
  try {
    localStorage.setItem('elit_akademi_muted', String(muted));
  } catch {
    // ignore
  }
}

function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound() {
  playTone(540, 0.07, 'triangle', 0.07);
}

export function playTickSound(urgent = false) {
  playTone(urgent ? 880 : 620, 0.05, 'sine', urgent ? 0.06 : 0.035);
}

export function playCorrectSound() {
  playTone(523.25, 0.12, 'triangle', 0.09, 0);
  playTone(659.25, 0.14, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.22, 'triangle', 0.1, 0.18);
}

export function playWrongSound() {
  playTone(260, 0.16, 'sawtooth', 0.055, 0);
  playTone(195, 0.24, 'sawtooth', 0.055, 0.12);
}

export function playRevealSound() {
  playTone(440, 0.1, 'triangle', 0.07, 0);
  playTone(554.37, 0.12, 'triangle', 0.07, 0.08);
  playTone(659.25, 0.2, 'triangle', 0.08, 0.16);
}

export function playPodiumFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(n, i === notes.length - 1 ? 0.45 : 0.14, 'triangle', 0.09, i * 0.11);
  });
}
