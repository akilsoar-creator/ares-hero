import { CHARS, DIFFICULTIES, GUITARS, KB, TIERS } from '../data/constants';
import { SONGS_BY_ID } from '../data/songs';
import {
  getRecordKey,
  getRecordedChartKey,
  getTotalStars,
  hasRecordedChart,
  isTierOpen,
  rateStars,
  store,
} from '../utils/storage';
import { audioEngine } from './audio';
import { makeChart } from './chart';
import { multOf, px } from './renderer';

const emptyStats = () => ({
  pf: 0,
  gd: 0,
  ok: 0,
  miss: 0,
  over: 0,
  hop: 0,
  ph: 0,
  pow: 0,
  es: 0,
  en: 0,
  sus: 0,
});

export function createPlayer(index, diffIndex, chart, kb) {
  const d = DIFFICULTIES[diffIndex];
  return {
    i: index,
    dn: diffIndex,
    d,
    n: d.n,
    ev: chart.ev,
    phs: chart.phs,
    kb,
    ci: 0,
    vi: 0,
    score: 0,
    combo: 0,
    best: 0,
    hits: 0,
    life: 60,
    power: 0,
    act: false,
    out: false,
    held: [0, 0, 0, 0, 0],
    wh: 0,
    wk: 0,
    wg: 0,
    whOn: false,
    sus: [],
    fx: [],
    pt: [],
    bolts: [],
    boltT: 0,
    btn: [0, 0, 0, 0, 0],
    cred: 0,
    done: 0,
    msg: '',
    msgT: 0,
    msgBad: false,
    hurt: 0,
    lastHopT: -9,
    lastGoodT: 0,
    starT: 0,
    powT: 0,
    errs: [],
    st: emptyStats(),
    geo: null,
  };
}

export class GameSession {
  constructor({
    mode,
    songName,
    rawBeats,
    dur,
    selectedDiffs,
    lastRecDiff,
    rec,
    useRecorded,
    prac,
    settings,
    career,
    gamepadId,
    onFinish,
    onPauseChange,
  }) {
    this.audio = audioEngine;
    this.mode = mode;
    this.songName = songName;
    this.rawBeats = rawBeats;
    this.dur = dur;
    this.selectedDiffs = selectedDiffs;
    this.lastRecDiff = lastRecDiff;
    this.rec = !!rec;
    this.useRecorded = useRecorded;
    this.settings = settings;
    this.career = career;
    this.gamepadId = gamepadId || '';
    this.onFinish = onFinish;
    this.onPauseChange = onPauseChange;
    this.status = 'play';
    this.crowd = { mood: 0.6, cheer: 0, boo: 0, bt: 0 };
    this.recEv = [];
    this.recHold = {};
    this.finished = false;

    this.audio.crowdCallbacks = {
      onCheer: (val) => {
        this.crowd.cheer = Math.max(this.crowd.cheer, val);
      },
      onBoo: (len) => {
        this.crowd.boo = 1;
        this.crowd.bt = performance.now() + len * 1000;
      },
    };

    const duo = mode === 'duo' && !this.rec;
    const diffs = duo ? [selectedDiffs[0], selectedDiffs[1]] : [this.rec ? lastRecDiff : selectedDiffs[0]];
    const allowRec = mode === 'online' || mode === 'career' ? false : useRecorded;
    this.players = diffs.map((dn, i) =>
      createPlayer(
        i,
        dn,
        this.rec ? { ev: [], phs: [null] } : makeChart(rawBeats, songName, dn, allowRec),
        duo ? (i ? KB.d2 : KB.d1) : KB.solo
      )
    );

    const rate = mode === 'practice' ? prac.rate : 1;
    let A = 0;
    let B = null;
    if (mode === 'practice') {
      const s = prac.sec;
      A = s ? (s - 1) * 30 : 0;
      B = s ? Math.min(dur, s * 30) : null;
      if (B != null && B - A < 5) B = null;
    }
    this.prac = { rate, sec: prac.sec, A, B, loops: 0 };

    if (A > 0) this.resetRun(A);
    this.audio.start(A, 2, rate, () => {
      if (this.status === 'play') {
        this.finish(this.rec ? 'Gravação concluída' : 'Fim do show', false);
      }
    });
  }

