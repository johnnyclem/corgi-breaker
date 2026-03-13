import corgiBarkUrl from '../assets/corgi-bark.wav';

/**
 * Sound system that plays the real corgi bark WAV file,
 * pitch-shifted via playbackRate for each brick's unique semitone.
 *
 * playbackRate = 2^(semitone / 12) gives musically correct pitch shifting.
 */
export class CorgiSoundSystem {
  private audioCtx: AudioContext | null = null;
  private barkBuffer: AudioBuffer | null = null;
  private masterVolume = 0.5;
  public enabled = true;
  private loaded = false;

  async init(): Promise<void> {
    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
    }
    if (this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
    if (!this.loaded) {
      await this.loadBark();
    }
  }

  private async loadBark(): Promise<void> {
    if (!this.audioCtx) return;
    try {
      const response = await fetch(corgiBarkUrl);
      const arrayBuffer = await response.arrayBuffer();
      this.barkBuffer = await this.audioCtx.decodeAudioData(arrayBuffer);
      this.loaded = true;
    } catch (e) {
      console.error('Failed to load corgi bark:', e);
    }
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  /**
   * Play the corgi bark at a given semitone offset.
   * semitone=0 is the original pitch. +12 = one octave up, -12 = one octave down.
   */
  playBark(semitone: number = 0, volume: number = 1): void {
    if (!this.enabled || !this.audioCtx || !this.barkBuffer) return;

    const source = this.audioCtx.createBufferSource();
    const gainNode = this.audioCtx.createGain();

    source.buffer = this.barkBuffer;
    source.playbackRate.value = Math.pow(2, semitone / 12);

    gainNode.gain.value = this.masterVolume * volume;

    source.connect(gainNode);
    gainNode.connect(this.audioCtx.destination);
    source.start(0);
  }

  /** Paddle bounce — original pitch, quick double bark */
  playHappyBark(): void {
    if (!this.enabled) return;
    this.playBark(2, 0.8);
    setTimeout(() => {
      if (this.enabled) this.playBark(5, 0.8);
    }, 80);
  }

  /** Sad whimper — pitched way down */
  playSadWhimper(): void {
    if (!this.enabled) return;
    this.playBark(-10, 0.6);
  }

  /** Level complete — ascending bark scale */
  playCelebration(): void {
    if (!this.enabled) return;
    const semitones = [-5, 0, 4, 7, 12];
    semitones.forEach((s, i) => {
      setTimeout(() => {
        if (this.enabled) this.playBark(s, 0.7);
      }, i * 100);
    });
  }

  /** Game over — descending */
  playGameOver(): void {
    if (!this.enabled) return;
    const semitones = [5, 0, -5, -12];
    semitones.forEach((s, i) => {
      setTimeout(() => {
        if (this.enabled) this.playBark(s, 0.7);
      }, i * 150);
    });
  }

  /** Wall bounce — tiny high-pitched yip */
  playYip(): void {
    if (!this.enabled) return;
    this.playBark(14 + Math.random() * 4, 0.3);
  }

  /** Start game bark sequence */
  playStartBark(): void {
    if (!this.enabled) return;
    this.playBark(0, 0.8);
    setTimeout(() => {
      if (this.enabled) this.playBark(4, 0.8);
    }, 100);
    setTimeout(() => {
      if (this.enabled) this.playBark(7, 0.8);
    }, 200);
  }

  /** Brick hit — each brick has a unique semitone */
  playBrickHit(semitone: number): void {
    if (!this.enabled) return;
    this.playBark(semitone, 0.9);
  }
}

export const soundSystem = new CorgiSoundSystem();
