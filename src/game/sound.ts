/**
 * Procedural tabletop Web Audio synthesizer for Linkfold.
 * Generates crisp wooden/ivory tile clicks, card flips, brass lock chimes,
 * gentle error thuds, hint bells, and victory arpeggios without external audio files.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Crisp letterpress ivory tile snap */
  public playPlace(): void {
    const pitchJitter = 0.94 + Math.random() * 0.12;
    this.tone(420 * pitchJitter, 0.055, 'triangle', 0.09, 0, 260 * pitchJitter);
    this.tone(860 * pitchJitter, 0.03, 'sine', 0.04, 0.004, 620 * pitchJitter);
  }

  /** Soft return-to-rack wood tap */
  public playRemove(): void {
    this.tone(310, 0.05, 'triangle', 0.06, 0, 190);
  }

  /** Light card shuffle cascade */
  public playShuffle(): void {
    for (let i = 0; i < 4; i++) {
      this.tone(340 + i * 45, 0.035, 'triangle', 0.04, i * 0.035, 220);
    }
  }

  /** Warm brass chime when a rung locks */
  public playRungLock(): void {
    this.tone(523.25, 0.14, 'triangle', 0.09, 0);
    this.tone(659.25, 0.16, 'triangle', 0.09, 0.075);
    this.tone(783.99, 0.24, 'sine', 0.1, 0.15);
  }

  /** Gentle muted wood thud for partial/wrong check */
  public playMistake(): void {
    this.tone(195, 0.14, 'triangle', 0.09, 0, 130);
    this.tone(155, 0.18, 'sine', 0.07, 0.07, 110);
  }

  /** Delicate bell when revealing a hint tier */
  public playHint(tier: number): void {
    const base = tier === 1 ? 587.33 : tier === 2 ? 659.25 : 783.99;
    this.tone(base, 0.22, 'sine', 0.08, 0);
    this.tone(base * 1.5, 0.2, 'sine', 0.04, 0.04);
  }

  /** Celebratory chord cascade on full chain completion */
  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.34, 'triangle', 0.09, idx * 0.085);
    });
  }

  /** Subdued resolving cadence on defeat */
  public playDefeat(): void {
    this.tone(329.63, 0.22, 'triangle', 0.08, 0, 293.66);
    this.tone(261.63, 0.32, 'sine', 0.08, 0.16, 220);
  }
}

export const soundEngine = new SoundEngine();
