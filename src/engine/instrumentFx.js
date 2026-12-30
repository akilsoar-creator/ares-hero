// Special live-show effects for ALL basses and ALL rare/unique/legendary/mythical guitars.
// Keeps effects crisp, badass, and non-intrusive so notes stay 100% readable.

export function getInstrumentFx(inst) {
  if (!inst) return null;
  const pat = inst.pat || '';
  const isBass = typeof inst.bsh === 'number';

  // Angelic white & gold celestial lightning + feathers
  if (pat === 'angel' || pat === 'seraph' || pat === 'angel_bass') {
    return { kind: 'angel', c1: '#ffffff', c2: pat === 'angel_bass' ? '#8ceeff' : '#ffd23f', tier: 3 };
  }
  // Ever signature prismatic purple & cyan lightning + prism shards!
  if (pat === 'ever_god' || pat === 'ever_bass') {
    return { kind: 'ever', c1: '#ffffff', c2: pat === 'ever_bass' ? '#3de8ff' : '#c85cff', c3: pat === 'ever_bass' ? '#c85cff' : '#3de8ff', tier: 3 };
  }
  // Dual light + dark / Fallen angel lightning
  if (pat === 'ares_god' || pat === 'ares_bass' || pat === 'fallen' || pat === 'fallen_bass') {
    return { kind: 'eclipse', c1: pat.startsWith('ares') ? '#ffd23f' : '#ffffff', c2: '#ff245b', tier: 3 };
  }
  // Ice / Diamond frost shards
  if (pat === 'crystal' || pat === 'ice_obs') {
    return { kind: 'ice', c1: '#ffffff', c2: '#70f3ff', tier: 3 };
  }
  // Cosmic / Nebula / Quasar starlight
  if (pat === 'galaxy' || pat === 'nebula' || pat === 'quasar') {
    return { kind: 'cosmic', c1: '#ff66e5', c2: '#3de8ff', tier: 3 };
  }
  // Electric lightning bolts
  if (pat === 'lightning' || pat === 'bolt' || pat === 'thunder' || pat === 'orion') {
    return { kind: 'electric', c1: '#ffffff', c2: pat === 'thunder' || pat === 'orion' ? '#ffe135' : '#3de8ff', tier: 2 };
  }
  // Hellfire / Magma / Dragon spine embers
  if (pat === 'flames' || pat === 'trident' || pat === 'magma' || pat === 'spine' || pat === 'horns') {
    return { kind: 'fire', c1: '#ffe066', c2: '#ff3b14', tier: 2 };
  }
  // Toxic / Acid / Dragon emerald plasma
  if (pat === 'scythe' || pat === 'nuclear' || pat === 'dragon') {
    return { kind: 'toxic', c1: '#c8ff8c', c2: '#2ee66b', tier: 2 };
  }
  // Abyssal bioluminescent sonar waves
  if (pat === 'abyss') {
    return { kind: 'abyss', c1: '#b8fff5', c2: '#00f5d4', tier: 2 };
  }
  // Synthwave / Cyberpunk neon pulses
  if (pat === 'synth' || pat === 'tokyo' || pat === 'psycho') {
    return { kind: 'neon', c1: '#ff3de5', c2: '#3de8ff', tier: 2 };
  }
  // Metal / Axe / Skull / Samurai / Runes steel glint + crimson/gold sparks
  if (pat === 'axe' || pat === 'skull' || pat === 'runes' || pat === 'samurai' || pat === 'shark' || pat === 'metal') {
    return { kind: 'steel', c1: '#ffffff', c2: inst.rail || '#ff3d5a', tier: 2 };
  }
  // Iconic rock legends & double-neck golden aura glints
  if (inst.cat === 'Lendas' || pat === 'double' || pat === 'pharaoh' || pat === 'spades' || pat === 'splatter' || pat === 'chrome') {
    return { kind: 'legend', c1: '#fff6c2', c2: inst.rail || '#ffd23f', tier: 1 };
  }
  // Career unlock rare guitars (Ares, Verde Ácida, Ouro)
  if (inst.cat === 'Carreira') {
    return { kind: 'legend', c1: '#ffffff', c2: inst.rail || '#c86bff', tier: 1 };
  }
  // ALL Basses get a signature sub-bass shockwave pulse!
  if (isBass) {
    return { kind: 'bass_wave', c1: '#d8f6ff', c2: inst.rail || '#3de8ff', tier: 1 };
  }
  // Custom shop guitars get subtle colored energy sparks
  if (inst.price > 0) {
    return { kind: 'legend', c1: '#ffffff', c2: inst.rail || '#ffd23f', tier: 1 };
  }
  return null;
}

