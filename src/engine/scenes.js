import { STAGE_LIGHTS } from '../data/constants';

const rnd = (i) => {
  const v = Math.sin(i * 91.7 + 7) * 43758.5;
  return v - Math.floor(v);
};

const box = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

const circ = (g, x, y, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};

const line = (g, a, b, c, d, col, w) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(a, b);
  g.lineTo(c, d);
  g.stroke();
};

const vg = (g, a, b, c1, c2) => {
  const q = g.createLinearGradient(0, a, 0, b);
  q.addColorStop(0, c1);
  q.addColorStop(1, c2);
  return q;
};

const poly = (g, pts, fill) => {
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};

const glow = (g, x, y, r, c, a) => {
  g.globalAlpha = a;
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c);
  q.addColorStop(1, c + '00');
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
};

const neon = (g, text, x, y, size, c) => {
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
};

const truss = (g, x1, y1, x2, y2, w) => {
  const v = x1 === x2;
  const n = Math.ceil((v ? y2 - y1 : x2 - x1) / w);
  line(g, x1, y1, x2, y2, '#596078', 3);
  line(g, x1 + (v ? w : 0), y1 + (v ? 0 : w), x2 + (v ? w : 0), y2 + (v ? 0 : w), '#596078', 3);
  for (let i = 0; i < n; i++) {
    const a = i * w;
    const b = a + w;
    const s = i % 2;
    if (v) line(g, x1 + s * w, y1 + a, x1 + (1 - s) * w, y1 + b, '#3c4258', 2);
    else line(g, x1 + a, y1 + s * w, x1 + b, y1 + (1 - s) * w, '#3c4258', 2);
  }
};

const stacks = (g, W, fy, u) => {
  for (const sx of [0.04, 0.96]) {
    for (let k = 0; k < 2; k++) {
      const x = W * sx;
      const y = fy - (k + 1) * 70 * u;
      box(g, x - 38 * u, y, 76 * u, 68 * u, '#15101f');
      for (const d of [-15, 15]) {
        circ(g, x + d * u, y + 34 * u, 14 * u, '#05030a');
        circ(g, x + d * u, y + 34 * u, 5 * u, '#2a2438');
      }
    }
  }
};