  noFail(p) {
    return this.rec || this.mode === 'practice' || p.dn === 0;
  }

  say(p, text, bad = false) {
    p.msg = text;
    p.msgT = performance.now();
    p.msgBad = !!bad;
  }

  fretsOK(p, e) {
    let hi = -1;
    for (let l = 0; l < p.n; l++) if (p.held[l] > 0) hi = l;
    for (const l of e.ls) if (!(p.held[l] > 0)) return false;
    return hi === e.ls[e.ls.length - 1];
  }

  spark(p, l, count, big) {
    const G = p.geo;
    if (!G) return;
    const x = px(G, l, 1);
    for (let i = 0; i < count; i++) {
      p.pt.push({
        x: x + (Math.random() - 0.5) * G.lw * 0.5,
        y: G.hy,
        vx: (Math.random() - 0.5) * (big ? 150 : 90),
        vy: -(70 + Math.random() * (big ? 260 : 170)),
        l: 0.45 + Math.random() * 0.45,
        m: 0.9,
        r: ((5 + Math.random() * 9) * G.lw) / 110,
      });
    }
  }

  boom(p, l, k) {
    const ms = performance.now();
    p.fx.push({ l, k, t: ms });
    p.btn[l] = ms;
    this.spark(p, l, k === 2 ? 18 : 10, k === 2);
  }

  fail(p, loss, text) {
    const before = p.life;
    p.combo = 0;
    p.hurt = performance.now();
    this.say(p, text, true);
    this.audio.sfxErr();
    this.audio.muffle(true, this.rec);
    if (this.noFail(p)) {
      if (p.dn === 0) p.life = Math.max(5, p.life - loss);
      return;
    }
    p.life = Math.max(0, p.life - loss);
    if (before >= 25 && p.life < 25) this.audio.boo(2);
    if (p.life <= 0) {
      p.out = true;
      p.sus.forEach((e) => (e.hold = false));
      p.sus = [];
      this.say(p, 'Caiu do palco', true);
    }
  }

  missEv(p, e) {
    e.k = 2;
    e.hold = false;
    p.st.miss++;
    p.done++;
    if (e.ph) p.phs[e.ph].ok = false;
    p.fx.push({ l: e.ls[0], k: 0, t: performance.now() });
    this.fail(p, p.d.lose, 'Errou');
  }

  over(p) {
    p.st.over++;
    if (p.d.over) {
      this.fail(p, Math.ceil(p.d.lose / 2), 'Errou');
    } else {
      this.say(p, 'Sem nota', true);
      this.audio.sfxErr(0.35);
    }
  }

  hit(p, e, t, hop = false) {
    e.k = 1;
    const er = t - e.t;
    const ae = Math.abs(er);
    const gr = ae < 0.05 ? 2 : ae < 0.09 ? 1 : 0;
    p.errs.push(er);
    if (!hop) {
      p.st.es += er;
      p.st.en++;
    } else {
      p.st.hop++;
    }
    p.st[['ok', 'gd', 'pf'][gr]]++;
    p.cred += [0.55, 0.8, 1][gr];
    p.done++;
    p.hits++;
    p.combo++;
    if (p.combo > p.best) p.best = p.combo;
    p.life = Math.min(100, p.life + 2);
    p.lastGoodT = performance.now();
    p.score += [40, 70, 100][gr] * e.ls.length * multOf(p);
    for (const l of e.ls) this.boom(p, l, gr === 2 ? 2 : 1);
    this.say(p, hop ? 'Ligada!' : ['Ok', 'Boa', 'Perfeito'][gr]);
    if (e.d) {
      e.hold = true;
      p.sus.push(e);
    }
    this.audio.muffle(false, this.rec);
    if (navigator.vibrate) navigator.vibrate(12);

    if (e.ph) {
      const h = p.phs[e.ph];
      h.n++;
      if (h.n >= h.size && h.ok) {
        p.power = Math.min(100, p.power + 25);
        p.st.ph++;
        this.say(p, 'Estrelas!');
        p.starT = performance.now();
        this.audio.applause(1.6, 0.45, true);
      }
    }
    if (p.combo === 10 || p.combo % 25 === 0) {
      this.audio.applause(1.2, 0.3);
    }
  }

