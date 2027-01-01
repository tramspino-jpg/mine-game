import {
  getBreakSynthSpec,
  getMineHitSynthSpec,
  getPlaceSynthSpec,
  getStepSynthSpec,
  getSwordSwishSpec,
  MaterialSoundSpec,
  NoiseSynthLayer,
  SoundMaterial,
  SwordSwishTier,
  ToneSynthLayer,
} from './soundProfile';
import { BiomeType, DimensionType } from './types';

export interface VolumeSettings {
  masterVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
}

const PENTATONIC_DAY_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
const PENTATONIC_NIGHT_HZ = [196.0, 220.0, 261.63, 293.66, 329.63, 392.0];
const PENTATONIC_NETHER_HZ = [110.0, 123.47, 130.81, 164.81, 196.0];
const PENTATONIC_SNOW_HZ = [329.63, 392.0, 440.0, 523.25, 659.25, 783.99];

function clamp01(val: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private noiseBufferCtx: AudioContext | null = null;
  private customCtxFactory?: () => AudioContext | null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private busesCtx: AudioContext | null = null;

  private masterVolume = 0.85;
  private musicVolume = 0.35;
  private sfxVolume = 0.85;

  private musicTimer = 2.4;
  private ambientTimer = 1.6;
  private musicStepIdx = 0;

  public muted = false;

  constructor(ctxFactory?: () => AudioContext | null) {
    this.customCtxFactory = ctxFactory;
  }

  public getVolumes(): { masterVolume: number; musicVolume: number; sfxVolume: number } {
    return {
      masterVolume: this.masterVolume,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
    };
  }

  public setVolumes(next: VolumeSettings) {
    if (next.masterVolume !== undefined) {
      this.masterVolume = clamp01(next.masterVolume, this.masterVolume);
    }
    if (next.musicVolume !== undefined) {
      this.musicVolume = clamp01(next.musicVolume, this.musicVolume);
    }
    if (next.sfxVolume !== undefined) {
      this.sfxVolume = clamp01(next.sfxVolume, this.sfxVolume);
    }
    this.syncBusGains();
  }

  private syncBusGains() {
    if (!this.ctx || this.busesCtx !== this.ctx) return;
    const now = this.ctx.currentTime ?? 0;
    const mVal = this.muted ? 0 : this.masterVolume;
    const applyGain = (node: GainNode | null, value: number) => {
      if (!node || !node.gain) return;
      if (typeof node.gain.setTargetAtTime === 'function') {
        node.gain.setTargetAtTime(value, now, 0.04);
      } else if (typeof node.gain.setValueAtTime === 'function') {
        node.gain.setValueAtTime(value, now);
      } else {
        node.gain.value = value;
      }
    };
    applyGain(this.masterGain, mVal);
    applyGain(this.musicGain, this.musicVolume);
    applyGain(this.sfxGain, this.sfxVolume);
  }

  private ensureBuses(ctx: AudioContext) {
    if (this.busesCtx === ctx && this.masterGain && this.musicGain && this.sfxGain) {
      return;
    }
    try {
      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();
      music.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);
      this.masterGain = master;
      this.musicGain = music;
      this.sfxGain = sfx;
      this.busesCtx = ctx;
      this.syncBusGains();
    } catch {
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.busesCtx = null;
    }
  }

  private getOutputNode(ctx: AudioContext, bus: 'sfx' | 'music'): AudioNode {
    this.ensureBuses(ctx);
    if (bus === 'music' && this.musicGain) return this.musicGain;
    if (bus === 'sfx' && this.sfxGain) return this.sfxGain;
    return ctx.destination;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.masterVolume <= 0.001) return null;
    if (!this.ctx) {
      if (this.customCtxFactory) {
        this.ctx = this.customCtxFactory();
      } else if (typeof window !== 'undefined') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx) {
      this.ensureBuses(this.ctx);
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBufferCtx === ctx) {
      return this.noiseBuffer;
    }
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(sampleRate, 44100);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    this.noiseBufferCtx = ctx;
    return buffer;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.12,
    delaySec = 0,
    bus: 'sfx' | 'music' = 'sfx'
  ) {
    if (bus === 'sfx' && this.sfxVolume <= 0.001) return;
    if (bus === 'music' && this.musicVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const startAt = ctx.currentTime + Math.max(0, delaySec);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startAt + duration);
    gain.gain.setValueAtTime(Math.max(0.001, gainLevel), startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx, bus));
    osc.start(startAt);
    osc.stop(startAt + duration + 0.01);
  }

  private playNoise(
    duration: number,
    filterFreq: number,
    gainLevel = 0.1,
    filterType: BiquadFilterType = 'lowpass',
    filterQ = 0.8,
    filterFreqEnd?: number,
    delaySec = 0,
    bus: 'sfx' | 'music' = 'sfx'
  ) {
    if (bus === 'sfx' && this.sfxVolume <= 0.001) return;
    if (bus === 'music' && this.musicVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const buffer = this.getNoiseBuffer(ctx);
    const startAt = ctx.currentTime + Math.max(0, delaySec);
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(filterQ, startAt);
    const safeStartFreq = Math.max(40, Math.min(18000, filterFreq));
    filter.frequency.setValueAtTime(safeStartFreq, startAt);
    if (filterFreqEnd !== undefined && filterFreqEnd !== filterFreq) {
      const safeEndFreq = Math.max(40, Math.min(18000, filterFreqEnd));
      filter.frequency.exponentialRampToValueAtTime(safeEndFreq, startAt + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, gainLevel), startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, bus));

    const maxOffset = Math.max(0, (buffer.duration || 1) - duration - 0.02);
    const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;
    src.start(startAt, offset, duration + 0.02);
  }

  private playNoiseLayer(layer: NoiseSynthLayer, volScale = 1, delaySec = 0) {
    const scaledGain = layer.gainLevel * volScale;
    if (scaledGain <= 0.001) return;
    this.playNoise(
      layer.duration,
      layer.filterFreqStart,
      scaledGain,
      layer.filterType,
      layer.filterQ,
      layer.filterFreqEnd,
      delaySec
    );
  }

  private playToneLayer(layer: ToneSynthLayer, volScale = 1, delaySec = 0) {
    const scaledGain = layer.gainLevel * volScale;
    if (scaledGain <= 0.001) return;
    this.playTone(
      layer.freqStart,
      layer.freqEnd,
      layer.duration,
      layer.type,
      scaledGain,
      delaySec
    );
  }

  private playMaterialSpec(spec: MaterialSoundSpec, volScale = 1, delaySec = 0) {
    this.playNoiseLayer(spec.noise, volScale, delaySec);
    if (spec.tone) this.playToneLayer(spec.tone, volScale, delaySec);
    if (spec.secondaryTone) this.playToneLayer(spec.secondaryTone, volScale, delaySec);
  }

  playStep(surface: SoundMaterial, inCave = false, volumeScale = 1.0) {
    const pitch = 0.92 + Math.random() * 0.16;
    const spec = getStepSynthSpec(surface, pitch);
    const baseVol = Math.max(0.15, Math.min(1.4, volumeScale));
    this.playMaterialSpec(spec, baseVol, 0);
    if (inCave) {
      this.playMaterialSpec(spec, baseVol * 0.36, 0.115);
      this.playMaterialSpec(spec, baseVol * 0.14, 0.24);
    }
  }

  playJump(inWater = false) {
    if (inWater) {
      this.playSplash();
      return;
    }
    const pitch = 0.94 + Math.random() * 0.12;
    this.playTone(135 * pitch, 240 * pitch, 0.09, 'triangle', 0.065);
    this.playNoise(0.06, 620 * pitch, 0.045, 'bandpass', 1.2, 1100 * pitch);
  }

  playLand(intensity = 0.5, surface: SoundMaterial = 'grass') {
    const clamped = Math.max(0.2, Math.min(1.25, intensity));
    if (surface === 'water') {
      this.playSplash();
      return;
    }
    const pitch = 0.88 + Math.random() * 0.18;
    const spec = getStepSynthSpec(surface, pitch * 0.82);
    this.playMaterialSpec(spec, clamped * 1.15, 0);
    this.playTone(105 * pitch, 48 * pitch, 0.11, 'sine', 0.08 * clamped);
  }

  playMineHit(material: SoundMaterial = 'stone', progress = 0) {
    const pitch = 0.94 + Math.random() * 0.12;
    const spec = getMineHitSynthSpec(material, progress, pitch);
    this.playMaterialSpec(spec, 1.0, 0);
  }

  playBreak(materialOrHard: SoundMaterial | boolean = 'stone') {
    const pitch = 0.92 + Math.random() * 0.16;
    const material: SoundMaterial =
      typeof materialOrHard === 'boolean'
        ? materialOrHard
          ? 'stone'
          : 'dirt'
        : materialOrHard;
    const spec = getBreakSynthSpec(material, pitch);
    this.playMaterialSpec(spec, 1.0, 0);
  }

  playPlace(material: SoundMaterial = 'wood') {
    const pitch = 0.94 + Math.random() * 0.12;
    const spec = getPlaceSynthSpec(material, pitch);
    this.playMaterialSpec(spec, 1.0, 0);
  }

  playSwordSwish(tier: SwordSwishTier = 'iron') {
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const pitch = 0.93 + Math.random() * 0.14;
    const spec = getSwordSwishSpec(tier, pitch);
    const now = ctx.currentTime;
    const buffer = this.getNoiseBuffer(ctx);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(spec.noiseFilterQ, now);
    bandpass.frequency.setValueAtTime(Math.max(40, spec.noiseFreqStart), now);
    bandpass.frequency.exponentialRampToValueAtTime(
      Math.max(40, spec.noiseFreqPeak),
      now + spec.duration * 0.36
    );
    bandpass.frequency.exponentialRampToValueAtTime(
      Math.max(40, spec.noiseFreqEnd),
      now + spec.duration
    );

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.004, now);
    nGain.gain.linearRampToValueAtTime(spec.noiseGain, now + spec.duration * 0.25);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + spec.duration);

    src.connect(bandpass);
    bandpass.connect(nGain);
    nGain.connect(this.getOutputNode(ctx, 'sfx'));

    const maxOffset = Math.max(0, (buffer.duration || 1) - spec.duration - 0.02);
    src.start(now, maxOffset > 0 ? Math.random() * maxOffset : 0, spec.duration + 0.02);

    this.playTone(
      spec.bladeFreqStart,
      spec.bladeFreqEnd,
      spec.duration * 0.85,
      spec.bladeType,
      spec.bladeGain
    );
    this.playTone(
      spec.subFreqStart,
      spec.subFreqEnd,
      spec.duration * 0.72,
      'triangle',
      spec.subGain
    );
  }

  playMobSound(mobType: string, volumeScale = 1.0) {
    const v = Math.max(0.1, Math.min(1.0, volumeScale));
    const p = 0.9 + Math.random() * 0.2;
    switch (mobType) {
      case 'cow':
        this.playTone(135 * p, 98 * p, 0.34, 'sawtooth', 0.05 * v);
        break;
      case 'sheep':
        this.playTone(340 * p, 270 * p, 0.2, 'triangle', 0.05 * v);
        this.playTone(320 * p, 250 * p, 0.14, 'triangle', 0.04 * v, 0.1);
        break;
      case 'pig':
        this.playTone(230 * p, 145 * p, 0.11, 'sawtooth', 0.045 * v);
        this.playTone(190 * p, 125 * p, 0.09, 'sawtooth', 0.04 * v, 0.09);
        break;
      case 'chicken':
        this.playTone(760 * p, 980 * p, 0.07, 'triangle', 0.04 * v);
        this.playTone(690 * p, 840 * p, 0.06, 'triangle', 0.03 * v, 0.08);
        break;
      case 'wolf':
      case 'wolf_tamed':
        this.playTone(260 * p, 420 * p, 0.14, 'sawtooth', 0.045 * v);
        break;
      case 'villager':
        this.playTone(240 * p, 200 * p, 0.16, 'triangle', 0.055 * v);
        break;
      case 'golem':
        this.playTone(95 * p, 62 * p, 0.24, 'square', 0.05 * v);
        break;
      case 'zombie':
      case 'husk':
        this.playTone(125 * p, 78 * p, 0.32, 'sawtooth', 0.055 * v);
        this.playNoise(0.22, 420 * p, 0.04 * v, 'bandpass', 1.6);
        break;
      case 'skeleton':
        this.playNoise(0.08, 1900 * p, 0.05 * v, 'bandpass', 2.4);
        this.playNoise(0.06, 2200 * p, 0.04 * v, 'bandpass', 2.6, undefined, 0.08);
        break;
      case 'spider':
        this.playNoise(0.16, 2800 * p, 0.045 * v, 'highpass', 1.2, 1600 * p);
        break;
      case 'creeper':
        this.playNoise(0.2, 2400 * p, 0.045 * v, 'bandpass', 2.0, 3200 * p);
        break;
      case 'boss_guardian':
      case 'boss_nether':
        this.playTone(88 * p, 52 * p, 0.48, 'sawtooth', 0.09 * v);
        this.playNoise(0.35, 320, 0.07 * v, 'lowpass', 0.9);
        break;
      default:
        this.playTone(220 * p, 175 * p, 0.14, 'triangle', 0.04 * v);
        break;
    }
  }

  /** Rich metallic bronze church/village Bell chime with harmonic overtones. */
  playBellChime(volumeScale = 1.0) {
    if (this.muted || this.masterVolume <= 0.01 || this.sfxVolume <= 0.01) return;
    const v = Math.max(0.15, Math.min(1.0, volumeScale));
    // Authentic bell partial ratios: hum (0.5x), prime (1.0x), minor 3rd (1.19x), fifth (1.5x), octave (2.0x), shimmer (2.76x)
    const base = 493.88; // B4 bright bronze bell
    this.playTone(base * 0.5, base * 0.498, 2.2, 'sine', 0.11 * v);
    this.playTone(base, base * 0.997, 1.85, 'triangle', 0.14 * v);
    this.playTone(base * 1.19, base * 1.186, 1.4, 'sine', 0.075 * v);
    this.playTone(base * 1.5, base * 1.495, 1.1, 'sine', 0.065 * v);
    this.playTone(base * 2.0, base * 1.992, 0.9, 'sine', 0.055 * v);
    this.playTone(base * 2.76, base * 2.75, 0.45, 'sine', 0.035 * v);
  }

  /** Deep trembling rumble/roar when the Deep Dark Warden bursts out of Sculk Soil. */
  playWardenRoar() {
    if (this.muted || this.masterVolume <= 0.01 || this.sfxVolume <= 0.01) return;
    this.playTone(92, 34, 1.4, 'sawtooth', 0.16);
    this.playTone(58, 26, 1.65, 'triangle', 0.14);
    this.playNoise(1.2, 180, 0.12, 'lowpass', 0.8, 65);
  }

  /** Wall-piercing Sonic Boom cyan blast sound. */
  playSonicBoom() {
    if (this.muted || this.masterVolume <= 0.01 || this.sfxVolume <= 0.01) return;
    this.playTone(620, 72, 0.55, 'sawtooth', 0.13);
    this.playTone(1480, 190, 0.42, 'sine', 0.1);
    this.playNoise(0.55, 1100, 0.14, 'bandpass', 1.4, 220);
  }

  tickAmbientAndMusic(
    dt: number,
    biome: BiomeType,
    inCave: boolean,
    isNight: boolean,
    dimension: DimensionType
  ) {
    if (this.muted || this.masterVolume <= 0.01 || this.musicVolume <= 0.01) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      const scale =
        dimension === 'nether'
          ? PENTATONIC_NETHER_HZ
          : biome === 'snow'
            ? PENTATONIC_SNOW_HZ
            : isNight || inCave
              ? PENTATONIC_NIGHT_HZ
              : PENTATONIC_DAY_HZ;
      const idx = (this.musicStepIdx + Math.floor(Math.random() * 3)) % scale.length;
      this.musicStepIdx = idx;
      const freq = scale[idx];
      const wave: OscillatorType = dimension === 'nether' ? 'triangle' : 'sine';
      this.playTone(freq, freq * 0.996, 2.2, wave, 0.045, 0, 'music');
      // Occasional soft fifth harmony
      if (Math.random() > 0.45) {
        const harm = scale[(idx + 2) % scale.length] * 0.5;
        this.playTone(harm, harm, 2.8, 'sine', 0.03, 0.25, 'music');
      }
      this.musicTimer = dimension === 'nether' ? 4.4 + Math.random() * 3.0 : 3.2 + Math.random() * 3.4;
    }

    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0) {
      if (inCave) {
        if (Math.random() < 0.65) {
          this.playNoise(1.8, 190, 0.035, 'lowpass', 0.7, 130, 0, 'music');
        }
        this.ambientTimer = 3.8 + Math.random() * 2.5;
      } else if (biome === 'ocean' || biome === 'river') {
        this.playNoise(2.6, 460, 0.04, 'bandpass', 0.8, 280, 0, 'music');
        this.ambientTimer = 3.1 + Math.random() * 1.8;
      } else if (biome === 'snow' || biome === 'desert') {
        this.playNoise(2.4, biome === 'snow' ? 920 : 640, 0.03, 'bandpass', 1.5, 480, 0, 'music');
        this.ambientTimer = 3.5 + Math.random() * 2.2;
      } else if (dimension === 'nether') {
        this.playNoise(2.8, 210, 0.045, 'lowpass', 0.8, 150, 0, 'music');
        this.ambientTimer = 3.6 + Math.random() * 2.0;
      } else {
        // Gentle meadow/forest breeze
        this.playNoise(2.2, 520, 0.022, 'bandpass', 0.9, 380, 0, 'music');
        this.ambientTimer = 4.6 + Math.random() * 3.2;
      }
    }
  }

  playPickup() {
    const pitch = 0.96 + Math.random() * 0.08;
    this.playTone(580 * pitch, 880 * pitch, 0.09, 'sine', 0.09);
  }

  playHit() {
    this.playTone(160, 55, 0.12, 'sawtooth', 0.12);
    this.playNoise(0.08, 700, 0.1);
  }

  playPlayerHurt() {
    this.playTone(210, 85, 0.18, 'sawtooth', 0.15);
  }

  playArrow() {
    this.playTone(620, 240, 0.1, 'triangle', 0.08);
  }

  playFuse() {
    this.playNoise(0.55, 2900, 0.085, 'highpass', 1.8, 3600);
    this.playTone(420, 620, 0.22, 'sine', 0.03);
  }

  playExplosion() {
    this.playNoise(0.95, 260, 0.38, 'lowpass', 0.7, 90);
    this.playNoise(0.45, 950, 0.24, 'bandpass', 1.1, 220, 0.04);
    this.playTone(115, 28, 0.68, 'sawtooth', 0.26);
    this.playTone(75, 22, 0.85, 'triangle', 0.22, 0.05);
  }

  playSplash() {
    const pitch = 0.85 + Math.random() * 0.3;
    this.playNoise(0.24, 1500 * pitch, 0.14);
    this.playTone(260 * pitch, 110, 0.14, 'sine', 0.06);
  }

  playShieldBlock() {
    this.playTone(420, 190, 0.12, 'square', 0.12);
    this.playTone(880, 620, 0.09, 'triangle', 0.08);
    this.playNoise(0.08, 2600, 0.1);
  }

  playSleep() {
    this.playTone(392, 523, 0.32, 'sine', 0.1);
    this.playTone(523, 659, 0.38, 'sine', 0.1, 0.18);
  }

  playChest() {
    this.playTone(170, 220, 0.11, 'triangle', 0.11);
    this.playNoise(0.08, 900, 0.08);
  }

  playDoor(open: boolean) {
    this.playTone(open ? 190 : 250, open ? 280 : 140, 0.12, 'square', 0.07);
    this.playNoise(0.07, 1100, 0.07);
  }

  playToolBreak() {
    this.playNoise(0.22, 1800, 0.2);
    this.playTone(310, 90, 0.18, 'sawtooth', 0.14);
  }

  playCaveDrip() {
    const base = 680 + Math.random() * 520;
    this.playTone(base, base * 1.38, 0.11, 'sine', 0.045);
    this.playTone(base * 0.98, base * 1.32, 0.09, 'sine', 0.02, 0.18);
  }

  playCaveEcho() {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVolume <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = 54 + Math.random() * 18;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, f * 0.72), now + 2.4);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.6);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx, 'sfx'));
    osc.start(now);
    osc.stop(now + 2.5);
  }

  playThunder() {
    this.playNoise(0.85, 320, 0.28);
    this.playTone(95, 32, 0.72, 'sawtooth', 0.18);
    this.playNoise(0.55, 220, 0.14, 'lowpass', 0.8, undefined, 0.26);
  }

  playEnchant() {
    this.playTone(523, 784, 0.18, 'sine', 0.1);
    this.playTone(659, 1046, 0.24, 'triangle', 0.1, 0.09);
    this.playTone(880, 1318, 0.28, 'sine', 0.08, 0.18);
  }

  playPortal() {
    this.playTone(140, 420, 0.5, 'sine', 0.12);
    this.playNoise(0.45, 750, 0.11);
  }

  playTame() {
    this.playTone(440, 660, 0.12, 'triangle', 0.1);
    this.playTone(660, 880, 0.15, 'sine', 0.1, 0.11);
  }

  playEat() {
    const pitches = [1.0, 0.88, 1.12];
    pitches.forEach((p, idx) => {
      const delay = idx * 0.145;
      this.playNoise(0.065, 1350 * p, 0.13, 'lowpass', 0.8, undefined, delay);
      this.playTone(230 * p, 140 * p, 0.06, 'triangle', 0.07, delay);
    });
  }

  playThrow() {
    this.playNoise(0.11, 900, 0.1, 'bandpass', 1.8, 2100);
    this.playTone(240, 420, 0.09, 'sine', 0.05);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, freq * 1.01, 0.22, 'triangle', 0.1, i * 0.075);
      this.playTone(freq * 2, freq * 2, 0.16, 'sine', 0.04, i * 0.075 + 0.02);
    });
  }
}

export const soundEngine = new SoundEngine();
