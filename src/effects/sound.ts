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

/** A soft two-note sine chime with gentle attack and long release. */
export function playChime(): void {
  if (!ctx) unlockAudio();
  if (!ctx) return;
  const start = ctx.currentTime + 0.05;
  const notes = [523.25, 783.99]; // C5, G5
  notes.forEach((freq, i) => {
    const t = start + i * 0.35;
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 1.7);
  });
}
