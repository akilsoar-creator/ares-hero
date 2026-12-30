import { BASSES, CHARS, COL, DIFFICULTIES, GUITARS, OUTDOOR_SCENES } from '../data/constants';
import { formatTime, keyLabel, rateStars } from '../utils/storage';
import { drawBassArt } from './bassArt';
import { getEffectiveMap, getGamepadType } from './gamepad';
import { drawGuitarArt } from './guitarArt';
import { drawHighwayInstrumentFx, drawInstrumentStageFx, getInstrumentFx } from './instrumentFx';
import { drawSceneBackdrop, drawSceneLive } from './scenes';

export function getPlayerInstrument(lookEntry) {
  if (lookEntry && lookEntry.bass != null && BASSES[lookEntry.bass]) {
    return BASSES[lookEntry.bass];
  }
  return GUITARS[lookEntry?.g || 0] || GUITARS[0];
}

const INK = '#08040f';

export const px = (G, l, s) => G.cx + (l - G.n / 2 + 0.5) * G.lw * s;

export const Pf = (G, p) => {
  const s = 1 / Math.max(0.45, 1 + (1 - p) * 2.2);
  return { s, y: G.top + ((G.hy - G.top) * (s - 0.3125)) / 0.6875 };
};

export function multOf(p) {
  return Math.min(4, 1 + Math.floor(p.combo / 10)) * (p.act ? 2 : 1);
}

export function liveStarsOf(p) {
  return p.done < 6 ? 0 : rateStars(p.cred / p.done);
}

export class GameRenderer {
  constructor() {
    this.bass = 0;
    this.bassAvg = 0;
    this.beat = 0;
    this.bgCanvas = document.createElement('canvas');
    this.bgKey = '';
    this.crowdPeople = null;
  }

  updateBeat(audioEngine, players, crowd, ms, dt) {
    const b = audioEngine.getBassEnergy();
    this.bassAvg += (b - this.bassAvg) * Math.min(1, dt * 3);
    const pulse = Math.min(1, Math.max(0, b - this.bassAvg * 1.02) * 4);
    this.beat = Math.max(pulse, this.beat - dt * 3);
    if (b < 0.01) {
      this.beat = Math.max(this.beat, Math.pow(Math.max(0, Math.sin(ms / 240)), 10) * 0.6);
    }
    this.bass = b;

    const avg = players.length
      ? players.reduce((a, p) => a + (p.out ? 0 : p.life), 0) / players.length / 100
      : 0.6;
    crowd.cheer = Math.max(0, crowd.cheer - dt * 0.5);
    if (ms > crowd.bt) crowd.boo = Math.max(0, crowd.boo - dt * 0.5);
    const tg = Math.max(0, Math.min(1, avg * 1.2 - 0.12 + crowd.cheer * 0.5 - crowd.boo * 0.7));
    crowd.mood += (tg - crowd.mood) * Math.min(1, dt * 2);
  }

  rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
    g.fill();
  }

  oval(g, x, y, r, col) {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2);
    g.fill();
  }

  line(g, a, b, c, d, col, w) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }

  circ(g, x, y, r, col) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  box(g, x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }

  vg(g, a, b, c1, c2) {
    const q = g.createLinearGradient(0, a, 0, b);
    q.addColorStop(0, c1);
    q.addColorStop(1, c2);
    return q;
  }

  glow(g, x, y, r, c, a) {
    g.globalAlpha = a;
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, c);
    q.addColorStop(1, c + '00');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }

  neon(g, text, x, y, size, c) {
    g.font = `italic 900 ${size}px Impact,sans-serif`;
    g.textAlign = 'center';
    g.shadowColor = c;
    g.shadowBlur = 18;
    g.fillStyle = c;
    g.fillText(text, x, y);
    g.fillText(text, x, y);
    g.shadowBlur = 0;
    g.fillStyle = '#fff';
    g.globalAlpha = 0.6;
    g.fillText(text, x, y);
    g.globalAlpha = 1;
  }

  starPath(g, x, y, r, col) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const q = i % 2 ? r * 0.5 : r;
      const px0 = x + Math.cos(a) * q;
      const py0 = y + Math.sin(a) * q * 0.7;
      if (i === 0) g.moveTo(px0, py0);
      else g.lineTo(px0, py0);
    }
    g.closePath();
    g.fill();
  }

  poly(g, p, fill, w = 2) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (w) {
      g.strokeStyle = INK;
      g.lineWidth = w;
      g.lineJoin = 'round';
      g.stroke();
    }
  }

  limb(g, p, col, w) {
    g.lineCap = g.lineJoin = 'round';
    for (const [c, l] of [
      [INK, w + 3.5],
      [col, w],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = l;
      g.beginPath();
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
    }
  }

  hand(g, x, y, a, skin) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    this.poly(g, [-4, -4, 4, -4.5, 7, -1, 6, 4, -3, 4.5], skin, 1.6);
    this.limb(g, [0, -3, 3, -6.5], skin, 2.4);
    g.restore();
  }

  drawGuitar(g, gt, ms = 0) {
    if (gt && typeof gt.bsh === 'number') {
      drawBassArt(g, gt, ms);
    } else {
      drawGuitarArt(g, gt, ms);
    }
  }

  head(g, c, ms, ph, open, hy, expr = 'normal', wind = 0) {
    const windBlow = wind ? 6.5 + Math.sin(ms / 310 + ph) * 4.5 + Math.sin(ms / 130 + ph * 2) * 2.5 : 0;
    const sw = Math.sin(ms / 240 + ph) * 4 + this.beat * 5 + windBlow;
    const tipWind = wind ? 2.5 + Math.sin(ms / 210 + ph) * 2.2 : 0;
    const blinkCycle = (ms / 1000 + ph * 1.37) % 3.6;
    const blinking = blinkCycle > 3.47;

    g.fillStyle = c.hair;
    if (c.hs === 1) {
      this.poly(
        g,
        [-13, hy - 10, 13, hy - 10, 17 + sw, hy + 14, 20 + sw * 1.25, hy + 34, 10 + sw * 0.4, hy + 24, 6, hy + 8, -8, hy + 8, -11 + sw * 0.3, hy + 26, -22 + sw * 0.9, hy + 35, -17 + sw * 0.7, hy + 12],
        c.hair
      );
    }
    if (c.hs === 3) {
      g.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * 6.283;
        const b = ((i - 0.5) / 12) * 6.283;
        const wx = tipWind * 0.4;
        if (i) {
          g.quadraticCurveTo(Math.cos(b) * 26 + wx, hy - 4 + Math.sin(b) * 24, Math.cos(a) * 20 + wx * 0.5, hy - 4 + Math.sin(a) * 19);
        } else {
          g.moveTo(20 + wx * 0.5, hy - 4);
        }
      }
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.stroke();
    }
    this.limb(g, [0, hy + 10, 0, hy + 17], c.skin, 8);
    this.poly(g, [-10, hy - 8, -7, hy - 13, 7, hy - 13, 10, hy - 8, 10, hy + 3, 5, hy + 11, 0, hy + 13, -5, hy + 11, -10, hy + 3], c.skin);

    if (expr === 'win') {
      // Joyful laughing eyes (^ ^) and huge celebratory smile
      for (const s of [-1, 1]) {
        g.strokeStyle = INK;
        g.lineWidth = 2.2;
        g.beginPath();
        g.arc(s * 4.5, hy - 0.5, 3, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
        this.line(g, s * 1.8, hy - 6, s * 7.8, hy - 7.5, INK, 1.8);
      }
      this.line(g, 0, hy, 1.5, hy + 3.5, '#0004', 1.3);
      this.poly(g, [-5.5, hy + 5, 5.5, hy + 5, 3.8, hy + 10.5, -3.8, hy + 10.5], '#4a0d1c', 1.4);
      this.line(g, -4.5, hy + 6, 4.5, hy + 6, '#fff', 1.8);
    } else if (expr === 'wince') {
      // Squeezed embarrassed eyes (> <), frown, and sweatdrop
      this.line(g, -7.2, hy - 3.5, -2.5, hy - 1, INK, 2);
      this.line(g, -7.2, hy + 1.2, -2.5, hy - 1, INK, 2);
      this.line(g, 7.2, hy - 3.5, 2.5, hy - 1, INK, 2);
      this.line(g, 7.2, hy + 1.2, 2.5, hy - 1, INK, 2);
      g.strokeStyle = INK;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(0, hy + 10, 4.2, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
      // Cartoon sweatdrop
      g.fillStyle = '#5ee6ff';
      g.beginPath();
      g.moveTo(9, hy - 10);
      g.quadraticCurveTo(13, hy - 4, 9, hy - 2);
      g.quadraticCurveTo(5, hy - 4, 9, hy - 10);
      g.fill();
    } else if (expr === 'miss') {
      // Quick live-show wince / glance down when player misses a note
      for (const s of [-1, 1]) {
        this.poly(g, [s * 2, hy - 1.5, s * 7, hy - 2, s * 6.5, hy + 1.5, s * 2.5, hy + 1.5], '#fff', 0);
        g.fillStyle = INK;
        g.fillRect(s * 4 - 0.5, hy - 0.5, 2.3, 2.2);
        this.line(g, s * 1.6, hy - 5.2, s * 7.8, hy - 3.6, INK, 1.8);
      }
      this.line(g, -3.5, hy + 8.5, 3.5, hy + 7.2, INK, 1.8);
      g.fillStyle = '#5ee6ff';
      g.beginPath();
      g.moveTo(9.5, hy - 9);
      g.quadraticCurveTo(12.5, hy - 4.5, 9.5, hy - 2.5);
      g.quadraticCurveTo(6.5, hy - 4.5, 9.5, hy - 9);
      g.fill();
    } else if (expr === 'sad') {
      // Droopy sad eyes and downturned mouth
      for (const s of [-1, 1]) {
        this.poly(g, [s * 2, hy - 1.5, s * 7, hy - 1.5, s * 6.5, hy + 1.5, s * 2.5, hy + 1.5], '#fff', 0);
        g.fillStyle = INK;
        g.fillRect(s * 4 - 1, hy - 1, 2.2, 2.4);
        this.line(g, s * 1.8, hy - 5.5, s * 7.8, hy - 3.2, INK, 1.8);
      }
      g.strokeStyle = INK;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(0, hy + 10.5, 4.5, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    } else if (expr === 'hype') {
      // Pumped-up rockstar intensity: confident eyes + wide rock grin!
      for (const s of [-1, 1]) {
        if (blinking) {
          this.line(g, s * 2, hy - 0.5, s * 7, hy - 0.5, INK, 2);
        } else {
          this.poly(g, [s * 2, hy - 2.2, s * 7.2, hy - 3.4, s * 6.8, hy + 1, s * 2.3, hy + 1], '#fff', 0);
          g.fillStyle = INK;
          g.fillRect(s * 4 - 1, hy - 2.4, 2.5, 3);
          g.fillStyle = '#fff';
          g.fillRect(s * 4 - 0.2, hy - 2, 0.9, 0.9);
        }
        this.line(g, s * 1.5, hy - 4.2, s * 8.2, hy - 7.4, INK, 2);
      }
      this.line(g, 0, hy, 1.5, hy + 3.8, '#0004', 1.4);
      const mOpen = Math.max(3.5, open);
      this.poly(g, [-5, hy + 5.2, 5, hy + 5.2, 3.4, hy + 6.5 + mOpen, -3.4, hy + 6.5 + mOpen], '#4a0d1c', 1.4);
      this.line(g, -4.2, hy + 6.1, 4.2, hy + 6.1, '#fff', 1.7);
    } else {
      for (const s of [-1, 1]) {
        if (blinking) {
          this.line(g, s * 2, hy - 0.5, s * 7, hy - 0.5, INK, 1.9);
        } else {
          this.poly(g, [s * 2, hy - 2, s * 7, hy - 3, s * 6.5, hy + 1, s * 2.5, hy + 1], '#fff', 0);
          g.fillStyle = INK;
          const glance = Math.sin(ms / 1800 + ph) * 0.7;
          g.fillRect(s * 4 - 1 + glance, hy - 2.4, 2.4, 3);
        }
        this.line(g, s * 1.5, hy - 4.5, s * 8, hy - 6.5, INK, 1.8);
      }
      this.line(g, 0, hy, 1.5, hy + 4, '#0004', 1.4);
      if (open) {
        this.poly(g, [-4, hy + 6, 4, hy + 6, 2.5, hy + 7 + open, -2.5, hy + 7 + open], '#4a0d1c', 1.4);
      } else {
        this.line(g, -3.5, hy + 7.5, 3.5, hy + 7, INK, 1.6);
      }
    }

    if (c.hs === 0) {
      this.poly(
        g,
        [-12, hy + 1, -18 + tipWind * 0.6, hy - 9, -12, hy - 10, -17 + tipWind, hy - 21, -7, hy - 17, -5 + tipWind * 1.3, hy - 28, 2 + tipWind * 0.5, hy - 18, 10 + tipWind * 1.2, hy - 27, 10, hy - 15, 19 + tipWind, hy - 18, 13, hy - 8, 15, hy + 1, 9, hy - 7, 3, hy - 10, -1, hy - 5, -4, hy - 10, -9, hy - 6],
        c.hair
      );
    } else if (c.hs === 1) {
      this.poly(g, [-12, hy + 6, -13, hy - 10, -6, hy - 17, 6, hy - 17, 13, hy - 10, 12, hy + 6, 9, hy - 7, -2, hy - 9, -9, hy - 3], c.hair);
    } else if (c.hs === 2) {
      this.poly(g, [-4, hy - 11, -8 + tipWind * 0.8, hy - 24, -2, hy - 21, -1 + tipWind * 1.5, hy - 33, 4 + tipWind * 0.6, hy - 23, 9 + tipWind * 1.3, hy - 29, 7, hy - 17, 9, hy - 12, 3, hy - 9], c.hair);
    } else {
      this.poly(g, [-11, hy - 6, -8, hy - 15, 0, hy - 17, 8, hy - 15, 11, hy - 6, 4, hy - 10, -4, hy - 9], c.hair);
    }
  }

  fig(g, x, y, u, c, gt, role, ms, o, crowdCheer = 0) {
    const ph = o.ph || 0;
    const pose = o.pose || 'play'; // 'play' | 'win' | 'boo'
    const hype = o.hype || 0;
    const missed = !!o.missed;
    const wind = o.wind || 0;
    const t = ms / (o.sp || 210) + ph;
    const bob = Math.sin(t);
    const groove = Math.sin(ms / 430 + ph);
    const hb = this.beat * (o.k ?? 1);
    const dir = o.dir || 1;
    const sit = role === 'drum';

    g.save();
    g.translate(x, y);
    g.scale(dir * u, u);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath();
    g.ellipse(0, 0, 32, 7, 0, 0, Math.PI * 2);
    g.fill();

    const jumpY =
      pose === 'win'
        ? Math.abs(Math.sin(ms / 185 + ph)) * (sit ? 10 : 18)
        : pose === 'boo'
          ? 0
          : o.pw
            ? Math.abs(Math.sin(ms / 145 + ph)) * 13
            : this.beat * (3 + hype * 5.5);
    g.translate(0, -jumpY);

    const dip = pose === 'boo' ? (sit ? 6 : 7) : sit ? 0 : hb * (5 + hype * 2.5) + bob * 1.4;
    const hipShift = pose === 'play' && !sit ? groove * (3 + hype * 2.5) : 0;

    for (const s of [-1, 1]) {
      const stomp =
        pose === 'play' && !sit && s === 1 && (hype > 0.65 || o.pw) && (role === 'gtr' || role === 'bass')
          ? Math.max(0, Math.sin(ms / 220 + ph * 2)) * 8
          : 0;
      const fx = s * (sit ? 14 : pose === 'win' ? 25 : pose === 'boo' ? 16 : 21 + hype * 2.5);
      const kx = s * (sit ? 19 : 15 + (pose === 'boo' ? -2 : hb * 3.5)) + hipShift * 0.5;
      const ky = sit ? -34 : -29 + dip * 0.4 - stomp * 0.5;
      this.limb(g, [s * 7 + hipShift * 0.8, sit ? -44 : -55 + dip, kx, ky, fx, -8 - stomp], '#171226', 10);
      this.poly(g, [fx - 6, -13 - stomp, fx + 5, -13 - stomp, fx + s * 3 + 8, -3 - stomp, fx + s * 3 + 8, 1 - stomp, fx - 7, 1 - stomp], '#0e0a16');
      this.line(g, fx - 6, -stomp, fx + s * 3 + 7, -stomp, c.acc, 1.8);
    }

    const shiverX = pose === 'boo' ? Math.sin(ms / 55 + ph) * 1.1 : hipShift + bob * 1.4;
    g.translate(shiverX, dip + (sit ? 8 : 0));

    // Natural waist lean / groove rock during live show!
    const waistLean =
      pose === 'play' && !sit
        ? groove * (0.045 + hype * 0.045) + (missed ? 0.08 : 0) - (hype > 0.55 ? this.beat * 0.065 : 0)
        : 0;
    if (waistLean) {
      g.translate(0, -54);
      g.rotate(waistLean);
      g.translate(0, 54);
    }

    // Torso (slightly slumped when booed)
    if (pose === 'boo') {
      this.poly(g, [-17, -89, -7, -94, 7, -94, 17, -89, 13, -70, 11, -54, -11, -54, -13, -70], c.cl);
    } else {
      this.poly(g, [-19, -93, -7, -99, 7, -99, 19, -93, 14, -72, 12, -54, -12, -54, -14, -72], c.cl);
    }
    this.poly(g, [-7, -94, 7, -94, 3, -68, -3, -68], c.acc, 0);
    for (const s of [-1, 1]) {
      this.poly(g, [s * 7, -95, s * 13, -91, s * 6, -76, s * 3, -82], c.cl, 1.5);
    }
    this.line(g, 16, -89, 12, -56, c.acc, 1.5);
    this.poly(g, [-12, -58, 12, -58, 12, -52, -12, -52], '#241a34');
    this.poly(g, [-3, -58, 3, -58, 3, -52, -3, -52], '#d8d8e8', 1);

    const sing = role === 'vox';
    const open = sing ? 2 + Math.abs(Math.sin(ms / 95 + ph)) * (3 + hype * 2) + this.beat * 3.5 : o.pw || hype > 0.7 ? 3.5 : 0;
    const expr =
      pose === 'win'
        ? 'win'
        : pose === 'boo'
          ? role === 'drum'
            ? 'sad'
            : 'wince'
          : missed && (role === 'gtr' || role === 'vox')
            ? 'miss'
            : hype > 0.55 || o.pw
              ? 'hype'
              : 'normal';

    const headTilt =
      pose === 'win'
        ? -0.14 + Math.sin(ms / 180 + ph) * 0.1
        : pose === 'boo'
          ? role === 'drum'
            ? 0.34
            : 0.22 + Math.sin(ms / 240 + ph) * 0.04
          : missed && role === 'gtr'
            ? 0.26
            : sing
              ? 0.08 + bob * 0.07 - hype * 0.06
              : hb * (0.22 + hype * 0.18) + bob * 0.09;

    const headY = pose === 'boo' ? (role === 'drum' ? -104 : -109) : -116 + hb * (2 + hype * 1.5);
    g.save();
    g.translate(0, pose === 'boo' ? -95 : -101);
    g.rotate(headTilt);
    g.translate(0, pose === 'boo' ? 95 : 101);
    this.head(g, c, ms, ph, open, headY, expr, wind);
    g.restore();

    const arm = (s, ex, ey, hx, hy, a) => {
      this.limb(g, [s * 16, pose === 'boo' ? -87 : -91, ex, ey], c.cl, 10);
      this.limb(g, [ex, ey, hx, hy], c.skin, 6.5);
      this.line(g, hx + (ex - hx) * 0.18, hy + (ey - hy) * 0.18, hx + (ex - hx) * 0.3, hy + (ey - hy) * 0.3, c.acc, 8);
      this.hand(g, hx, hy, a, c.skin);
    };

    if (pose === 'win') {
      // Celebratory poses for every band member!
      if ((role === 'gtr' || role === 'bass') && gt) {
        const wave = Math.sin(ms / 170 + ph);
        g.save();
        g.translate(18, -74 + wave * 3);
        g.rotate(-1.05 + wave * 0.1);
        if (role === 'bass' && typeof gt.bsh !== 'number') g.scale(1.15, 1);
        this.drawGuitar(g, gt, ms);
        drawInstrumentStageFx(g, gt, ms, this.beat, 1);
        g.restore();
        // Right arm gripping raised guitar neck skyward, left arm pumping victory fist
        arm(1, 28, -98, 42, -124 + wave * 4, -1.3);
        arm(-1, -30, -104, -30 + wave * 6, -138 - wave * 5, -1.6);
      } else if (sing) {
        const wave = Math.sin(ms / 150 + ph);
        this.limb(g, [28, 0, 28, -72, 24, -95], '#9a9ab0', 2.5);
        this.limb(g, [19, 0, 28, -7, 37, 0], '#9a9ab0', 2.5);
        // Both arms high in victory V, mic in right hand
        arm(1, 29, -104, 34 + wave * 5, -138, -1.3);
        this.poly(g, [31 + wave * 5, -147, 40 + wave * 5, -145, 38 + wave * 5, -136, 30 + wave * 5, -138], '#3a3a4a');
        arm(-1, -29, -104, -34 - wave * 5, -138, -1.8);
      } else if (sit) {
        const wave = Math.sin(ms / 140 + ph);
        g.fillStyle = '#3a1a55';
        g.beginPath();
        g.ellipse(0, -30, 25, 25, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = c.acc;
        g.lineWidth = 3;
        g.stroke();
        for (const [dx, dy, rx] of [
          [-31, -56, 15],
          [31, -56, 15],
          [-46, -96, 18],
          [48, -92, 18],
        ]) {
          this.line(g, dx, dy, dx * 1.1, -8, '#778', 2);
          g.fillStyle = rx > 16 ? '#e6b800' : '#d8d8e8';
          g.beginPath();
          g.ellipse(dx, dy, rx, rx > 16 ? 4 : 7, 0, 0, Math.PI * 2);
          g.fill();
        }
        // Standing/raising both drumsticks triumphantly overhead
        for (const s of [-1, 1]) {
          const hx = s * (30 + wave * 4);
          const hy = -134 + (s > 0 ? wave * 5 : -wave * 5);
          arm(s, s * 28, -104, hx, hy, s > 0 ? -1.2 : -1.9);
          this.line(g, hx, hy, hx + s * 14, hy - 22, '#f2d9a0', 2.8);
        }
      }
    } else if (pose === 'boo') {
      // Embarrassed / defeated poses when booed!
      if ((role === 'gtr' || role === 'bass') && gt) {
        // Guitar hanging sad & low on strap
        this.line(g, -12, -92, 4, -52, INK, 5);
        g.save();
        g.translate(4, -48);
        g.rotate(0.42);
        if (role === 'bass' && typeof gt.bsh !== 'number') g.scale(1.15, 1);
        this.drawGuitar(g, gt, ms);
        g.restore();
        if (role === 'gtr') {
          // Guitarist with HAND ON FOREHEAD (mão na testa / facepalm!)
          arm(1, 24, -82, 4, -116, -2.5);
          arm(-1, -24, -68, -19, -46, 1.3);
        } else {
          // Bassist slumped awkwardly
          arm(1, 23, -72, 14, -50, 0.8);
          arm(-1, -24, -74, -12, -106, -0.6);
        }
      } else if (sing) {
        // Mic stand tilted aside
        this.limb(g, [34, 0, 38, -68, 46, -94], '#9a9ab0', 2.5);
        this.limb(g, [25, 0, 34, -7, 43, 0], '#9a9ab0', 2.5);
        // Vocalist HIDING FACE with BOTH HANDS (escondendo o rosto!)
        arm(1, 23, -84, 5, -110, -2.4);
        arm(-1, -23, -84, -5, -110, -0.7);
      } else if (sit) {
        // Drum kit + tomato splat on the kick drum
        g.fillStyle = '#3a1a55';
        g.beginPath();
        g.ellipse(0, -30, 25, 25, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = c.acc;
        g.lineWidth = 3;
        g.stroke();
        // Little tomato splat on bass drum
        this.circ(g, -6, -32, 7, '#d91e2a');
        this.circ(g, -11, -36, 3.5, '#d91e2a');
        this.circ(g, 0, -27, 4, '#d91e2a');
        this.line(g, -6, -26, -6, -15, '#c21824', 2.5);
        for (const [dx, dy, rx] of [
          [-31, -56, 15],
          [31, -56, 15],
          [-46, -96, 18],
          [48, -92, 18],
        ]) {
          this.line(g, dx, dy, dx * 1.1, -8, '#778', 2);
          g.fillStyle = rx > 16 ? '#e6b800' : '#d8d8e8';
          g.beginPath();
          g.ellipse(dx, dy, rx, rx > 16 ? 4 : 7, 0, 0, Math.PI * 2);
          g.fill();
        }
        // Drummer slumped and dejected, drumsticks drooping downward
        for (const s of [-1, 1]) {
          const hx = s * 20;
          const hy = -58 + Math.sin(ms / 500 + s) * 1.5;
          arm(s, s * 24, -72, hx, hy, s > 0 ? 1.1 : 2.0);
          this.line(g, hx, hy, hx + s * 6, hy + 20, '#f2d9a0', 2.4);
        }
      }
    } else if ((role === 'gtr' || role === 'bass') && gt) {
      this.line(g, -13, -96, 9, -58, INK, 5);
      const gAng = missed ? -0.36 : -0.5 - hype * 0.14 + Math.sin(ms / 280 + ph) * (0.04 + hype * 0.04);
      g.save();
      g.translate(5, -62 - hype * 2);
      g.rotate(gAng);
      if (role === 'bass' && typeof gt.bsh !== 'number') g.scale(1.2, 1);
      this.drawGuitar(g, gt, ms);
      drawInstrumentStageFx(g, gt, ms, this.beat, hype);
      g.restore();

      // Expressive fretting hand sliding along the neck + energetic strumming / bass slapping
      const sl = 34 + Math.sin(ms / 410 + ph) * 13 + Math.sin(ms / 135 + ph) * (2.5 + hype * 4.5);
      const strumSpd = 62 - hype * 14;
      const st = Math.sin(ms / strumSpd + ph) * (3.5 + this.beat * 4.5 + hype * 3);
      const cosA = Math.cos(-gAng);
      const sinA = Math.sin(-gAng);
      arm(1, 35, -66 - hype * 3, 5 + sl * cosA, -62 - hype * 2 - sl * sinA, -1.2 - hype * 0.15);
      arm(-1, -29, -69, -5 + st * 0.45, -57 + st * (role === 'bass' ? 1.25 : 1), 0.5 + st * 0.04);
    } else if (sing) {
      const leanMic = Math.sin(ms / 340 + ph) * 2.5;
      this.limb(g, [28, 0, 28, -72, 17 + leanMic, -103], '#9a9ab0', 2.5);
      this.limb(g, [19, 0, 28, -7, 37, 0], '#9a9ab0', 2.5);
      arm(1, 31, -78, 17 + leanMic, -103, -1.9);
      this.poly(g, [9 + leanMic, -111, 18 + leanMic, -109, 17 + leanMic, -101, 9 + leanMic, -102], '#3a3a4a');
      const up = Math.min(1.15, Math.max(this.beat * 0.85, o.pw ? 1.1 : 0, crowdCheer, hype * 0.95));
      arm(-1, -35, -83 - up * 10, -35 - up * 4 + Math.sin(ms / 260 + ph) * 4, -70 - up * 55 + Math.sin(ms / 220 + ph) * 6, -1.6 + up * 0.4);
    } else if (sit) {
      const kickR = 25 * (1 + this.beat * 0.09);
      g.fillStyle = '#3a1a55';
      g.beginPath();
      g.ellipse(0, -30, kickR, kickR, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = c.acc;
      g.lineWidth = 3;
      g.stroke();
      for (const [dx, dy, rx] of [
        [-31, -56, 15],
        [31, -56, 15],
        [-46, -96, 18],
        [48, -92, 18],
      ]) {
        const isCym = rx > 16;
        this.line(g, dx, dy, dx * 1.1, -8, '#778', 2);
        g.save();
        g.translate(dx, dy);
        if (isCym) {
          g.rotate(Math.sin(ms / 60 + dx) * this.beat * (0.18 + hype * 0.14));
        } else {
          const tomBounce = 1 + this.beat * 0.07;
          g.scale(tomBounce, tomBounce);
        }
        g.fillStyle = isCym ? '#e6b800' : '#d8d8e8';
        g.beginPath();
        g.ellipse(0, 0, rx, isCym ? 4 : 7, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      for (const s of [-1, 1]) {
        const m = Math.sin(ms / (108 - hype * 18) + ph + (s > 0 ? 2 : 0));
        const hx = s * (27 + m * (10 + hype * 4));
        const hy = -68 - Math.max(0, m) * (22 + hype * 10);
        arm(s, s * 31, -72, hx, hy, 0);
        this.line(g, hx, hy, hx + s * 9, hy + 13 - Math.max(0, m) * (26 + hype * 8), '#f2d9a0', 2.5);
      }
    }
    g.restore();
  }

  scenery(g, cv, scene, W, H, ms, pw, crowd) {
    const fy = H * 0.37;
    const u = H / 470;
    const d = cv.width / W;
    const key = [scene, cv.width, cv.height].join();
    if (key !== this.bgKey) {
      this.bgKey = key;
      this.bgCanvas.width = cv.width;
      this.bgCanvas.height = cv.height;
      const bgCtx = this.bgCanvas.getContext('2d');
      bgCtx.setTransform(d, 0, 0, d, 0, 0);
      drawSceneBackdrop(bgCtx, scene, W, H, fy, u);
    }
    g.drawImage(this.bgCanvas, 0, 0, W, H);
    drawSceneLive(g, scene, W, H, fy, ms, this.beat, pw, crowd);
  }

  tables(g, W, H, ms) {
    for (let i = 0; i < 7; i++) {
      const x = (W * (i + 0.5)) / 7;
      const y = H - 38 - (i % 2) * 26;
      const r = W * 0.052;
      for (const s of [-1, 1]) {
        const hx = x + s * r * 0.95;
        const b = Math.sin(ms / 600 + i + s) * 2;
        this.circ(g, hx, y - 34 + b, 12, '#07040a');
        g.fillStyle = '#07040a';
        this.rr(g, hx - 17, y - 23 + b, 34, 70, 11);
      }
      g.fillStyle = '#efe7d6';
      g.beginPath();
      g.ellipse(x, y, r, 13, 0, 0, Math.PI * 2);
      g.fill();
      this.poly(g, [x - r, y, x + r, y, x + r * 0.8, H, x - r * 0.8, H], '#c9bfae', 0);
      this.glow(g, x, y - 18, 34, '#ffb347', 0.55);
      this.box(g, x - 2, y - 14, 4, 14, '#fff');
      this.circ(g, x, y - 18 - Math.sin(ms / 90 + i), 3, '#ffd23f');
      for (const s of [-0.45, 0.45]) {
        this.line(g, x + s * r, y - 2, x + s * r, y - 12, '#dff4ff', 2);
        this.circ(g, x + s * r, y - 16, 5, '#8e1228');
      }
    }
  }

  stage(g, cv, scene, W, H, ms, pw, players, look, crowd, bandBassIdx = 0) {
    const fy = H * 0.37;
    const u = H / 470;
    this.scenery(g, cv, scene, W, H, ms, pw, crowd);
    const duo = players.length > 1;
    const wind = OUTDOOR_SCENES.has(scene) ? 1 : 0;
    const maxCombo = players.reduce((m, p) => Math.max(m, p.combo || 0), 0);
    const bandHype = Math.min(1, maxCombo / 24 + (pw ? 0.55 : 0) + (crowd.cheer || 0) * 0.35);
    const anyMissed = players.some((p) => p.hurt && ms - p.hurt < 620);

    const pj = players.map((p) => ({
      c: CHARS[look[p.i]?.c || 0],
      g: getPlayerInstrument(look[p.i]),
      hype: Math.min(1, (p.combo || 0) / 22 + (p.act ? 0.6 : 0)),
      missed: !!(p.hurt && ms - p.hurt < 620),
    }));
    const bassInst = BASSES[bandBassIdx] || BASSES[0];
    const items = duo
      ? [
          [0.5, 'drum', CHARS[3], null, -1, 0.9, -14, bandHype, anyMissed],
          [0.27, 'vox', CHARS[1], null, 1, 1, 0, bandHype, anyMissed],
          [0.73, 'bass', CHARS[4], bassInst, -1, 1, 0, bandHype, anyMissed],
          [0.11, 'gtr', pj[0].c, pj[0].g, 1, 1.15, 10, pj[0].hype, pj[0].missed],
          [0.89, 'gtr', pj[1].c, pj[1].g, -1, 1.15, 10, pj[1].hype, pj[1].missed],
        ]
      : [
          [0.89, 'drum', CHARS[3], null, -1, 0.9, 0, bandHype, anyMissed],
          [0.29, 'vox', CHARS[1], null, 1, 1, 0, bandHype, anyMissed],
          [0.73, 'bass', CHARS[4], bassInst, -1, 1, 0, bandHype, anyMissed],
          [0.15, 'gtr', pj[0].c, pj[0].g, 1, 1.18, 10, pj[0].hype, pj[0].missed],
        ];
    items.forEach(([fx, role, c, gt, dir, sc, dy, hype, missed], i) =>
      this.fig(
        g,
        W * fx,
        fy + 14 * u + dy * u,
        u * sc,
        c,
        gt,
        role,
        ms,
        { dir, ph: i * 1.3, sp: 190 + i * 23, k: role === 'vox' ? 0.5 : 1, pw, hype, missed, wind },
        crowd.cheer
      )
    );
  }

  drawCrowd(g, scene, W, H, ms, pw, crowd) {
    if (!this.crowdPeople) {
      this.crowdPeople = [];
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 64; i++) {
          this.crowdPeople.push({ r, x: Math.random(), h: 0.85 + Math.random() * 0.3, ph: Math.random() * 6.28, ar: Math.random() });
        }
      }
    }
    const mood = crowd.mood;
    const isBoo = crowd.boo > 0.3;
    if (scene === 3) this.tables(g, W, H, ms);
    const list =
      scene === 3
        ? []
        : scene === 9
          ? this.crowdPeople.filter((_, i) => i % 4 === 0)
          : scene === 2
            ? this.crowdPeople.filter((_, i) => i % 3 === 0)
            : this.crowdPeople;

    for (const c of list) {
      const base = c.r ? H - 34 : H - 66;
      const sc = (c.r ? 1.15 : 0.85) * c.h;
      const x = c.x * W;
      const bob = Math.sin(ms / (240 + c.ph * 30) + c.ph * 5) * (2 + this.beat * 8 * mood) * sc;
      const hy = base - 34 * sc - bob + (isBoo ? 5 * sc : 0);
      const col = c.r ? '#040106' : '#0b0512';
      if ((mood > 0.55 && c.ar > 0.35) || (mood > 0.3 && c.ar > 0.8)) {
        const sw = Math.sin(ms / 200 + c.ph) * 9 * sc;
        this.line(g, x - 16 * sc, hy + 24 * sc, x - 26 * sc + sw, hy - 24 * sc, col, 5 * sc);
        this.line(g, x + 16 * sc, hy + 24 * sc, x + 26 * sc - sw, hy - 24 * sc, col, 5 * sc);
        this.circ(g, x - 26 * sc + sw, hy - 26 * sc, 4.5 * sc, col);
        this.circ(g, x + 26 * sc - sw, hy - 26 * sc, 4.5 * sc, col);
      } else if (isBoo && c.ar > 0.5) {
        this.line(g, x + 16 * sc, hy + 24 * sc, x + 24 * sc, hy + 4 * sc, col, 5 * sc);
        this.circ(g, x + 25 * sc, hy + 2 * sc, 4.5 * sc, col);
        g.fillStyle = '#ff3d5a';
        g.fillRect(x + 22 * sc, hy + 4 * sc, 6 * sc, 9 * sc);
      }
      g.fillStyle = col;
      this.rr(g, x - 18 * sc, hy + 12 * sc, 36 * sc, H, 10 * sc);
      this.circ(g, x, hy, 11 * sc, col);
    }

    if (pw) {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.12 + this.beat * 0.15;
      const gr = g.createLinearGradient(0, H - 110, 0, H);
      gr.addColorStop(0, '#3de8ff00');
      gr.addColorStop(1, '#3de8ff');
      g.fillStyle = gr;
      g.fillRect(0, H - 110, W, 110);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    if (isBoo) {
      g.globalAlpha = Math.min(1, crowd.boo);
      g.fillStyle = '#ff3d5a';
      g.font = 'italic 900 28px Impact,sans-serif';
      g.textAlign = 'center';
      g.fillText('BUUUU!', W * (0.2 + 0.6 * ((ms / 1700) % 1)), H - 100);
      g.globalAlpha = 1;
    } else if (mood > 0.8 && crowd.cheer > 0.3) {
      g.globalAlpha = Math.min(1, crowd.cheer);
      g.fillStyle = '#ffd23f';
      g.font = 'italic 900 26px Impact,sans-serif';
      g.textAlign = 'center';
      g.fillText('UOOOU!', W * (0.8 - 0.6 * ((ms / 1900) % 1)), H - 100);
      g.globalAlpha = 1;
    }
  }

  layoutPlayer(p, x0, rw, totalPlayers, H) {
    const nw = Math.min(rw * (totalPlayers > 1 ? 0.94 : 0.98), 620) * (0.5 + 0.1 * p.n);
    p.geo = { cx: x0 + rw / 2, nw, lw: nw / p.n, top: H * 0.15, hy: H - 150, H, n: p.n, x0, rw };
  }

  flameCol(g, x, y, w, h, ms, pw, al) {
    const c1 = pw ? 'rgba(61,232,255,' : 'rgba(255,150,30,';
    const c2 = pw ? 'rgba(40,90,255,' : 'rgba(220,30,10,';
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * w * 0.28;
      const hh = h * (0.72 + 0.28 * Math.sin(ms / 70 + i * 2));
      const ww = w * (i === 1 ? 0.34 : 0.24);
      const gr = g.createLinearGradient(0, y, 0, y - hh);
      gr.addColorStop(0, c1 + al + ')');
      gr.addColorStop(0.55, c2 + al * 0.6 + ')');
      gr.addColorStop(1, c2 + '0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x + ox - ww, y);
      g.quadraticCurveTo(x + ox - ww * 0.9, y - hh * 0.5, x + ox + Math.sin(ms / 55 + i) * ww * 0.4, y - hh);
      g.quadraticCurveTo(x + ox + ww * 0.9, y - hh * 0.5, x + ox + ww, y);
      g.fill();
    }
    g.fillStyle = pw ? `rgba(230,255,255,${al})` : `rgba(255,245,170,${al})`;
    g.beginPath();
    g.ellipse(x, y - h * 0.05, w * 0.13, h * 0.08, 0, 0, Math.PI * 2);
    g.fill();
  }

  neck(g, p, ms, t, pw, gt, noteSpd) {
    const G = p.geo;
    const { cx, nw, top, hy, H, n, lw } = G;
    const sb = 0.3125 + (0.6875 * (H - top)) / (hy - top);
    const h2 = nw / 2;
    const sp = noteSpd / 1.8;
    const xa = (s) => cx - h2 * s;
    const xb = (s) => cx + h2 * s;
    const pathPoly = () => {
      g.beginPath();
      g.moveTo(xa(0.3125), top);
      g.lineTo(xb(0.3125), top);
      g.lineTo(xb(sb), H);
      g.lineTo(xa(sb), H);
      g.closePath();
    };

    const gr = g.createLinearGradient(cx - h2 * sb, 0, cx + h2 * sb, 0);
    gr.addColorStop(0, '#000');
    gr.addColorStop(0.06, gt.fb);
    gr.addColorStop(0.5, '#5a3b24');
    gr.addColorStop(0.94, gt.fb);
    gr.addColorStop(1, '#000');
    pathPoly();
    g.fillStyle = gr;
    g.fill();

    const fg = g.createLinearGradient(0, top, 0, hy);
    fg.addColorStop(0, 'rgba(6,2,12,.9)');
    fg.addColorStop(0.6, 'rgba(6,2,12,.2)');
    fg.addColorStop(1, 'rgba(6,2,12,.05)');
    pathPoly();
    g.fillStyle = fg;
    g.fill();

    if (pw) {
      pathPoly();
      g.fillStyle = `rgba(61,232,255,${0.14 + 0.07 * Math.sin(ms / 110)})`;
      g.fill();
    }

    const per = 0.5;
    const k0 = Math.floor((t - 0.4 / sp) / per);
    const k1 = Math.ceil((t + 1 / sp) / per);
    for (let k = k0; k <= k1; k++) {
      const tf = k * per;
      const pp = 1 - (tf - t) * sp;
      if (pp < 0 || pp > 1.25) continue;
      const q = Pf(G, pp);
      this.line(g, xa(q.s), q.y, xb(q.s), q.y, k % 2 ? 'rgba(190,190,215,.3)' : 'rgba(235,235,250,.65)', (k % 2 ? 1.5 : 2.8) * q.s);
      if (k % 2 === 0) {
        const pm = 1 - (tf + per / 2 - t) * sp;
        if (pm >= 0 && pm <= 1.25) {
          const m = Pf(G, pm);
          const dotCol = 'rgba(255,248,225,.55)';
          if (k % 4 === 0) {
            this.circ(g, cx - lw * 0.5 * m.s, m.y, lw * 0.075 * m.s, dotCol);
            this.circ(g, cx + lw * 0.5 * m.s, m.y, lw * 0.075 * m.s, dotCol);
          } else {
            this.circ(g, cx, m.y, lw * 0.075 * m.s, dotCol);
          }
        }
      }
    }

    for (let l = 0; l < n; l++) {
      this.line(g, px(G, l, 0.3125), top, px(G, l, sb), H, 'rgba(230,225,200,.28)', 1.6);
    }
    for (let i = 1; i < n; i++) {
      this.line(g, cx + (i - n / 2) * lw * 0.3125, top, cx + (i - n / 2) * lw * sb, H, 'rgba(255,255,255,.12)', 1);
    }

    const rc = pw ? '#3de8ff' : gt.rail;
    g.save();
    if (pw) {
      g.shadowColor = '#3de8ff';
      g.shadowBlur = 18;
    }
    this.line(g, xa(0.3125), top, xa(sb), H, rc, pw ? 4 : 3);
    this.line(g, xb(0.3125), top, xb(sb), H, rc, pw ? 4 : 3);
    g.restore();

    drawHighwayInstrumentFx(g, G, gt, ms, this.beat, pw, sb);

    if (pw) {
      if (ms - (p.boltT || 0) > 75) {
        p.boltT = ms;
        p.bolts = [];
        for (let b = 0; b < 3; b++) {
          const fr = (Math.random() < 0.5 ? -0.5 : 0.5) + (Math.random() - 0.5) * 0.12;
          const js = [];
          for (let j = 0; j <= 9; j++) js.push((Math.random() - 0.5) * 0.5);
          p.bolts.push({ fr, js });
        }
      }
      g.globalCompositeOperation = 'lighter';
      g.lineJoin = 'round';
      for (const b of p.bolts) {
        g.beginPath();
        b.js.forEach((j, k) => {
          const s = 0.3125 + ((sb - 0.3125) * k) / 9;
          const y = top + ((H - top) * k) / 9;
          const x = cx + b.fr * nw * s + j * lw * s;
          if (k) g.lineTo(x, y);
          else g.moveTo(x, y);
        });
        g.strokeStyle = 'rgba(180,245,255,.8)';
        g.lineWidth = 2.4;
        g.stroke();
        g.strokeStyle = 'rgba(61,232,255,.3)';
        g.lineWidth = 7;
        g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
    }

    this.line(g, xa(1), hy, xb(1), hy, 'rgba(255,255,255,.35)', 3);
    for (let l = 0; l < n; l++) {
      const x = px(G, l, 1);
      const pr = p.held[l] > 0;
      const fl = Math.max(0, 1 - (ms - p.btn[l]) / 200);
      if (pr || fl > 0) {
        g.globalCompositeOperation = 'lighter';
        const rg = g.createRadialGradient(x, hy, 2, x, hy, lw * 0.8);
        rg.addColorStop(0, COL[l]);
        rg.addColorStop(1, COL[l] + '00');
        g.globalAlpha = pr ? 0.7 : fl * 0.6;
        g.fillStyle = rg;
        g.fillRect(x - lw, hy - lw, lw * 2, lw * 2);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      this.oval(g, x, hy + 3, lw * 0.46, '#07030c');
      this.oval(g, x, hy, lw * 0.43, COL[l]);
      this.oval(g, x, hy - 1, lw * (pr ? 0.2 : 0.32), pr ? '#fff' : '#160a24');
      this.oval(g, x, hy - 1, lw * 0.11, pr ? COL[l] : '#2c1a40');
    }
  }

  tail(g, p, e, ps, pe, col, ms) {
    const G = p.geo;
    const a = Pf(G, Math.max(0, Math.min(1.2, ps)));
    const b = Pf(G, Math.max(0, Math.min(1.2, pe)));
    if (b.y >= a.y) return;
    for (const l of e.ls) {
      const wob = e.hold && p.whOn;
      const w = 13 * a.s;
      if (wob) {
        g.lineJoin = 'round';
        g.strokeStyle = col;
        g.lineWidth = w * 0.9;
        g.beginPath();
        for (let k = 0; k <= 18; k++) {
          const f = k / 18;
          const s = a.s + (b.s - a.s) * f;
          const y = a.y + (b.y - a.y) * f;
          const x = px(G, l, s) + Math.sin(k * 0.9 + ms / 45) * G.lw * 0.16 * s;
          if (k) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.stroke();
        g.strokeStyle = '#fff';
        g.lineWidth = w * 0.3;
        g.stroke();
      } else {
        this.line(g, px(G, l, a.s), a.y, px(G, l, b.s), b.y, col, w);
        this.line(g, px(G, l, a.s), a.y, px(G, l, b.s), b.y, e.hold ? '#fff' : 'rgba(255,255,255,.55)', w * 0.3);
      }
    }
  }

  note(g, x, y, r, col, hop, star) {
    this.oval(g, x, y + r * 0.14, r, 'rgba(0,0,0,.5)');
    if (star) {
      this.starPath(g, x, y, r * 1.3, '#fff3a0');
      this.starPath(g, x, y, r * 1.0, col);
      this.starPath(g, x, y - 1, r * 0.45, '#fff');
      return;
    }
    if (hop) {
      this.oval(g, x, y, r * 0.9, '#fff');
      this.oval(g, x, y, r * 0.74, col);
      this.oval(g, x, y - 1, r * 0.3, '#fff');
      return;
    }
    this.oval(g, x, y, r, col);
    this.oval(g, x, y - r * 0.06, r * 0.68, '#fff');
    this.oval(g, x, y - r * 0.1, r * 0.5, col);
  }

  notes(g, p, ms, t, noteSpd) {
    const G = p.geo;
    const sp = noteSpd / 1.8;
    const ev = p.ev;
    const lw = G.lw;
    let i = p.vi || 0;
    while (i > 0 && ev[i - 1].t + ev[i - 1].d >= t - 0.4) i--;
    while (i < ev.length && ev[i].t + ev[i].d < t - 0.4) i++;
    p.vi = i;

    const list = [];
    for (let j = i; j < ev.length; j++) {
      const e = ev[j];
      if (1 - (e.t - t) * sp < 0) break;
      if (e.k === 3) continue;
      list.push(e);
    }

    for (const e of list) {
      if (!e.d) continue;
      if (e.k === 1 && !e.hold) continue;
      this.tail(g, p, e, e.hold ? 1 : 1 - (e.t - t) * sp, 1 - (e.t + e.d - t) * sp, e.k === 2 ? '#555' : COL[e.ls[0]], ms);
    }

    for (let j = list.length - 1; j >= 0; j--) {
      const e = list[j];
      if (e.k === 1 && !e.d) continue;
      if (e.k === 1 && !e.hold) continue;
      const pp = 1 - (e.t - t) * sp;
      if (!e.hold && pp > 1.22) continue;
      const q = Pf(G, e.hold ? 1 : pp);
      const r = lw * 0.4 * q.s;
      if (e.ls.length > 1 && e.k !== 2) {
        this.line(g, px(G, e.ls[0], q.s), q.y, px(G, e.ls[e.ls.length - 1], q.s), q.y, 'rgba(255,255,255,.3)', 4 * q.s);
      }
      for (const l of e.ls) {
        this.note(g, px(G, l, q.s), q.y, r, e.k === 2 ? '#666' : COL[l], e.h && e.k !== 2, e.ph && e.k !== 2);
      }
    }
  }

  effects(g, p, ms, dt, pw, isPlaying, gt) {
    const G = p.geo;
    const { hy, lw } = G;
    const ifx = !pw ? getInstrumentFx(gt) : null;
    p.fx = p.fx.filter((f) => ms - f.t < 420);
    g.lineCap = 'butt';
    for (const f of p.fx) {
      const a = (ms - f.t) / 420;
      const x = px(G, f.l, 1);
      const col = f.k === 2 ? '#ffd23f' : f.k ? COL[f.l] : '#ff1f45';
      g.globalAlpha = 1 - a;
      if (f.k) {
        g.globalCompositeOperation = 'lighter';
        this.flameCol(g, x, hy, lw * 1.1, lw * (f.k === 2 ? 3.4 : 2.5) * (1 - a * 0.5), ms, pw, (1 - a) * 0.9);
        g.globalCompositeOperation = 'source-over';
        g.strokeStyle = pw ? '#bff6ff' : ifx && ifx.tier >= 2 ? ifx.c1 : col;
        g.lineWidth = 7 * (1 - a) + 1;
        g.beginPath();
        g.ellipse(x, hy, lw * (0.4 + a * 0.45), lw * (0.22 + a * 0.25), 0, 0, Math.PI * 2);
        g.stroke();
      } else {
        const r = lw * (0.2 + a * 0.15);
        this.line(g, x - r, hy - r * 0.7, x + r, hy + r * 0.7, col, 7);
        this.line(g, x + r, hy - r * 0.7, x - r, hy + r * 0.7, col, 7);
      }
      g.globalAlpha = 1;
    }

    g.globalCompositeOperation = 'lighter';
    for (const e of p.sus) {
      if (e.hold) {
        for (const l of e.ls) this.flameCol(g, px(G, l, 1), hy, lw * 0.9, lw * 1.8, ms, pw, 0.85);
      }
    }

    const ds = isPlaying ? dt : 0;
    p.pt = p.pt.filter((q) => (q.l -= ds) > 0);
    for (let idx = 0; idx < p.pt.length; idx++) {
      const q = p.pt[idx];
      q.x += q.vx * ds;
      q.y += q.vy * ds;
      q.vy += 40 * ds;
      const a = q.l / q.m;
      g.globalAlpha = Math.min(1, a * 1.4);
      if (pw) {
        g.fillStyle = a > 0.5 ? '#e8fdff' : '#3de8ff';
      } else if (ifx && ifx.tier >= 2 && idx % 2 === 0) {
        g.fillStyle = a > 0.5 ? ifx.c1 : ifx.c2;
      } else {
        g.fillStyle = a > 0.6 ? '#fff3a0' : a > 0.3 ? '#ffa028' : '#ff4a1c';
      }
      g.beginPath();
      g.arc(q.x, q.y, q.r * (0.4 + a * 0.8), 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  hud(g, p, totalPlayers, H, ms, settings, gamepadId) {
    const G = p.geo;
    const x0 = G.x0 + 14;
    const xr = G.x0 + G.rw - 14;
    const nm = { b4: 'L1', b5: 'R1', b6: 'L2', b7: 'R2' };
    const padType = getGamepadType(gamepadId || '');
    const activeMap = getEffectiveMap(settings, gamepadId || '');
    const nn = {
      ...nm,
      ...(padType === 'ps'
        ? { b0: '✕', b1: '○', b2: '□', b3: '△' }
        : padType === 'xb'
          ? { b0: 'A', b1: 'B', b2: 'X', b3: 'Y', b4: 'LB', b5: 'RB', b6: 'LT', b7: 'RT' }
          : padType === 'nintendo'
            ? { b0: 'B', b1: 'A', b2: 'Y', b3: 'X', b4: 'L', b5: 'R', b6: 'ZL', b7: 'ZR' }
            : padType === 'guitar'
              ? { b0: 'Verde', b1: 'Verm', b3: 'Amar', b2: 'Azul', b4: 'Lar' }
              : { b0: '1', b1: '2', b2: '3', b3: '4' }),
    };

    g.fillStyle = 'rgba(10,4,18,.55)';
    this.rr(g, x0 - 8, totalPlayers > 1 ? 4 : 22, 212, totalPlayers > 1 ? 150 : 128, 10);
    g.textAlign = 'left';
    g.fillStyle = '#fff';
    g.font = '900 26px Impact,sans-serif';
    if (totalPlayers > 1) g.fillText('J' + (p.i + 1), x0, 30);
    const yy = totalPlayers > 1 ? 66 : 54;
    g.fillText(Math.floor(p.score).toLocaleString('pt-BR'), x0, yy);
    g.fillStyle = p.act ? '#3de8ff' : '#ffd23f';
    g.fillText('x' + multOf(p), x0, yy + 30);

    g.textAlign = 'right';
    g.fillStyle = '#fff';
    g.font = '14px system-ui';
    g.fillText('Combo ' + p.combo, xr, yy + 26);
    const ls = liveStarsOf(p);
    g.font = '22px system-ui';
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i < ls ? '#ffd23f' : '#3a2355';
      g.fillText('★', xr - (4 - i) * 22, yy - 4);
    }

    g.textAlign = 'left';
    g.font = '14px system-ui';
    [
      [p.life, p.life < 30 ? '#ff3d5a' : '#2ee66b', 'Público'],
      [p.power, p.act ? '#3de8ff' : p.power >= 50 ? '#9ff3ff' : '#3da5ff', p.act ? 'PODER!' : p.power >= 50 ? 'Poder pronto!' : 'Poder'],
    ].forEach(([v, c, n], i) => {
      const y = yy + 44 + i * 24;
      g.fillStyle = '#3a2355';
      g.fillRect(x0, y, 120, 10);
      g.fillStyle = c;
      g.fillRect(x0, y, 1.2 * Math.max(0, v), 10);
      if (i && p.power >= 50 && !p.act && Math.floor(ms / 300) % 2) {
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.strokeRect(x0 - 1, y - 1, 122, 12);
      }
      if (i) {
        g.fillStyle = '#fff6';
        g.fillRect(x0 + 60, y, 2, 10);
      }
      g.fillStyle = '#cdbbe6';
      g.fillText(n, x0 + 128, y + 10);
    });

    g.textAlign = 'center';
    g.font = '700 15px system-ui';
    g.fillStyle = '#fff';
    for (let i = 0; i < p.n; i++) {
      const x = px(G, i, 1);
      const s = gamepadId && totalPlayers === 1 ? nn[activeMap[i]] || activeMap[i] : keyLabel(p.kb.f[i]);
      g.fillText(s, x, G.hy + 36);
    }

    if (settings.strumOn) {
      g.font = '13px system-ui';
      g.fillStyle = '#cdbbe6';
      const strumTxt =
        gamepadId && totalPlayers === 1
          ? 'palhetada: ↑ ↓'
          : 'palhetada: ' +
            p.kb.s
              .slice(0, 2)
              .map((c) => c.replace('Arrow', '').replace('Up', '↑').replace('Down', '↓').replace('Key', ''))
              .join(' / ');
      g.fillText(strumTxt, G.cx, G.hy + 54);
    }

    const am = (ms - p.msgT) / 500;
    if (am < 1) {
      const z = 1 + 0.6 * Math.max(0, 1 - am * 5);
      g.globalAlpha = Math.min(1, (1 - am) * 2);
      g.fillStyle = p.msgBad ? '#ff3d5a' : p.msg === 'Perfeito' ? '#ffd23f' : p.msg === 'Estrelas!' ? '#fff3a0' : p.msg === 'Poder!' ? '#3de8ff' : '#fff';
      g.font = `italic 900 ${34 * z}px Impact,sans-serif`;
      g.fillText(p.msg, G.cx, H * 0.4);
      g.globalAlpha = 1;
    }

    if (p.out) {
      g.fillStyle = 'rgba(10,4,18,.7)';
      g.fillRect(G.x0, 0, G.rw, H);
      g.fillStyle = '#ff3d5a';
      g.font = 'italic 900 44px Impact,sans-serif';
      g.fillText('CAIU DO PALCO', G.cx, H * 0.45);
    }
  }

  drawPlayers(g, players, look, W, H, ms, dt, t, isPlaying, rec, noteSpd) {
    const np = players.length;
    players.forEach((p, i) => {
      const rw = W / np;
      const x0 = i * rw;
      this.layoutPlayer(p, x0, rw, np, H);
      const gt = getPlayerInstrument(look[p.i]);
      const sh = isPlaying ? Math.max(0, 1 - (ms - p.hurt) / 220) : 0;
      const ppw = p.act;

      g.save();
      if (sh) g.translate(Math.sin(ms / 14) * 7 * sh, 0);
      this.neck(g, p, ms, t, ppw, gt, noteSpd);
      if (!rec) this.notes(g, p, ms, t, noteSpd);
      this.effects(g, p, ms, dt, ppw, isPlaying, gt);

      const sa = ms - p.starT;
      if (sa < 700) {
        const a = 1 - sa / 700;
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a * 0.7;
        const G = p.geo;
        const gr = g.createLinearGradient(0, G.hy - 120, 0, G.hy + 10);
        gr.addColorStop(0, '#ffe36a00');
        gr.addColorStop(1, '#ffe36a');
        g.fillStyle = gr;
        g.fillRect(G.cx - G.nw / 2, G.hy - 120, G.nw, 130);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }

      const pa = ms - p.powT;
      if (pa < 900 && p.powT) {
        const G = p.geo;
        const a = pa / 900;
        g.strokeStyle = `rgba(61,232,255,${1 - a})`;
        g.lineWidth = 10 * (1 - a) + 2;
        g.beginPath();
        g.ellipse(G.cx, G.hy, G.nw * (0.3 + a * 1.1), G.nw * (0.12 + a * 0.35), 0, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = `rgba(190,250,255,${(1 - a) * 0.28})`;
        g.fillRect(x0, 0, rw, H);
      }
      g.restore();

      if (sh) {
        g.globalAlpha = sh * 0.2;
        g.fillStyle = '#ff1f45';
        g.fillRect(x0, 0, rw, H);
        g.globalAlpha = 1;
      }
    });
  }

  powerFx(g, W, H, ms) {
    const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    gr.addColorStop(0, '#3de8ff00');
    gr.addColorStop(1, `rgba(61,232,255,${0.28 + 0.12 * Math.sin(ms / 130) + this.beat * 0.15})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }

  overlay(g, W, H, ms, t, { isPlaying, rec, lastRecDiff, recCount, mode, prac, dur }) {
    g.textAlign = 'center';
    if (!rec && t < -0.3 && isPlaying) {
      const n = Math.ceil(-t);
      g.globalAlpha = Math.min(1, (1 - (-t % 1)) * 1.6);
      g.fillStyle = '#ffd23f';
      g.font = 'italic 900 120px Impact,sans-serif';
      g.fillText(n > 3 ? '' : String(n), W / 2, H * 0.45);
      g.globalAlpha = 1;
    }
    if (rec) {
      g.fillStyle = Math.floor(ms / 500) % 2 ? '#ff1f45' : '#8a1226';
      g.font = 'italic 900 30px Impact,sans-serif';
      g.fillText(`● GRAVANDO  ${DIFFICULTIES[lastRecDiff].nm} · ${recCount} notas · ${formatTime(Math.max(0, t))}`, W / 2, H * 0.07);
      g.fillStyle = '#cdbbe6';
      g.font = '15px system-ui';
      g.fillText('Toque junto com a guitarra da música. Segure para notas longas. Esc: pausa (Q salva e sai).', W / 2, H * 0.07 + 24);
    } else if (mode === 'practice') {
      g.fillStyle = '#cdbbe6';
      g.font = '14px system-ui';
      g.fillText(
        `Treino ${Math.round(prac.rate * 100)}% · trecho ${formatTime(prac.A)}–${prac.B == null ? formatTime(dur) : formatTime(prac.B)} · repetição ${prac.loops + 1} · [ início  ] fim  \\ limpar`,
        W / 2,
        H * 0.05 + 6
      );
    }
  }

  drawOnlineRivalHud(g, p, rival, W, ms) {
    if (!rival || !p) return;
    const w = 224;
    const h = 112;
    const x = W - w - 14;
    const y = 96;
    const diff = Math.round(p.score) - Math.round(rival.score || 0);
    const ahead = diff > 0;
    const tied = diff === 0;

    g.save();
    g.fillStyle = 'rgba(10, 4, 20, .74)';
    this.rr(g, x, y, w, h, 10);
    g.strokeStyle = rival.act ? '#3de8ff' : ahead ? '#2ee66b' : tied ? '#ffd23f' : '#ff3d5a';
    g.lineWidth = 2;
    g.stroke();

    g.textAlign = 'left';
    g.fillStyle = '#3de8ff';
    g.font = '700 12px system-ui';
    const statusTag = rival.finished ? ' · FIM' : rival.failed ? ' · CAIU' : rival.act ? ' · PODER!' : '';
    g.fillText(`VS ${(rival.name || 'Rival').slice(0, 14)}${statusTag}`, x + 12, y + 20);

    g.fillStyle = '#fff';
    g.font = '900 22px Impact,sans-serif';
    g.fillText(Math.round(rival.score || 0).toLocaleString('pt-BR'), x + 12, y + 46);

    g.textAlign = 'right';
    g.fillStyle = '#cdbbe6';
    g.font = '13px system-ui';
    g.fillText(`Combo ${rival.combo || 0}`, x + w - 12, y + 44);

    // Rival life bar
    const barW = w - 24;
    g.fillStyle = '#2d1a46';
    g.fillRect(x + 12, y + 56, barW, 7);
    g.fillStyle = rival.failed ? '#ff1f45' : (rival.life ?? 60) < 30 ? '#ff3d5a' : '#3de8ff';
    g.fillRect(x + 12, y + 56, (barW * Math.max(0, Math.min(100, rival.life ?? 60))) / 100, 7);

    // Lead / Behind badge
    g.textAlign = 'center';
    g.font = 'italic 900 16px Impact,sans-serif';
    const pulse = 0.85 + 0.15 * Math.sin(ms / 180);
    g.globalAlpha = pulse;
    g.fillStyle = ahead ? '#2ee66b' : tied ? '#ffd23f' : '#ff3d5a';
    const leadTxt = tied
      ? 'EMPATADO!'
      : ahead
        ? `+${diff.toLocaleString('pt-BR')} NA FRENTE`
        : `${diff.toLocaleString('pt-BR')} ATRÁS`;
    g.fillText(leadTxt, x + w / 2, y + 88);

    // Rival mini stars
    g.globalAlpha = 1;
    g.font = '13px system-ui';
    const st = Math.max(0, Math.min(5, rival.stars || 0));
    g.fillStyle = '#ffd23f';
    g.fillText('★'.repeat(st) + '☆'.repeat(5 - st), x + w / 2, y + 104);
    g.restore();
  }

  renderFrame(cv, g, session, settings, look, ms, dt, bandBassIdx = 0, onlineRival = null) {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.round(W * d);
    const ch = Math.round(H * d);
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);

    const isPlaying = session.status === 'play';
    const t = session.audio.now();
    const pw = session.players.some((p) => p.act);

    this.stage(g, cv, settings.scene, W, H, ms, pw, session.players, look, session.crowd, bandBassIdx);
    this.drawPlayers(g, session.players, look, W, H, ms, dt, t, isPlaying, session.rec, settings.spd);
    if (pw) this.powerFx(g, W, H, ms);
    this.drawCrowd(g, settings.scene, W, H, ms, pw, session.crowd);
    session.players.forEach((p) => this.hud(g, p, session.players.length, H, ms, settings, session.gamepadId));
    if (onlineRival && session.players[0]) {
      this.drawOnlineRivalHud(g, session.players[0], onlineRival, W, ms);
    }
    this.overlay(g, W, H, ms, t, {
      isPlaying,
      rec: session.rec,
      lastRecDiff: session.lastRecDiff,
      recCount: session.recEv.length,
      mode: session.mode,
      prac: session.prac,
      dur: session.dur,
    });
  }

  drawCalibration(cv, g, cal, acTime) {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.round(W * d);
    const ch = Math.round(H * d);
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);

    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1b0b30');
    bg.addColorStop(1, '#07030d');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const cx = W / 2;
    const hy = H * 0.72;
    const pps = H * 0.4;
    g.fillStyle = 'rgba(255,255,255,.06)';
    g.fillRect(cx - 60, 0, 120, H);
    this.line(g, cx - 90, hy, cx + 90, hy, '#fff', 4);

    let near = 9;
    for (let k = 0; k < cal.n; k++) {
      const bt = cal.c0 + k * cal.gap;
      const delta = bt - acTime;
      const y = hy - delta * pps;
      near = Math.min(near, Math.abs(delta));
      if (y < -40 || y > H + 40) continue;
      this.oval(g, cx, y, k < 4 ? 34 : 44, k < 4 ? '#8e7bb0' : COL[k % 5]);
    }

    const fl = Math.max(0, 1 - near / 0.12);
    if (fl > 0) {
      g.globalAlpha = fl * 0.6;
      this.circ(g, cx, hy, 90 + fl * 20, '#fff');
      g.globalAlpha = 1;
    }
    this.oval(g, cx, hy, 50, 'rgba(255,255,255,.15)');

    g.textAlign = 'center';
    g.fillStyle = '#fff';
    g.font = 'italic 900 34px Impact,sans-serif';
    g.fillText('Toque no ritmo do clique', cx, 70);
    const k = Math.floor((acTime - cal.c0) / cal.gap);
    g.font = '18px system-ui';
    g.fillStyle = '#cdbbe6';
    g.fillText(
      acTime < cal.c0 ? 'Prepare-se…' : k < 4 ? `Pegando o ritmo… (${k + 1}/4)` : `Toques válidos: ${Object.keys(cal.dl).length}/12`,
      cx,
      104
    );
    if (cal.last != null) {
      g.fillStyle = Math.abs(cal.last) < 0.04 ? '#2ee66b' : '#ffd23f';
      g.fillText((cal.last > 0 ? '+' : '') + Math.round(cal.last * 1000) + ' ms', cx, 136);
    }
    g.fillStyle = '#8e7bb0';
    g.font = '14px system-ui';
    g.fillText('Esc cancela', cx, H - 24);
  }

  drawCharacterPreview(canvas, charObj, guitarObj, locked, ms) {
    const g = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    this.beat = 0;
    g.clearRect(0, 0, W, H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2a1245');
    bg.addColorStop(1, '#0d0618');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const sp = g.createRadialGradient(W / 2, 0, 10, W / 2, H * 0.7, H);
    sp.addColorStop(0, 'rgba(255,255,255,.35)');
    sp.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sp;
    g.fillRect(0, 0, W, H);

    this.fig(g, W / 2 - 10, H - 30, 1.55, charObj, guitarObj, 'gtr', ms, { dir: 1, ph: 0, sp: 200, k: 0, pw: false, hype: 0.45 });

    g.fillStyle = '#fff';
    g.font = 'italic 900 20px Impact,sans-serif';
    g.textAlign = 'center';
    g.fillText(`${charObj.n} · ${guitarObj.n}`, W / 2, 28);
    if (locked) {
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff';
      g.font = 'bold 22px system-ui';
      g.fillText('🔒 Bloqueado', W / 2, H / 2);
    }
  }

  drawTomato(g, x, y, r, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    // Red glossy tomato body
    g.fillStyle = '#d91c28';
    g.beginPath();
    g.ellipse(0, 1, r * 1.08, r * 0.92, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#6e0a12';
    g.lineWidth = 1.6;
    g.stroke();
    // Glossy highlight
    g.fillStyle = 'rgba(255,215,215,.65)';
    g.beginPath();
    g.ellipse(-r * 0.34, -r * 0.25, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
    g.fill();
    // Green leafy calyx stem
    g.fillStyle = '#29b34a';
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      g.lineTo(Math.cos(a) * r * 0.45, -r * 0.72 + Math.sin(a) * r * 0.22);
      const b = a + Math.PI / 5;
      g.lineTo(Math.cos(b) * r * 0.18, -r * 0.72 + Math.sin(b) * r * 0.1);
    }
    g.closePath();
    g.fill();
    g.restore();
  }

  drawSplat(g, s, age) {
    const drip = Math.min(48, age * 14);
    g.save();
    g.translate(s.x, s.y);
    g.globalAlpha = s.alpha ?? 0.92;
    g.fillStyle = '#c91422';
    // Irregular splat blobs
    for (const b of s.blobs) {
      g.beginPath();
      g.ellipse(b.dx, b.dy, b.rx, b.ry, b.rot, 0, Math.PI * 2);
      g.fill();
    }
    // Dripping tomato juice streaks
    for (const d of s.drips) {
      const len = drip * d.speed;
      this.line(g, d.dx, d.dy, d.dx, d.dy + len, '#b50f1c', d.w);
      this.circ(g, d.dx, d.dy + len, d.w * 0.65, '#b50f1c');
    }
    // Seeds
    g.fillStyle = '#ffe599';
    for (const sd of s.seeds) {
      g.beginPath();
      g.ellipse(sd.dx, sd.dy, 2.2, 1.3, sd.rot, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  renderFinale(cv, g, finale, settings, look, ms, dt, bandBassIdx = 0) {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.round(W * d);
    const ch = Math.round(H * d);
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);

    const isWin = finale.type === 'win';
    const elapsed = (ms - finale.startMs) / 1000;
    this.beat = isWin ? 0.55 + Math.abs(Math.sin(ms / 180)) * 0.45 : 0.05;

    const crowd = isWin
      ? { mood: 1, cheer: 1, boo: 0, bt: 0 }
      : { mood: 0.04, cheer: 0, boo: 1, bt: ms + 5000 };

    // 1. Venue backdrop & lighting
    this.scenery(g, cv, settings.scene, W, H, ms, isWin && finale.stars === 5, crowd);

    if (!isWin) {
      // Gloomy dim red/purple spotlight wash when booed
      const dim = g.createRadialGradient(W / 2, H * 0.45, W * 0.1, W / 2, H * 0.5, W * 0.72);
      dim.addColorStop(0, 'rgba(30,4,14,.22)');
      dim.addColorStop(1, 'rgba(18,2,10,.72)');
      g.fillStyle = dim;
      g.fillRect(0, 0, W, H);
    } else {
      // Festive warm golden spotlight wash on stage
      g.globalCompositeOperation = 'lighter';
      const glow = g.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.45, W * 0.55);
      glow.addColorStop(0, 'rgba(255,210,63,.22)');
      glow.addColorStop(1, 'rgba(255,210,63,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
    }

    // 2. Band on full unobstructed stage (framed cleanly below top banner & above crowd)
    const fy = H * 0.7;
    const u = H / 400;
    const duo = finale.playerCount > 1;
    const p1 = { c: CHARS[look[0]?.c || 0], g: getPlayerInstrument(look[0]) };
    const p2 = { c: CHARS[look[1]?.c || 1], g: getPlayerInstrument(look[1]) };
    const bassInst = BASSES[bandBassIdx] || BASSES[0];
    const pose = isWin ? 'win' : 'boo';

    // Stage floor extension so bigger centered band stands naturally on the stage
    const fl = g.createLinearGradient(0, H * 0.37, 0, H);
    fl.addColorStop(0, 'rgba(14,6,24,.15)');
    fl.addColorStop(0.35, 'rgba(14,6,24,.45)');
    fl.addColorStop(1, 'rgba(6,2,12,.85)');
    g.fillStyle = fl;
    g.fillRect(0, H * 0.37, W, H * 0.63);

    const bandItems = duo
      ? [
          [0.5, 'drum', CHARS[3], null, -1, 0.94, -18],
          [0.34, 'vox', CHARS[1], null, 1, 1.0, 0],
          [0.66, 'bass', CHARS[4], bassInst, -1, 1.0, 0],
          [0.17, 'gtr', p1.c, p1.g, 1, 1.12, 16],
          [0.83, 'gtr', p2.c, p2.g, -1, 1.12, 16],
        ]
      : [
          [0.76, 'drum', CHARS[3], null, -1, 0.98, -10],
          [0.42, 'vox', CHARS[1], null, 1, 1.04, 4],
          [0.59, 'bass', CHARS[4], bassInst, -1, 1.0, -2],
          [0.23, 'gtr', p1.c, p1.g, 1, 1.15, 14],
        ];

    const wind = OUTDOOR_SCENES.has(settings.scene) ? 1 : 0;
    bandItems.forEach(([fx, role, c, gt, dir, sc, dy], i) => {
      this.fig(
        g,
        W * fx,
        fy + dy * u,
        u * sc,
        c,
        gt,
        role,
        ms,
        { dir, ph: i * 1.4, sp: 180 + i * 21, k: 0.9, pw: isWin, pose, hype: isWin ? 1 : 0, wind },
        isWin ? 1 : 0
      );
    });

    // Stage splats (behind crowd, on stage floor/band)
    if (!isWin) {
      for (const s of finale.splats) {
        if (!s.fg) this.drawSplat(g, s, (ms - s.t) / 1000);
      }
      // Flying tomatoes!
      for (const tm of finale.tomatoes) {
        this.drawTomato(g, tm.x, tm.y, tm.r, tm.rot);
      }
      // Juice splash droplets
      for (const dr of finale.droplets) {
        g.globalAlpha = Math.max(0, dr.life / dr.maxLife);
        this.circ(g, dr.x, dr.y, dr.r, '#e61c2c');
      }
      g.globalAlpha = 1;
    }

    // 3. Crowd reacting intensely
    this.drawCrowd(g, settings.scene, W, H, ms, isWin, crowd);

    // Extra floating crowd chants
    g.textAlign = 'center';
    if (isWin) {
      const chants = ['UOOOU!', 'BIS!!', 'MANDOU BEM!', 'INCRÍVEL!'];
      chants.forEach((ch, idx) => {
        const phase = (elapsed * 0.55 + idx * 0.27) % 1;
        const cx = W * (0.14 + ((idx * 0.25 + 0.06) % 0.78));
        const cy = H - 70 - phase * 110;
        g.globalAlpha = Math.sin(phase * Math.PI) * 0.9;
        g.fillStyle = idx % 2 ? '#3de8ff' : '#ffd23f';
        g.font = 'italic 900 26px Impact,sans-serif';
        g.fillText(ch, cx, cy);
      });
      g.globalAlpha = 1;

      // Confetti rain!
      for (const cf of finale.confetti) {
        g.save();
        g.translate(cf.x, cf.y);
        g.rotate(cf.rot);
        const flip = Math.cos(ms / 130 + cf.phase);
        g.scale(1, Math.max(0.2, Math.abs(flip)));
        g.fillStyle = cf.col;
        g.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
        g.restore();
      }
    } else {
      // Crowd shouting BUUUU! repeatedly across the bottom
      const boos = ['BUUUU!', 'BUUUUUU!', 'FORA!!', 'BUUUU!', 'QUE HORROR!'];
      boos.forEach((txt, idx) => {
        const phase = (elapsed * 0.62 + idx * 0.21) % 1;
        const bx = W * (0.12 + idx * 0.19) + Math.sin(ms / 45 + idx) * 4;
        const by = H - 64 - phase * 105;
        g.globalAlpha = Math.sin(phase * Math.PI);
        g.fillStyle = idx % 2 ? '#ff3d5a' : '#ff8a2a';
        g.font = 'italic 900 30px Impact,sans-serif';
        g.strokeStyle = '#140308';
        g.lineWidth = 4;
        g.strokeText(txt, bx, by);
        g.fillText(txt, bx, by);
      });
      g.globalAlpha = 1;

      // Foreground lens splats!
      for (const s of finale.splats) {
        if (s.fg) this.drawSplat(g, s, (ms - s.t) / 1000);
      }
    }

    // 4. Big Finale Headline & Stars Banner
    g.save();
    g.textAlign = 'center';
    const pop = Math.min(1, elapsed / 0.35);
    const scale = pop < 1 ? 0.5 + 0.65 * Math.sin(pop * Math.PI * 0.65) : 1;

    if (isWin) {
      const headline =
        finale.stars === 5 ? 'SHOW LENDÁRIO!' : finale.stars === 4 ? 'MANDOU MUITO!' : 'BOA APRESENTAÇÃO!';
      g.translate(W / 2, H * 0.14);
      g.scale(scale, scale);
      g.font = `italic 900 ${Math.min(76, W * 0.068)}px Impact,"Arial Black",sans-serif`;
      g.fillStyle = '#c2249a';
      g.fillText(headline, 5, 5);
      g.fillStyle = '#ffd23f';
      g.fillText(headline, 0, 0);
      g.restore();

      // Animated popping 3-5 stars
      const starSize = Math.min(34, W * 0.03);
      const gap = starSize * 2.5;
      const startX = W / 2 - gap * 2;
      const starY = H * 0.24;
      for (let i = 0; i < 5; i++) {
        const earned = i < finale.stars;
        const appear = Math.max(0, Math.min(1, (elapsed - 0.25 - i * 0.16) / 0.25));
        const sx = startX + i * gap;
        if (earned && appear > 0) {
          const z = appear < 1 ? 0.3 + 0.9 * Math.sin(appear * Math.PI * 0.68) : 1 + Math.sin(ms / 240 + i) * 0.06;
          this.glow(g, sx, starY, starSize * 1.6, '#ffd23f', 0.45);
          this.starPath(g, sx, starY, starSize * z, '#ffd23f');
          this.starPath(g, sx, starY - 1, starSize * 0.5 * z, '#fff7c2');
        } else {
          this.starPath(g, sx, starY, starSize * 0.85, 'rgba(60,35,90,.65)');
        }
      }
    } else {
      const shakeX = Math.sin(ms / 28) * Math.max(2, 10 * Math.max(0, 1 - elapsed * 0.6));
      const shakeY = Math.cos(ms / 34) * Math.max(1.5, 6 * Math.max(0, 1 - elapsed * 0.6));
      g.translate(W / 2 + shakeX, H * 0.15 + shakeY);
      g.scale(scale, scale);
      g.font = `italic 900 ${Math.min(86, W * 0.078)}px Impact,"Arial Black",sans-serif`;
      g.fillStyle = '#3a0410';
      g.fillText('VAIADOS!', 6, 6);
      g.strokeStyle = '#1a0208';
      g.lineWidth = 6;
      g.strokeText('VAIADOS!', 0, 0);
      g.fillStyle = '#ff2e4c';
      g.fillText('VAIADOS!', 0, 0);
      g.restore();

      // Subtitle + dim stars
      g.textAlign = 'center';
      g.fillStyle = '#ffd2c8';
      g.font = '700 20px system-ui';
      const sub = finale.failed
        ? 'Você caiu do palco!'
        : `${finale.stars} ${finale.stars === 1 ? 'estrela' : 'estrelas'} · A plateia não perdoou!`;
      g.fillText(sub, W / 2, H * 0.215);

      const starSize = Math.min(26, W * 0.024);
      const gap = starSize * 2.4;
      const startX = W / 2 - gap * 2;
      const starY = H * 0.265;
      for (let i = 0; i < 5; i++) {
        const earned = !finale.failed && i < finale.stars;
        this.starPath(g, startX + i * gap, starY, starSize, earned ? '#b86b2a' : 'rgba(55,25,45,.65)');
      }
    }
  }
}

export const gameRenderer = new GameRenderer();