function drawJaggedArc(g, x1, y1, x2, y2, segs, amp, col, width, seed) {
  g.beginPath();
  g.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const f = i / segs;
    const j = Math.sin(seed * 7.3 + i * 19.1) * amp;
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const len = Math.hypot(nx, ny) || 1;
    g.lineTo(x1 + (x2 - x1) * f + (nx / len) * j, y1 + (y2 - y1) * f + (ny / len) * j);
  }
  g.lineTo(x2, y2);
  g.strokeStyle = col;
  g.lineWidth = width;
  g.stroke();
}

// Small, punchy live-stage FX right around the guitar/bass in the musician's hands!
export function drawInstrumentStageFx(g, inst, ms, beat, hype = 0.5) {
  const fx = getInstrumentFx(inst);
  if (!fx) return;

  const pulse = 0.55 + beat * 0.65 + hype * 0.35;
  const tick = Math.floor(ms / 85);

  g.save();
  g.globalCompositeOperation = 'lighter';

  if (fx.kind === 'ever') {
    // Ever signature electric purple + cyan prismatic lightning + orbiting prism diamonds + sub-wave!
    const gr = g.createRadialGradient(-10, 0, 4, -10, 0, 46);
    gr.addColorStop(0, '#ffffff55');
    gr.addColorStop(0.5, '#c85cff38');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(-10, 0, 46, 0, Math.PI * 2);
    g.fill();

    // Expanding violet-cyan shockwave ring on the beat
    const ring = (ms / 720) % 1;
    g.globalAlpha = (1 - ring) * (0.45 + beat * 0.45);
    g.strokeStyle = fx.c2;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(-10, 0, 12 + ring * 32, 8 + ring * 20, 0, 0, Math.PI * 2);
    g.stroke();

    // Intertwined purple & cyan lightning bolts!
    g.globalAlpha = 0.95;
    g.lineJoin = 'round';
    for (let b = 0; b < 2; b++) {
      const outer = b === 0 ? '#c85cff' : '#3de8ff';
      const yA = (b === 0 ? -15 : 15) + Math.sin(tick * 2.3 + b) * 5;
      const yB = (b === 0 ? -5 : 5) + Math.cos(tick * 3.1 + b) * 6;
      drawJaggedArc(g, -34, yA, 58, yB, 6, 5.8 * pulse, outer, 3.4, tick + b * 13);
      drawJaggedArc(g, -34, yA, 58, yB, 6, 5.8 * pulse, '#ffffff', 1.3, tick + b * 13);
    }

    // Floating prismatic diamonds
    for (let i = 0; i < 6; i++) {
      const ph = (ms / 1150 + i * 0.19) % 1;
      const px = -28 + i * 16 + Math.sin(ms / 240 + i) * 5;
      const py = -10 - ph * 26;
      const r = 3.2 * Math.sin(ph * Math.PI);
      if (r < 0.3) continue;
      g.globalAlpha = 0.9;
      g.fillStyle = i % 2 ? '#3de8ff' : '#e09eff';
      g.beginPath();
      g.moveTo(px, py - r);
      g.lineTo(px + r * 0.7, py);
      g.lineTo(px, py + r);
      g.lineTo(px - r * 0.7, py);
      g.closePath();
      g.fill();
    }
  } else if (fx.kind === 'angel' || fx.kind === 'eclipse') {
    // Crisp white celestial lightning arcs + floating glowing feathers!
    const gr = g.createRadialGradient(-8, 0, 4, -8, 0, 42);
    gr.addColorStop(0, fx.c1 + '55');
    gr.addColorStop(0.55, fx.c2 + '28');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(-8, 0, 42, 0, Math.PI * 2);
    g.fill();

    // 2 crackling white/gold (or eclipse crimson) lightning bolts around the wings & neck
    g.lineJoin = 'round';
    for (let b = 0; b < 2; b++) {
      const colOuter = fx.kind === 'eclipse' && b === 1 ? '#ff245b' : fx.c2;
      const colCore = '#ffffff';
      const yA = (b === 0 ? -16 : 16) + Math.sin(tick * 2.1 + b) * 5;
      const yB = (b === 0 ? -6 : 6) + Math.cos(tick * 3.3 + b) * 6;
      drawJaggedArc(g, -30, yA, 52, yB, 6, 5.5 * pulse, colOuter, 3.2, tick + b * 11);
      drawJaggedArc(g, -30, yA, 52, yB, 6, 5.5 * pulse, colCore, 1.3, tick + b * 11);
    }

    // Small drifting radiant feathers/sparks
    for (let i = 0; i < 5; i++) {
      const ph = ((ms / 1100 + i * 0.21) % 1);
      const fxX = -26 + i * 16 + Math.sin(ms / 240 + i) * 6;
      const fxY = -12 - ph * 28;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.85;
      g.fillStyle = fx.kind === 'eclipse' && i % 2 ? '#ff3b6b' : '#ffffff';
      g.beginPath();
      g.ellipse(fxX, fxY, 3.4, 1.3, -0.5 + ph, 0, Math.PI * 2);
      g.fill();
    }
  } else if (fx.kind === 'electric') {
    g.lineJoin = 'round';
    for (let b = 0; b < 2; b++) {
      const sx = -26 + b * 18;
      const sy = (b ? 14 : -14) + Math.sin(tick * 4 + b) * 4;
      const ex = 44 + b * 18;
      const ey = (b ? -6 : 6) + Math.cos(tick * 3 + b) * 4;
      drawJaggedArc(g, sx, sy, ex, ey, 6, 6 * pulse, fx.c2, 3, tick + b * 7);
      drawJaggedArc(g, sx, sy, ex, ey, 6, 6 * pulse, '#ffffff', 1.2, tick + b * 7);
    }
  } else if (fx.kind === 'fire') {
    for (let i = 0; i < 7; i++) {
      const ph = (ms / 720 + i * 0.17) % 1;
      const px = -26 + i * 12 + Math.sin(ms / 140 + i * 3) * 4;
      const py = 4 - ph * 30;
      g.globalAlpha = (1 - ph) * 0.9;
      g.fillStyle = ph < 0.45 ? fx.c1 : fx.c2;
      g.beginPath();
      g.arc(px, py, (1 - ph) * 3.6 + 0.8, 0, Math.PI * 2);
      g.fill();
    }
  } else if (fx.kind === 'ice') {
    // Twinkling frost crystal stars & cold vapor
    for (let i = 0; i < 6; i++) {
      const ph = (ms / 1200 + i * 0.19) % 1;
      const px = -28 + i * 14 + Math.cos(ms / 300 + i) * 5;
      const py = Math.sin(i * 2.1 + ms / 320) * 14 - ph * 14;
      const r = (2.2 + Math.sin(ms / 120 + i) * 1.2) * Math.sin(ph * Math.PI);
      if (r <= 0.2) continue;
      g.globalAlpha = 0.85;
      g.strokeStyle = i % 2 ? '#ffffff' : fx.c2;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(px - r, py);
      g.lineTo(px + r, py);
      g.moveTo(px, py - r);
      g.lineTo(px, py + r);
      g.stroke();
    }
  } else if (fx.kind === 'cosmic') {
    // Orbiting nebula sparkles
    for (let i = 0; i < 7; i++) {
      const a = ms / 650 + (i * Math.PI * 2) / 7;
      const px = 4 + Math.cos(a) * (34 + (i % 2) * 10);
      const py = Math.sin(a) * 16;
      g.globalAlpha = 0.55 + 0.4 * Math.sin(ms / 160 + i);
      g.fillStyle = i % 2 ? fx.c1 : fx.c2;
      g.beginPath();
      g.arc(px, py, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (fx.kind === 'toxic') {
    // Expanding neon green pulse ring + acid sparks
    const ring = (ms / 850) % 1;
    g.globalAlpha = (1 - ring) * 0.65;
    g.strokeStyle = fx.c2;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(-8, 0, 14 + ring * 26, 9 + ring * 16, 0, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const ph = (ms / 800 + i * 0.23) % 1;
      g.globalAlpha = (1 - ph) * 0.85;
      g.fillStyle = i % 2 ? fx.c1 : fx.c2;
      g.beginPath();
      g.arc(-22 + i * 14, -ph * 22, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (fx.kind === 'abyss' || fx.kind === 'bass_wave') {
    // Sub-bass / bioluminescent expanding soundwave rings on the beat!
    const ring = (ms / 760) % 1;
    g.globalAlpha = (1 - ring) * (0.45 + beat * 0.4);
    g.strokeStyle = fx.c2;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(-10, 0, 12 + ring * 30, 8 + ring * 20, 0, 0, Math.PI * 2);
    g.stroke();
    if (fx.kind === 'abyss') {
      for (let i = 0; i < 5; i++) {
        const ph = (ms / 1100 + i * 0.22) % 1;
        g.globalAlpha = Math.sin(ph * Math.PI) * 0.8;
        g.strokeStyle = fx.c1;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(-22 + i * 15 + Math.sin(ms / 200 + i) * 3, 6 - ph * 28, 2.2, 0, Math.PI * 2);
        g.stroke();
      }
    }
  } else if (fx.kind === 'neon') {
    // Retro laser glow + sharp cyan/magenta glints
    const ph = (ms / 600) % 1;
    g.globalAlpha = 0.65;
    g.strokeStyle = ph < 0.5 ? fx.c1 : fx.c2;
    g.lineWidth = 1.6;
    const lx = -30 + ph * 95;
    g.beginPath();
    g.moveTo(lx, -14);
    g.lineTo(lx - 8, 14);
    g.stroke();
  } else {
    // Steel / Legend subtle metallic shimmer & sparks
    for (let i = 0; i < 4; i++) {
      const ph = (ms / 950 + i * 0.27) % 1;
      const px = -22 + i * 18;
      const py = Math.sin(i * 3.1) * 10 - ph * 14;
      const r = Math.sin(ph * Math.PI) * 3.2;
      if (r < 0.3) continue;
      g.globalAlpha = 0.8;
      g.fillStyle = i % 2 ? fx.c1 : fx.c2;
      g.beginPath();
      g.arc(px, py, r * 0.7, 0, Math.PI * 2);
      g.fill();
    }
  }

  g.restore();
}

// Subtle, badass signature effects along the guitar highway rails during gameplay!
export function drawHighwayInstrumentFx(g, G, inst, ms, beat, pw, sb) {
  const fx = getInstrumentFx(inst);
  if (!fx || pw) return; // Star Power already has its own massive cyan lightning!

  const { cx, nw, top, H, lw } = G;
  const h2 = nw / 2;
  const xa = (s) => cx - h2 * s;
  const xb = (s) => cx + h2 * s;
  const tick = Math.floor(ms / 95);

  g.save();
  g.globalCompositeOperation = 'lighter';

  if (fx.kind === 'ever' || fx.kind === 'angel' || fx.kind === 'eclipse' || fx.kind === 'electric') {
    // Small crisp crackling lightning hugging the left & right rails!
    g.lineJoin = 'round';
    for (const side of [-1, 1]) {
      const col =
        fx.kind === 'ever'
          ? '#ffffff'
          : fx.kind === 'eclipse'
            ? side < 0
              ? fx.c1
              : fx.c2
            : fx.kind === 'angel'
              ? '#ffffff'
              : fx.c2;
      const colGlow =
        fx.kind === 'ever'
          ? side < 0
            ? '#c85cff'
            : '#3de8ff'
          : fx.kind === 'eclipse'
            ? side < 0
              ? '#ffd23f'
              : '#ff245b'
            : fx.c2;
      const f0 = 0.15 + ((tick * 0.13 + (side > 0 ? 0.45 : 0)) % 0.45);
      const f1 = Math.min(0.98, f0 + 0.34);
      const s0 = 0.3125 + (sb - 0.3125) * f0;
      const s1 = 0.3125 + (sb - 0.3125) * f1;
      const y0 = top + (H - top) * f0;
      const y1 = top + (H - top) * f1;
      const x0 = side < 0 ? xa(s0) : xb(s0);
      const x1 = side < 0 ? xa(s1) : xb(s1);
      g.globalAlpha = 0.45 + beat * 0.35;
      drawJaggedArc(g, x0, y0, x1, y1, 6, 7 * s1, colGlow, 4.5, tick + side * 5);
      g.globalAlpha = 0.85;
      drawJaggedArc(g, x0, y0, x1, y1, 6, 7 * s1, col, 1.6, tick + side * 5);
    }
    // Floating small white feathers drifting gently outside the rails on Angel guitars!
    if (fx.kind === 'ever') {
    // Ever signature electric purple + cyan prismatic lightning + orbiting prism diamonds + sub-wave!
    const gr = g.createRadialGradient(-10, 0, 4, -10, 0, 46);
    gr.addColorStop(0, '#ffffff55');
    gr.addColorStop(0.5, '#c85cff38');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(-10, 0, 46, 0, Math.PI * 2);
    g.fill();

    // Expanding violet-cyan shockwave ring on the beat
    const ring = (ms / 720) % 1;
    g.globalAlpha = (1 - ring) * (0.45 + beat * 0.45);
    g.strokeStyle = fx.c2;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(-10, 0, 12 + ring * 32, 8 + ring * 20, 0, 0, Math.PI * 2);
    g.stroke();

    // Intertwined purple & cyan lightning bolts!
    g.globalAlpha = 0.95;
    g.lineJoin = 'round';
    for (let b = 0; b < 2; b++) {
      const outer = b === 0 ? '#c85cff' : '#3de8ff';
      const yA = (b === 0 ? -15 : 15) + Math.sin(tick * 2.3 + b) * 5;
      const yB = (b === 0 ? -5 : 5) + Math.cos(tick * 3.1 + b) * 6;
      drawJaggedArc(g, -34, yA, 58, yB, 6, 5.8 * pulse, outer, 3.4, tick + b * 13);
      drawJaggedArc(g, -34, yA, 58, yB, 6, 5.8 * pulse, '#ffffff', 1.3, tick + b * 13);
    }

    // Floating prismatic diamonds
    for (let i = 0; i < 6; i++) {
      const ph = (ms / 1150 + i * 0.19) % 1;
      const px = -28 + i * 16 + Math.sin(ms / 240 + i) * 5;
      const py = -10 - ph * 26;
      const r = 3.2 * Math.sin(ph * Math.PI);
      if (r < 0.3) continue;
      g.globalAlpha = 0.9;
      g.fillStyle = i % 2 ? '#3de8ff' : '#e09eff';
      g.beginPath();
      g.moveTo(px, py - r);
      g.lineTo(px + r * 0.7, py);
      g.lineTo(px, py + r);
      g.lineTo(px - r * 0.7, py);
      g.closePath();
      g.fill();
    }
  } else if (fx.kind === 'angel' || fx.kind === 'eclipse') {
      for (let i = 0; i < 4; i++) {
        const ph = (ms / 1800 + i * 0.25) % 1;
        const side = i % 2 ? 1 : -1;
        const s = 0.35 + (sb - 0.35) * ph;
        const y = top + (H - top) * ph;
        const x = (side < 0 ? xa(s) : xb(s)) + side * (12 + Math.sin(ms / 300 + i) * 7) * s;
        g.globalAlpha = Math.sin(ph * Math.PI) * 0.7;
        g.fillStyle = fx.kind === 'eclipse' && side > 0 ? '#ff3b6b' : '#ffffff';
        g.beginPath();
        g.ellipse(x, y, 5 * s, 2 * s, side * 0.5 + ph, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (fx.kind === 'fire' || fx.kind === 'toxic' || fx.kind === 'ice' || fx.kind === 'cosmic') {
    // Rising signature sparks/shards/stars hugging the outer edges of the fretboard rails
    for (let i = 0; i < 6; i++) {
      const ph = (ms / 1400 + i * 0.17) % 1;
      const side = i % 2 ? 1 : -1;
      const pPos = fx.kind === 'fire' ? 1 - ph : ph;
      const s = 0.32 + (sb - 0.32) * pPos;
      const y = top + (H - top) * pPos;
      const x = (side < 0 ? xa(s) : xb(s)) + side * (7 + Math.sin(ms / 220 + i * 2) * 5) * s;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.75;
      g.fillStyle = i % 3 === 0 ? fx.c1 : fx.c2;
      if (fx.kind === 'ice') {
        const r = 4 * s;
        g.beginPath();
        g.moveTo(x, y - r);
        g.lineTo(x + r * 0.7, y);
        g.lineTo(x, y + r);
        g.lineTo(x - r * 0.7, y);
        g.closePath();
        g.fill();
      } else {
        g.beginPath();
        g.arc(x, y, (2.2 + beat * 1.4) * s, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (fx.kind === 'bass_wave' || fx.kind === 'abyss' || fx.kind === 'neon') {
    // Beat-synced glowing pulse traveling down both rails!
    const ph = (ms / 900) % 1;
    const s = 0.3125 + (sb - 0.3125) * ph;
    const y = top + (H - top) * ph;
    g.globalAlpha = Math.sin(ph * Math.PI) * (0.45 + beat * 0.45);
    for (const x of [xa(s), xb(s)]) {
      const gr = g.createRadialGradient(x, y, 1, x, y, lw * 0.35 * s);
      gr.addColorStop(0, fx.c1);
      gr.addColorStop(0.5, fx.c2);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, lw * 0.35 * s, 0, Math.PI * 2);
      g.fill();
    }
  }

  g.restore();
}
