import {BreathPhaseKey} from '../types/breathing';

class BreathAudioEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  private playTone(
    freq: number,
    durationSec: number,
    volume: number,
    delaySec = 0,
    type: OscillatorType = 'sine',
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle fifth/octave overtone for a warm singing-bowl timbre
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(volume * 0.16, now + 0.03);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.65);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durationSec + 0.05);
    harmonic.stop(now + durationSec + 0.05);
  }

  public playPhaseCue(phase: BreathPhaseKey) {
    switch (phase) {
      case 'inhale':
        // Warm ascending interval (D4 -> A4)
        this.playTone(293.66, 0.9, 0.08, 0);
        this.playTone(440.0, 1.1, 0.055, 0.08);
        break;
      case 'holdIn':
        // Suspended pure bell (E4)
        this.playTone(329.63, 0.75, 0.06, 0);
        break;
      case 'exhale':
        // Grounding descending interval (A4 -> D4)
        this.playTone(392.0, 0.85, 0.06, 0);
        this.playTone(261.63, 1.25, 0.075, 0.09);
        break;
      case 'holdOut':
        // Quiet low pause tone (C4)
        this.playTone(220.0, 0.7, 0.045, 0);
        break;
    }
  }

  public playSecondTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playComplete() {
    // Gentle luminous triad (C4, E4, G4, D5)
    this.playTone(261.63, 1.8, 0.07, 0);
    this.playTone(329.63, 1.8, 0.06, 0.14);
    this.playTone(392.0, 2.0, 0.06, 0.28);
    this.playTone(587.33, 2.4, 0.045, 0.44);
  }
}

export const breathAudio = new BreathAudioEngine();
