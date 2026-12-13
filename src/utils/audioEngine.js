import soufflerUrl from '../assets/audio/Souffler.wav';
import applaudissementsUrl from '../assets/audio/applaudissements.wav';

// "Happy Birthday / Joyeux Anniversaire" arranged in F Major (3/4 Classical Piano & Celesta Gala).
// Every phrase spans strictly 6 beats (2 measures of 3 beats); the beat-5 anacrusis picks up cleanly into the next bar.
const BIRTHDAY_OPERA_SCORE = [
  {
    bars: [
      { bass: 87.31, chord: [174.61, 220.0, 261.63], arp: [174.61, 261.63, 349.23, 440.0] },
      { bass: 130.81, chord: [164.81, 233.08, 261.63], arp: [196.0, 261.63, 329.63, 466.16] },
    ],
    melody: [
      { freq: 293.66, beat: 0.0, dur: 0.92 },
      { freq: 261.63, beat: 1.0, dur: 0.92 },
      { freq: 349.23, beat: 2.0, dur: 0.92 },
      { freq: 329.63, beat: 3.0, dur: 1.85 },
    ],
    nextPickup: [261.63, 261.63],
  },
  {
    bars: [
      { bass: 98.0, chord: [164.81, 233.08, 261.63], arp: [196.0, 233.08, 329.63, 523.25] },
      { bass: 87.31, chord: [220.0, 261.63, 329.63], arp: [174.61, 261.63, 329.63, 440.0] },
    ],
    melody: [
      { freq: 293.66, beat: 0.0, dur: 0.92 },
      { freq: 261.63, beat: 1.0, dur: 0.92 },
      { freq: 392.0, beat: 2.0, dur: 0.92 },
      { freq: 349.23, beat: 3.0, dur: 1.85 },
    ],
    nextPickup: [261.63, 261.63],
  },
  {
    bars: [
      { bass: 87.31, chord: [220.0, 261.63, 311.13], arp: [174.61, 261.63, 311.13, 440.0] },
      { bass: 116.54, chord: [146.83, 174.61, 220.0], arp: [233.08, 293.66, 349.23, 440.0] },
    ],
    melody: [
      { freq: 523.25, beat: 0.0, dur: 0.92 },
      { freq: 440.0, beat: 1.0, dur: 0.92 },
      { freq: 349.23, beat: 2.0, dur: 0.92 },
      { freq: 329.63, beat: 3.0, dur: 0.92 },
      { freq: 293.66, beat: 4.0, dur: 0.94 },
    ],
    nextPickup: [466.16, 466.16],
  },
  {
    bars: [
      { bass: 130.81, chord: [220.0, 261.63, 329.63], arp: [196.0, 233.08, 329.63, 440.0] },
      { bass: 87.31, chord: [174.61, 220.0, 261.63], arp: [174.61, 220.0, 261.63, 349.23] },
    ],
    melody: [
      { freq: 440.0, beat: 0.0, dur: 0.92 },
      { freq: 349.23, beat: 1.0, dur: 0.92 },
      { freq: 392.0, beat: 2.0, dur: 0.92 },
      { freq: 349.23, beat: 3.0, dur: 1.85 },
    ],
    nextPickup: [261.63, 261.63],
  },
];

/**
 * Adds a wide-band natural palm clap pulse (no narrow ringing Q resonance)
 * into L/R crowd applause buffers.
 */
