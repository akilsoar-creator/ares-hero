import { analyzeBeats } from './analyzer';

export function analyzeAudioAsync(audioBuffer) {
  return new Promise((resolve, reject) => {
    const code = `onmessage=e=>{const d=e.data;postMessage((${analyzeBeats.toString()})({sampleRate:d.sr,getChannelData:i=>i?d.c:d.a,numberOfChannels:2}))}`;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const w = new Worker(url);
    w.onmessage = (e) => {
      resolve(e.data);
      w.terminate();
      URL.revokeObjectURL(url);
    };
    w.onerror = (err) => {
      w.terminate();
      URL.revokeObjectURL(url);
      reject(err);
    };
    w.postMessage({
      a: audioBuffer.getChannelData(0),
      c: audioBuffer.getChannelData(audioBuffer.numberOfChannels - 1),
      sr: audioBuffer.sampleRate,
    });
  });
}

class AudioEngine {
  constructor() {
    this.ac = null;
    this.mus = null;
    this.sg = null;
    this.el = null;
    this.an = null;
    this.anD = null;
    this.src = null;
    this.buf = null;
    this.rawData = null;
    this.blobUrl = null;
    this.blobFor = null;
    this.clapBuf = null;
    this.noiseBuf = null;
    this.muffled = false;
    this.vol = 80;
    this.sfxv = 80;
    this.offsetMs = 0;
    this.onEndedCb = null;
    this.crowdCallbacks = { onCheer: null, onBoo: null };
    this.clock = {
      rate: 1,
      el: false,
      base: 0,
      when: 0,
      pre: 0,
      rem: 0,
      pos: 0,
      playing: false,
      moved: false,
      lct: 0,
      lp: 0,
    };
  }

  init() {
    if (this.ac) return this.ac;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ac = new AudioCtx();
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 20000;
    lp.Q.value = 0.7;

    const duck = ac.createGain();
    const mg = ac.createGain();
    const an = ac.createAnalyser();
    an.fftSize = 512;
    an.smoothingTimeConstant = 0.55;

    lp.connect(duck);
    duck.connect(mg);
    mg.connect(an);
    an.connect(ac.destination);

    const sg = ac.createGain();
    sg.connect(ac.destination);

    let el = null;
    try {
      el = new Audio();
      el.preservesPitch = true;
      el.mozPreservesPitch = true;
      el.webkitPreservesPitch = true;
      ac.createMediaElementSource(el).connect(lp);
    } catch {
      el = null;
    }

    this.ac = ac;
    this.mus = { lp, duck, mg };
    this.sg = sg;
    this.el = el;
    this.an = an;
    this.anD = new Uint8Array(an.frequencyBinCount);
    this.setVolumes(this.vol, this.sfxv);
    return ac;
  }

  resume() {
    this.init();
    if (this.ac.state === 'suspended') {
      return this.ac.resume().catch(() => {});
    }
    return Promise.resolve();
  }

  setVolumes(vol, sfxv) {
    this.vol = vol;
    this.sfxv = sfxv;
    if (!this.mus) return;
    this.mus.mg.gain.value = vol / 100;
    this.sg.gain.value = sfxv / 100;
  }

  setOffset(ms) {
    this.offsetMs = ms;
  }

  getNoise() {
    if (this.noiseBuf) return this.noiseBuf;
    const L = this.ac.sampleRate;
    const b = this.ac.createBuffer(1, L, L);
    const d = b.getChannelData(0);
    for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    return b;
  }

