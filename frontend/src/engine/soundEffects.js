/**
 * Lightweight Web Audio API sound effects generator.
 * Produces crisp, child-friendly audio cues with zero external asset dependencies.
 */
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
  }

  getContext() {
    if (typeof window === 'undefined') return null;
    if (this.isMuted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.14, type = 'triangle', volume = 0.14, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Ignore WebAudio restrictions before user interaction
    }
  }

  playCountdownTick(isGo = false) {
    if (isGo) {
      this.playTone(587.33, 0.12, 'triangle', 0.16, 0);
      this.playTone(880, 0.25, 'triangle', 0.18, 0.08);
    } else {
      this.playTone(440, 0.1, 'sine', 0.12, 0);
    }
  }

  playCorrectPull() {
    this.playTone(523.25, 0.11, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.15, 0.07);
    this.playTone(783.99, 0.18, 'triangle', 0.16, 0.14);
  }

  playIncorrect() {
    this.playTone(260, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(196, 0.2, 'sawtooth', 0.08, 0.1);
  }

  playTimeout() {
    this.playTone(330, 0.12, 'sine', 0.1, 0);
    this.playTone(220, 0.22, 'sine', 0.1, 0.11);
  }

  playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.45 : 0.15, 'triangle', 0.17, idx * 0.1);
    });
  }
}

export const soundEffects = new SoundEffects();