function addBroadbandClap(left, right, sr, startIdx, centerFreq, gainL, gainR) {
  const len = left.length;
  const clapSamples = Math.floor(sr * 0.052);

  // Wide low-Q bandpass (Q = 0.72) keeps natural skin-slap timbre without hollow ringing
  const w0 = (2 * Math.PI * centerFreq) / sr;
  const alpha = Math.sin(w0) / (2 * 0.72);
  const b0 = alpha / (1 + alpha);
  const b2 = -b0;
  const a1 = (-2 * Math.cos(w0)) / (1 + alpha);
  const a2 = (1 - alpha) / (1 + alpha);

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let k = 0; k < clapSamples && startIdx + k < len; k++) {
    const t = k / sr;
    const attack = Math.min(1, t / 0.0025);
    const body = Math.exp(-t * 54) + 0.38 * Math.exp(-Math.max(0, t - 0.009) * 48);
    const exc = (Math.random() * 2 - 1) * attack * body;

    const out = b0 * exc + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = exc;
    y2 = y1;
    y1 = out;

    left[startIdx + k] += out * gainL;
    right[startIdx + k] += out * gainR;
  }
}

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.mus = null;
    this.operaBus = null;
    this.partyBus = null;
    this.resumePromise = Promise.resolve();

    this.voiceLocks = new Set();
    this.musicOn = false;
    this.musicTimer = null;
    this.loopToken = 0;
    this.nextBarTime = 0;
    this.introNeeded = true;
    this.step = 0;
    this.volume = 0.6;
    this.stage = 0;
    this.mode = 'opera';
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.88;
      this.master.connect(this.ctx.destination);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.008;
      this.compressor.release.value = 0.24;
      this.compressor.connect(this.master);

      this.mus = this.ctx.createGain();
      this.mus.gain.value = this.voiceLocks.size > 0 ? 0.0001 : this.volume;
      this.mus.connect(this.compressor);

      // Pure noise-free stereo acoustic room warmth (clean early delays + soft air filter)
      const roomFilter = this.ctx.createBiquadFilter();
      roomFilter.type = 'lowpass';
      roomFilter.frequency.value = 1950;
      roomFilter.connect(this.mus);

      const delayL = this.ctx.createDelay(0.1);
      delayL.delayTime.value = 0.026;
      const delayR = this.ctx.createDelay(0.1);
      delayR.delayTime.value = 0.041;

      const roomSend = this.ctx.createGain();
      roomSend.gain.value = 0.16;

      this.operaBus = this.ctx.createGain();
      this.operaBus.gain.value = this.mode === 'opera' ? 1 : 0.0001;
      this.operaBus.connect(this.mus);
      this.operaBus.connect(delayL);
      this.operaBus.connect(delayR);

      this.partyBus = this.ctx.createGain();
      this.partyBus.gain.value = this.mode === 'party' ? 1 : 0.0001;
      this.partyBus.connect(this.mus);
      this.partyBus.connect(delayL);
      this.partyBus.connect(delayR);

      delayL.connect(roomSend);
      delayR.connect(roomSend);
      roomSend.connect(roomFilter);

      // Reset stage state cleanly
    }

    if (this.ctx.state === 'suspended') {
      this.resumePromise = this.ctx.resume().catch(() => {});
    } else {
      this.resumePromise = Promise.resolve();
    }
    return this.ctx;
  }

  whenReady(fn) {
    this.ensureContext();
    if (this.ctx.state === 'running') {
      fn();
    } else {
      this.resumePromise.then(() => {
        if (this.ctx) fn();
      });
    }
  }

  setVoiceLock(key, active) {
    const hadLock = this.voiceLocks.size > 0;
    if (active) {
      this.voiceLocks.add(key);
    } else {
      this.voiceLocks.delete(key);
    }
    const hasLock = this.voiceLocks.size > 0;
    if (hadLock === hasLock || !this.ctx || !this.mus) return;

    const now = this.ctx.currentTime;
    this.mus.gain.cancelScheduledValues(now);
    this.mus.gain.setValueAtTime(this.mus.gain.value, now);

    if (hasLock) {
      this.mus.gain.linearRampToValueAtTime(0.0001, now + 0.06);
    } else {
      if (this.musicOn) {
        this.nextBarTime = Math.max(this.nextBarTime, now + 0.16);
      }
      this.mus.gain.linearRampToValueAtTime(this.volume, now + 0.35);
    }
  }

  /**
   * Pure velvet low-passed string/cello tone (zero PeriodicWave harmonic buzz).
   */
  playWarmPad(freq, startTime, duration, volume, dest) {
    if (!this.ctx) return;
    const t0 = Math.max(startTime, this.ctx.currentTime + 0.01);
    const stopTime = t0 + duration + 0.22;

    const env = this.ctx.createGain();
    const atk = Math.min(0.28, duration * 0.32);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(volume, t0 + atk);
    env.gain.linearRampToValueAtTime(volume * 0.72, t0 + duration * 0.78);
    env.gain.linearRampToValueAtTime(0, stopTime);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const h2 = this.ctx.createGain();
    h2.gain.value = 0.14;

    osc1.connect(env);
    osc2.connect(h2);
    h2.connect(env);
    env.connect(dest);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(stopTime + 0.02);
    osc2.stop(stopTime + 0.02);
  }

  /**
   * Pure crystalline concert harp / soft piano tone (zero phase modulation glitches).
   */
  playHarpNote(freq, startTime, duration, volume, dest) {
    if (!this.ctx) return;
    const t0 = Math.max(startTime, this.ctx.currentTime + 0.01);
    const stopTime = t0 + duration + 0.08;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2600, freq * 4), t0);
    lp.frequency.linearRampToValueAtTime(Math.max(420, freq * 1.4), stopTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(volume, t0 + 0.022);
    env.gain.linearRampToValueAtTime(volume * 0.45, t0 + duration * 0.42);
    env.gain.linearRampToValueAtTime(0, stopTime);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const h2 = this.ctx.createGain();
    h2.gain.value = 0.14;

    osc1.connect(lp);
    osc2.connect(h2);
    h2.connect(lp);
    lp.connect(env);
    env.connect(dest);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(stopTime + 0.02);
    osc2.stop(stopTime + 0.02);
  }

  /**
   * Pure singing bell-piano lead voice (silky sine + gentle octave harmonic, zero scratch).
   */
  playMelodyVoice(freq, startTime, duration, volume, dest) {
    if (!this.ctx) return;
    const t0 = Math.max(startTime, this.ctx.currentTime + 0.01);
    const stopTime = t0 + duration + 0.16;

    const env = this.ctx.createGain();
    const atk = Math.min(0.06, duration * 0.16);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(volume, t0 + atk);
    env.gain.linearRampToValueAtTime(volume * 0.68, t0 + duration * 0.65);
    env.gain.linearRampToValueAtTime(0, stopTime);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const h2 = this.ctx.createGain();
    h2.gain.value = 0.18;

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = freq * 3;
    const h3 = this.ctx.createGain();
    h3.gain.value = 0.04;

    osc1.connect(env);
    osc2.connect(h2);
    h2.connect(env);
    osc3.connect(h3);
    h3.connect(env);
    env.connect(dest);

    osc1.start(t0);
    osc2.start(t0);
    osc3.start(t0);
    osc1.stop(stopTime + 0.02);
    osc2.stop(stopTime + 0.02);
    osc3.stop(stopTime + 0.02);
  }

  playCelesta(freq, startTime, duration, volume, dest) {
    this.playMelodyVoice(freq, startTime, duration, volume, dest);
  }

  noise(duration, freq, q, volume, dest, startTime = null) {
    if (!this.ctx) return;
    const t0 = Math.max(startTime ?? this.ctx.currentTime, this.ctx.currentTime + 0.01);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lp = lp * 0.7 + white * 0.3;
      data[i] = lp;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.018);
    gain.gain.linearRampToValueAtTime(0, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest || this.compressor);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  chime(n = 0) {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.015;
      [1396.91, 1760.0, 2093.0].forEach((freq, i) => {
        this.playMelodyVoice(freq * (1 + n * 0.04), t + i * 0.065, 1.3, 0.048, this.compressor);
      });
    });
  }

  getBeatSec() {
    return this.mode === 'party' ? 0.56 : 0.72;
  }

  scheduleIntroPickup(startTime, beatSec) {
    const dest = this.mode === 'party' ? this.partyBus : this.operaBus;
    const isParty = this.mode === 'party';
    [174.61, 261.63, 349.23, 440.0].forEach((f, idx) => {
      this.playHarpNote(f, startTime + idx * 0.11, 2.0 * beatSec, 0.042, dest);
    });

    const pick1 = startTime + 1.0 * beatSec;
    const pick2 = startTime + 1.66 * beatSec;
    this.playMelodyVoice(261.63, pick1, 0.62 * beatSec, isParty ? 0.088 : 0.078, dest);
    this.playMelodyVoice(261.63, pick2, 0.34 * beatSec, isParty ? 0.08 : 0.07, dest);
  }

  scheduleScorePhrase(startTime, phraseIdx) {
    const phrase = BIRTHDAY_OPERA_SCORE[phraseIdx % BIRTHDAY_OPERA_SCORE.length];
    const beatSec = this.getBeatSec();
    const isParty = this.mode === 'party';
    const dest = isParty ? this.partyBus : this.operaBus;

    phrase.bars.forEach((bar, barIdx) => {
      const barStart = startTime + barIdx * 3.0 * beatSec;
      const barDur = 2.86 * beatSec;

      this.playWarmPad(bar.bass, barStart, barDur, isParty ? 0.095 : 0.115, dest);

      if (isParty) {
        [1.0, 2.0].forEach((wBeat) => {
          bar.chord.forEach((cf) => {
            this.playHarpNote(cf, barStart + wBeat * beatSec, 0.85 * beatSec, 0.032, dest);
          });
        });
        bar.arp.forEach((af, ai) => {
          this.playHarpNote(af * 2, barStart + ai * 0.45 * beatSec, 1.3 * beatSec, 0.025, dest);
        });
      } else {
        bar.chord.forEach((cf) => {
          this.playWarmPad(cf, barStart, barDur, 0.028, dest);
        });
        bar.arp.forEach((af, ai) => {
          this.playHarpNote(af, barStart + ai * 0.68 * beatSec, 2.2 * beatSec, 0.036, dest);
        });
      }
    });

    phrase.melody.forEach(({ freq, beat, dur }) => {
      const nt = startTime + beat * beatSec;
      const nDur = dur * beatSec;
      this.playMelodyVoice(freq, nt, nDur + (isParty ? 0.25 : 0.1), isParty ? 0.092 : 0.082, dest);
    });

    const pStart1 = startTime + 5.0 * beatSec;
    const pStart2 = startTime + 5.66 * beatSec;
    this.playMelodyVoice(phrase.nextPickup[0], pStart1, 0.62 * beatSec, isParty ? 0.085 : 0.074, dest);
    this.playMelodyVoice(phrase.nextPickup[1], pStart2, 0.34 * beatSec, isParty ? 0.076 : 0.066, dest);
  }

  schedulerTick() {
    if (!this.musicOn || this.voiceLocks.size > 0 || !this.ctx || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    if (this.nextBarTime < now + 0.02) {
      this.nextBarTime = now + 0.06;
    }
    const lookahead = 0.36;
    while (this.nextBarTime < now + lookahead) {
      const beatSec = this.getBeatSec();
      if (this.introNeeded) {
        this.scheduleIntroPickup(this.nextBarTime, beatSec);
        this.nextBarTime += 2.0 * beatSec;
        this.introNeeded = false;
      } else {
        this.scheduleScorePhrase(this.nextBarTime, this.step++);
        this.nextBarTime += 6.0 * beatSec;
      }
    }
  }

  startMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (!this.musicOn) return;
    const token = ++this.loopToken;
    this.whenReady(() => {
      if (!this.musicOn || token !== this.loopToken) return;
      this.step = 0;
      this.introNeeded = true;
      this.nextBarTime = this.ctx.currentTime + 0.16;
      this.schedulerTick();
      this.musicTimer = setInterval(() => this.schedulerTick(), 50);
    });
  }

  setStage(nextStage) {
    this.stage = nextStage;
    const nextMode = nextStage === 3 ? 'party' : 'opera';
    if (nextMode === this.mode) return;
    this.mode = nextMode;

    if (this.ctx && this.operaBus && this.partyBus) {
      const now = this.ctx.currentTime;
      this.operaBus.gain.cancelScheduledValues(now);
      this.partyBus.gain.cancelScheduledValues(now);
      this.operaBus.gain.setValueAtTime(this.operaBus.gain.value, now);
      this.partyBus.gain.setValueAtTime(this.partyBus.gain.value, now);
      this.operaBus.gain.linearRampToValueAtTime(nextMode === 'opera' ? 1 : 0.0001, now + 0.55);
      this.partyBus.gain.linearRampToValueAtTime(nextMode === 'party' ? 1 : 0.0001, now + 0.55);

      if (this.musicOn && this.voiceLocks.size === 0) {
        this.step = 0;
        this.introNeeded = true;
        this.nextBarTime = now + 0.58;
      }
    }
  }

  setMusic(on) {
    this.musicOn = on;
    if (on) {
      this.startMusicLoop();
    } else {
      this.loopToken++;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  setVolume(val) {
    this.volume = val;
    if (this.mus && this.voiceLocks.size === 0) {
      this.mus.gain.value = val;
    }
  }

  isRunning() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  playMaskHover() {
    if (this.isRunning()) {
      this.playHarpNote(1046.5, this.ctx.currentTime + 0.015, 1.0, 0.026, this.compressor);
      this.playHarpNote(1396.91, this.ctx.currentTime + 0.085, 1.0, 0.02, this.compressor);
    }
  }

  playUnlock() {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.02;
      this.noise(0.5, 1800, 1.6, 0.04, this.compressor, t);
      [349.23, 523.25, 698.46, 880.0, 1046.5].forEach((freq, i) => {
        this.playHarpNote(freq, t + i * 0.07, 1.4, 0.042, this.compressor);
      });
    });
  }

  playSealBreak() {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.015;
      this.noise(0.2, 460, 1.4, 0.16, this.compressor, t);
      this.playHarpNote(349.23, t + 0.04, 1.2, 0.05, this.compressor);
      this.playHarpNote(523.25, t + 0.11, 1.2, 0.045, this.compressor);
    });
  }

  playPageTurn(direction = 'next') {
    this.whenReady(() => {
      const now = this.ctx.currentTime + 0.015;
      const dur = 0.44;
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * dur);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);

      let prev = 0;
      let crackleEnv = 0;
      for (let i = 0; i < len; i++) {
        const tNorm = i / len;
        const white = Math.random() * 2 - 1;
        const diff = (white - prev) * 0.55;
        prev = white;

        if (Math.random() < 0.014) {
          crackleEnv = 0.55 + Math.random() * 0.45;
        } else {
          crackleEnv *= 0.965;
        }

        const peel = tNorm < 0.26 ? Math.sin((tNorm / 0.26) * Math.PI) * 0.85 : 0;
        const brush =
          tNorm >= 0.22 && tNorm <= 0.92
            ? Math.sin(((tNorm - 0.22) / 0.7) * Math.PI) * (0.65 + crackleEnv * 0.55)
            : 0;
        const settle = tNorm > 0.86 ? Math.sin(((tNorm - 0.86) / 0.14) * Math.PI) * 0.35 : 0;

        data[i] = diff * (peel + brush + settle) * 0.85;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = direction === 'next' ? 1650 : 1450;

      const paperFormant = this.ctx.createBiquadFilter();
      paperFormant.type = 'bandpass';
      paperFormant.frequency.setValueAtTime(direction === 'next' ? 3200 : 2800, now);
      paperFormant.frequency.linearRampToValueAtTime(direction === 'next' ? 4600 : 3900, now + 0.2);
      paperFormant.frequency.linearRampToValueAtTime(2600, now + dur);
      paperFormant.Q.value = 0.75;

      const outGain = this.ctx.createGain();
      outGain.gain.setValueAtTime(0, now);
      outGain.gain.linearRampToValueAtTime(0.36, now + 0.03);
      outGain.gain.linearRampToValueAtTime(0, now + dur);

      src.connect(hp);
      hp.connect(paperFormant);
      paperFormant.connect(outGain);
      outGain.connect(this.compressor);

      src.start(now);
      src.stop(now + dur + 0.02);
    });
  }

  /**
   * Play custom candle-blow WAV sound when a candle is extinguished.
   */
  playCandleBlow() {
    if (this.muted) return;
    try {
      const audio = new Audio(soufflerUrl);
      audio.volume = Math.min(1, Math.max(0, (this.volume ?? 0.5) * 1.4));
      audio.play().catch(() => {});
    } catch {
      // ignore playback errors
    }
  }

  /**
   * Play custom applause WAV sound when all candles are extinguished,
   * gently ducking the background music while applause plays.
   */
  playApplause(duration = 4.6) {
    if (this.muted) return;
    try {
      const audio = new Audio(applaudissementsUrl);
      audio.volume = Math.min(1, Math.max(0, (this.volume ?? 0.5) * 1.5));
      audio.play().catch(() => {});

      if (this.ctx && this.mus && this.musicOn && this.voiceLocks.size === 0) {
        const now = this.ctx.currentTime + 0.02;
        const curVol = this.volume;
        this.mus.gain.cancelScheduledValues(now);
        this.mus.gain.setValueAtTime(this.mus.gain.value, now);
        this.mus.gain.linearRampToValueAtTime(curVol * 0.14, now + 0.25);
        this.mus.gain.setValueAtTime(curVol * 0.14, now + Math.max(0.5, duration - 1.2));
        this.mus.gain.linearRampToValueAtTime(curVol, now + duration + 0.3);
      }
    } catch {
      // ignore playback errors
    }
  }

  playCelebrationChord() {
    this.playApplause(4.6);
  }
}

export const audioEngine = new AudioEngine();
