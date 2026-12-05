export type BgmTrack = 'main' | 'prophecy' | 'victory' | 'defeat' | 'none';

class TarotSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private currentBgm: BgmTrack = 'none';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.bgmGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.muted ? 0 : 0.28;
      this.bgmGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  unlockAudio() {
    const ctx = this.ensureContext();
    if (ctx && this.currentBgm !== 'none' && this.bgmTimer === null && !this.muted) {
      this.startBgmLoop(this.currentBgm);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(muted ? 0 : 0.28, this.ctx.currentTime, 0.05);
    }
    if (!muted && this.currentBgm !== 'none' && this.bgmTimer === null) {
      this.startBgmLoop(this.currentBgm);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  getCurrentBgm(): BgmTrack {
    return this.currentBgm;
  }

  playBgm(track: BgmTrack) {
    if (this.currentBgm === track && this.bgmTimer !== null) return;
    this.stopBgmLoop();
    this.currentBgm = track;
    if (track === 'none') return;
    this.bgmStep = 0;
    this.startBgmLoop(track);
  }

  stopBgm() {
    this.currentBgm = 'none';
    this.stopBgmLoop();
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playBgmNote(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain || ctx.state !== 'running') return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private startBgmLoop(track: BgmTrack) {
    this.stopBgmLoop();
    this.ensureContext();

    if (track === 'main') {
      // Mystical, warm cosmic harp & pad progression (Dorian / Major pentatonic)
      const melody = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 293.66, 440.0, 587.33, 523.25, 440.0, 392.0, 349.23, 293.66];
      const bass = [146.83, 146.83, 130.81, 130.81, 116.54, 116.54, 130.81, 146.83];
      this.bgmTimer = window.setInterval(() => {
        const idx = this.bgmStep % melody.length;
        this.playBgmNote(melody[idx], 0.62, 'sine', 0.14);
        if (idx % 2 === 0) {
          this.playBgmNote(bass[(idx / 2) % bass.length], 1.1, 'triangle', 0.12);
        }
        this.bgmStep++;
      }, 420);
    } else if (track === 'prophecy') {
      // Intense epic 3D boss battle rhythm (D minor driving pulse)
      const arp = [146.83, 220.0, 261.63, 293.66, 349.23, 293.66, 261.63, 220.0, 130.81, 196.0, 233.08, 261.63, 329.63, 261.63, 233.08, 196.0];
      const lead = [587.33, 0, 523.25, 440.0, 587.33, 0, 659.25, 698.46, 523.25, 0, 466.16, 440.0, 392.0, 440.0, 523.25, 0];
      this.bgmTimer = window.setInterval(() => {
        const idx = this.bgmStep % arp.length;
        this.playBgmNote(arp[idx], 0.24, 'sawtooth', 0.06);
        if (idx % 4 === 0) {
          this.playBgmNote(73.42, 0.3, 'triangle', 0.22);
        }
        if (lead[idx] > 0) {
          this.playBgmNote(lead[idx], 0.32, 'triangle', 0.12);
        }
        this.bgmStep++;
      }, 240);
    } else if (track === 'victory') {
      // Radiant major triumphant progression (C Major / Lydian)
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 880.0, 1046.5, 783.99, 659.25, 783.99, 523.25];
      const chords = [261.63, 329.63, 392.0, 261.63, 349.23, 440.0];
      this.bgmTimer = window.setInterval(() => {
        const idx = this.bgmStep % fanfare.length;
        this.playBgmNote(fanfare[idx], 0.52, 'triangle', 0.15);
        if (idx % 2 === 0) {
          this.playBgmNote(chords[(idx / 2) % chords.length], 0.9, 'sine', 0.14);
        }
        this.bgmStep++;
      }, 360);
    } else if (track === 'defeat') {
      // Somber slow minor elegy
      const elegy = [293.66, 261.63, 220.0, 196.0, 220.0, 174.61, 164.81, 146.83];
      const drone = [73.42, 65.41, 58.27, 73.42];
      this.bgmTimer = window.setInterval(() => {
        const idx = this.bgmStep % elegy.length;
        this.playBgmNote(elegy[idx], 0.95, 'sine', 0.14);
        if (idx % 2 === 0) {
          this.playBgmNote(drone[(idx / 2) % drone.length], 1.6, 'triangle', 0.14);
        }
        this.bgmStep++;
      }, 650);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCardHover() {
    this.playTone(520, 0.06, 'sine', 0.03);
  }

  playCardDraw() {
    this.playTone(280, 0.14, 'triangle', 0.07, 0, 420);
    this.playTone(587.33, 0.24, 'sine', 0.06, 0.08);
  }

  playCardFlip() {
    this.playTone(392, 0.18, 'sine', 0.07, 0);
    this.playTone(523.25, 0.22, 'sine', 0.07, 0.07);
    this.playTone(659.25, 0.32, 'triangle', 0.06, 0.14);
  }

  playChoiceSelect() {
    this.playTone(440, 0.1, 'triangle', 0.06, 0, 520);
  }

  playShardGain() {
    this.playTone(523.25, 0.2, 'sine', 0.08, 0);
    this.playTone(659.25, 0.24, 'sine', 0.08, 0.08);
    this.playTone(1046.5, 0.35, 'triangle', 0.07, 0.16);
  }

  playWrongAnswer() {
    this.playTone(220, 0.22, 'sawtooth', 0.06, 0, 146.83);
    this.playTone(174.61, 0.3, 'triangle', 0.07, 0.1, 130.81);
  }

  playSwordSlash() {
    this.playTone(620, 0.14, 'triangle', 0.08, 0, 210);
  }

  playBossHit() {
    this.playTone(180, 0.2, 'sawtooth', 0.09, 0, 95);
    this.playTone(784, 0.25, 'sine', 0.07, 0.06);
  }

  playParryBlock() {
    this.playTone(987.77, 0.12, 'triangle', 0.09, 0, 1318.5);
    this.playTone(1479.98, 0.2, 'sine', 0.07, 0.03);
  }

  playPlayerHurt() {
    this.playTone(150, 0.28, 'sawtooth', 0.11, 0, 75);
    this.playTone(110, 0.3, 'square', 0.05, 0.04, 65);
  }

  playSteleSolved() {
    this.playTone(523.25, 0.25, 'sine', 0.08, 0);
    this.playTone(659.25, 0.28, 'sine', 0.08, 0.08);
    this.playTone(783.99, 0.35, 'triangle', 0.08, 0.16);
  }

  playAchievementUnlock() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.36, 'triangle', 0.08, idx * 0.09));
  }
}

export const soundEngine = new TarotSoundEngine();