  strum(p) {
    if (this.status !== 'play' || p.out || this.rec || !this.settings.strumOn) return;
    const t = this.audio.now();
    const w = p.d.win;
    let f = null;
    for (let i = p.ci; i < p.ev.length && p.ev[i].t <= t + w; i++) {
      const e = p.ev[i];
      if (e.k || Math.abs(e.t - t) > w) continue;
      if (this.fretsOK(p, e)) {
        f = e;
        break;
      }
    }
    if (f) {
      for (let i = p.ci; p.ev[i] !== f; i++) {
        const e = p.ev[i];
        if (!e.k) this.missEv(p, e);
      }
      this.hit(p, f, t, false);
      return;
    }
    if (performance.now() - p.lastHopT < 110) return;
    this.over(p);
  }

  tryHopo(p) {
    const t = this.audio.now();
    const e = p.ev[p.ci];
    const pr = p.ev[p.ci - 1];
    if (!e || e.k || !e.h || p.combo < 1 || !pr || pr.k !== 1 || Math.abs(e.t - t) > p.d.win * 0.9 || !this.fretsOK(p, e)) {
      return;
    }
    p.lastHopT = performance.now();
    this.hit(p, e, t, true);
  }

  directHit(p, l) {
    const t = this.audio.now();
    const w = p.d.win;
    let f = null;
    for (let i = p.ci; i < p.ev.length && p.ev[i].t <= t + w; i++) {
      const e = p.ev[i];
      if (!e.k && e.ls.includes(l) && !(e.got && e.got.includes(l)) && Math.abs(e.t - t) <= w) {
        f = e;
        break;
      }
    }
    if (!f) {
      if (performance.now() - p.lastGoodT < 90) return;
      this.over(p);
      return;
    }
    f.got = f.got || [];
    f.got.push(l);
    if (f.got.length >= f.ls.length) this.hit(p, f, t, false);
    else this.spark(p, l, 6, false);
  }

  fretDown(p, l, direct = false) {
    if (this.status !== 'play' || l >= p.n) return;
    p.held[l]++;
    p.btn[l] = performance.now();
    if (this.rec) {
      this.recDown(l);
      return;
    }
    if (p.out) return;
    if (direct || !this.settings.strumOn) this.directHit(p, l);
    else this.tryHopo(p);
  }

  fretUp(p, l) {
    p.held[l] = Math.max(0, p.held[l] - 1);
    if (this.status !== 'play') return;
    if (this.rec) {
      this.recUp(l);
      return;
    }
    if (!p.out && this.settings.strumOn) this.tryHopo(p);
  }

  usePower(p) {
    if (this.status !== 'play' || this.rec || p.out || p.act || p.power < 50) return;
    p.act = true;
    p.st.pow++;
    p.powT = performance.now();
    this.say(p, 'Poder!');
    this.audio.applause(2.4, 0.6, true);
    for (let l = 0; l < p.n; l++) this.spark(p, l, 22, true);
  }

  recDown(l) {
    const t = this.audio.now();
    const last = this.recEv[this.recEv.length - 1];
    let e;
    if (last && t - last.t < 0.05 && !last.ls.includes(l)) {
      e = last;
      e.ls.push(l);
      e.ls.sort((a, b) => a - b);
    } else {
      e = { t: Math.round(t * 1000) / 1000, ls: [l], d: 0 };
      this.recEv.push(e);
    }
    this.recHold[l] = { e, t };
    const p = this.players[0];
    p.fx.push({ l, k: 2, t: performance.now() });
    this.spark(p, l, 10, false);
  }