  getClap() {
    if (this.clapBuf) return this.clapBuf;
    const sr = this.ac.sampleRate;
    const L = sr * 4;
    const b = this.ac.createBuffer(1, L, sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * 0.1;
    for (let c = 0; c < 320; c++) {
      const s = (Math.random() * (L - 4000)) | 0;
      const len = (700 + Math.random() * 1800) | 0;
      const a = 0.4 + Math.random() * 0.6;
      for (let j = 0; j < len; j++) {
        d[s + j] += (Math.random() * 2 - 1) * a * Math.exp(-j / (len * 0.16));
      }
    }
    let m = 0;
    for (let i = 0; i < L; i++) m = Math.max(m, Math.abs(d[i]));
    for (let i = 0; i < L; i++) d[i] /= m || 1;
    this.clapBuf = b;
    return b;
  }

  muffle(on, isRecording = false) {
    if (!this.mus || isRecording) return;
    const t = this.ac.currentTime;
    const f = this.mus.lp.frequency;
    const d = this.mus.duck.gain;
    if (on) {
      f.cancelScheduledValues(t);
      f.setTargetAtTime(420, t, 0.02);
      d.cancelScheduledValues(t);
      d.setTargetAtTime(0.5, t, 0.02);
      this.muffled = true;
    } else if (this.muffled) {
      f.cancelScheduledValues(t);
      f.setTargetAtTime(20000, t, 0.1);
      d.cancelScheduledValues(t);
      d.setTargetAtTime(1, t, 0.12);
      this.muffled = false;
    }
  }

  sfxErr(v = 1) {
    if (!this.ac || this.sfxv <= 0) return;
    const t = this.ac.currentTime;
    const o = this.ac.createOscillator();
    const og = this.ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.22);
    og.gain.setValueAtTime(0.3 * v, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(og);
    og.connect(this.sg);
    o.start(t);
    o.stop(t + 0.27);

    const n = this.ac.createBufferSource();
    n.buffer = this.getNoise();
    const f = this.ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1200;
    f.Q.value = 0.8;
    const ng = this.ac.createGain();
    ng.gain.setValueAtTime(0.4 * v, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.sg);
    n.start(t, Math.random() * 0.5);
    n.stop(t + 0.16);
  }

  applause(len = 2, gain = 0.5, whistle = false) {
    if (this.crowdCallbacks.onCheer) {
      this.crowdCallbacks.onCheer(Math.min(1, gain * 1.6));
    }
    if (!this.ac || this.sfxv <= 0) return;
    const t = this.ac.currentTime;
    const s = this.ac.createBufferSource();
    s.buffer = this.getClap();
    s.loop = true;
    const f = this.ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2300;
    f.Q.value = 0.4;
    const gn = this.ac.createGain();
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(gain, t + 0.25);
    gn.gain.setValueAtTime(gain, t + Math.max(0.3, len - 0.7));
    gn.gain.linearRampToValueAtTime(0, t + len);
    s.connect(f);
    f.connect(gn);
    gn.connect(this.sg);
    s.start(t, Math.random() * 2);
    s.stop(t + len + 0.05);

    if (whistle) {
      const o = this.ac.createOscillator();
      const og = this.ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(1700, t + 0.1);
      o.frequency.exponentialRampToValueAtTime(2900, t + 0.5);
      o.frequency.exponentialRampToValueAtTime(2200, t + 0.9);
      og.gain.setValueAtTime(0, t + 0.1);
      og.gain.linearRampToValueAtTime(0.07, t + 0.2);
      og.gain.linearRampToValueAtTime(0, t + 0.95);
      o.connect(og);
      og.connect(this.sg);
      o.start(t + 0.1);
      o.stop(t + 1);
    }
  }

  boo(len = 1.8) {
    if (this.crowdCallbacks.onBoo) {
      this.crowdCallbacks.onBoo(len);
    }
    if (!this.ac || this.sfxv <= 0) return;
    const t = this.ac.currentTime;
    const gn = this.ac.createGain();
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(0.32, t + 0.3);
    gn.gain.linearRampToValueAtTime(0, t + len);

    const f1 = this.ac.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 380;
    f1.Q.value = 2.5;
    const f2 = this.ac.createBiquadFilter();
    f2.type = 'lowpass';
    f2.frequency.value = 900;

    for (let i = 0; i < 7; i++) {
      const o = this.ac.createOscillator();
      o.type = 'sawtooth';
      const b = 90 + Math.random() * 60;
      o.frequency.setValueAtTime(b * 1.12, t);
      o.frequency.linearRampToValueAtTime(b * 0.78, t + len);
      o.detune.value = Math.random() * 40 - 20;
      o.connect(f1);
      o.start(t);
      o.stop(t + len + 0.05);
    }

    const n = this.ac.createBufferSource();
    n.buffer = this.getNoise();
    const nf = this.ac.createBiquadFilter();
    nf.type = 'lowpass';
    nf.frequency.value = 500;
    const ng = this.ac.createGain();
    ng.gain.value = 0.5;
    n.connect(nf);
    nf.connect(ng);
    ng.connect(f2);
    n.start(t);
    n.stop(t + len + 0.05);

    f1.connect(f2);
    f2.connect(gn);
    gn.connect(this.sg);
  }

  splat() {
    if (!this.ac || this.sfxv <= 0) return;
    const t = this.ac.currentTime;
    const o = this.ac.createOscillator();
    const og = this.ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(240 + Math.random() * 80, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.11);
    og.gain.setValueAtTime(0.22, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(og);
    og.connect(this.sg);
    o.start(t);
    o.stop(t + 0.14);

    const n = this.ac.createBufferSource();
    n.buffer = this.getNoise();
    const f = this.ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(950 + Math.random() * 450, t);
    f.frequency.exponentialRampToValueAtTime(320, t + 0.12);
    f.Q.value = 1.6;
    const ng = this.ac.createGain();
    ng.gain.setValueAtTime(0.28, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.sg);
    n.start(t, Math.random() * 0.6);
    n.stop(t + 0.15);
  }

  click(atTime, accent) {
    if (!this.ac) return;
    const o = this.ac.createOscillator();
    const og = this.ac.createGain();
    o.type = 'square';
    o.frequency.value = accent ? 1500 : 1000;
    og.gain.setValueAtTime(0.35, atTime);
    og.gain.exponentialRampToValueAtTime(0.001, atTime + 0.05);
    o.connect(og);
    og.connect(this.sg);
    o.start(atTime);
    o.stop(atTime + 0.06);
  }

  async decodeSong(arrayBuffer, precomputedBeats = null) {
    this.init();
    const decoded = await this.ac.decodeAudioData(arrayBuffer.slice(0));
    const beats = precomputedBeats || (await analyzeAudioAsync(decoded));
    this.buf = decoded;
    this.rawData = arrayBuffer;
    return { buffer: decoded, duration: decoded.duration, beats };
  }

  stop() {
    if (this.src) {
      this.src.onended = null;
      try {
        this.src.stop();
      } catch {}
      try {
        this.src.disconnect();
      } catch {}
      this.src = null;
    }
    if (this.el) {
      this.el.onended = null;
      try {
        this.el.pause();
      } catch {}
    }
    this.clock.playing = false;
    if (this.mus) {
      try {
        this.mus.lp.frequency.cancelScheduledValues(0);
      } catch {}
    }
  }

  start(pos, lead, rate = 1, onEnded = null) {
    this.stop();
    const A = this.clock;
    A.rate = rate;
    A.pos = pos;
    this.onEndedCb = onEnded;
    this.muffled = false;
    if (this.mus) {
      this.mus.lp.frequency.value = 20000;
      this.mus.duck.gain.value = 1;
    }

    if (rate < 1 && this.rawData && this.el) {
      if (this.blobFor !== this.rawData) {
        if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
        this.blobUrl = URL.createObjectURL(new Blob([this.rawData]));
        this.blobFor = this.rawData;
        this.el.src = this.blobUrl;
      }
      A.el = true;
      A.pre = performance.now() + lead * 1000;
      A.playing = false;
      A.moved = false;
      this.el.onended = () => this.onEndedCb && this.onEndedCb();
      this.el.playbackRate = rate;
      this.el.preservesPitch = true;
      return;
    }

    A.el = false;
    const s = this.ac.createBufferSource();
    s.buffer = this.buf;
    s.connect(this.mus.lp);
    const offset = pos - lead * rate;
    const c = this.ac.currentTime + 0.05;
    if (offset >= 0) {
      s.start(c, offset);
      A.base = offset;
      A.when = c;
    } else {
      const wait = c - offset / rate;
      s.start(wait, 0);
      A.base = 0;
      A.when = wait;
    }
    s.playbackRate.value = rate;
    s.onended = () => this.onEndedCb && this.onEndedCb();
    this.src = s;
  }

  clk() {
    const A = this.clock;
    if (A.el) {
      const pf = performance.now();
      if (!A.playing) return A.pos - (Math.max(0, A.pre - pf) / 1000) * A.rate;
      return A.moved ? A.lct + ((pf - A.lp) / 1000) * A.rate : A.pos;
    }
    if (!this.ac) return 0;
    return A.base + (this.ac.currentTime - A.when) * A.rate;
  }

  now() {
    const outLat = this.ac && !this.clock.el ? Math.max(0, Math.min(0.12, this.ac.outputLatency || 0)) : 0;
    return this.clk() - outLat * this.clock.rate - (this.offsetMs / 1000) * this.clock.rate;
  }

  tick(isPlaying) {
    const A = this.clock;
    if (!A.el || !this.el || !isPlaying) return;
    const pf = performance.now();
    if (!A.playing) {
      if (pf >= A.pre) {
        A.playing = true;
        A.moved = false;
        A.lct = A.pos;
        A.lp = pf;
        try {
          this.el.currentTime = Math.max(0, A.pos);
        } catch {}
        const pr = this.el.play();
        if (pr && pr.catch) pr.catch(() => {});
      }
      return;
    }
    const ct = this.el.currentTime;
    if (Math.abs(ct - A.lct) > 1e-4) {
      A.lct = ct;
      A.lp = pf;
      A.moved = true;
    }
  }

  pause() {
    const A = this.clock;
    if (A.el && this.el) {
      if (!A.playing) {
        A.rem = Math.max(0, A.pre - performance.now());
      } else {
        A.pos = this.clk();
        A.moved = false;
        A.lct = this.el.currentTime;
        try {
          this.el.pause();
        } catch {}
      }
    }
    if (this.ac && this.ac.state === 'running') {
      this.ac.suspend().catch(() => {});
    }
  }

  unpause() {
    if (this.ac && this.ac.state === 'suspended') {
      this.ac.resume().catch(() => {});
    }
    const A = this.clock;
    if (A.el && this.el) {
      if (!A.playing) {
        A.pre = performance.now() + A.rem;
      } else {
        A.lp = performance.now();
        A.moved = false;
        const pr = this.el.play();
        if (pr && pr.catch) pr.catch(() => {});
      }
    }
  }

  setWhammy(active) {
    if (this.src && !this.clock.el && this.ac) {
      const target = active ? Math.sin(performance.now() / 50) * 110 : 0;
      this.src.detune.setTargetAtTime(target, this.ac.currentTime, 0.02);
    }
  }

  getBassEnergy() {
    if (!this.an || !this.anD) return 0;
    this.an.getByteFrequencyData(this.anD);
    let s = 0;
    for (let i = 0; i < 4; i++) s += this.anD[i];
    return s / 4 / 255;
  }
}

export const audioEngine = new AudioEngine();