// Cached static architectural backdrop for all 9 venues
export function drawSceneBackdrop(g, scene, W, H, fy, u) {
  if (scene === 0) {
    // 0. Arena lotada
    box(g, 0, 0, W, H, vg(g, 0, fy, '#12061f', '#2b0f45'));
    box(g, W * 0.33, H * 0.035, W * 0.34, H * 0.2, '#08040f');
    g.strokeStyle = '#596078';
    g.lineWidth = 5;
    g.strokeRect(W * 0.33, H * 0.035, W * 0.34, H * 0.2);
    neon(g, 'ARES HERO', W / 2, H * 0.115, H * 0.06, '#c2249a');
    for (let i = 0; i < 260; i++) circ(g, rnd(i) * W, fy - rnd(i + 400) * H * 0.09, 2 + rnd(i + 9) * 3, '#1a0c2a');
    truss(g, 0, H * 0.005, W, H * 0.005, H * 0.022);
    for (const x of [0.21, 0.79]) truss(g, W * x, 0, W * x, fy, H * 0.022);
    stacks(g, W, fy, u);
    box(g, 0, fy, W, H, vg(g, fy, fy + H * 0.2, '#241338', '#0a0512'));
  } else if (scene === 1) {
    // 1. Festival ao ar livre
    box(g, 0, 0, W, H, vg(g, 0, fy, '#050b2a', '#5a2a6e'));
    for (let i = 0; i < 120; i++) circ(g, rnd(i) * W, rnd(i + 200) * fy * 0.7, rnd(i + 50) * 1.5, '#fff');
    glow(g, W * 0.8, H * 0.09, H * 0.12, '#fff3c4', 0.5);
    circ(g, W * 0.8, H * 0.09, H * 0.035, '#fff3c4');
    for (const [h, c] of [
      [0.17, '#24144a'],
      [0.09, '#140a2e'],
    ]) {
      const p = [0, fy];
      for (let i = 0; i <= 8; i++) p.push((i * W) / 8, fy - H * h * (0.4 + rnd(i + h * 90) * 0.8));
      p.push(W, fy);
      poly(g, p, c);
    }
    for (const x of [0.01, 0.955]) truss(g, W * x, H * 0.02, W * x, fy, H * 0.03);
    stacks(g, W, fy, u);
    box(g, 0, fy, W, H, vg(g, fy, fy + H * 0.2, '#3b2a22', '#0d0907'));
    for (let i = 1; i < 14; i++) line(g, (i * W) / 14, fy, ((i * W) / 14 - W / 2) * 2.6 + W / 2, H, '#0006', 2);
  } else if (scene === 2) {
    // 2. Bar do rock
    box(g, 0, 0, W, H, '#3a1712');
    const bh = H * 0.026;
    const bw = bh * 2.8;
    for (let r = 0; r * bh < fy; r++) {
      for (let c = -1; c * bw < W; c++) {
        box(g, c * bw + ((r % 2) * bw) / 2 + 2, r * bh + 2, bw - 3, bh - 3, ['#6e2c1f', '#7d3524', '#5f261c'][Math.floor(rnd(r * 31 + c) * 3)]);
      }
    }
    for (const x0 of [0.02, 0.75]) {
      for (let k = 0; k < 3; k++) {
        const y = H * (0.11 + k * 0.085);
        box(g, W * x0, y, W * 0.23, H * 0.012, '#2a1408');
        for (let i = 0; i < 11; i++) {
          const x = W * x0 + (i + 0.3) * W * 0.021;
          const h = H * (0.035 + rnd(i + k * 20 + x0 * 9) * 0.02);
          const c = ['#2f9e58', '#c9822b', '#4a7fd0', '#b83b4e', '#d8d2b0'][Math.floor(rnd(i * 7 + k) * 5)];
          box(g, x, y - h, W * 0.011, h, c);
          box(g, x + W * 0.0035, y - h - H * 0.012, W * 0.004, H * 0.012, c);
          box(g, x + 2, y - h + 3, 2, h - 6, '#fff5');
        }
      }
    }
    neon(g, 'BAR DO ARES', W / 2, H * 0.1, H * 0.065, '#35e0ff');
    circ(g, W * 0.34, H * 0.19, H * 0.045, '#111');
    ['#b83b4e', '#d8d2b0', '#2f9e58', '#b83b4e'].forEach((c, i) => circ(g, W * 0.34, H * 0.19, H * (0.035 - i * 0.01), c));
    box(g, 0, fy, W, H, '#4a2a14');
    for (let i = 0; i < 16; i++) {
      const y = fy + i * i * H * 0.003 + i * H * 0.008;
      line(g, 0, y, W, y, '#2a1408', 2);
    }
    box(g, 0, 0, W, fy, '#0003');
  } else if (scene === 3) {
    // 3. Restaurante chique
    box(g, 0, 0, W, H, vg(g, 0, fy, '#0c2620', '#16453a'));
    for (const x of [0.13, 0.29, 0.5, 0.71, 0.87]) {
      const w = W * 0.11;
      const l = W * x - w / 2;
      const t = H * 0.11;
      g.save();
      g.beginPath();
      g.moveTo(l, fy - H * 0.05);
      g.lineTo(l, t);
      g.arc(W * x, t, w / 2, Math.PI, 0);
      g.lineTo(l + w, fy - H * 0.05);
      g.closePath();
      g.fillStyle = vg(g, H * 0.03, fy, '#0a1238', '#3b2b66');
      g.fill();
      g.clip();
      for (let i = 0; i < 9; i++) {
        const h = H * (0.05 + rnd(i + x * 70) * 0.13);
        const bx = l + (i * w) / 9;
        box(g, bx, fy - h, w / 9 - 1, h, '#090b1c');
        for (let j = 0; j < 5; j++) if (rnd(i * 9 + j + x * 30) > 0.5) box(g, bx + 3, fy - h + 5 + j * H * 0.02, 3, 4, '#ffd978');
      }
      g.restore();
      g.strokeStyle = '#d9b45a';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(l, fy - H * 0.05);
      g.lineTo(l, t);
      g.arc(W * x, t, w / 2, Math.PI, 0);
      g.lineTo(l + w, fy - H * 0.05);
      g.closePath();
      g.stroke();
    }
    box(g, 0, fy - H * 0.05, W, H * 0.05, '#2b140d');
    box(g, 0, fy - H * 0.052, W, 4, '#d9b45a');
    box(g, 0, fy, W, H, '#d9d0bd');
    const tw = W / 14;
    for (let r = 0, y = fy; y < H; r++) {
      const h = H * 0.025 * (1 + r * 0.45);
      for (let c = 0; c < 14; c++) if ((c + r) % 2) box(g, c * tw, y, tw, h, '#2a2630');
      y += h;
    }
    box(g, 0, fy, W, H, vg(g, fy, H, '#0003', '#000c'));
  } else if (scene === 4) {
    // 4. NOVO: Topo de Arranha-Céu (noite cyberpunk/metrópole com heliporto!)
    box(g, 0, 0, W, H, vg(g, 0, fy, '#05081d', '#24144c'));
    for (let i = 0; i < 90; i++) circ(g, rnd(i * 3) * W, rnd(i + 77) * fy * 0.65, rnd(i + 9) * 1.4, '#e8f4ff');
    // Distant neon skyscrapers
    for (let i = 0; i < 26; i++) {
      const bw = W * (0.028 + rnd(i * 7) * 0.036);
      const bh = H * (0.08 + rnd(i * 13) * 0.24);
      const bx = (i / 26) * W - bw * 0.2;
      box(g, bx, fy - bh, bw - 2, bh, i % 2 ? '#0c1028' : '#131636');
      // Skyscraper neon roof trim
      if (i % 3 === 0) box(g, bx, fy - bh, bw - 2, 2.5, i % 2 ? '#ff2ed1' : '#3de8ff');
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 3; c++) {
          if (rnd(i * 31 + r * 7 + c) > 0.55) {
            box(g, bx + 4 + c * (bw / 3.4), fy - bh + 8 + r * H * 0.024, 3, 4, rnd(i + r) > 0.7 ? '#3de8ff' : '#ffd978');
          }
        }
      }
    }
    // Rooftop safety railing
    line(g, 0, fy - H * 0.035, W, fy - H * 0.035, '#4c5775', 2.5);
    for (let i = 0; i <= 24; i++) line(g, (i * W) / 24, fy - H * 0.035, (i * W) / 24, fy, '#3a435c', 2);
    // Concrete helipad deck
    box(g, 0, fy, W, H, vg(g, fy, H, '#252a3d', '#0b0d17'));
    g.strokeStyle = 'rgba(255,210,63,.35)';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(W / 2, fy + H * 0.12, W * 0.3, H * 0.08, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (scene === 5) {
    // 5. NOVO: Floresta Encantada (luar místico, árvores antigas e ruínas de pedra)
    box(g, 0, 0, W, H, vg(g, 0, fy, '#04141f', '#15424a'));
    for (let i = 0; i < 110; i++) circ(g, rnd(i * 5) * W, rnd(i + 150) * fy * 0.65, rnd(i + 19) * 1.4, '#d9fff6');
    // Giant glowing full moon
    glow(g, W * 0.5, H * 0.14, H * 0.19, '#b8fff0', 0.45);
    circ(g, W * 0.5, H * 0.14, H * 0.068, '#e8fff9');
    // Layered silhouette pine/ancient forest
    for (const [col, scale] of [
      ['#0c2a30', 0.24],
      ['#071b21', 0.16],
    ]) {
      for (let i = 0; i < 18; i++) {
        const tx = (i + rnd(i + scale * 40) * 0.6) * (W / 17);
        const th = H * (scale + rnd(i * 11 + scale * 10) * 0.09);
        const tw = W * 0.055;
        poly(g, [tx, fy - th, tx - tw, fy, tx + tw, fy], col);
      }
    }
    // Ancient mossy stone stage floor
    box(g, 0, fy, W, H, vg(g, fy, H, '#1b382e', '#07120e'));
    for (let i = 0; i < 14; i++) {
      box(g, (i * W) / 14 + 3, fy + 4, W / 14 - 6, H * 0.03, '#274d3f');
    }
  } else if (scene === 6) {
    // 6. NOVO: Praia ao Pôr do Sol (sol gigante tropical, oceano e palmeiras)
    const sky = g.createLinearGradient(0, 0, 0, fy);
    sky.addColorStop(0, '#2b1055');
    sky.addColorStop(0.45, '#b8297b');
    sky.addColorStop(0.82, '#ff6b4a');
    sky.addColorStop(1, '#ffd25a');
    box(g, 0, 0, W, fy, sky);
    // Giant retro sunset sun
    glow(g, W * 0.5, fy * 0.68, H * 0.22, '#ffe066', 0.5);
    circ(g, W * 0.5, fy * 0.68, H * 0.085, '#ffe875');
    // Ocean band
    box(g, 0, fy * 0.72, W, fy * 0.28, vg(g, fy * 0.72, fy, '#5c1e5c', '#1c1540'));
    // Wooden boardwalk beach stage
    box(g, 0, fy, W, H, vg(g, fy, H, '#5e3c24', '#1c1008'));
    for (let i = 0; i < 15; i++) {
      const y = fy + i * i * H * 0.0028 + i * H * 0.008;
      line(g, 0, y, W, y, '#382012', 2);
    }
  } else if (scene === 7) {
    // 7. NOVO: Vulcão Infernal (cratera de lava, penhascos de obsidiana e céu de brasa)
    box(g, 0, 0, W, H, vg(g, 0, fy, '#1a0408', '#6b120e'));
    // Erupting volcano silhouette in center
    glow(g, W * 0.5, H * 0.14, H * 0.22, '#ff5e00', 0.6);
    poly(g, [W * 0.26, fy, W * 0.44, H * 0.12, W * 0.56, H * 0.12, W * 0.74, fy], '#1a090c');
    // Glowing lava crater + lava streams down volcano
    poly(g, [W * 0.445, H * 0.12, W * 0.555, H * 0.12, W * 0.53, H * 0.17, W * 0.47, H * 0.17], '#ffaa00');
    poly(g, [W * 0.48, H * 0.14, W * 0.51, H * 0.14, W * 0.56, fy, W * 0.5, fy], '#ff4500');
    poly(g, [W * 0.45, H * 0.14, W * 0.47, H * 0.14, W * 0.39, fy, W * 0.36, fy], '#ff6a00');
    // Jagged side obsidian cliffs
    poly(g, [0, fy, 0, H * 0.08, W * 0.16, H * 0.18, W * 0.24, fy], '#120508');
    poly(g, [W, fy, W, H * 0.09, W * 0.84, H * 0.17, W * 0.76, fy], '#120508');
    // Volcanic basalt stage with lava rim
    box(g, 0, fy, W, H, vg(g, fy, H, '#240f10', '#0a0304'));
  } else if (scene === 8) {
    // 8. NOVO: Estação Espacial (cúpula panorâmica orbital olhando a Terra e nebulosa!)
    box(g, 0, 0, W, H, vg(g, 0, fy, '#030512', '#101438'));
    for (let i = 0; i < 160; i++) circ(g, rnd(i * 7) * W, rnd(i + 300) * fy, 0.7 + rnd(i + 13) * 1.5, i % 5 === 0 ? '#8ceeff' : '#fff');
    // Colorful space nebula glow
    glow(g, W * 0.24, H * 0.15, H * 0.2, '#b026ff', 0.35);
    glow(g, W * 0.78, H * 0.12, H * 0.18, '#00d9ff', 0.3);
    // Giant glowing planet Earth rising from horizon
    glow(g, W * 0.5, fy + H * 0.08, H * 0.3, '#2898ff', 0.5);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, fy);
    g.clip();
    circ(g, W * 0.5, fy + H * 0.13, H * 0.26, '#1452b8');
    // Continents
    g.fillStyle = '#249468';
    g.beginPath();
    g.ellipse(W * 0.44, fy - H * 0.04, H * 0.07, H * 0.04, -0.3, 0, Math.PI * 2);
    g.ellipse(W * 0.57, fy - H * 0.02, H * 0.06, H * 0.05, 0.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Viewport structural ribs
    for (const x of [0.18, 0.82]) line(g, W * x, 0, W * (x + (x < 0.5 ? 0.04 : -0.04)), fy, '#2b3859', 6);
    line(g, 0, H * 0.03, W, H * 0.03, '#2b3859', 5);
    // Metallic sci-fi deck floor
    box(g, 0, fy, W, H, vg(g, fy, H, '#182238', '#080c17'));
    for (let i = 1; i < 12; i++) line(g, (i * W) / 12, fy, ((i * W) / 12 - W / 2) * 2.4 + W / 2, H, 'rgba(61,232,255,.16)', 1.5);
  } else {
    // 9. Garagem (Fase 1 da Carreira: garagem de casa com portão metálico, pôsteres, ferramentas, amps e tapete!)
    box(g, 0, 0, W, fy, vg(g, 0, fy, '#1d1b26', '#2e2a38'));
    // Cinderblock garage wall joints
    const ch = H * 0.036;
    const cw = ch * 2.2;
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = 1.5;
    for (let r = 0; r * ch < fy; r++) {
      line(g, 0, r * ch, W, r * ch, 'rgba(0,0,0,.24)', 1.4);
      for (let c = 0; c * cw < W; c++) {
        const bx = c * cw + ((r % 2) * cw) / 2;
        line(g, bx, r * ch, bx, (r + 1) * ch, 'rgba(0,0,0,.2)', 1.4);
      }
    }
    // Exposed wooden ceiling rafters
    box(g, 0, 0, W, H * 0.028, '#2b1c12');
    for (let i = 0; i < 9; i++) {
      box(g, W * (0.04 + i * 0.12), 0, W * 0.016, H * 0.04, '#3d281a');
    }
    // Big ribbed metal roll-up garage door in the center
    const dl = W * 0.25;
    const dw = W * 0.5;
    const dt = H * 0.055;
    const dh = fy - dt;
    box(g, dl - 6, dt - 6, dw + 12, dh + 6, '#15131c');
    box(g, dl, dt, dw, dh, vg(g, dt, fy, '#636878', '#484c5c'));
    for (let k = 1; k < 7; k++) {
      const py = dt + (dh * k) / 7;
      line(g, dl, py, dl + dw, py, '#2b2e3a', 3);
      line(g, dl, py + 2, dl + dw, py + 2, 'rgba(255,255,255,.16)', 1.5);
    }
    // Top frosted garage door window panes (evening twilight outside!)
    for (let w = 0; w < 4; w++) {
      const wx = dl + dw * (0.06 + w * 0.235);
      const ww = dw * 0.175;
      const wy = dt + dh * 0.035;
      const wh = dh * 0.11;
      box(g, wx, wy, ww, wh, vg(g, wy, wy + wh, '#20315c', '#5b3c75'));
      g.strokeStyle = '#242733';
      g.lineWidth = 3;
      g.strokeRect(wx, wy, ww, wh);
    }
    // Garage door center handle & rubber bottom seal
    box(g, W * 0.5 - 22, fy - H * 0.055, 44, 7, '#1c1e26');
    box(g, dl, fy - 5, dw, 5, '#0e0c12');

    // Left wall: tool pegboard + rock posters + taped band setlist
    box(g, W * 0.025, H * 0.08, W * 0.18, H * 0.13, '#4a3522');
    g.strokeStyle = '#261a10';
    g.lineWidth = 3;
    g.strokeRect(W * 0.025, H * 0.08, W * 0.18, H * 0.13);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        circ(g, W * 0.038 + c * W * 0.019, H * 0.095 + r * H * 0.024, 1.4, '#1c120a');
      }
    }
    // Hanging wrench & hammer silhouettes on pegboard
    box(g, W * 0.055, H * 0.105, 5, H * 0.075, '#9ea7b8');
    circ(g, W * 0.057, H * 0.105, 6, '#9ea7b8');
    box(g, W * 0.11, H * 0.11, 5, H * 0.07, '#b57b42');
    box(g, W * 0.098, H * 0.102, 22, 8, '#7d8596');
    // Posters on left & right cinderblock walls
    for (const [px, py, pw0, ph0, bg, acc] of [
      [W * 0.145, H * 0.09, W * 0.068, H * 0.11, '#b82442', '#ffd23f'],
      [W * 0.785, H * 0.075, W * 0.075, H * 0.12, '#1f2d6e', '#3de8ff'],
      [W * 0.875, H * 0.1, W * 0.07, H * 0.11, '#26123b', '#ff4fa3'],
    ]) {
      box(g, px, py, pw0, ph0, bg);
      box(g, px + 5, py + ph0 * 0.25, pw0 - 10, ph0 * 0.35, acc);
      box(g, px + pw0 * 0.35, py - 3, pw0 * 0.3, 6, 'rgba(255,245,205,.7)'); // masking tape!
    }
    // Right side: stacked moving boxes & practice amp
    box(g, W * 0.86, fy - H * 0.11, W * 0.11, H * 0.11, '#8c6642');
    line(g, W * 0.86, fy - H * 0.055, W * 0.97, fy - H * 0.055, '#5e4229', 3);
    box(g, W * 0.885, fy - H * 0.185, W * 0.075, H * 0.075, '#a1774e');
    // Small cozy practice amps on both corners
    for (const ax of [W * 0.04, W * 0.79]) {
      box(g, ax, fy - 58 * u, 56 * u, 58 * u, '#18141f');
      box(g, ax + 5 * u, fy - 52 * u, 46 * u, 11 * u, '#2a2433');
      circ(g, ax + 28 * u, fy - 22 * u, 16 * u, '#09070d');
      circ(g, ax + 28 * u, fy - 22 * u, 5 * u, '#2d2638');
    }

    // Concrete garage floor + worn red/purple band practice rug in center
    box(g, 0, fy, W, H, vg(g, fy, H, '#363340', '#16141c'));
    for (let i = 1; i < 6; i++) {
      line(g, (i * W) / 6, fy, ((i * W) / 6 - W / 2) * 2.2 + W / 2, H, 'rgba(0,0,0,.25)', 2);
    }
    // Band practice rug
    poly(g, [W * 0.16, fy + 8, W * 0.84, fy + 8, W * 0.92, fy + H * 0.16, W * 0.08, fy + H * 0.16], '#4a1b2c');
    poly(g, [W * 0.19, fy + 14, W * 0.81, fy + 14, W * 0.87, fy + H * 0.135, W * 0.13, fy + H * 0.135], '#6b233a');
  }

  const rimCols = ['#c2249a', '#ffb347', '#35e0ff', '#d9b45a', '#ff2ed1', '#45ffb8', '#ff9838', '#ff4500', '#3de8ff', '#ffb84d'];
  line(g, 0, fy, W, fy, rimCols[scene] || '#c2249a', 3);
}

