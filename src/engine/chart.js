import { DIFFICULTIES } from '../data/constants';
import { getRecordedChartKey, store } from '../utils/storage';

export function decorateChart(ev, diff) {
  // Ligadas (hammer-on / pull-off): fast single-note lane switch with no prior sustain
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    const p = ev[i - 1];
    e.h = !!(
      diff.hop &&
      p &&
      e.ls.length === 1 &&
      p.ls.length === 1 &&
      e.ls[0] !== p.ls[0] &&
      !p.d &&
      e.t - p.t < diff.hop &&
      e.t - p.t > 0.04
    );
  }

  // Star Power phrases: 5 consecutive notes roughly every 13 seconds
  const phs = [null];
  let last = -20;
  for (let i = 0; i + 5 < ev.length; i++) {
    if (ev[i].t >= last + 13 && ev[i].t > 6 && ev[i + 4].t - ev[i].t < 6) {
      const id = phs.length;
      phs.push({ size: 5, n: 0, ok: true });
      for (let k = 0; k < 5; k++) ev[i + k].ph = id;
      last = ev[i + 4].t;
      i += 4;
    }
  }
  return { ev, phs };
}

export function generateAutoChart(rawBeats, diffIndex) {
  const d = DIFFICULTIES[diffIndex];
  const n = d.n;
  if (!rawBeats || !rawBeats.length) return { ev: [], phs: [null] };

  const hasGrid = rawBeats[0] && typeof rawBeats[0].g === 'number';
  if (!hasGrid) {
    // Legacy fallback if an older chart format is ever passed
    const pk = [];
    for (const o of [...rawBeats].sort((a, b) => b.s - a.s)) {
      if (o.t > 2 && !pk.some((p) => Math.abs(p.t - o.t) < d.gap)) {
        pk.push({ t: o.t, s: o.s, r: o.r, hold: o.hold });
      }
    }
    const rank = [...pk].sort((a, b) => a.r - b.r);
    rank.forEach((o, i) => {
      o.l = Math.min(n - 1, Math.floor((i / Math.max(1, rank.length)) * n));
    });
    pk.sort((a, b) => a.t - b.t);
    const ev = pk.map((o, i) => {
      const nx = pk[i + 1] ? pk[i + 1].t - o.t : 2;
      const sd = nx > 0.5 && o.hold > 0.3 ? Math.min(o.hold, nx - 0.2, 1.6) : 0;
      return { t: o.t, ls: [o.l], d: sd, k: 0, h: false, ph: 0 };
    });
    return decorateChart(ev, d);
  }

  // Beat-grid synchronized chart generation!
  const bpm = rawBeats[0].bpm || 120;
  const beatSec = 60 / bpm;

  // Compute strength percentiles per grid tier so selection adapts cleanly to every song
  const s1 = rawBeats
    .filter((o) => o.g === 1)
    .map((o) => o.s)
    .sort((a, b) => a - b);
  const s2 = rawBeats
    .filter((o) => o.g === 2)
    .map((o) => o.s)
    .sort((a, b) => a - b);
  const pct = (arr, q) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * q))] : 999);

  // Pick notes locked to the song's true beat grid & real audio transients
  let selected = [];
  if (diffIndex === 0) {
    // Fácil: main beats (g=0), plus strong real off-beat notes (g=1) only if bridging a >1.4s gap
    // so syncopated intros/verses stay musical without feeling empty!
    let beatIdx = 0;
    let lastT = -9;
    const th1Bridge = pct(s1, 0.55);
    for (const o of rawBeats) {
      if (o.g === 0) {
        if (bpm > 152 && beatIdx % 2 === 1 && o.s < 2.2) {
          beatIdx++;
          continue;
        }
        beatIdx++;
        selected.push(o);
        lastT = o.t;
      } else if (o.g === 1 && o.s >= th1Bridge && o.t - lastT > 1.35) {
        selected.push(o);
        lastT = o.t;
      }
    }
  } else if (diffIndex === 1) {
    // Médio: all main beats + strongest ~45% of real eighth-note riffs
    const th1 = pct(s1, 0.55);
    for (const o of rawBeats) {
      if (o.g === 0 || (o.g === 1 && o.s >= th1)) selected.push(o);
    }
  } else if (diffIndex === 2) {
    // Difícil: all main beats + ~80% of eighth notes + top ~35% of sixteenth accents
    const th1 = pct(s1, 0.2);
    const th2 = pct(s2, 0.65);
    for (const o of rawBeats) {
      if (o.g === 0 || (o.g === 1 && o.s >= th1) || (o.g === 2 && o.s >= th2)) selected.push(o);
    }
  } else {
    // Expert: all main beats + all eighth notes + strong ~70% of sixteenth notes
    const th2 = pct(s2, 0.3);
    for (const o of rawBeats) {
      if (o.g === 0 || o.g === 1 || (o.g === 2 && o.s >= th2)) selected.push(o);
    }
  }

  // Enforce clean musical minimum spacing relative to BPM (prevents muddy double triggers)
  const minGap = [
    Math.min(0.45, beatSec * 0.72),
    Math.min(0.24, beatSec * 0.42),
    Math.min(0.15, beatSec * 0.28),
    Math.min(0.105, beatSec * 0.2),
  ][diffIndex];

  const pk = [];
  for (const o of selected) {
    if (pk.length === 0) {
      pk.push(o);
      continue;
    }
    const prev = pk[pk.length - 1];
    if (o.t - prev.t < minGap) {
      // Keep the note closer to the main beat (lower g) or stronger onset
      if (o.g < prev.g || (o.g === prev.g && o.s > prev.s)) {
        pk[pk.length - 1] = o;
      }
    } else {
      pk.push(o);
    }
  }

  // Musical lane assignment following melodic pitch contour (p: 0..1) with riff continuity
  const mainBeatStrengths = pk
    .filter((o) => o.g === 0)
    .map((o) => o.s)
    .sort((a, b) => a - b);
  const chordTh = d.chord ? pct(mainBeatStrengths, 1 - d.chord * 1.35) : 1e9;
  const chord3Th = diffIndex === 3 ? pct(mainBeatStrengths, 0.91) : 1e9;

  let curLane = 1;
  let prevP = pk[0]?.p ?? 0.3;
  let sameCount = 0;
  const maxLane = diffIndex === 0 ? Math.min(n - 1, 3) : n - 1; // Fácil uses frets 1-4 mostly, 5 on peaks

  const ev = pk.map((o, i) => {
    const p = typeof o.p === 'number' ? o.p : 0.5;
    const desired = Math.max(0, Math.min(n - 1, Math.round(p * (n - 1))));
    const dp = p - prevP;
    const dtPrev = i > 0 ? o.t - pk[i - 1].t : 1;

    if (i === 0) {
      curLane = Math.min(maxLane, desired);
      sameCount = 1;
    } else if (Math.abs(dp) < 0.075 && sameCount < 4) {
      // Repeated pitch in a riff stays on the same fret — feels like a real guitar chug!
      sameCount++;
    } else {
      // Move smoothly toward the melodic pitch target
      let step = desired - curLane;
      const maxStep = dtPrev < 0.22 ? 1 : dtPrev < 0.42 ? 2 : 3;
      if (step === 0 && Math.abs(dp) >= 0.075) {
        step = dp > 0 ? 1 : -1;
      } else if (step === 0 && sameCount >= 4) {
        step = curLane < n - 1 ? 1 : -1;
      }
      step = Math.max(-maxStep, Math.min(maxStep, step));
      curLane = Math.max(0, Math.min(n - 1, curLane + step));
      sameCount = 1;
    }
    prevP = p;

    const nx = pk[i + 1] ? pk[i + 1].t - o.t : 2;
    const sd = nx > Math.max(0.45, beatSec * 0.85) && o.hold > 0.35 ? Math.min(o.hold, nx - 0.18, 1.8) : 0;

    let ls = [curLane];
    // Chords land cleanly on accented main beats (g === 0)
    if (o.g === 0 && o.s >= chordTh && d.chord > 0) {
      const partner = curLane <= n - 3 ? curLane + 2 : curLane >= 2 ? curLane - 2 : curLane < n - 1 ? curLane + 1 : curLane - 1;
      ls = [curLane, partner].sort((x, y) => x - y);
      if (o.s >= chord3Th) {
        const mid = Math.floor((ls[0] + ls[1]) / 2);
        if (!ls.includes(mid)) ls = [ls[0], mid, ls[1]];
      }
    }

    return { t: o.t, ls, d: sd, k: 0, h: false, ph: 0 };
  });

  return decorateChart(ev, d);
}

export function loadRecordedChart(songName, diffIndex) {
  const d = DIFFICULTIES[diffIndex];
  const n = d.n;
  const saved = store(getRecordedChartKey(songName, diffIndex));
  if (!saved) return null;

  const ev = saved
    .map((r) => {
      const ls = [];
      for (let l = 0; l < 5; l++) {
        if ((r[1] >> l) & 1) {
          const m = l % n;
          if (!ls.includes(m)) ls.push(m);
        }
      }
      ls.sort((a, b) => a - b);
      return { t: r[0], ls, d: r[2] || 0, k: 0, h: false, ph: 0 };
    })
    .filter((e) => e.ls.length > 0);

  return decorateChart(ev, d);
}

export function makeChart(rawBeats, songName, diffIndex, useRecorded) {
  return (useRecorded && loadRecordedChart(songName, diffIndex)) || generateAutoChart(rawBeats, diffIndex);
}
