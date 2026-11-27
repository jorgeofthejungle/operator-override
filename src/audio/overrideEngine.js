export const HEALING_FREQUENCIES = [
  {
    id: '396',
    hz: 396,
    label: '396 Hz',
    name: 'Release',
    note: 'Letting go of hesitation and tension',
  },
  {
    id: '432',
    hz: 432,
    label: '432 Hz',
    name: 'Ground',
    note: 'Quieting mental noise into steady focus',
  },
  {
    id: '528',
    hz: 528,
    label: '528 Hz',
    name: 'Shift',
    note: 'Clear reset and forward momentum',
  },
  {
    id: '639',
    hz: 639,
    label: '639 Hz',
    name: 'Align',
    note: 'Openness, coherence, and flow',
  },
];

const FREQ_MAP = Object.fromEntries(HEALING_FREQUENCIES.map((f) => [f.id, f]));

function createWarmReverbImpulse(ctx, durationSec = 4.2, decay = 3.1) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const white = Math.random() * 2 - 1;
      // Single-pole low-pass inside impulse so reverb tail stays dark and velvety
      lp = lp * 0.84 + white * 0.16;
      const env = Math.pow(1 - t, decay) * Math.min(1, i / (sampleRate * 0.04));
      data[i] = lp * env;
    }
  }
  return buffer;
}

function createPinkAirBuffer(ctx, durationSec = 4.0) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.12;
    }
  }
  return buffer;
}

class OverrideEngine {
  constructor() {
    this.ctx = null;
    this.active = false;
    this.currentFreqId = '396';
    this.currentIntensity = 65;

    // Continuous drone & bus nodes
    this.leftOsc = null;
    this.rightOsc = null;
    this.subOsc = null;
    this.airSource = null;
    this.lfo = null;
    this.lfoGain = null;
    this.toneBus = null;
    this.wetGain = null;
    this.dryGain = null;
    this.masterFilter = null;
    this.masterGain = null;
    this.convolver = null;
    this.compressor = null;
    this.bowlInterval = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _triggerCrystalBowl(freq, gainScale = 1) {
    if (!this.ctx || !this.toneBus || !this.active) return;
    const now = this.ctx.currentTime;

    // Pure Solfeggio fundamental bell + faint upper octave shimmer that fades first
    const mainOsc = this.ctx.createOscillator();
    const overOsc = this.ctx.createOscillator();
    const mainEnv = this.ctx.createGain();
    const overEnv = this.ctx.createGain();

    mainOsc.type = 'sine';
    overOsc.type = 'sine';
    mainOsc.frequency.setValueAtTime(freq, now);
    overOsc.frequency.setValueAtTime(freq * 2, now);

    mainEnv.gain.setValueAtTime(0.0001, now);
    mainEnv.gain.linearRampToValueAtTime(0.24 * gainScale, now + 0.22);
    mainEnv.gain.exponentialRampToValueAtTime(0.0001, now + 7.2);

    overEnv.gain.setValueAtTime(0.0001, now);
    overEnv.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.14);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    mainOsc.connect(mainEnv);
    overOsc.connect(overEnv);
    mainEnv.connect(this.toneBus);
    overEnv.connect(this.toneBus);

    mainOsc.start(now);
    overOsc.start(now);
    mainOsc.stop(now + 7.4);
    overOsc.stop(now + 3.0);
  }