// Helper: wind-blown leaves / petals / papers across outdoor venues
function drawWindParticles(g, W, H, ms, count, colors, speedX, sizeScale = 1, flutter = 1) {
  for (let i = 0; i < count; i++) {
    const sp = speedX * (0.65 + rnd(i * 11) * 0.7);
    const x = ((rnd(i * 7) * W + (ms / 1000) * sp) % (W + 80)) - 40;
    const baseY = rnd(i * 17) * H * 0.78 + H * 0.04;
    const y = baseY + Math.sin(ms / (380 + (i % 5) * 90) + i * 2.1) * 22 * flutter;
    const rot = ms / (280 + (i % 4) * 80) + i * 1.7;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = 0.78;
    g.fillStyle = colors[i % colors.length];
    g.beginPath();
    g.ellipse(0, 0, 6.5 * sizeScale, 3.1 * sizeScale, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
}

// Helper: subtle drifting clouds in outdoor sky
function drawClouds(g, W, fy, ms, col, alpha) {
  g.fillStyle = col;
  g.globalAlpha = alpha;
  for (let i = 0; i < 4; i++) {
    const cw = W * (0.14 + (i % 2) * 0.06);
    const x = ((rnd(i * 23) * W + (ms / 1000) * (10 + i * 4)) % (W + cw * 2)) - cw;
    const y = fy * (0.16 + i * 0.14);
    g.beginPath();
    g.ellipse(x, y, cw * 0.5, fy * 0.055, 0, 0, Math.PI * 2);
    g.ellipse(x + cw * 0.25, y - fy * 0.02, cw * 0.35, fy * 0.045, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

// Live ambient animations for EVERY SINGLE ONE of the 9 venues!
export function drawSceneLive(g, scene, W, H, fy, ms, beat, pw, crowd) {
  g.globalCompositeOperation = 'lighter';

  if (scene === 0) {
    // 0. Arena lotada: spotlights + LED equalizer + crowd camera flashes + drifting stage haze!
    for (let i = 0; i < 6; i++) {
      const ax = (W * (i + 0.5)) / 6;
      const a = Math.sin(ms / 1300 + i * 1.7) * 0.4;
      const bx = ax + Math.sin(a) * fy;
      const c = pw ? '#3de8ff' : STAGE_LIGHTS[(i + Math.floor(ms / 2600)) % 5];
      g.globalAlpha = Math.min(0.5, 0.1 + beat * 0.35 + (pw ? 0.1 : 0)) * (0.5 + crowd.mood * 0.6);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(ax - 4, H * 0.03);
      g.lineTo(ax + 4, H * 0.03);
      g.lineTo(bx + W * 0.035, fy);
      g.lineTo(bx - W * 0.035, fy);
      g.fill();
      g.globalAlpha = 1;
      circ(g, ax, H * 0.03, H * 0.008, c);
    }
    for (let i = 0; i < 20; i++) {
      const h = H * (0.01 + beat * 0.07 * (0.3 + rnd(i + Math.floor(ms / 110))));
      box(g, W * 0.34 + i * W * 0.016, H * 0.228 - h, W * 0.012, h, STAGE_LIGHTS[i % 5]);
    }
    // Live camera flashes popping in the arena stands!
    for (let i = 0; i < 8; i++) {
      const fl = Math.sin(ms / (140 + i * 37) + i * 19);
      if (fl > 0.94) {
        const fx = rnd(Math.floor(ms / 320) + i * 13) * W;
        const fy0 = fy - rnd(i * 29 + Math.floor(ms / 500)) * H * 0.085;
        glow(g, fx, fy0, 14, '#ffffff', 0.85);
      }
    }
    // Subtle stage fog/haze drifting near floor
    g.globalAlpha = 0.08 + beat * 0.06;
    for (let i = 0; i < 4; i++) {
      const hx = ((i * W * 0.32 + (ms / 1000) * 18) % (W + 260)) - 130;
      const gr = g.createRadialGradient(hx, fy + 10, 10, hx, fy + 10, W * 0.18);
      gr.addColorStop(0, pw ? '#3de8ff' : '#c2249a');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(hx - W * 0.18, fy - 40, W * 0.36, 90);
    }
  } else if (scene === 1) {
    // 1. Festival ao ar livre: upward beams + clouds + wind-blown leaves + shooting stars + fireworks!
    for (let i = 0; i < 6; i++) {
      const ax = (W * (i + 0.5)) / 6;
      const a = Math.sin(ms / 1300 + i * 1.7) * 0.4;
      const bx = ax + Math.sin(a) * fy;
      const c = pw ? '#3de8ff' : STAGE_LIGHTS[(i + Math.floor(ms / 2600)) % 5];
      g.globalAlpha = Math.min(0.45, 0.1 + beat * 0.32 + (pw ? 0.1 : 0)) * (0.5 + crowd.mood * 0.6);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(ax - 4, fy);
      g.lineTo(ax + 4, fy);
      g.lineTo(bx + W * 0.035, 0);
      g.lineTo(bx - W * 0.035, 0);
      g.fill();
      g.globalAlpha = 1;
      circ(g, ax, fy, H * 0.008, c);
    }
    // Shooting star every few seconds
    const stPhase = (ms / 4200) % 1;
    if (stPhase < 0.22) {
      const f = stPhase / 0.22;
      const sx = W * (0.15 + f * 0.35);
      const sy = H * (0.04 + f * 0.12);
      g.globalAlpha = Math.sin(f * Math.PI);
      line(g, sx, sy, sx - 36, sy - 12, '#fff8d6', 2);
      g.globalAlpha = 1;
    }
    if (pw || crowd.cheer > 0.2) {
      for (let k = 0; k < 3; k++) {
        const q = (ms / 900 + k / 3) % 1;
        const x = W * (0.2 + 0.3 * k);
        const y = H * (0.1 + 0.05 * (k % 2));
        g.globalAlpha = 1 - q;
        for (let i = 0; i < 14; i++) {
          circ(g, x + Math.cos(i * 0.45) * q * H * 0.11, y + Math.sin(i * 0.45) * q * H * 0.11 + q * q * H * 0.04, 3 * (1 - q) + 1, STAGE_LIGHTS[(k + (i % 2)) % 5]);
        }
        g.globalAlpha = 1;
      }
    }
    g.globalCompositeOperation = 'source-over';
    drawClouds(g, W, fy, ms, '#7b4aa8', 0.16);
    drawWindParticles(g, W, H, ms, 14, ['#58c968', '#ffd23f', '#a67cff'], 65, 0.9, 1);
  } else if (scene === 2) {
    // 2. Bar do rock: swinging pendant lamps + neon flicker + rising cozy warm smoke/dust motes!
    for (const x of [0.2, 0.4, 0.6, 0.8]) {
      const sw = Math.sin(ms / 900 + x * 9) * H * 0.008;
      const lx = W * x + sw;
      const ly = H * 0.055;
      glow(g, lx, ly + H * 0.04, H * 0.16, '#ffb347', 0.28 + beat * 0.2);
      line(g, W * x, 0, lx, ly, '#222', 2);
      g.globalCompositeOperation = 'source-over';
      poly(g, [lx - 6, ly, lx + 6, ly, lx + 17, ly + H * 0.026, lx - 17, ly + H * 0.026], '#1d4a3a');
      g.globalCompositeOperation = 'lighter';
    }
    // Neon hum flicker
    if (Math.sin(ms / 73) + Math.sin(ms / 191) > 1.2) glow(g, W / 2, H * 0.08, H * 0.15, '#35e0ff', 0.28);
    // Warm rising dust/smoke motes under the bar lights
    for (let i = 0; i < 16; i++) {
      const ph = (ms / (3200 + (i % 4) * 700) + rnd(i * 19)) % 1;
      const mx = W * (0.12 + rnd(i * 7) * 0.76) + Math.sin(ms / 700 + i) * 14;
      const my = fy - ph * fy * 0.78;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.35;
      circ(g, mx, my, 2 + (i % 3), '#ffd999');
    }
  } else if (scene === 3) {
    // 3. Restaurante chique: twinkling chandeliers + gently swaying velvet curtains + floating golden dust!
    for (const x of [0.22, 0.5, 0.78]) {
      const cx = W * x;
      const cy = H * 0.075;
      glow(g, cx, cy, H * 0.15, '#ffd27a', 0.3 + beat * 0.08);
      line(g, cx, 0, cx, cy - H * 0.02, '#d9b45a', 2);
      for (const [r, dy, n] of [
        [0.022, -0.018, 5],
        [0.045, 0.012, 9],
      ]) {
        line(g, cx - H * r, cy + H * dy, cx + H * r, cy + H * dy, '#d9b45a', 3);
        for (let i = 0; i < n; i++) {
          const pxx = cx - H * r + (i * 2 * H * r) / (n - 1);
          const f = Math.sin(ms / 220 + i * 2 + x * 9 + r * 99);
          circ(g, pxx, cy + H * (dy + 0.014), 2.4 + f, '#fff6d8');
          circ(g, pxx, cy + H * (dy - 0.006), 1.8, '#ffb347');
        }
      }
    }
    // Floating golden ambient sparkles
    for (let i = 0; i < 14; i++) {
      const ph = (ms / 4000 + rnd(i * 11)) % 1;
      const gx = W * (0.1 + rnd(i * 23) * 0.8) + Math.sin(ms / 900 + i) * 10;
      const gy = fy * (0.18 + ph * 0.75);
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.45;
      circ(g, gx, gy, 1.8, '#ffe9a3');
    }
    // Gently swaying velvet curtains on sides
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    const sw = Math.sin(ms / 1400) * W * 0.006;
    for (const s of [0, 1]) {
      const x = s * W;
      const d = s ? -1 : 1;
      poly(g, [x, 0, x + d * W * 0.09, 0, x + d * (W * 0.045 + sw), fy * 0.6, x + d * (W * 0.075 + sw * 1.4), fy, x, fy], '#8e1228');
      for (let i = 1; i < 4; i++) line(g, x + d * W * 0.022 * i, 0, x + d * (W * 0.012 * i + sw * 0.5), fy, '#5c0a1a', 4);
      box(g, x + d * (W * 0.02 + sw * 0.5) - W * 0.022, fy * 0.6, W * 0.044, H * 0.018, '#d9b45a');
    }
  } else if (scene === 4) {
    // 4. Topo de Arranha-Céu: sweeping city searchlights + blinking aviation beacons + strong rooftop wind!
    for (let i = 0; i < 4; i++) {
      const sx = W * (0.15 + i * 0.23);
      const ang = Math.sin(ms / (1600 + i * 240) + i * 2.1) * 0.55;
      const tx = sx + Math.sin(ang) * fy * 1.2;
      const col = pw ? '#3de8ff' : i % 2 ? '#ff2ed1' : '#3de8ff';
      g.globalAlpha = 0.12 + beat * 0.25;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(sx - 5, fy);
      g.lineTo(sx + 5, fy);
      g.lineTo(tx + W * 0.04, 0);
      g.lineTo(tx - W * 0.04, 0);
      g.fill();
    }
    // Blinking red skyscraper warning beacons & distant flying aircraft
    g.globalAlpha = 1;
    const blink = Math.floor(ms / 600) % 2 === 0;
    if (blink) {
      for (const rx of [0.09, 0.31, 0.68, 0.91]) {
        glow(g, W * rx, fy * 0.28, 12, '#ff2442', 0.85);
        circ(g, W * rx, fy * 0.28, 3, '#fff');
      }
    }
    const planeX = ((ms / 1000) * 34) % (W + 120) - 60;
    circ(g, planeX, fy * 0.16, 2.2, blink ? '#ff2442' : '#ffffff');
    g.globalCompositeOperation = 'source-over';
    drawClouds(g, W, fy, ms, '#52348a', 0.18);
    // Crisp high-altitude rooftop wind streaks + leaves/flyers!
    drawWindParticles(g, W, H, ms, 18, ['#ff6be6', '#3de8ff', '#d8e4ff', '#ffd23f'], 135, 0.85, 0.7);
  } else if (scene === 5) {
    // 5. Floresta Encantada: glowing swirling fireflies (vagalumes) + drifting wind leaves + moonlight mist!
    g.globalAlpha = 0.12 + beat * 0.14;
    for (let i = 0; i < 3; i++) {
      const mx = W * (0.25 + i * 0.25) + Math.sin(ms / 2200 + i) * 30;
      glow(g, mx, fy * 0.85, W * 0.2, '#45ffb8', 0.18 + beat * 0.1);
    }
    // Swirling magical fireflies!
    for (let i = 0; i < 28; i++) {
      const fx = W * (0.04 + rnd(i * 13) * 0.92) + Math.sin(ms / (700 + (i % 5) * 140) + i * 3) * 28;
      const fy0 = H * (0.08 + rnd(i * 29) * 0.65) + Math.cos(ms / (620 + (i % 4) * 110) + i) * 18;
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(ms / (260 + (i % 6) * 60) + i * 5));
      glow(g, fx, fy0, 10 + beat * 6, i % 3 === 0 ? '#7cffd4' : '#ffe875', pulse * 0.85);
      circ(g, fx, fy0, 2, '#ffffff');
    }
    g.globalCompositeOperation = 'source-over';
    drawClouds(g, W, fy, ms, '#2d7a78', 0.14);
    drawWindParticles(g, W, H, ms, 22, ['#45ffb8', '#2ee66b', '#a8ff8c', '#ffd23f'], 72, 1.05, 1.25);
  } else if (scene === 6) {
    // 6. Praia ao Pôr do Sol: shimmering ocean waves + swaying palm trees + seagulls + tropical breeze petals!
    // Shimmering golden sun reflections dancing on ocean water
    for (let i = 0; i < 16; i++) {
      const wy = fy * 0.74 + (i / 16) * fy * 0.24;
      const ww = W * (0.14 - (i / 16) * 0.08) + Math.sin(ms / 240 + i * 1.7) * 14;
      const wx = W * 0.5 - ww / 2 + Math.sin(ms / 420 + i) * 10;
      g.globalAlpha = 0.35 + beat * 0.2;
      box(g, wx, wy, ww, 2.5, '#ffe875');
    }
    // Flickering stage tiki torches on left & right
    for (const tx of [0.07, 0.93]) {
      const x = W * tx;
      const fl = Math.sin(ms / 75 + tx * 20) * 4;
      glow(g, x, fy - H * 0.11, H * 0.12, '#ff8822', 0.45 + beat * 0.2);
      g.globalCompositeOperation = 'source-over';
      box(g, x - 4, fy - H * 0.1, 8, H * 0.1, '#3b2010');
      poly(g, [x - 8, fy - H * 0.1, x + 8, fy - H * 0.1, x + fl * 0.5, fy - H * 0.16 - beat * 8], '#ffd23f');
      g.globalCompositeOperation = 'lighter';
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    // Swaying silhouette palm trees on both sides
    for (const [px, dir] of [
      [W * 0.04, 1],
      [W * 0.96, -1],
    ]) {
      const sway = Math.sin(ms / 750 + dir) * 14;
      const topX = px + dir * W * 0.06 + sway;
      const topY = H * 0.09;
      line(g, px, fy, topX, topY, '#1a0a1e', 11);
      for (let f = -2; f <= 2; f++) {
        const ang = f * 0.55 + (dir > 0 ? 0.15 : Math.PI - 0.15) + sway * 0.008;
        const lx = topX + Math.cos(ang) * W * 0.085;
        const ly = topY + Math.sin(ang) * H * 0.075 + 18;
        g.strokeStyle = '#120718';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(topX, topY);
        g.quadraticCurveTo((topX + lx) / 2, topY - 12, lx, ly);
        g.stroke();
      }
    }
    // Gliding seagulls across the sunset sky
    g.strokeStyle = '#240b2b';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = ((rnd(i * 41) * W + (ms / 1000) * (28 + i * 7)) % (W + 100)) - 50;
      const by = fy * (0.14 + i * 0.09) + Math.sin(ms / 400 + i) * 6;
      const flap = Math.sin(ms / 160 + i * 2) * 5;
      g.beginPath();
      g.moveTo(bx - 10, by + flap);
      g.quadraticCurveTo(bx - 4, by - 5, bx, by);
      g.quadraticCurveTo(bx + 4, by - 5, bx + 10, by + flap);
      g.stroke();
    }
    drawWindParticles(g, W, H, ms, 16, ['#ff85c0', '#ffd23f', '#66e078', '#ff9f43'], 85, 0.95, 1.1);
  } else if (scene === 7) {
    // 7. Vulcão Infernal: pulsing lava eruption + hot rising embers + volcanic lightning!
    glow(g, W * 0.5, H * 0.12, H * (0.2 + beat * 0.1), '#ff5500', 0.45 + beat * 0.3);
    // Occasional jagged lightning in volcanic ash sky!
    if (Math.sin(ms / 190) * Math.sin(ms / 430) > 0.72 || (beat > 0.82 && Math.floor(ms / 120) % 3 === 0)) {
      const lx = W * (0.2 + rnd(Math.floor(ms / 240)) * 0.6);
      g.strokeStyle = '#fff0c2';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(lx, 0);
      g.lineTo(lx + 18, fy * 0.32);
      g.lineTo(lx - 10, fy * 0.55);
      g.lineTo(lx + 14, fy * 0.88);
      g.stroke();
    }
    // Rising volcanic embers & hot wind sparks across the entire stage!
    for (let i = 0; i < 36; i++) {
      const ph = (ms / (1400 + (i % 5) * 320) + rnd(i * 17)) % 1;
      const ex = ((rnd(i * 31) * W + (ms / 1000) * (55 + (i % 4) * 20)) % (W + 40)) - 20;
      const ey = H * 0.92 - ph * H * 0.92;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.95;
      circ(g, ex, ey, 1.8 + (i % 3) * 1.1, i % 3 === 0 ? '#ffe875' : '#ff4500');
    }
  } else if (scene === 8) {
    // 8. Estação Espacial: orbiting satellite/asteroids + holographic beat rings + star twinkle!
    // Holographic pulse ring over Earth
    g.globalAlpha = 0.25 + beat * 0.35;
    g.strokeStyle = pw ? '#ffffff' : '#3de8ff';
    g.lineWidth = 2 + beat * 2;
    g.beginPath();
    g.ellipse(W * 0.5, fy * 0.56, H * (0.12 + beat * 0.05), H * (0.035 + beat * 0.015), 0, 0, Math.PI * 2);
    g.stroke();
    // Drifting orbital satellite
    const satX = ((ms / 1000) * 22) % (W + 120) - 60;
    const satY = fy * 0.22 + Math.sin(ms / 1200) * 8;
    g.globalAlpha = 0.9;
    box(g, satX - 14, satY - 2, 10, 4, '#3de8ff');
    box(g, satX + 4, satY - 2, 10, 4, '#3de8ff');
    box(g, satX - 3, satY - 3, 6, 6, '#e6f0ff');
    // Shooting star outside viewport
    const sp = (ms / 3400) % 1;
    if (sp < 0.18) {
      const f = sp / 0.18;
      const sx = W * (0.78 - f * 0.32);
      const sy = H * (0.05 + f * 0.14);
      g.globalAlpha = Math.sin(f * Math.PI);
      line(g, sx, sy, sx + 32, sy - 14, '#8ceeff', 2);
    }
    // Blinking cockpit/deck floor LEDs
    for (let i = 0; i < 8; i++) {
      const lx = W * (0.08 + i * 0.12);
      const on = Math.floor(ms / 320 + i) % 3 === 0;
      circ(g, lx, fy - 6, 3, on ? '#3de8ff' : '#ff2ed1');
    }
  } else {
    // 9. Garagem: swaying hanging Edison bulb + warm string lights + floating garage dust motes + amp LEDs!
    const sway = Math.sin(ms / 1100) * 14;
    const bx = W * 0.5 + sway;
    const by = H * 0.105;
    // Soft warm light cone swinging gently from ceiling
    g.globalAlpha = 0.14 + beat * 0.09;
    g.fillStyle = pw ? '#3de8ff' : '#ffd17a';
    g.beginPath();
    g.moveTo(bx - 12, by);
    g.lineTo(bx + 12, by);
    g.lineTo(bx + W * 0.24, fy + 25);
    g.lineTo(bx - W * 0.24, fy + 25);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    glow(g, bx, by + 6, H * 0.16, pw ? '#3de8ff' : '#ffbe55', 0.36 + beat * 0.18);
    g.globalCompositeOperation = 'source-over';
    line(g, W * 0.5, 0, bx, by, '#16131c', 2.5);
    poly(g, [bx - 8, by - 2, bx + 8, by - 2, bx + 18, by + 11, bx - 18, by + 11], '#2c2938');
    circ(g, bx, by + 13, 5, '#fff4cc');
    // Draped string of warm fairy bulbs across the garage ceiling
    g.strokeStyle = '#18141f';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, H * 0.032);
    g.quadraticCurveTo(W * 0.25, H * 0.095, W * 0.5, H * 0.042);
    g.quadraticCurveTo(W * 0.75, H * 0.095, W, H * 0.032);
    g.stroke();
    g.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 11; i++) {
      const f = i / 12;
      const sx = W * f;
      const sag = Math.sin(((f * 2) % 1) * Math.PI) * H * 0.036;
      const sy = H * 0.038 + sag;
      const tw = 0.65 + 0.35 * Math.sin(ms / 280 + i * 1.9);
      const col = pw ? '#3de8ff' : i % 3 === 0 ? '#ff9f43' : '#ffe28a';
      g.globalAlpha = tw;
      circ(g, sx, sy + 3, 3.2, col);
      glow(g, sx, sy + 3, 14, col, 0.25 * tw);
    }
    // Floating warm dust motes drifting inside the garage light
    for (let i = 0; i < 18; i++) {
      const mx = ((rnd(i * 19) * W + Math.sin(ms / 1600 + i) * 28) % W + W) % W;
      const my = ((rnd(i * 37) * fy * 0.95 - (ms / 1000) * (4 + (i % 3) * 2)) % fy + fy) % fy;
      g.globalAlpha = 0.22 + 0.25 * Math.sin(ms / 500 + i * 2);
      circ(g, mx, my, 1.8, '#ffe9b8');
    }
    // Practice amp red/green LED pulsing on beat
    g.globalAlpha = 0.7 + beat * 0.3;
    circ(g, W * 0.04 + 12, fy - 46 * (H / 470), 3, beat > 0.5 ? '#ff3d5a' : '#2ee66b');
    circ(g, W * 0.79 + 12, fy - 46 * (H / 470), 3, beat > 0.5 ? '#ff3d5a' : '#2ee66b');
  }

  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}