  recUp(l) {
    const h = this.recHold[l];
    if (!h) return;
    const d = this.audio.now() - h.t;
    if (d > 0.3) h.e.d = Math.max(h.e.d, Math.round((d - 0.05) * 1000) / 1000);
    delete this.recHold[l];
  }

  resetRun(startPos) {
    for (const p of this.players) {
      for (const e of p.ev) {
        e.k = e.t < startPos - 0.3 ? 3 : 0;
        e.hold = false;
        e.got = null;
      }
      p.phs.forEach((h) => {
        if (h) {
          h.n = 0;
          h.ok = true;
        }
      });
      p.ci = 0;
      p.vi = 0;
      p.sus = [];
      p.score = p.combo = p.best = p.hits = p.power = 0;
      p.act = false;
      p.life = 60;
      p.cred = p.done = 0;
      p.errs = [];
      p.st = emptyStats();
      p.out = false;
    }
  }

  loopBack() {
    this.prac.loops++;
    this.resetRun(this.prac.A);
    this.audio.start(this.prac.A, 1.2, this.prac.rate, () => {
      if (this.status === 'play') this.finish('Fim do show', false);
    });
    this.players.forEach((p) => this.say(p, 'Repetição ' + (this.prac.loops + 1)));
  }

  markPracticeStart() {
    if (this.mode !== 'practice' || this.rec) return;
    this.prac.A = Math.max(0, this.audio.now());
    this.say(this.players[0], 'Início marcado');
  }

  markPracticeEnd() {
    if (this.mode !== 'practice' || this.rec) return;
    const t = this.audio.now();
    if (t > this.prac.A + 3) {
      this.prac.B = t;
      this.say(this.players[0], 'Fim marcado');
    }
  }

  clearPracticeLoop() {
    if (this.mode !== 'practice' || this.rec) return;
    this.prac.A = 0;
    this.prac.B = null;
    this.say(this.players[0], 'Trecho limpo');
  }

  togglePause() {
    if (this.status === 'play') {
      this.status = 'pause';
      this.audio.pause();
      this.onPauseChange?.(true);
    } else if (this.status === 'pause') {
      this.status = 'play';
      this.audio.unpause();
      this.onPauseChange?.(false);
    }
  }

  update(dt) {
    if (this.finished) return;
    this.players.forEach((p) => {
      p.wh = p.wk ? 1 : p.wg || 0;
    });
    this.audio.tick(this.status === 'play');
    if (this.status !== 'play') return;

    const t = this.audio.now();
    if (!this.rec) {
      for (const p of this.players) {
        if (p.out) continue;
        const w = p.d.win;
        const ev = p.ev;
        for (let i = p.ci; i < ev.length; i++) {
          const e = ev[i];
          if (e.t > t) break;
          if (!e.k && t - e.t > w) {
            this.missEv(p, e);
            if (p.out) break;
          }
        }
        while (p.ci < ev.length && ev[p.ci].k) p.ci++;
        p.whOn = false;

        for (let i = p.sus.length - 1; i >= 0; i--) {
          const e = p.sus[i];
          if (t >= e.t + e.d) {
            e.hold = false;
            p.sus.splice(i, 1);
            continue;
          }
          if (e.ls.every((l) => p.held[l] > 0)) {
            const pts = 28 * dt * e.ls.length * multOf(p);
            p.score += pts;
            p.st.sus += pts;
            if (p.wh > 0.3) {
              p.whOn = true;
              if (e.ph) p.power = Math.min(100, p.power + 7 * dt);
            }
            for (const l of e.ls) {
              if (Math.random() < dt * 40) this.spark(p, l, 1, false);
            }
          } else {
            e.hold = false;
            p.sus.splice(i, 1);
          }
        }

        if (p.act) {
          p.power -= dt * 6;
          if (p.power <= 0) {
            p.power = 0;
            p.act = false;
          }
        }
        if (p.life > 30 && p.combo > 0 && Math.random() < dt * 0.02) {
          p.life = Math.min(100, p.life + 0.1);
        }
      }
    }

    this.audio.setWhammy(this.players.some((p) => p.whOn));

    if (!this.rec && this.players.every((p) => p.out)) {
      this.finish('Você caiu do palco', true);
      return;
    }

    if (this.mode === 'practice' && !this.rec && this.prac.B != null && t >= this.prac.B) {
      this.loopBack();
    }
  }

