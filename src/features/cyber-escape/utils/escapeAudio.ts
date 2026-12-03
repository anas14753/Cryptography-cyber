const STORAGE_KEY = "chrono_museum_escape_muted_v1";

let _audioCtx: AudioContext | null = null;

type OscType = "sine" | "triangle" | "square" | "sawtooth";

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (_audioCtx) return _audioCtx;
    const AudioCtxConstructor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxConstructor) return null;
    _audioCtx = new AudioCtxConstructor();
    if (_audioCtx.state === "suspended") {
      void _audioCtx.resume().catch(() => {});
    }
    return _audioCtx;
  } catch {
    return null;
  }
}

function scheduleTone(
  context: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscType = "sine",
): void {
  try {
    const osc = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.03, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain).connect(context.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration);
  } catch {
    // ignore
  }
}

export function readMutedPreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "true";
  } catch {
    return false;
  }
}

export function writeMutedPreference(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    // ignore
  }
}

export function playToneClick(muted: boolean): void {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  scheduleTone(context, 850 + Math.random() * 70, 0, 0.045, 0.06);
}

export function playUnlockChime(muted: boolean): void {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  try {
    const freq1 = 523.25;
    const freq2 = 783.99;
    scheduleTone(context, freq1, 0, 0.22, 0.03);
    scheduleTone(context, freq2, 0.05, 0.22, 0.03);
  } catch {
    // ignore
  }
}

export function playAccessDenied(muted: boolean): void {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  scheduleTone(context, 190, 0, 0.18, 0.03, "triangle");
  scheduleTone(context, 150, 0.06, 0.18, 0.03, "triangle");
}

export function playVictoryChord(muted: boolean): void {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const duration = 0.55;
    const noteDuration = duration / 4;
    notes.forEach((freq, i) => {
      scheduleTone(context, freq, i * noteDuration, noteDuration, 0.06);
    });
  } catch {
    // ignore
  }
}