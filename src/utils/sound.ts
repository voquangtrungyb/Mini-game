class SoundEngine {
  private ctx: AudioContext | null = null;
  muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'triangle', gainVal = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  }

  playStartBell() {
    this.tone(523.25, 0.14, 'triangle', 0.15, 0);
    this.tone(659.25, 0.14, 'triangle', 0.15, 0.12);
    this.tone(783.99, 0.28, 'triangle', 0.18, 0.24);
  }

  playCorrect() {
    this.tone(587.33, 0.09, 'sine', 0.12, 0);
    this.tone(880, 0.14, 'sine', 0.14, 0.08);
  }

  playWrong() {
    this.tone(220, 0.14, 'sawtooth', 0.08, 0);
    this.tone(175, 0.2, 'sawtooth', 0.08, 0.11);
  }

  playRocket() {
    this.tone(330, 0.12, 'sawtooth', 0.1, 0);
    this.tone(550, 0.14, 'sawtooth', 0.12, 0.09);
    this.tone(880, 0.25, 'triangle', 0.15, 0.18);
  }

  playIce() {
    this.tone(1174.66, 0.12, 'sine', 0.11, 0);
    this.tone(1567.98, 0.22, 'sine', 0.11, 0.08);
  }

  playBombExplode() {
    this.tone(110, 0.35, 'sawtooth', 0.18, 0);
    this.tone(75, 0.45, 'square', 0.15, 0.06);
  }

  playSwap() {
    this.tone(440, 0.1, 'triangle', 0.13, 0);
    this.tone(659.25, 0.1, 'triangle', 0.13, 0.09);
    this.tone(523.25, 0.1, 'triangle', 0.13, 0.18);
    this.tone(783.99, 0.22, 'triangle', 0.16, 0.27);
  }

  playFinalMinute() {
    this.tone(698.46, 0.15, 'square', 0.1, 0);
    this.tone(932.33, 0.25, 'square', 0.12, 0.15);
  }

  playStadiumEvent() {
    this.tone(440, 0.1, 'triangle', 0.13, 0);
    this.tone(554.37, 0.1, 'triangle', 0.13, 0.09);
    this.tone(659.25, 0.12, 'triangle', 0.15, 0.18);
    this.tone(880, 0.22, 'triangle', 0.16, 0.28);
  }

  playNewLeader() {
    this.tone(587.33, 0.1, 'triangle', 0.14, 0);
    this.tone(880, 0.2, 'triangle', 0.16, 0.1);
  }

  playSteal() {
    this.tone(783.99, 0.08, 'triangle', 0.13, 0);
    this.tone(659.25, 0.08, 'triangle', 0.13, 0.07);
    this.tone(987.77, 0.16, 'triangle', 0.15, 0.14);
  }

  playMultiply() {
    this.tone(523.25, 0.09, 'sine', 0.13, 0);
    this.tone(659.25, 0.09, 'sine', 0.13, 0.07);
    this.tone(1046.5, 0.2, 'triangle', 0.15, 0.14);
  }

  playHazard() {
    this.tone(311.13, 0.14, 'sawtooth', 0.12, 0);
    this.tone(207.65, 0.28, 'sawtooth', 0.14, 0.12);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.tone(freq, 0.22, 'triangle', 0.16, idx * 0.11);
    });
  }
}

export const sfx = new SoundEngine();