  start(freqId = '396', intensity = 65) {
    this._ensureContext();
    const now = this.ctx.currentTime;
    this.currentFreqId = freqId;
    this.currentIntensity = intensity;

    const freq = (FREQ_MAP[freqId] || FREQ_MAP['396']).hz;
    const norm = Math.max(0.08, Math.min(1, intensity / 100));

    if (this.active) {
      this.updateProfile(freqId, intensity);
      return;
    }

    // Master output chain: toneBus -> dry + lush stereo hall reverb -> warm filter -> compressor -> out
    this.toneBus = this.ctx.createGain();
    this.toneBus.gain.setValueAtTime(1.0, now);

    this.dryGain = this.ctx.createGain();
    this.wetGain = this.ctx.createGain();
    this.dryGain.gain.setValueAtTime(0.52, now);
    this.wetGain.gain.setValueAtTime(0.68, now);

    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = createWarmReverbImpulse(this.ctx, 4.2, 3.1);

    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = 'lowpass';
    this.masterFilter.frequency.setValueAtTime(Math.max(1200, freq * 3.2), now);
    this.masterFilter.Q.setValueAtTime(0.6, now);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.06 + norm * 0.16, now + 1.1);

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-14, now);
    this.compressor.ratio.setValueAtTime(3, now);

    this.toneBus.connect(this.dryGain);
    this.toneBus.connect(this.convolver);
    this.convolver.connect(this.wetGain);

    this.dryGain.connect(this.masterFilter);
    this.wetGain.connect(this.masterFilter);
    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    // Stereo pure-sine Solfeggio pad (subtle +/-0.35 Hz acoustic crystal-bowl shimmer)
    this.leftOsc = this.ctx.createOscillator();
    this.rightOsc = this.ctx.createOscillator();
    this.subOsc = this.ctx.createOscillator();

    this.leftOsc.type = 'sine';
    this.rightOsc.type = 'sine';
    this.subOsc.type = 'sine';

    this.leftOsc.frequency.setValueAtTime(freq - 0.35, now);
    this.rightOsc.frequency.setValueAtTime(freq + 0.35, now);
    this.subOsc.frequency.setValueAtTime(freq * 0.5, now);

    const leftGain = this.ctx.createGain();
    const rightGain = this.ctx.createGain();
    const subGain = this.ctx.createGain();
    leftGain.gain.setValueAtTime(0.24, now);
    rightGain.gain.setValueAtTime(0.24, now);
    subGain.gain.setValueAtTime(0.16, now);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const leftPan = this.ctx.createStereoPanner();
      const rightPan = this.ctx.createStereoPanner();
      leftPan.pan.setValueAtTime(-0.42, now);
      rightPan.pan.setValueAtTime(0.42, now);
      this.leftOsc.connect(leftGain).connect(leftPan).connect(this.toneBus);
      this.rightOsc.connect(rightGain).connect(rightPan).connect(this.toneBus);
    } else {
      this.leftOsc.connect(leftGain).connect(this.toneBus);
      this.rightOsc.connect(rightGain).connect(this.toneBus);
    }
    this.subOsc.connect(subGain).connect(this.toneBus);

    // Ultra-soft warm pink air bed to replace sterile digital silence
    this.airSource = this.ctx.createBufferSource();
    this.airSource.buffer = createPinkAirBuffer(this.ctx, 4.0);
    this.airSource.loop = true;
    const airFilter = this.ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.setValueAtTime(340, now);
    const airGain = this.ctx.createGain();
    airGain.gain.setValueAtTime(0.035, now);
    this.airSource.connect(airFilter).connect(airGain).connect(this.toneBus);

    // Slow 12-second breath-synced gentle swell (0.083 Hz = 1 cycle per 12s)
    this.lfo = this.ctx.createOscillator();
    this.lfoGain = this.ctx.createGain();
    this.lfo.type = 'sine';
    this.lfo.frequency.setValueAtTime(1 / 12, now);
    this.lfoGain.gain.setValueAtTime(0.018, now);
    this.lfo.connect(this.lfoGain).connect(this.masterGain.gain);

    this.leftOsc.start(now);
    this.rightOsc.start(now);
    this.subOsc.start(now);
    this.airSource.start(now);
    this.lfo.start(now);
    this.active = true;

    // Gentle crystal singing-bowl bloom on start and every 12 seconds (aligned with breath cycle)
    this._triggerCrystalBowl(freq, 1.0);
    this.bowlInterval = setInterval(() => {
      if (!this.active) return;
      const activeHz = (FREQ_MAP[this.currentFreqId] || FREQ_MAP['396']).hz;
      this._triggerCrystalBowl(activeHz, 0.85);
    }, 12000);
  }

  updateProfile(freqId = '396', intensity = 65) {
    if (!this.active || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqChanged = freqId !== this.currentFreqId;
    this.currentFreqId = freqId;
    this.currentIntensity = intensity;

    const freq = (FREQ_MAP[freqId] || FREQ_MAP['396']).hz;
    const norm = Math.max(0.08, Math.min(1, intensity / 100));

    this.leftOsc.frequency.linearRampToValueAtTime(freq - 0.35, now + 0.6);
    this.rightOsc.frequency.linearRampToValueAtTime(freq + 0.35, now + 0.6);
    this.subOsc.frequency.linearRampToValueAtTime(freq * 0.5, now + 0.6);
    this.masterFilter.frequency.linearRampToValueAtTime(Math.max(1200, freq * 3.2), now + 0.5);
    this.masterGain.gain.linearRampToValueAtTime(0.06 + norm * 0.16, now + 0.3);

    if (freqChanged) {
      this._triggerCrystalBowl(freq, 0.9);
    }
  }

  stop() {
    if (!this.active || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.bowlInterval) {
      clearInterval(this.bowlInterval);
      this.bowlInterval = null;
    }

    const nodes = [this.leftOsc, this.rightOsc, this.subOsc, this.airSource, this.lfo];
    const gain = this.masterGain;

    this.active = false;
    this.leftOsc = null;
    this.rightOsc = null;
    this.subOsc = null;
    this.airSource = null;
    this.lfo = null;

    if (gain) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    }

    setTimeout(() => {
      nodes.forEach((node) => {
        try {
          node && node.stop();
          node && node.disconnect();
        } catch {
          // Ignore stopped nodes
        }
      });
    }, 620);
  }

  isRunning() {
    return this.active;
  }
}

export const overrideEngine = new OverrideEngine();
