let ctx: AudioContext | null = null;

/** Call from a user gesture (e.g. Start) so browsers allow sound later, even in a background tab. */
export function unlockAudio(): void {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

interface Note {
  freq: number;
  /** Seconds after the first note. */
  at: number;
}

/** Sine notes with a gentle attack and an exponential release. */
function playNotes(notes: Note[], { peak, release }: { peak: number; release: number }): void {
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const audio = ctx;
  const start = audio.currentTime + 0.03;
  for (const { freq, at } of notes) {
    const t = start + at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + release);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + release + 0.05);
  }
}

/** The phase-end chime: a soft two-note rise with a long tail. */
export function playChime(): void {
  playNotes(
    [
      { freq: 523.25, at: 0 }, // C5
      { freq: 783.99, at: 0.35 }, // G5
    ],
    { peak: 0.12, release: 1.6 },
  );
}

export type Cue = 'start' | 'pause' | 'stop';

/** Short, quieter cues for the timer buttons, so they never compete with the chime. */
const CUES: Record<Cue, Note[]> = {
  // Rising: off we go.
  start: [
    { freq: 659.25, at: 0 }, // E5
    { freq: 880, at: 0.11 }, // A5
  ],
  // Falling: taking a breath.
  pause: [
    { freq: 880, at: 0 }, // A5
    { freq: 659.25, at: 0.11 }, // E5
  ],
  // Lower and falling: all done for now.
  stop: [
    { freq: 392, at: 0 }, // G4
    { freq: 261.63, at: 0.14 }, // C4
  ],
};

export function playCue(cue: Cue): void {
  playNotes(CUES[cue], { peak: 0.08, release: cue === 'stop' ? 0.7 : 0.45 });
}
