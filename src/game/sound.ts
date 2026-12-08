class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, duration: number, type: OscillatorType = 'triangle', volume = 0.08, endFreq?: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      const now = ctx.currentTime;
      const jitter = 1 + (Math.random() - 0.5) * 0.1;
      osc.frequency.setValueAtTime(freq * jitter, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  }

  playJump() {
    this.playTone(220, 0.16, 'sine', 0.07, 420);
  }

  playSkill(skillIdx: number) {
    if (skillIdx === 1) {
      this.playTone(340, 0.18, 'sawtooth', 0.08, 160);
    } else if (skillIdx === 2) {
      this.playTone(520, 0.28, 'triangle', 0.09, 880);
    } else if (skillIdx === 3) {
      this.playTone(680, 0.32, 'sine', 0.09, 240);
    } else {
      this.playTone(440, 0.35, 'sine', 0.08, 660);
    }
  }

  playHit(heavy = false) {
    this.playTone(heavy ? 110 : 180, heavy ? 0.22 : 0.12, 'square', heavy ? 0.1 : 0.06, 55);
  }

  playGather() {
    this.playTone(587.33, 0.12, 'sine', 0.07, 880);
  }

  playEnhance(success: boolean) {
    if (success) {
      this.playTone(523.25, 0.15, 'triangle', 0.09, 783.99);
      setTimeout(() => this.playTone(783.99, 0.25, 'triangle', 0.09, 1046.5), 110);
    } else {
      this.playTone(220, 0.25, 'sawtooth', 0.08, 110);
    }
  }

  playBossSpawn() {
    this.playTone(95, 0.55, 'sawtooth', 0.12, 48);
  }

  playVictory() {
    // Grand triumphant chords
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.45, 'triangle', 0.12, f * 1.01), i * 100);
    });
  }

  playAchievement() {
    // Glorious fanfare chime: C5 -> E5 -> G5 -> C6 -> E6
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 0.35, 'triangle', 0.1, freq * 1.02);
      }, idx * 80);
    });
  }

  playMountSummon() {
    this.playTone(330, 0.18, 'sine', 0.08, 660);
    setTimeout(() => this.playTone(660, 0.25, 'triangle', 0.08, 990), 90);
  }

  playSplash() {
    this.playTone(420, 0.14, 'sine', 0.07, 180);
    setTimeout(() => this.playTone(260, 0.18, 'sine', 0.06, 520), 80);
  }

  playCatch() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.24, 'triangle', 0.09, f * 1.03), i * 65);
    });
  }

  playRouletteSpin() {
    const ticks = [440, 523.25, 659.25, 783.99, 1046.5];
    ticks.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.12, 'sine', 0.08, f * 1.05), i * 55);
    });
  }
}

export const soundFX = new SoundEngine();
