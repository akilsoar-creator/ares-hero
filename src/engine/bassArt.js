// Authentic Electric Bass vector renderer:
// Longer scale neck, 4 big clover-leaf bass tuning pegs, 4 thick wound steel strings,
// P-Bass split-coil / J-Bass / Music Man / Rickenbacker pickups, high-mass bass bridge.
import { drawInstrumentStageFx } from './instrumentFx';

function buildBassBody(g, bsh) {
  g.beginPath();
  switch (bsh) {
    case 0: // Precision / Jazz Bass — iconic long upper horn + deep offset waist
      g.moveTo(8, -3.5);
      g.lineTo(18, -11.5);
      g.quadraticCurveTo(19, -15.5, 11, -15);
      g.lineTo(1, -10.5);
      g.bezierCurveTo(-9, -15, -24, -17, -32, -10);
      g.bezierCurveTo(-36, -4, -34, 9, -26, 15.5);
      g.bezierCurveTo(-18, 19, -6, 14.5, 0, 10.5);
      g.lineTo(8, 13.5);
      g.quadraticCurveTo(13, 12.5, 11, 7.5);
      g.lineTo(7, 3.5);
      g.closePath();
      break;
    case 1: // Rickenbacker 4003 — sharp cresting-wave upper horn + sleek flat lower cutaway
      g.moveTo(8, -3.5);
      g.lineTo(16, -13);
      g.quadraticCurveTo(11, -16, 4, -12);
      g.bezierCurveTo(-8, -16, -24, -17, -32, -9);
      g.bezierCurveTo(-35, -3, -34, 10, -25, 16);
      g.bezierCurveTo(-15, 18.5, -4, 14.5, 2, 11.5);
      g.lineTo(11, 13.5);
      g.quadraticCurveTo(14, 9.5, 8, 3.5);
      g.closePath();
      break;
    case 2: // Hofner Violin Bass — sleek sculpted narrow violin bass silhouette
      g.moveTo(7, -3.5);
      g.bezierCurveTo(2, -12, -7, -13, -12, -8);
      g.bezierCurveTo(-17, -14, -29, -14, -33, -4);
      g.bezierCurveTo(-35, 3, -30, 14, -18, 13.5);
      g.bezierCurveTo(-12, 13, -10, 8, -5, 11);
      g.bezierCurveTo(1, 13, 6, 9, 7, 3.5);
      g.closePath();
      break;
    case 3: // Gibson Thunderbird — bold angular reverse-offset rock bass
      g.moveTo(9, -3.5);
      g.lineTo(16, -12);
      g.lineTo(-4, -9);
      g.lineTo(-35, -16);
      g.lineTo(-28, 1);
      g.lineTo(-33, 18);
      g.lineTo(-2, 13);
      g.lineTo(11, 15);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 4: // Music Man StingRay — sleek balanced double-cutaway funk bass
      g.moveTo(8, -3.5);
      g.lineTo(16, -10.5);
      g.quadraticCurveTo(16, -15, 9, -14.5);
      g.lineTo(0, -10.5);
      g.bezierCurveTo(-9, -15, -23, -16, -31, -9);
      g.bezierCurveTo(-35, -2, -33, 11, -24, 16);
      g.bezierCurveTo(-15, 18.5, -5, 14, 1, 10.5);
      g.lineTo(10, 13.5);
      g.quadraticCurveTo(14, 11.5, 11, 7.5);
      g.lineTo(7, 3.5);
      g.closePath();
      break;
    case 5: // Asgard Axe-Wing Bass — brutal Nordic battle-axe heavy bass
      g.moveTo(9, -3.5);
      g.lineTo(16, -12);
      g.quadraticCurveTo(-1, -27, -34, -22);
      g.lineTo(-23, -8);
      g.lineTo(-31, 0);
      g.lineTo(-23, 8);
      g.lineTo(-34, 22);
      g.quadraticCurveTo(-1, 27, 16, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 6: // Modern Double-Cut Shredder Bass (Aria / Warwick / Ibanez BTB)
      g.moveTo(8, -3.5);
      g.lineTo(19, -12.5);
      g.lineTo(12, -16);
      g.lineTo(0, -10);
      g.bezierCurveTo(-10, -15, -25, -16, -33, -7);
      g.bezierCurveTo(-35, 0, -33, 12, -23, 16);
      g.bezierCurveTo(-14, 18, -5, 13, 2, 10);
      g.lineTo(13, 14.5);
      g.lineTo(16, 10);
      g.lineTo(8, 3.5);
      g.closePath();
      break;
    case 7: // Winged Angel / Fallen / Ares Supreme Long-Scale Bass!
      g.moveTo(9, -3.5);
      g.lineTo(17, -12.5);
      g.lineTo(5, -12);
      g.bezierCurveTo(-3, -23, -17, -28, -35, -26);
      g.lineTo(-24, -19);
      g.lineTo(-38, -17);
      g.lineTo(-25, -11);
      g.lineTo(-37, -7);
      g.lineTo(-22, -3.5);
      g.lineTo(-29, 0);
      g.lineTo(-22, 3.5);
      g.lineTo(-37, 7);
      g.lineTo(-25, 11);
      g.lineTo(-38, 17);
      g.lineTo(-24, 19);
      g.lineTo(-35, 26);
      g.bezierCurveTo(-17, 28, -3, 23, 5, 12);
      g.lineTo(17, 12.5);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 8: // Leviathan Abyssal Harpoon Bass
      g.moveTo(9, -3.5);
      g.lineTo(17, -13);
      g.lineTo(3, -10);
      g.lineTo(-10, -14);
      g.lineTo(-34, -24);
      g.lineTo(-23, -8);
      g.lineTo(-40, 0);
      g.lineTo(-23, 8);
      g.lineTo(-34, 24);
      g.lineTo(-10, 14);
      g.lineTo(3, 10);
      g.lineTo(17, 13);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 9: // Dragon Spine / Scythe Blade Bass
      g.moveTo(9, -3.5);
      g.lineTo(17, -12);
      g.bezierCurveTo(4, -25, -21, -28, -39, -13);
      g.lineTo(-26, -9);
      g.lineTo(-34, 0);
      g.lineTo(-24, 9);
      g.lineTo(-33, 19);
      g.lineTo(-8, 15);
      g.lineTo(4, 10);
      g.lineTo(14, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 10: // Glacial Obsidian Crystal Monolith Bass
      g.moveTo(9, -3.5);
      g.lineTo(18, -13);
      g.lineTo(6, -13);
      g.lineTo(-5, -22);
      g.lineTo(-24, -20);
      g.lineTo(-38, -6);
      g.lineTo(-29, 0);
      g.lineTo(-38, 8);
      g.lineTo(-22, 21);
      g.lineTo(-4, 18);
      g.lineTo(7, 12);
      g.lineTo(16, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 11: // Thunder / Quasar Extreme V-Star Bass
      g.moveTo(9, -3.5);
      g.lineTo(17, -14);
      g.lineTo(1, -10);
      g.lineTo(-11, -24);
      g.lineTo(-18, -9);
      g.lineTo(-39, -19);
      g.lineTo(-22, 0);
      g.lineTo(-39, 19);
      g.lineTo(-18, 9);
      g.lineTo(-11, 24);
      g.lineTo(1, 10);
      g.lineTo(17, 14);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 12: // Ever Soberano — Unique Sovereign Twin-Crescent Lunar Blade Bass!
      g.moveTo(10, -3.5);
      g.lineTo(19, -15);
      g.quadraticCurveTo(3, -10, -8, -25);
      g.quadraticCurveTo(-22, -16, -41, -18);
      g.lineTo(-28, -5);
      g.lineTo(-37, 0);
      g.lineTo(-28, 5);
      g.lineTo(-41, 18);
      g.quadraticCurveTo(-22, 16, -8, 25);
      g.quadraticCurveTo(3, 10, 19, 15);
      g.lineTo(10, 3.5);
      g.closePath();
      break;
    default:
      g.ellipse(-12, 0, 20, 14, 0, 0, Math.PI * 2);
  }
}

function drawBassNeck(g, bs) {
  const len = 72; // Long-scale electric bass neck!
  g.fillStyle = bs.neck;
  g.fillRect(4, -3.1, len, 6.2);

  // Nut
  g.fillStyle = '#f8f5eb';
  g.fillRect(4 + len - 2, -3.3, 1.9, 6.6);

  const hx = 4 + len;
  g.fillStyle = bs.head;
  const isFourInLine = [0, 3].includes(bs.bsh);
  const isPointy = [5, 8, 9, 10, 11, 12].includes(bs.bsh);

  if (bs.bsh === 7) {
    // Winged Angel Bass headstock
    g.beginPath();
    g.moveTo(hx - 1, -3.6);
    g.lineTo(hx + 15, -8);
    g.lineTo(hx + 11, 0);
    g.lineTo(hx + 15, 8);
    g.lineTo(hx - 1, 3.6);
    g.closePath();
    g.fill();
  } else if (isPointy) {
    g.beginPath();
    g.moveTo(hx - 1, -3.6);
    g.lineTo(hx + 17, -7.2);
    g.lineTo(hx + 12, 4.2);
    g.lineTo(hx - 1, 3.6);
    g.closePath();
    g.fill();
  } else if (isFourInLine) {
    g.beginPath();
    g.moveTo(hx - 1, -3.4);
    g.lineTo(hx + 14, -6.5);
    g.quadraticCurveTo(hx + 18, -5, hx + 17, -1);
    g.quadraticCurveTo(hx + 15, 4, hx + 7, 3.8);
    g.lineTo(hx - 1, 3.3);
    g.closePath();
    g.fill();
  } else {
    // Classic 2+2 Bass Headstock (Rickenbacker / StingRay / Warwick / Violin)
    g.beginPath();
    g.moveTo(hx - 1, -3.4);
    g.lineTo(hx + 14, -5.6);
    g.lineTo(hx + 13, 5.6);
    g.lineTo(hx - 1, 3.4);
    g.closePath();
    g.fill();
  }

  // 4 BIG chunky bass clover-leaf tuning keys (unmistakably a BASS!)
  const pegCol = bs.trim === '#ffd23f' ? '#ffd23f' : '#e6effa';
  g.fillStyle = pegCol;
  if (isFourInLine || isPointy) {
    for (let i = 0; i < 4; i++) {
      const px = hx + 2.2 + i * 3.4;
      const py = -7.4 - i * 0.4;
      g.fillRect(px, py + 1.5, 1.4, 3);
      g.beginPath();
      g.ellipse(px + 0.7, py + 1.2, 2.1, 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    for (let i = 0; i < 2; i++) {
      const px = hx + 3.5 + i * 5.2;
      // Top 2 pegs
      g.fillRect(px, -7.2, 1.5, 3);
      g.beginPath();
      g.ellipse(px + 0.75, -7.6, 2.2, 1.4, 0, 0, Math.PI * 2);
      g.fill();
      // Bottom 2 pegs
      g.fillRect(px, 4.2, 1.5, 3);
      g.beginPath();
      g.ellipse(px + 0.75, 7.6, 2.2, 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Fret wires & block inlays
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 1; i < 10; i++) {
    const fx = 4 + i * (len / 10);
    g.fillRect(fx, -3.1, 0.9, 6.2);
    if (i === 2 || i === 4 || i === 6 || i === 8) {
      g.fillStyle = 'rgba(255,248,225,.75)';
      g.fillRect(fx - len / 20 - 1, -1.2, 2.2, 2.4);
      g.fillStyle = 'rgba(255,255,255,.55)';
    }
  }
}

function drawBassPattern(g, bs, ms) {
  const pat = bs.pat;
  if (!pat) return;

  g.save();
  buildBassBody(g, bs.bsh);
  g.clip();

  if (pat === 'classic') {
    g.fillStyle = '#0f0c1a';
    g.beginPath();
    g.ellipse(-6, 5, 11, 8, -0.15, 0, Math.PI * 2);
    g.fill();
  } else if (pat === 'spades') {
    // Oak woodgrain + golden Ace of Spades emblem (Lemmy!)
    g.strokeStyle = 'rgba(50,24,6,.45)';
    g.lineWidth = 1.2;
    for (let y = -16; y <= 16; y += 4) {
      g.beginPath();
      g.moveTo(-36, y);
      g.lineTo(18, y);
      g.stroke();
    }
    g.fillStyle = '#ffd23f';
    g.beginPath();
    g.moveTo(-26, 0);
    g.quadraticCurveTo(-18, -8, -14, -3);
    g.quadraticCurveTo(-16, 0, -14, 3);
    g.quadraticCurveTo(-18, 8, -26, 0);
    g.fill();
  } else if (pat === 'splatter') {
    // Flea neon funk paint splatters
    const cols = ['#ff4fa3', '#ffd23f', '#2ee66b', '#3de8ff'];
    for (let i = 0; i < 14; i++) {
      g.fillStyle = cols[i % cols.length];
      const sx = -28 + ((i * 17) % 38);
      const sy = -13 + ((i * 11) % 26);
      g.beginPath();
      g.arc(sx, sy, 2 + (i % 3) * 1.4, 0, Math.PI * 2);
      g.fill();
    }
  } else if (pat === 'orion') {
    g.strokeStyle = '#ffd23f';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-32, -8);
    g.lineTo(-19, -2);
    g.lineTo(-24, 5);
    g.lineTo(-6, 10);
    g.stroke();
  } else if (pat === 'violin') {
    const gr = g.createRadialGradient(-14, 0, 2, -14, 0, 22);
    gr.addColorStop(0, '#ffd470');
    gr.addColorStop(0.55, '#a84e14');
    gr.addColorStop(1, '#260b03');
    g.fillStyle = gr;
    g.fillRect(-38, -20, 56, 40);
    // Classic f-holes
    g.strokeStyle = '#140602';
    g.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(-22, s * 6);
      g.quadraticCurveTo(-16, s * 9, -10, s * 6);
      g.stroke();
    }
  } else if (pat === 'tbird') {
    // Raised center neck-through block + black pickguard
    g.fillStyle = '#d9d2c0';
    g.fillRect(-34, -5.5, 48, 11);
    g.fillStyle = '#18161c';
    g.fillRect(-16, 4.5, 22, 8);
  } else if (pat === 'mirror') {
    // Steve Harris chrome mirror pickguard + blue pinstripe
    const mg = g.createLinearGradient(-16, -12, 12, 12);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.5, '#9cb6d9');
    mg.addColorStop(1, '#e8f3ff');
    g.fillStyle = mg;
    g.beginPath();
    g.moveTo(10, -7);
    g.lineTo(-14, -9);
    g.quadraticCurveTo(-20, 3, -10, 12);
    g.lineTo(10, 9);
    g.closePath();
    g.fill();
  } else if (pat === 'abyss') {
    const gr = g.createLinearGradient(-40, 0, 16, 0);
    gr.addColorStop(0, '#00f5d4');
    gr.addColorStop(0.4, '#0c4e75');
    gr.addColorStop(1, '#061529');
    g.fillStyle = gr;
    g.fillRect(-42, -28, 66, 56);
    g.strokeStyle = 'rgba(0,245,212,.7)';
    g.lineWidth = 1.3;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(-34, s * 18);
      g.lineTo(-12, s * 6);
      g.lineTo(10, s * 3);
      g.stroke();
    }
  } else if (pat === 'runes') {
    g.fillStyle = '#d9e3f0';
    g.fillRect(-36, -24, 54, 7);
    g.fillRect(-36, 17, 54, 7);
    // Golden Nordic rune stripes
    g.strokeStyle = '#ffd23f';
    g.lineWidth = 1.5;
    for (const x of [-24, -17, -10]) {
      g.beginPath();
      g.moveTo(x, -9);
      g.lineTo(x, 9);
      g.moveTo(x, -4);
      g.lineTo(x + 3.5, -8);
      g.moveTo(x, 2);
      g.lineTo(x + 3.5, 6);
      g.stroke();
    }
  } else if (pat === 'spine') {
    g.strokeStyle = '#ff2e3b';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(12, -8);
    g.bezierCurveTo(2, -22, -20, -24, -36, -12);
    g.stroke();
    g.strokeStyle = '#ff8a2a';
    g.lineWidth = 1.3;
    for (let x = -28; x <= 0; x += 6) {
      g.beginPath();
      g.moveTo(x, -8);
      g.lineTo(x - 3, 9);
      g.stroke();
    }
  } else if (pat === 'angel_bass' || pat === 'fallen_bass' || pat === 'ares_bass') {
    if (pat === 'ares_bass') {
      const gt = g.createLinearGradient(-38, -28, 16, 0);
      gt.addColorStop(0, '#fff7c2');
      gt.addColorStop(0.55, '#ffd23f');
      gt.addColorStop(1, '#b86e00');
      g.fillStyle = gt;
      g.fillRect(-42, -32, 64, 32);
      const gb = g.createLinearGradient(-38, 0, 16, 28);
      gb.addColorStop(0, '#540620');
      gb.addColorStop(0.55, '#c9142c');
      gb.addColorStop(1, '#14051a');
      g.fillStyle = gb;
      g.fillRect(-42, 0, 64, 32);
    }
    g.strokeStyle = pat === 'fallen_bass' ? 'rgba(255,31,90,.75)' : pat === 'angel_bass' ? 'rgba(124,232,255,.85)' : 'rgba(255,255,255,.65)';
    g.lineWidth = 1.25;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-2, s * (4 + i * 2));
        g.quadraticCurveTo(-17, s * (10 + i * 4), -35, s * (7 + i * 5.2));
        g.stroke();
      }
    }
  } else if (pat === 'thunder') {
    g.strokeStyle = '#ffe135';
    g.lineWidth = 2;
    for (const y0 of [-15, 15]) {
      g.beginPath();
      g.moveTo(-36, y0);
      g.lineTo(-20, y0 * 0.35);
      g.lineTo(-14, y0 * 0.85);
      g.lineTo(2, 0);
      g.stroke();
    }
  } else if (pat === 'pharaoh') {
    g.fillStyle = '#ffd23f';
    g.fillRect(-32, -11, 44, 3.5);
    g.fillStyle = '#00e5c8';
    g.fillRect(-32, -6.5, 44, 2.5);
    g.fillStyle = '#ffd23f';
    g.fillRect(-32, 7.5, 44, 3);
  } else if (pat === 'tokyo') {
    g.fillStyle = '#ff2ed1';
    g.fillRect(-34, -12, 48, 3.5);
    g.fillStyle = '#3de8ff';
    g.fillRect(-34, -7.5, 48, 2.5);
    g.fillStyle = '#ffd23f';
    g.fillRect(-34, -4, 48, 1.5);
  } else if (pat === 'nuclear') {
    const gr = g.createRadialGradient(-16, 0, 2, -16, 0, 14);
    gr.addColorStop(0, '#a8ff78');
    gr.addColorStop(0.5, '#39ff14');
    gr.addColorStop(1, 'rgba(57,255,20,0)');
    g.fillStyle = gr;
    g.fillRect(-34, -18, 42, 36);
  } else if (pat === 'magma') {
    g.strokeStyle = '#ff5e00';
    g.lineWidth = 2.4;
    for (const [x1, y1, x2, y2, x3, y3] of [
      [-32, -10, -18, -3, -4, -12],
      [-30, 8, -16, 4, 2, 12],
      [-22, -14, -15, 0, -24, 15],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.lineTo(x3, y3);
      g.stroke();
    }
  } else if (pat === 'chrome') {
    const cg = g.createLinearGradient(-34, -16, 16, 16);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.35, '#8fa6bf');
    cg.addColorStop(0.65, '#f0f7ff');
    cg.addColorStop(1, '#58697d');
    g.fillStyle = cg;
    g.fillRect(-40, -22, 64, 44);
  } else if (pat === 'ice_obs') {
    const gr = g.createLinearGradient(-38, -22, 18, 22);
    gr.addColorStop(0, '#70f3ff');
    gr.addColorStop(0.4, '#18446b');
    gr.addColorStop(0.8, '#0b182b');
    gr.addColorStop(1, '#a6f9ff');
    g.fillStyle = gr;
    g.fillRect(-42, -26, 66, 52);
    g.strokeStyle = 'rgba(140,245,255,.85)';
    g.lineWidth = 1.3;
    for (const [x1, y1, x2, y2] of [
      [-12, 0, -5, -22],
      [-12, 0, -24, -20],
      [-12, 0, -38, -6],
      [-12, 0, -22, 21],
      [-12, 0, 14, 12],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
  } else if (pat === 'quasar') {
    const gr = g.createRadialGradient(-14, 0, 2, -14, 0, 28);
    gr.addColorStop(0, '#ff4fd8');
    gr.addColorStop(0.45, '#3d1585');
    gr.addColorStop(1, '#090318');
    g.fillStyle = gr;
    g.fillRect(-42, -28, 66, 56);
    g.fillStyle = '#fff';
    for (let i = 0; i < 16; i++) {
      const sx = -35 + ((i * 19) % 46);
      const sy = -18 + ((i * 29) % 36);
      const tw = 0.8 + 0.6 * Math.sin(ms / 180 + i * 2);
      g.fillRect(sx, sy, tw, tw);
    }
  } else if (pat === 'ever_bass') {
    // Ever Soberano: royal obsidian-violet plasma + glowing cyan lunar blade veins!
    const gr = g.createLinearGradient(-40, -24, 18, 24);
    gr.addColorStop(0, '#c85cff');
    gr.addColorStop(0.4, '#240b4d');
    gr.addColorStop(0.75, '#0e0524');
    gr.addColorStop(1, '#3de8ff');
    g.fillStyle = gr;
    g.fillRect(-44, -28, 68, 56);
    g.strokeStyle = 'rgba(61,232,255,.85)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-37, -15);
    g.quadraticCurveTo(-15, -6, 13, -11);
    g.moveTo(-37, 15);
    g.quadraticCurveTo(-15, 6, 13, 11);
    g.stroke();
    // Prismatic core diamond in body center
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(-19, -5);
    g.lineTo(-14, 0);
    g.lineTo(-19, 5);
    g.lineTo(-24, 0);
    g.closePath();
    g.fill();
  }

  g.restore();
}

function drawBassHardware(g, bs) {
  const len = 72;
  const metal = bs.trim === '#ffd23f' ? '#ffd23f' : '#dce6f2';

  // Iconic Bass Pickups!
  if (bs.bsh === 0) {
    // Split-coil P-Bass pickup (staggered halves!) + J-Bass bridge bar
    g.fillStyle = '#111118';
    g.fillRect(-4, -4.4, 3.2, 4.3);
    g.fillRect(-7.5, 0.1, 3.2, 4.3);
    g.fillRect(-16, -4.5, 2.8, 9);
  } else if (bs.bsh === 4) {
    // Chunky Music Man StingRay single humbucker with big pole pieces!
    g.fillStyle = '#111118';
    g.fillRect(-13, -5, 6, 10);
    g.fillStyle = '#dce6f2';
    for (const py of [-3.2, -1.1, 1.1, 3.2]) {
      g.beginPath();
      g.arc(-11.2, py, 0.75, 0, Math.PI * 2);
      g.arc(-8.8, py, 0.75, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // Dual soapbar / bass humbuckers
    for (const x of [-4, -15]) {
      g.fillStyle = '#12121a';
      g.fillRect(x, -4.6, 4.2, 9.2);
      g.fillStyle = 'rgba(220,235,255,.75)';
      for (const py of [-3, -1, 1, 3]) {
        g.fillRect(x + 1.5, py - 0.45, 1.2, 0.9);
      }
    }
  }

  // Heavy high-mass bass bridge (no whammy bar!)
  g.fillStyle = metal;
  g.fillRect(-24.5, -5.2, 5.2, 10.4);
  g.fillStyle = '#181a22';
  g.fillRect(-23.2, -4, 2.4, 8);

  // 3 Bass control knobs
  g.fillStyle = metal;
  g.beginPath();
  g.arc(-14, 9.2, 1.5, 0, Math.PI * 2);
  g.arc(-9.5, 10, 1.5, 0, Math.PI * 2);
  g.arc(-5, 9.5, 1.5, 0, Math.PI * 2);
  g.fill();

  // 4 THICK wound steel bass strings!
  const stringCol =
    bs.pat === 'ares_bass'
      ? 'rgba(255,220,90,.85)'
      : bs.pat === 'ever_bass'
        ? 'rgba(130,242,255,.88)'
        : 'rgba(235,245,255,.68)';
  g.strokeStyle = stringCol;
  const widths = [1.05, 0.9, 0.75, 0.65];
  [-2.2, -0.75, 0.75, 2.2].forEach((sy, idx) => {
    g.lineWidth = widths[idx];
    g.beginPath();
    g.moveTo(-22, sy);
    g.lineTo(4 + len, sy);
    g.stroke();
  });
}

export function drawBassArt(g, bs, ms = 0) {
  // 1. Long-scale neck + 4 big bass pegs
  drawBassNeck(g, bs);

  // Halo on Angel / Ares Supreme basses
  if (bs.bsh === 7 && bs.pat !== 'fallen_bass') {
    g.save();
    g.strokeStyle = bs.pat === 'angel_bass' ? '#7ce8ff' : '#ffe566';
    g.lineWidth = 2;
    g.shadowColor = bs.pat === 'angel_bass' ? '#7ce8ff' : '#ffd23f';
    g.shadowBlur = 8;
    g.beginPath();
    g.ellipse(84, -12 + Math.sin(ms / 240) * 1.2, 6, 2.4, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  // Floating Prismatic Diamond Crystal on Ever Soberano bass headstock!
  if (bs.pat === 'ever_bass') {
    g.save();
    const cy = -13 + Math.sin(ms / 220) * 1.6;
    g.fillStyle = '#c85cff';
    g.strokeStyle = '#3de8ff';
    g.lineWidth = 1.4;
    g.shadowColor = '#3de8ff';
    g.shadowBlur = 10;
    g.beginPath();
    g.moveTo(85, cy - 6);
    g.lineTo(89.5, cy);
    g.lineTo(85, cy + 6);
    g.lineTo(80.5, cy);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  // 2. Bass body silhouette
  buildBassBody(g, bs.bsh);
  g.fillStyle = bs.body;
  g.fill();

  // 3. Pattern clipped to body
  drawBassPattern(g, bs, ms);

  // Carved bevel sheen
  g.save();
  buildBassBody(g, bs.bsh);
  g.clip();
  const bevel = g.createLinearGradient(-36, -24, 16, 24);
  bevel.addColorStop(0, 'rgba(255,255,255,.16)');
  bevel.addColorStop(0.5, 'rgba(255,255,255,0)');
  bevel.addColorStop(1, 'rgba(0,0,0,.24)');
  g.fillStyle = bevel;
  g.fillRect(-44, -32, 70, 64);
  g.restore();

  // 4. Trim outline
  buildBassBody(g, bs.bsh);
  g.strokeStyle = bs.trim;
  g.lineWidth = 1.8;
  g.lineJoin = 'round';
  g.stroke();

  // 5. Bass pickups, heavy bridge, knobs, 4 thick strings
  drawBassHardware(g, bs);
}

export function drawBassShowcase(canvas, bs, ms, owned) {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  g.clearRect(0, 0, W, H);

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#101c38');
  bg.addColorStop(1, '#080514');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.save();
  g.globalAlpha = 0.25 + 0.08 * Math.sin(ms / 380);
  const rad = g.createRadialGradient(W / 2, H * 0.52, 8, W / 2, H * 0.52, W * 0.5);
  rad.addColorStop(0, bs.rail || '#3de8ff');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);
  g.restore();

  // Fretboard + rail color swatch
  g.fillStyle = bs.fb;
  g.fillRect(16, H - 24, W - 32, 10);
  g.strokeStyle = bs.rail;
  g.lineWidth = 2.5;
  g.strokeRect(16, H - 24, W - 32, 10);
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.font = '11px system-ui';
  g.textAlign = 'center';
  g.fillText('Cor do braço e trilho na pista · 4 cordas graves', W / 2, H - 30);

  // Floating close-up electric bass
  g.save();
  const bob = Math.sin(ms / 520) * 5;
  g.translate(W * 0.34, H * 0.5 + bob);
  g.rotate(-0.24 + Math.sin(ms / 900) * 0.04);
  const sc = Math.min(W / 146, H / 96);
  g.scale(sc, sc);
  g.shadowColor = bs.rail || '#3de8ff';
  g.shadowBlur = 14;
  drawBassArt(g, bs, ms);
  g.shadowBlur = 0;
  drawInstrumentStageFx(g, bs, ms, 0.45, 0.7);
  g.restore();

  g.textAlign = 'left';
  g.font = '700 12px system-ui';
  g.fillStyle = '#3de8ff';
  g.fillText(`BAIXO · ${(bs.cat || 'Loja').toUpperCase()}`, 16, 22);

  g.textAlign = 'right';
  g.fillStyle = owned ? '#2ee66b' : '#ffd23f';
  g.fillText(owned ? '✓ SEU BAIXO' : `$ ${bs.price} moedas`, W - 16, 22);
}
