// "Happy Birthday / Joyeux Anniversaire" arranged in F Major (3/4 Classical Opera & Gala Waltz).
// Every phrase spans strictly 6 beats (2 measures of 3 beats); the beat-5 anacrusis picks up cleanly into the next bar.
const BIRTHDAY_OPERA_SCORE = [
  {
    // Phrase I: (pickup C4-C4) -> D4 C4 F4 | E4 (2 beats) [pickup C4-C4]
    bars: [
      { bass: 87.31, chord: [174.61, 220.0, 261.63], arp: [174.61, 261.63, 349.23, 440.0] }, // F Major
      { bass: 130.81, chord: [164.81, 233.08, 261.63], arp: [196.0, 261.63, 329.63, 466.16] }, // C7
    ],
    melody: [
      { freq: 293.66, beat: 0.0, dur: 0.94 }, // D4
      { freq: 261.63, beat: 1.0, dur: 0.94 }, // C4
      { freq: 349.23, beat: 2.0, dur: 0.94 }, // F4
      { freq: 329.63, beat: 3.0, dur: 1.88 }, // E4
    ],
    nextPickup: [261.63, 261.63],
  },
  {
    // Phrase II: D4 C4 G4 | F4 (2 beats) [pickup C4-C4]
    bars: [
      { bass: 98.0, chord: [164.81, 233.08, 261.63], arp: [196.0, 233.08, 329.63, 523.25] }, // C7/G
      { bass: 87.31, chord: [220.0, 261.63, 329.63], arp: [174.61, 261.63, 329.63, 440.0] }, // Fmaj7
    ],
    melody: [
      { freq: 293.66, beat: 0.0, dur: 0.94 }, // D4
      { freq: 261.63, beat: 1.0, dur: 0.94 }, // C4
      { freq: 392.0, beat: 2.0, dur: 0.94 }, // G4
      { freq: 349.23, beat: 3.0, dur: 1.88 }, // F4
    ],
    nextPickup: [261.63, 261.63],
  },
  {
    // Phrase III (Soaring climax): C5 A4 F4 | E4 D4 [pickup Bb4-Bb4]
    bars: [
      { bass: 87.31, chord: [220.0, 261.63, 311.13], arp: [174.61, 261.63, 311.13, 440.0] }, // F7
      { bass: 116.54, chord: [146.83, 174.61, 220.0], arp: [233.08, 293.66, 349.23, 440.0] }, // Bbmaj7
    ],
    melody: [
      { freq: 523.25, beat: 0.0, dur: 0.94 }, // C5
      { freq: 440.0, beat: 1.0, dur: 0.94 }, // A4
      { freq: 349.23, beat: 2.0, dur: 0.94 }, // F4
      { freq: 329.63, beat: 3.0, dur: 0.94 }, // E4
      { freq: 293.66, beat: 4.0, dur: 0.96 }, // D4
    ],
    nextPickup: [466.16, 466.16],
  },
  {
    // Phrase IV (Cadence): A4 F4 G4 | F4 (2 beats) [pickup C4-C4]
    bars: [
      { bass: 130.81, chord: [220.0, 261.63, 329.63], arp: [196.0, 233.08, 329.63, 440.0] }, // F/C -> C7
      { bass: 87.31, chord: [174.61, 220.0, 261.63], arp: [174.61, 220.0, 261.63, 349.23] }, // F Major
    ],
    melody: [
      { freq: 440.0, beat: 0.0, dur: 0.94 }, // A4
      { freq: 349.23, beat: 1.0, dur: 0.94 }, // F4
      { freq: 392.0, beat: 2.0, dur: 0.94 }, // G4
      { freq: 349.23, beat: 3.0, dur: 1.88 }, // F4
    ],
    nextPickup: [261.63, 261.63],
  },
];

function createConcertHallIR(ctx, duration = 2.2, decay = 2.8) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * duration);
  const buffer = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * env * 0.6;
    }
  }
  return buffer;
}

