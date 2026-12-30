// Musical onset, pitch-centroid, and DP beat-tracking analyzer.
// Uses adaptive local onset normalization so quiet intros/verses (e.g. Into It, Friends, Beat It)
// keep all their real notes while sustained pads, reverb tails, and silent/spoken sections emit ZERO false notes.
export function analyzeBeats(bufferLike) {
  const ch0 = bufferLike.getChannelData(0);
  const ch1 = bufferLike.getChannelData(bufferLike.numberOfChannels - 1);
  const sr = bufferLike.sampleRate;
  const N = 1024;
  const H = 512;
  const half = N >> 1;
  const nFrames = Math.floor((ch0.length - N) / H);
  if (nFrames < 32) return [];

  // Precompute Hann window & radix-2 FFT bit-reversal + twiddle tables
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));

  const bitRev = new Uint16Array(N);
  for (let i = 0, j = 0; i < N; i++) {
    bitRev[i] = j;
    let bit = N >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j |= bit;
  }

  const cosT = new Float32Array(half);
  const sinT = new Float32Array(half);
  for (let i = 0; i < half; i++) {
    const a = (-2 * Math.PI * i) / N;
    cosT[i] = Math.cos(a);
    sinT[i] = Math.sin(a);
  }

  const re = new Float32Array(N);
  const im = new Float32Array(N);

  const fftMag = (offset) => {
    for (let i = 0; i < N; i++) {
      const idx = offset + i;
      re[bitRev[i]] = (ch0[idx] + ch1[idx]) * 0.5 * win[i];
      im[bitRev[i]] = 0;
    }
    for (let size = 2; size <= N; size <<= 1) {
      const h = size >> 1;
      const step = N / size;
      for (let i = 0; i < N; i += size) {
        for (let j = 0, k = 0; j < h; j++, k += step) {
          const wr = cosT[k];
          const wi = sinT[k];
          const u = i + j;
          const v = u + h;
          const tr = wr * re[v] - wi * im[v];
          const ti = wr * im[v] + wi * re[v];
          re[v] = re[u] - tr;
          im[v] = im[u] - ti;
          re[u] += tr;
          im[u] += ti;
        }
      }
    }
  };

  // Frequency bin boundaries
  const binOf = (hz) => Math.max(1, Math.min(half - 1, Math.round((hz * N) / sr)));
  const bBass0 = binOf(40);
  const bBass1 = binOf(180);
  const bMid0 = binOf(180);
  const bMid1 = binOf(2400);
  const bHi0 = binOf(2400);
  const bHi1 = binOf(6500);

  const logHz = new Float32Array(half);
  for (let k = 1; k < half; k++) logHz[k] = Math.log2((k * sr) / N);

  const prevLog = new Float32Array(half);
  const onset = new Float32Array(nFrames);
  const bassOnset = new Float32Array(nFrames);
  const midOnset = new Float32Array(nFrames);
  const energy = new Float32Array(nFrames);
  const pitch = new Float32Array(nFrames);
  const bassShare = new Float32Array(nFrames);

  for (let f = 0; f < nFrames; f++) {
    fftMag(f * H);
    let fBass = 0;
    let fMid = 0;
    let fHi = 0;
    let eBass = 0;
    let eMid = 0;
    let eAll = 0;
    let pSum = 0;
    let pW = 0;

    for (let k = bBass0; k <= bHi1; k++) {
      const m2 = re[k] * re[k] + im[k] * im[k];
      const mag = Math.sqrt(m2);
      const lm = Math.log1p(28 * mag);
      const diff = lm > prevLog[k] ? lm - prevLog[k] : 0;
      prevLog[k] = lm;
      eAll += m2;

      if (k <= bBass1) {
        fBass += diff;
        eBass += m2;
      } else if (k <= bMid1) {
        fMid += diff;
        eMid += m2;
        pSum += logHz[k] * m2;
        pW += m2;
      } else {
        fHi += diff;
      }
    }

    const nb = fBass / Math.max(1, bBass1 - bBass0 + 1);
    const nm = fMid / Math.max(1, bMid1 - bMid0 + 1);
    const nh = fHi / Math.max(1, bHi1 - bHi0 + 1);
    bassOnset[f] = nb;
    midOnset[f] = nm;
    onset[f] = 1.2 * nb + 1.55 * nm + 0.45 * nh;
    energy[f] = Math.sqrt(eAll / N);
    pitch[f] = pW > 1e-8 ? pSum / pW : 8.5;
    bassShare[f] = eBass / (eBass + eMid + 1e-8);
  }

  // Adaptive local mean subtraction to get crisp spectral-flux onset envelope O[]
  const O = new Float32Array(nFrames);
  const winM = 14;
  let runSum = 0;
  for (let i = 0; i < Math.min(winM, nFrames); i++) runSum += onset[i];
  for (let i = 0; i < nFrames; i++) {
    if (i + winM < nFrames) runSum += onset[i + winM];
    if (i - winM - 1 >= 0) runSum -= onset[i - winM - 1];
    const cnt = Math.min(nFrames - 1, i + winM) - Math.max(0, i - winM) + 1;
    const avg = runSum / cnt;
    const val = onset[i] - avg * 1.06;
    O[i] = val > 0 ? val : 0;
  }

  const fps = sr / H;

  // Song loudness statistics
  const sortedE = Array.from(energy).sort((a, b) => a - b);
  const e75 = sortedE[Math.floor(sortedE.length * 0.75)] || 0.01;
  // Soft silence floor so quiet intros/verses (Into It, Friends, Beat It, This I Love, Bad Boys) keep their notes,
  // while dead silence & faint movie dialogue stay clean!
  const absSilenceE = Math.max(0.0045, e75 * 0.055);
  const tempoFloorE = Math.max(0.012, e75 * 0.16);

  // Smooth local energy (~1.2s window) and local onset scale (~2.8s window)
  const eWin = Math.round(fps * 0.6);
  const localE = new Float32Array(nFrames);
  let eSum = 0;
  for (let i = 0; i < Math.min(eWin, nFrames); i++) eSum += energy[i];
  for (let i = 0; i < nFrames; i++) {
    if (i + eWin < nFrames) eSum += energy[i + eWin];
    if (i - eWin - 1 >= 0) eSum -= energy[i - eWin - 1];
    const cnt = Math.min(nFrames - 1, i + eWin) - Math.max(0, i - eWin) + 1;
    localE[i] = eSum / cnt;
  }

  const oWin = Math.round(fps * 1.4);
  const localO = new Float32Array(nFrames);
  let oSum = 0;
  for (let i = 0; i < Math.min(oWin, nFrames); i++) oSum += O[i];
  for (let i = 0; i < nFrames; i++) {
    if (i + oWin < nFrames) oSum += O[i + oWin];
    if (i - oWin - 1 >= 0) oSum -= O[i - oWin - 1];
    const cnt = Math.min(nFrames - 1, i + oWin) - Math.max(0, i - oWin) + 1;
    localO[i] = oSum / cnt;
  }

  // Global onset floor to avoid amplifying pure tape hiss during near-silence
  const posO = Array.from(O)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  const oMedGlobal = posO[Math.floor(posO.length * 0.5)] || 0.05;
  const oNoiseFloor = Math.max(0.012, (posO[Math.floor(posO.length * 0.2)] || 0.01) * 0.9);

  // Relative local prominence relO[i]: makes quiet intros AND loud choruses equally crisp without false notes!
  const relO = new Float32Array(nFrames);
  for (let i = 0; i < nFrames; i++) {
    const denom = Math.max(localO[i] * 2.1, oNoiseFloor);
    relO[i] = O[i] / denom;
  }

  // 1. Estimate global BPM via autocorrelation of O[] on musical frames (76..162 BPM)
  const lagMin = Math.max(10, Math.floor((fps * 60) / 164));
  const lagMax = Math.min(Math.floor(nFrames / 4), Math.ceil((fps * 60) / 76));
  let bestLag = Math.round((fps * 60) / 120);
  let bestScore = -1;

  const ac = new Float32Array(lagMax + 1);
  for (let lag = lagMin; lag <= lagMax; lag++) {
    let sum = 0;
    for (let i = 0; i + lag < nFrames; i += 2) {
      if (localE[i] < tempoFloorE) continue;
      sum += O[i] * O[i + lag];
    }
    ac[lag] = sum;
  }

  for (let lag = lagMin; lag <= lagMax; lag++) {
    const bpm = (fps * 60) / lag;
    const lag2 = Math.round(lag * 2);
    const lagHalf = Math.round(lag * 0.5);
    let sc = ac[lag];
    if (lag2 <= lagMax) sc += 0.35 * ac[lag2];
    if (lagHalf >= lagMin) sc += 0.22 * ac[lagHalf];
    // Musical tempo prior centered near 116 BPM to prevent half/double-time errors
    const prior = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 116) / 0.48, 2));
    sc *= 0.6 + 0.4 * prior;
    if (sc > bestScore) {
      bestScore = sc;
      bestLag = lag;
    }
  }

  let period = bestLag;
  if (bestLag > lagMin && bestLag < lagMax) {
    const y0 = ac[bestLag - 1];
    const y1 = ac[bestLag];
    const y2 = ac[bestLag + 1];
    const den = 2 * (y0 - 2 * y1 + y2);
    if (Math.abs(den) > 1e-9) {
      const delta = Math.max(-0.5, Math.min(0.5, (y0 - y2) / den));
      period = bestLag + delta;
    }
  }

  // 2. Dynamic Programming Beat Tracker (Ellis 2007) using locally-normalized onset strength
  // Using clipped relO ensures quiet intros STILL track the real tempo tightly!
  const beatEnv = new Float32Array(nFrames);
  for (let i = 1; i < nFrames - 1; i++) {
    if (localE[i] < absSilenceE) continue;
    const v = 0.25 * relO[i - 1] + 0.5 * relO[i] + 0.25 * relO[i + 1];
    beatEnv[i] = Math.min(2.5, v) / 2.5;
  }

  const dp = new Float32Array(nFrames);
  const back = new Int32Array(nFrames);
  back.fill(-1);
  const dMin = Math.max(8, Math.round(period * 0.64));
  const dMax = Math.round(period * 1.42);
  const tightness = 6.0;

  for (let i = 0; i < nFrames; i++) {
    let bestPrev = -1;
    let bestVal = 0;
    const jStart = Math.max(0, i - dMax);
    const jEnd = i - dMin;
    for (let j = jStart; j <= jEnd; j++) {
      const ratio = (i - j) / period;
      const pen = tightness * Math.pow(Math.log(ratio), 2);
      const cand = dp[j] - pen;
      if (cand > bestVal) {
        bestVal = cand;
        bestPrev = j;
      }
    }
    dp[i] = beatEnv[i] + bestVal;
    back[i] = bestPrev;
  }

  let endIdx = nFrames - 1;
  let bestEnd = -1e9;
  for (let i = Math.floor(nFrames * 0.8); i < nFrames; i++) {
    if (dp[i] > bestEnd) {
      bestEnd = dp[i];
      endIdx = i;
    }
  }

  const beatFrames = [];
  for (let cur = endIdx; cur >= 0; cur = back[cur]) {
    beatFrames.push(cur);
  }
  beatFrames.reverse();

  // Phase check: align beatFrames to stronger on-beat (kick/snare/guitar downbeat)
  let onBeatSum = 0;
  let offBeatSum = 0;
  for (let i = 0; i + 1 < beatFrames.length; i++) {
    const a = beatFrames[i];
    const m = (a + beatFrames[i + 1]) >> 1;
    if (localE[a] < tempoFloorE) continue;
    onBeatSum += beatEnv[a] + 0.45 * bassOnset[a];
    offBeatSum += beatEnv[m] + 0.45 * bassOnset[m];
  }
  if (offBeatSum > onBeatSum * 1.12 && beatFrames.length > 4) {
    const shifted = [];
    for (let i = 0; i + 1 < beatFrames.length; i++) {
      shifted.push((beatFrames[i] + beatFrames[i + 1]) >> 1);
    }
    beatFrames.length = 0;
    for (const bf of shifted) beatFrames.push(bf);
  }

  // Normalize pitch across active musical frames
  const activeP = [];
  for (let i = 0; i < nFrames; i++) {
    if (localE[i] >= absSilenceE && energy[i] >= absSilenceE) activeP.push(pitch[i]);
  }
  activeP.sort((a, b) => a - b);
  const pLo = activeP[Math.floor(activeP.length * 0.08)] ?? 7.5;
  const pHi = activeP[Math.floor(activeP.length * 0.92)] ?? 10.5;
  const pSpan = Math.max(0.5, pHi - pLo);
  const normP = (f) => {
    let s = 0;
    let c = 0;
    for (let k = f; k < Math.min(nFrames, f + 4); k++) {
      s += pitch[k];
      c++;
    }
    return Math.max(0, Math.min(1, (s / Math.max(1, c) - pLo) / pSpan));
  };

  const holdLen = (f) => {
    const baseE = Math.max(energy[f], energy[Math.min(nFrames - 1, f + 1)]);
    let k = f + 2;
    const maxK = Math.min(nFrames, f + Math.round(fps * 1.8));
    while (k < maxK && energy[k] > baseE * 0.66 && O[k] < onset[f] * 0.72) k++;
    return Math.round((((k - f) * H) / sr) * 1000) / 1000;
  };

  // Find a TRUE local onset peak within ±radius frames (returns isPeak flag so flat noise never creates false notes!)
  const refineRealPeak = (center, radius) => {
    let best = Math.round(center);
    let bestScore = -1;
    let bestIsPeak = false;
    const a = Math.max(2, Math.round(center - radius));
    const b = Math.min(nFrames - 3, Math.round(center + radius));
    for (let i = a; i <= b; i++) {
      const isPeak = O[i] > 0 && O[i] >= O[i - 1] && O[i] >= O[i + 1];
      if (!isPeak) continue;
      const distPen = 1 - 0.28 * (Math.abs(i - center) / Math.max(1, radius));
      const sc = relO[i] * distPen;
      if (sc > bestScore) {
        bestScore = sc;
        best = i;
        bestIsPeak = true;
      }
    }
    return {
      frame: best,
      rel: bestIsPeak ? relO[best] : 0,
      raw: bestIsPeak ? O[best] : 0,
      isPeak: bestIsPeak,
    };
  };

  // 3. Emit ONLY real, synchronized onset peaks (ZERO fabricated notes on silence/sustains!)
  const out = [];
  const snapR0 = Math.max(2, Math.round(period * 0.14));
  const snapR1 = Math.max(2, Math.round(period * 0.1));
  const snapR2 = Math.max(1, Math.round(period * 0.07));
  const used = new Set();

  const pushEvent = (frame, gridTier, relStrength, rawStrength) => {
    if (frame < 2 || frame >= nFrames - 2) return;
    const t = (frame * H) / sr;
    if (t < 1.2) return;
    // Skip dead silence / faint background noise (but allow quiet musical intros & fade-outs!)
    if (localE[frame] < absSilenceE || energy[frame] < absSilenceE * 0.7) return;
    // Also reject ultra-weak absolute flux that's pure noise floor
    if (rawStrength < oNoiseFloor * 0.75) return;
    // Avoid duplicates within ~45ms
    const bucket = Math.round(t * 22);
    if (used.has(bucket) || used.has(bucket - 1) || used.has(bucket + 1)) return;
    used.add(bucket);

    // Combine local prominence + normalized raw strength for musical accent ranking
    const combinedS = 0.65 * relStrength + 0.35 * (rawStrength / Math.max(1e-5, oMedGlobal));

    out.push({
      t: Math.round(t * 1000) / 1000,
      g: gridTier,
      s: Math.round(combinedS * 100) / 100,
      p: Math.round(normP(frame) * 1000) / 1000,
      b: Math.round(bassShare[frame] * 100) / 100,
      hold: holdLen(frame),
    });
  };

  for (let i = 0; i < beatFrames.length; i++) {
    const bf = beatFrames[i];
    const nextBf = i + 1 < beatFrames.length ? beatFrames[i + 1] : Math.min(nFrames - 2, Math.round(bf + period));
    const span = nextBf - bf;

    // Quarter note (main beat): MUST be a real onset peak (NO fake notes on sustained holds/rests!)
    const p0 = refineRealPeak(bf, snapR0);
    if (p0.isPeak && p0.rel >= 0.72) {
      pushEvent(p0.frame, 0, p0.rel, p0.raw);
    }

    if (span >= 8) {
      // Eighth note (half beat): crisp real transient on the off-beat (syncopation, guitar riff, hi-hat/snare)
      const midF = bf + span * 0.5;
      const p1 = refineRealPeak(midF, snapR1);
      if (p1.isPeak && p1.rel >= 1.18) {
        pushEvent(p1.frame, 1, p1.rel, p1.raw);
      }

      // Sixteenth notes (fast riffs & solos for Difícil/Expert): only sharp unmistakable transients
      if (span >= 14) {
        for (const frac of [0.25, 0.75]) {
          const qf = bf + span * frac;
          const p2 = refineRealPeak(qf, snapR2);
          if (p2.isPeak && p2.rel >= 1.65) {
            pushEvent(p2.frame, 2, p2.rel, p2.raw);
          }
        }
      }
    }
  }

  out.sort((a, b) => a.t - b.t);
  const bpm = Math.round(((fps * 60) / period) * 10) / 10;
  if (out.length > 0) out[0].bpm = bpm;
  return out;
}