  starsOf(p) {
    const tot = p.ev.filter((e) => e.k !== 3).length || 1;
    return p.out ? 1 : rateStars(p.cred / tot);
  }

  finish(title, failed = false, skipFinale = false) {
    if (this.finished) return;
    this.finished = true;
    this.status = 'done';
    this.audio.stop();
    this.audio.muffle(false, false);
    this.players.forEach((p) => p.held.fill(0));

    if (this.rec) {
      const out = this.recEv
        .filter((e) => e.t > 0)
        .map((e) => [e.t, e.ls.reduce((m, l) => m | (1 << l), 0), e.d]);
      let saved = false;
      let message;
      if (out.length >= 5) {
        store(getRecordedChartKey(this.songName, this.lastRecDiff), out);
        saved = true;
        message = `Mapa gravado: ${out.length} notas em ${DIFFICULTIES[this.lastRecDiff].nm}. Quando você tocar esta música nessa dificuldade, o jogo usa o seu mapa (dá para alternar entre Gravado e Automático antes de tocar).`;
      } else {
        message = 'Poucas notas gravadas (mínimo 5). O mapa anterior foi mantido.';
      }
      this.onFinish?.({
        isRecording: true,
        title,
        message,
        saved,
      });
      return;
    }

    const updatedCareer = { stars: { ...(this.career?.stars || {}) } };
    const beforeStars = getTotalStars(this.career);
    const beforeTiers = TIERS.map((_, i) => isTierOpen(i, this.career));

    let finalTitle = title;
    let bestScore = -1;
    let bestIdx = 0;
    const scores = [];

    const cards = this.players.map((p, j) => {
      const s = this.starsOf(p);
      const tot = p.ev.filter((e) => e.k !== 3).length || 1;
      const recKey = getRecordKey(p.dn, this.songName);
      const oldRec = store(recKey) || 0;
      const sco = Math.round(p.score);
      const isNew = sco > oldRec && this.mode !== 'practice';
      if (isNew) store(recKey, sco);

      scores.push(sco);
      if (sco > bestScore) {
        bestScore = sco;
        bestIdx = j;
      }

      const avg = p.st.en ? (p.st.es / p.st.en) * 1000 : 0;
      const bins = new Array(13).fill(0);
      for (const er of p.errs) {
        const b = Math.max(0, Math.min(12, Math.round(er / 0.025) + 6));
        bins[b]++;
      }
      const maxBin = Math.max(1, ...bins);
      const fc = p.st.miss === 0 && p.st.over === 0 && p.hits > 0;
      const tip =
        p.st.en >= 15 && Math.abs(avg) > 25
          ? `Você tende a acertar ${avg > 0 ? 'tarde' : 'cedo'} (${Math.round(Math.abs(avg))} ms). Tente a calibração guiada em Config.`
          : '';

      if (this.mode === 'career' && j === 0 && !p.out && !skipFinale) {
        updatedCareer.stars[this.songName] = Math.max(updatedCareer.stars[this.songName] || 0, s);
        store('car', updatedCareer);
      }

      if (this.players.length === 1 && p.out) finalTitle = 'Você caiu do palco';

      return {
        playerNum: j + 1,
        multi: this.players.length > 1,
        statusLabel: p.out ? 'Reprovado' : fc ? 'Combo total!' : 'Resultado',
        stars: s,
        score: sco,
        isNewRecord: isNew,
        accuracyPct: Math.round((p.hits / tot) * 100),
        hits: p.hits,
        totalNotes: tot,
        pf: p.st.pf,
        gd: p.st.gd,
        ok: p.st.ok,
        miss: p.st.miss,
        over: p.st.over,
        bestCombo: p.best,
        hop: p.st.hop,
        phrasesHit: p.st.ph,
        phrasesTotal: Math.max(0, p.phs.length - 1),
        powersUsed: p.st.pow,
        sustainPts: Math.round(p.st.sus),
        timingAvg: p.st.en ? `${avg > 0 ? '+' : ''}${Math.round(avg)} ms` : '–',
        diffName: DIFFICULTIES[p.dn].nm,
        mapType: this.useRecorded && hasRecordedChart(this.songName, p.dn) ? 'Gravado' : 'Automático',
        record: Math.max(oldRec, sco),
        bins: bins.map((v) => Math.round((v / maxBin) * 100)),
        tip,
      };
    });

    const winnerText =
      this.players.length > 1 ? (scores[0] === scores[1] ? 'Empate!' : `Vence o Jogador ${bestIdx + 1}!`) : '';

    const unlocks = [];
    if (this.mode === 'career') {
      const afterStars = getTotalStars(updatedCareer);
      TIERS.forEach((t, i) => {
        if (!beforeTiers[i] && isTierOpen(i, updatedCareer)) unlocks.push('etapa ' + t.n);
      });
      CHARS.forEach((c) => {
        if (c.req > beforeStars && c.req <= afterStars) unlocks.push('personagem ' + c.n);
      });
      GUITARS.forEach((c) => {
        if (c.req > beforeStars && c.req <= afterStars) unlocks.push('guitarra ' + c.n);
      });
    }

    let nextCareerSongId = null;
    if (this.mode === 'career') {
      const flat = TIERS.flatMap((t, i) => t.s.map((id) => ({ id, i })));
      const k = flat.findIndex((x) => SONGS_BY_ID[x.id] && SONGS_BY_ID[x.id].name === this.songName);
      if (k >= 0 && flat[k + 1] && isTierOpen(flat[k + 1].i, updatedCareer)) {
        nextCareerSongId = flat[k + 1].id;
      }
    }

    const bestStars = Math.max(...cards.map((c) => c.stars));
    const anyFailed = failed || this.players.every((p) => p.out);
    const finaleType = !anyFailed && bestStars >= 3 ? 'win' : 'boo';

    // Coin rewards for finished songs (not Practice, not Online which pays via 1v1 server, not early quit)
    let coinsEarned = 0;
    if (!skipFinale && this.mode !== 'practice' && this.mode !== 'online') {
      const p0 = this.players[0];
      const baseByStars = anyFailed ? 15 : [0, 35, 70, 130, 220, 340][cards[0].stars] || 35;
      const diffMult = [1, 1.25, 1.6, 2.0][p0.dn] || 1;
      const fcBonus = !anyFailed && p0.st.miss === 0 && p0.st.over === 0 && p0.hits > 0 ? 150 : 0;
      const firstCareerBonus =
        this.mode === 'career' && !anyFailed && !(this.career?.stars?.[this.songName] >= 1) ? 100 : 0;
      coinsEarned = Math.round(baseByStars * diffMult) + fcBonus + firstCareerBonus;
    }

    if (skipFinale && this.mode !== 'online') {
      if (!anyFailed) {
        if (bestStars >= 4) this.audio.applause(3.5, 0.6, true);
        else if (bestStars === 3) this.audio.applause(2.6, 0.4);
        else this.audio.boo(2.2);
      } else {
        this.audio.boo(2.6);
      }
    }

    this.onFinish?.({
      isRecording: false,
      isOnline: this.mode === 'online',
      forfeit: this.mode === 'online' && !!skipFinale && !failed,
      skipFinale: skipFinale || this.mode === 'online',
      finaleType,
      bestStars,
      failed: anyFailed,
      playerCount: this.players.length,
      coinsEarned,
      title: finalTitle,
      cards,
      winnerText,
      unlocks,
      nextCareerSongId,
      updatedCareer: this.mode === 'career' ? updatedCareer : null,
    });
  }

  destroy() {
    this.finished = true;
    this.audio.stop();
    this.audio.muffle(false, false);
  }
}