function createWarmStringWave(ctx) {
  const imag = new Float32Array([0, 1.0, 0.42, 0.21, 0.1, 0.045, 0.018, 0.007]);
  const real = new Float32Array(imag.length);
  return ctx.createPeriodicWave(real, imag);
}

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.mus = null;
    this.operaBus = null;
    this.partyBus = null;
    this.hallConvolver = null;
    this.hallMusicSend = null;
    this.stringWave = null;
    this.resumePromise = Promise.resolve();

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
      this.stringWave = createWarmStringWave(this.ctx);

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.88;
      this.master.connect(this.ctx.destination);

      this.mus = this.ctx.createGain();
      this.mus.gain.value = this.volume;
      this.mus.connect(this.master);

      this.hallConvolver = this.ctx.createConvolver();
      this.hallConvolver.buffer = createConcertHallIR(this.ctx, 2.2, 2.8);

      this.hallMusicSend = this.ctx.createGain();
      this.hallMusicSend.gain.value = 0.44;
      this.hallConvolver.connect(this.hallMusicSend);
      this.hallMusicSend.connect(this.mus);

      this.operaBus = this.ctx.createGain();
      this.operaBus.gain.value = this.mode === 'opera' ? 1 : 0.0001;
      this.operaBus.connect(this.mus);
      this.operaBus.connect(this.hallConvolver);

      this.partyBus = this.ctx.createGain();
      this.partyBus.gain.value = this.mode === 'party' ? 1 : 0.0001;
      this.partyBus.connect(this.mus);
      this.partyBus.connect(this.hallConvolver);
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

  tone(freq, startTime, duration, type, volume, dest) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest || this.master);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.08);
  }

  playOperaString(freq, startTime, duration, volume, dest) {
    if (!this.ctx || !this.stringWave) return;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(760, startTime);
    lp.frequency.linearRampToValueAtTime(1180, startTime + Math.min(0.6, duration * 0.45));
    lp.frequency.linearRampToValueAtTime(720, startTime + duration);

    const env = this.ctx.createGain();
    const atk = Math.min(0.28, duration * 0.28);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + atk);
    env.gain.linearRampToValueAtTime(volume * 0.78, startTime + duration * 0.78);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.24);

    [-4.5, 4.5].forEach((detuneCents) => {
      const osc = this.ctx.createOscillator();
      osc.setPeriodicWave(this.stringWave);
      osc.frequency.value = freq;
      osc.detune.value = detuneCents;
      osc.connect(lp);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.3);
    });

    lp.connect(env);
    env.connect(dest);
  }

  playHarpNote(freq, startTime, duration, volume, dest) {
    if (!this.ctx) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3200, freq * 5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.4), startTime + duration);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const h2 = this.ctx.createGain();
    h2.gain.value = 0.2;

    osc1.connect(filter);
    osc2.connect(h2);
    h2.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  }

  playOperaSoprano(freq, startTime, duration, volume, dest) {
    if (!this.ctx || !this.stringWave) return;
    const formant = this.ctx.createBiquadFilter();
    formant.type = 'lowpass';
    formant.frequency.value = 1480;

    const chestWarmth = this.ctx.createBiquadFilter();
    chestWarmth.type = 'peaking';
    chestWarmth.frequency.value = 690;
    chestWarmth.Q.value = 1.1;
    chestWarmth.gain.value = 3.5;

    const env = this.ctx.createGain();
    const atk = Math.min(0.14, duration * 0.24);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + atk);
    env.gain.linearRampToValueAtTime(volume * 0.84, startTime + duration * 0.78);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.16);

    const osc1 = this.ctx.createOscillator();
    osc1.setPeriodicWave(this.stringWave);
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const h2 = this.ctx.createGain();
    h2.gain.value = 0.22;

    const vib = this.ctx.createOscillator();
    const vibDepth = this.ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 5.3;
    vibDepth.gain.setValueAtTime(0, startTime);
    vibDepth.gain.linearRampToValueAtTime(freq * 0.0065, startTime + Math.min(0.45, duration * 0.55));
    vib.connect(vibDepth);
    vibDepth.connect(osc1.frequency);
    vibDepth.connect(osc2.frequency);

    osc1.connect(formant);
    osc2.connect(h2);
    h2.connect(formant);
    formant.connect(chestWarmth);
    chestWarmth.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    vib.start(startTime);
    osc1.stop(startTime + duration + 0.22);
    osc2.stop(startTime + duration + 0.22);
    vib.stop(startTime + duration + 0.22);
  }

  playCelesta(freq, startTime, duration, volume, dest) {
    if (!this.ctx) return;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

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
    h3.gain.value = 0.06;

    osc1.connect(env);
    osc2.connect(h2);
    h2.connect(env);
    osc3.connect(h3);
    h3.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(startTime + duration + 0.06);
    osc2.stop(startTime + duration + 0.06);
    osc3.stop(startTime + duration + 0.06);
  }

  noise(duration, freq, q, volume, dest, startTime = null) {
    if (!this.ctx) return;
    const t0 = startTime ?? this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest || this.master);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  chime(n = 0) {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.01;
      [1396.91, 1760.0, 2093.0].forEach((freq, i) => {
        this.playCelesta(freq * (1 + n * 0.04), t + i * 0.065, 1.35, 0.055, this.master);
      });
    });
  }

  getBeatSec() {
    return this.mode === 'party' ? 0.56 : 0.72;
  }

  scheduleIntroPickup(startTime, beatSec) {
    const dest = this.mode === 'party' ? this.partyBus : this.operaBus;
    const isParty = this.mode === 'party';
    // Gentle F major harp roll + Beat-2 anacrusis ("Hap-py") so Beat 1 lands cleanly on time
    [174.61, 261.63, 349.23, 440.0].forEach((f, idx) => {
      this.playHarpNote(f, startTime + idx * 0.11, 2.1 * beatSec, 0.048, dest);
    });

    const pick1 = startTime + 1.0 * beatSec;
    const pick2 = startTime + 1.66 * beatSec;
    if (isParty) {
      this.playCelesta(261.63, pick1, 0.62 * beatSec, 0.095, dest);
      this.playCelesta(261.63, pick2, 0.34 * beatSec, 0.085, dest);
    } else {
      this.playOperaSoprano(261.63, pick1, 0.62 * beatSec, 0.078, dest);
      this.playOperaSoprano(261.63, pick2, 0.34 * beatSec, 0.072, dest);
    }
  }

  scheduleScorePhrase(startTime, phraseIdx) {
    const phrase = BIRTHDAY_OPERA_SCORE[phraseIdx % BIRTHDAY_OPERA_SCORE.length];
    const beatSec = this.getBeatSec();
    const isParty = this.mode === 'party';
    const dest = isParty ? this.partyBus : this.operaBus;

    // 2 measures (3 beats each = 6 beats total)
    phrase.bars.forEach((bar, barIdx) => {
      const barStart = startTime + barIdx * 3.0 * beatSec;
      const barDur = 2.88 * beatSec;

      // Cello bass foundation on beat 1 of each measure
      this.playOperaString(bar.bass, barStart, barDur, isParty ? 0.12 : 0.145, dest);

      if (isParty) {
        // Viennese 3/4 Gala Waltz chord pulse on beats 2 & 3
        [1.0, 2.0].forEach((wBeat) => {
          bar.chord.forEach((cf) => {
            this.playHarpNote(cf, barStart + wBeat * beatSec, 0.85 * beatSec, 0.036, dest);
          });
        });
        bar.arp.forEach((af, ai) => {
          this.playHarpNote(af * 2, barStart + ai * 0.45 * beatSec, 1.3 * beatSec, 0.03, dest);
        });
      } else {
        // Warm Classical Opera velvet strings & slow concert harp arpeggio
        bar.chord.forEach((cf) => {
          this.playOperaString(cf, barStart, barDur, 0.036, dest);
        });
        bar.arp.forEach((af, ai) => {
          this.playHarpNote(af, barStart + ai * 0.68 * beatSec, 2.2 * beatSec, 0.042, dest);
        });
      }
    });

    // Principal Birthday melody ("Joyeux Anniversaire")
    phrase.melody.forEach(({ freq, beat, dur }) => {
      const nt = startTime + beat * beatSec;
      const nDur = dur * beatSec;
      if (isParty) {
        this.playOperaSoprano(freq, nt, nDur, 0.068, dest);
        this.playCelesta(freq, nt, nDur + 0.3, 0.095, dest);
      } else {
        this.playOperaSoprano(freq, nt, nDur, 0.09, dest);
      }
    });

    // Beat 5 anacrusis ("Hap-py") leading seamlessly into Beat 0 of the following phrase
    const pStart1 = startTime + 5.0 * beatSec;
    const pStart2 = startTime + 5.66 * beatSec;
    if (isParty) {
      this.playCelesta(phrase.nextPickup[0], pStart1, 0.62 * beatSec, 0.09, dest);
      this.playCelesta(phrase.nextPickup[1], pStart2, 0.34 * beatSec, 0.082, dest);
    } else {
      this.playOperaSoprano(phrase.nextPickup[0], pStart1, 0.62 * beatSec, 0.075, dest);
      this.playOperaSoprano(phrase.nextPickup[1], pStart2, 0.34 * beatSec, 0.07, dest);
    }
  }

  schedulerTick() {
    if (!this.musicOn || !this.ctx || this.ctx.state !== 'running') return;
    const lookahead = 0.24;
    while (this.nextBarTime < this.ctx.currentTime + lookahead) {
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
      this.nextBarTime = this.ctx.currentTime + 0.14;
      this.schedulerTick();
      this.musicTimer = setInterval(() => this.schedulerTick(), 25);
    });
  }

  setStage(nextStage) {
    this.stage = nextStage;
    const nextMode = nextStage === 4 ? 'party' : 'opera';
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

      if (this.musicOn) {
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
    if (this.mus) {
      this.mus.gain.value = val;
    }
  }

  isRunning() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  playMaskHover() {
    if (this.isRunning()) {
      this.playHarpNote(1046.5, this.ctx.currentTime + 0.01, 1.1, 0.03, this.master);
      this.playHarpNote(1396.91, this.ctx.currentTime + 0.08, 1.1, 0.025, this.master);
    }
  }

  playUnlock() {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.02;
      // Soft satin curtain brush + synchronized F-major harp shimmer (no JS timeout drift)
      this.noise(0.55, 1900, 1.8, 0.055, this.master, t);
      [349.23, 523.25, 698.46, 880.0, 1046.5].forEach((freq, i) => {
        this.playHarpNote(freq, t + i * 0.07, 1.5, 0.048, this.master);
      });
    });
  }

  playSealBreak() {
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.01;
      this.noise(0.2, 460, 1.4, 0.22, this.master, t);
      this.playHarpNote(349.23, t + 0.04, 1.3, 0.06, this.master);
      this.playHarpNote(523.25, t + 0.11, 1.3, 0.055, this.master);
    });
  }

  /**
   * Dry, crisp acoustic paper page-turn foley using differentiated fiber crackles
   * and high-frequency paper resonances (no low-mid wind sweep).
   */
  playPageTurn(direction = 'next') {
    this.whenReady(() => {
      const now = this.ctx.currentTime + 0.01;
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

      const airSheen = this.ctx.createBiquadFilter();
      airSheen.type = 'peaking';
      airSheen.frequency.value = 6200;
      airSheen.Q.value = 1.2;
      airSheen.gain.value = 4.5;

      const outGain = this.ctx.createGain();
      outGain.gain.value = 0.42;

      src.connect(hp);
      hp.connect(paperFormant);
      paperFormant.connect(airSheen);
      airSheen.connect(outGain);
      outGain.connect(this.master);

      src.start(now);
      src.stop(now + dur + 0.02);
    });
  }

  /**
   * Realistic soft breathy candle-blow swoop followed by a tiny wick extinguish puff.
   */
  playCandleBlow(index) {
    this.whenReady(() => {
      const ctx = this.ctx;
      const now = ctx.currentTime + 0.01;
      const sr = ctx.sampleRate;
      const dur = 0.30;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);

      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        // Soft natural breath swell then smooth drop
        const breathEnv = Math.sin(u * Math.PI) * Math.pow(1 - u, 0.45);
        const white = Math.random() * 2 - 1;
        lp = lp * 0.82 + white * 0.18;
        data[i] = lp * breathEnv;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseFreq = 520 - (index % 3) * 35;
      bp.frequency.setValueAtTime(baseFreq, now);
      bp.frequency.exponentialRampToValueAtTime(210, now + dur);
      bp.Q.value = 1.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.42, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + dur + 0.02);

      // Subtle hot-wick "ffft" extinguish puff near end of breath
      const puffT = now + 0.14;
      const puffDur = 0.065;
      const pLen = Math.floor(sr * puffDur);
      const pBuf = ctx.createBuffer(1, pLen, sr);
      const pData = pBuf.getChannelData(0);
      for (let i = 0; i < pLen; i++) {
        const u = i / pLen;
        pData[i] = (Math.random() * 2 - 1) * Math.pow(1 - u, 2.2);
      }
      const pSrc = ctx.createBufferSource();
      pSrc.buffer = pBuf;
      const pFilter = ctx.createBiquadFilter();
      pFilter.type = 'bandpass';
      pFilter.frequency.value = 2400;
      pFilter.Q.value = 1.4;
      const pGain = ctx.createGain();
      pGain.gain.value = 0.085;

      pSrc.connect(pFilter);
      pFilter.connect(pGain);
      pGain.connect(this.master);
      pSrc.start(puffT);
      pSrc.stop(puffT + puffDur + 0.01);
    });
  }

  playApplause(duration = 4.8) {
    this.whenReady(() => {
      const ctx = this.ctx;
      const now = ctx.currentTime + 0.02;
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * duration);
      const buf = ctx.createBuffer(2, len, sr);
      const left = buf.getChannelData(0);
      const right = buf.getChannelData(1);

      // Dense overlapping warm ballroom hand-claps across L/R stereo field
      const totalClaps = Math.floor(duration * 190);
      for (let c = 0; c < totalClaps; c++) {
        const u = Math.random();
        const tSec = Math.pow(u, 0.88) * (duration - 0.18);
        const startIdx = Math.floor(tSec * sr);
        const clapLen = Math.floor((0.032 + Math.random() * 0.034) * sr);
        const envScale =
          Math.min(1, tSec / 0.35) * Math.pow(Math.max(0, 1 - tSec / duration), 1.15);

        const pan = Math.random();
        const gainL = (1 - pan * 0.65) * (0.45 + Math.random() * 0.45) * envScale;
        const gainR = (0.35 + pan * 0.65) * (0.45 + Math.random() * 0.45) * envScale;

        let lp = 0;
        const tone = 0.28 + Math.random() * 0.45;
        for (let k = 0; k < clapLen && startIdx + k < len; k++) {
          const decay = Math.exp((-k / sr) * (58 + Math.random() * 35));
          const white = Math.random() * 2 - 1;
          lp = lp * (1 - tone) + white * tone;
          const sample = (white * 0.55 + lp * 0.45) * decay;
          left[startIdx + k] += sample * gainL;
          right[startIdx + k] += sample * gainR;
        }
      }

      // Normalize buffer peak cleanly so applause has crisp presence without clipping
      let peak = 0;
      for (let i = 0; i < len; i += 2) {
        const aL = Math.abs(left[i]);
        const aR = Math.abs(right[i]);
        if (aL > peak) peak = aL;
        if (aR > peak) peak = aR;
      }
      if (peak > 0.01) {
        const norm = 0.88 / peak;
        for (let i = 0; i < len; i++) {
          left[i] *= norm;
          right[i] *= norm;
        }
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 420;

      const body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 1850;
      body.Q.value = 0.7;
      body.gain.value = 5.5;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5200;

      const applauseGain = ctx.createGain();
      applauseGain.gain.setValueAtTime(0.001, now);
      applauseGain.gain.linearRampToValueAtTime(0.95, now + 0.35);
      applauseGain.gain.setValueAtTime(0.95, now + 2.3);
      applauseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(hp);
      hp.connect(body);
      body.connect(lp);
      lp.connect(applauseGain);
      applauseGain.connect(this.master);

      // Temporarily duck background music slightly so applause stands out clearly
      if (this.mus && this.musicOn) {
        const curVol = this.volume;
        this.mus.gain.cancelScheduledValues(now);
        this.mus.gain.setValueAtTime(this.mus.gain.value, now);
        this.mus.gain.linearRampToValueAtTime(curVol * 0.42, now + 0.35);
        this.mus.gain.setValueAtTime(curVol * 0.42, now + 2.8);
        this.mus.gain.linearRampToValueAtTime(curVol, now + duration);
      }

      src.start(now);
      src.stop(now + duration + 0.05);
    });
  }

  playCelebrationChord() {
    this.playApplause(4.8);
    this.whenReady(() => {
      const t = this.ctx.currentTime + 0.04;
      [349.23, 440.0, 523.25, 698.46, 880.0, 1046.5, 1396.91].forEach((freq, i) => {
        this.playCelesta(freq, t + i * 0.08, 2.4, 0.075, this.master);
      });
    });
  }
}

export const audioEngine = new AudioEngine();
