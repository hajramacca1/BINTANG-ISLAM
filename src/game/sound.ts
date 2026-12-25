// Gentle synthesized Web Audio API feedback for children (no external audio files needed)

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'triangle',
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    ctx.currentTime + startOffset + 0.02,
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startOffset + duration,
  );
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.04);
}

export function playTapSound(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 520, 0, 0.07, 0.06, 'sine');
}

export function playCorrectSound(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  // Joyful ascending pentatonic chime (C5 - E5 - G5)
  playTone(ctx, 523.25, 0, 0.16, 0.09, 'triangle');
  playTone(ctx, 659.25, 0.08, 0.18, 0.09, 'triangle');
  playTone(ctx, 783.99, 0.16, 0.28, 0.11, 'sine');
}

export function playGentleWrongSound(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  // Soft encouraging descending hum (never scary or harsh)
  playTone(ctx, 360, 0, 0.18, 0.06, 'sine');
  playTone(ctx, 310, 0.14, 0.24, 0.055, 'sine');
}

export function playVictoryFanfare(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(ctx, n, i * 0.09, i === notes.length - 1 ? 0.45 : 0.2, 0.1, 'triangle');
  });
}

export function playPahalaSpark(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 659.25, 0, 0.12, 0.07, 'sine');
  playTone(ctx, 987.77, 0.07, 0.22, 0.08, 'triangle');
}
