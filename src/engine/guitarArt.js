// Authentic electric guitar vector renderer — sharp cutaways, electric headstocks
// with tuning pegs, humbuckers/single-coils, bridges, whammy bars, and control knobs.
import { drawInstrumentStageFx } from './instrumentFx';

function buildBodyPath(g, sh) {
  g.beginPath();
  switch (sh) {
    case 0: // Superstrat / Stratocaster — deep double horns + slim contoured waist
      g.moveTo(8, -3.5);
      g.lineTo(14, -9.5);
      g.quadraticCurveTo(15, -14.5, 9, -14.5);
      g.lineTo(0, -10.5);
      g.bezierCurveTo(-7, -14, -19, -16, -26, -11);
      g.bezierCurveTo(-31, -6, -31, 7, -25, 13);
      g.bezierCurveTo(-18, 17, -6, 14, -1, 10.5);
      g.lineTo(7, 13.5);
      g.quadraticCurveTo(12, 13, 11, 8.5);
      g.lineTo(7, 3.5);
      g.closePath();
      break;
    case 1: // Les Paul — crisp single lower horn cutaway + classic waist
      g.moveTo(7, -3.5);
      g.bezierCurveTo(3, -12, -7, -14, -15, -12.5);
      g.bezierCurveTo(-25, -11, -30, -5, -30, 2);
      g.bezierCurveTo(-30, 12, -21, 17.5, -10, 15.5);
      g.bezierCurveTo(-3, 14, 1, 11, 4, 13.5);
      g.quadraticCurveTo(11, 15.5, 12, 10);
      g.quadraticCurveTo(11, 5.5, 6.5, 4);
      g.closePath();
      break;
    case 2: // Flying V — razor sharp symmetrical V
      g.moveTo(10, -3.5);
      g.lineTo(-33, -24);
      g.lineTo(-27, -14);
      g.lineTo(-14, -2);
      g.lineTo(-27, 14);
      g.lineTo(-33, 24);
      g.lineTo(10, 3.5);
      g.closePath();
      break;
    case 3: // B.C. Rich Warlock — aggressive spiked metal shredder
      g.moveTo(9, -3.5);
      g.lineTo(15, -12);
      g.lineTo(2, -10);
      g.lineTo(-9, -22);
      g.lineTo(-17, -11);
      g.lineTo(-34, -18);
      g.lineTo(-22, 0);
      g.lineTo(-34, 18);
      g.lineTo(-17, 11);
      g.lineTo(-9, 22);
      g.lineTo(2, 10);
      g.lineTo(15, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 4: // Offset Grunge (Kurt Jag-Stang / Mustang / Punk) — sharp offset horns + slant tail
      g.moveTo(8, -3.5);
      g.lineTo(15, -10.5);
      g.quadraticCurveTo(14, -15, 7, -14);
      g.lineTo(-2, -9.5);
      g.bezierCurveTo(-11, -14, -24, -15, -31, -8);
      g.bezierCurveTo(-34, -2, -31, 9, -23, 15.5);
      g.bezierCurveTo(-15, 19, -5, 14, 1, 10);
      g.lineTo(8, 13.5);
      g.quadraticCurveTo(12, 12, 10, 7.5);
      g.lineTo(7, 3.5);
      g.closePath();
      break;
    case 5: // Gibson SG — sharp devil horns + beveled flat metal body
      g.moveTo(8, -3.5);
      g.lineTo(14, -13);
      g.lineTo(6, -15);
      g.lineTo(-2, -10);
      g.lineTo(-16, -15.5);
      g.bezierCurveTo(-29, -14, -31, 14, -16, 15.5);
      g.lineTo(-2, 10);
      g.lineTo(6, 15);
      g.lineTo(13, 12);
      g.lineTo(8, 3.5);
      g.closePath();
      break;
    case 6: // Gibson Explorer — sharp angular futuristic wedge
      g.moveTo(10, -3.5);
      g.lineTo(2, -14);
      g.lineTo(-34, -9);
      g.lineTo(-21, 3);
      g.lineTo(-31, 21);
      g.lineTo(-1, 13);
      g.lineTo(10, 3.5);
      g.closePath();
      break;
    case 7: // Dean ML (Dimebag) — razor 4-point heavy shredder
      g.moveTo(9, -3.5);
      g.lineTo(15, -14);
      g.lineTo(1, -9);
      g.lineTo(-9, -20);
      g.lineTo(-15, -9);
      g.lineTo(-36, -23);
      g.lineTo(-21, 0);
      g.lineTo(-36, 23);
      g.lineTo(-15, 9);
      g.lineTo(-9, 20);
      g.lineTo(1, 9);
      g.lineTo(15, 14);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 8: // Brian May Red Special — sleek double-cutaway rock body
      g.moveTo(8, -3.5);
      g.lineTo(12, -11);
      g.quadraticCurveTo(8, -15, 2, -11.5);
      g.bezierCurveTo(-8, -15.5, -24, -15, -29, -5);
      g.bezierCurveTo(-31, 3, -27, 14, -14, 15);
      g.bezierCurveTo(-6, 15.5, -1, 12, 3, 11.5);
      g.quadraticCurveTo(9, 14.5, 12, 10.5);
      g.lineTo(8, 3.5);
      g.closePath();
      break;
    case 9: // ANGEL WINGS — sleek electric guitar core with razor-swept feathered wings!
      g.moveTo(9, -3.5);
      // Forward electric horn cutaway into upper sweeping wing
      g.lineTo(15, -12);
      g.lineTo(5, -12);
      g.bezierCurveTo(-2, -22, -15, -28, -32, -27);
      g.lineTo(-22, -20);
      g.lineTo(-36, -18);
      g.lineTo(-23, -12);
      g.lineTo(-35, -8);
      g.lineTo(-20, -3.5);
      g.lineTo(-26, 0);
      // Lower sweeping wing back into lower electric horn cutaway
      g.lineTo(-20, 3.5);
      g.lineTo(-35, 8);
      g.lineTo(-23, 12);
      g.lineTo(-36, 18);
      g.lineTo(-22, 20);
      g.lineTo(-32, 27);
      g.bezierCurveTo(-15, 28, -2, 22, 5, 12);
      g.lineTo(15, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 10: // Battle Axe (Valhalla Guillotine) — sleek double-blade metal axe guitar
      g.moveTo(9, -3.5);
      g.lineTo(13, -10);
      g.quadraticCurveTo(-2, -26, -31, -22);
      g.lineTo(-22, -9);
      g.lineTo(-27, 0);
      g.lineTo(-22, 9);
      g.lineTo(-31, 22);
      g.quadraticCurveTo(-2, 26, 13, 10);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 11: // Grim Scythe (Morte Súbita) — sharp curved blade shredder
      g.moveTo(9, -3.5);
      g.lineTo(15, -11);
      g.bezierCurveTo(4, -24, -20, -28, -38, -14);
      g.bezierCurveTo(-25, -13, -17, -6, -20, 4);
      g.lineTo(-29, 13);
      g.lineTo(-10, 15);
      g.lineTo(4, 9);
      g.lineTo(12, 11);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 12: // EDS-1275 Double-Neck SG — sharp double horns, dual necks
      g.moveTo(9, -11);
      g.lineTo(15, -20);
      g.lineTo(6, -23);
      g.lineTo(-2, -18);
      g.lineTo(-18, -22);
      g.bezierCurveTo(-31, -20, -31, 20, -18, 22);
      g.lineTo(-2, 18);
      g.lineTo(6, 23);
      g.lineTo(15, 20);
      g.lineTo(9, 11);
      g.lineTo(6, 4);
      g.lineTo(9, 0);
      g.lineTo(6, -4);
      g.closePath();
      break;
    case 13: // Skull Shredder (Memento Mori) — jagged metal horns + sculpted skull core
      g.moveTo(9, -3.5);
      g.lineTo(16, -13);
      g.lineTo(4, -10);
      g.lineTo(-6, -20);
      g.lineTo(-23, -17);
      g.lineTo(-33, -7);
      g.lineTo(-27, 0);
      g.lineTo(-33, 7);
      g.lineTo(-23, 17);
      g.lineTo(-6, 20);
      g.lineTo(4, 10);
      g.lineTo(16, 13);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 14: // Lightning Shredder (Alta Voltagem) — ultra-sharp jagged bolt guitar
      g.moveTo(10, -3.5);
      g.lineTo(14, -12);
      g.lineTo(-2, -23);
      g.lineTo(-8, -9);
      g.lineTo(-36, -16);
      g.lineTo(-16, 1);
      g.lineTo(-31, 22);
      g.lineTo(-4, 8);
      g.lineTo(13, 11);
      g.lineTo(10, 3.5);
      g.closePath();
      break;
    case 15: // Hades Trident — aggressive 3-pronged metal guitar with forward horns
      g.moveTo(9, -3.5);
      g.lineTo(15, -12);
      g.lineTo(2, -9);
      g.lineTo(-11, -13);
      g.lineTo(-33, -24);
      g.lineTo(-21, -8);
      g.lineTo(-38, 0);
      g.lineTo(-21, 8);
      g.lineTo(-33, 24);
      g.lineTo(-11, 13);
      g.lineTo(2, 9);
      g.lineTo(15, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 16: // Asymmetric Rockstar Shredder Star (Charvel/Jackson Star style!)
      g.moveTo(9, -3.5);
      g.lineTo(16, -14);
      g.lineTo(0, -10);
      g.lineTo(-12, -25);
      g.lineTo(-17, -9);
      g.lineTo(-37, -14);
      g.lineTo(-21, 1);
      g.lineTo(-35, 21);
      g.lineTo(-14, 11);
      g.lineTo(-2, 22);
      g.lineTo(4, 9);
      g.lineTo(14, 11);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 17: // Ice Crystal Shredder (Subzero Diamante) — razor-faceted double-cutaway crystal guitar
      g.moveTo(9, -3.5);
      g.lineTo(17, -13);
      g.lineTo(5, -13);
      g.lineTo(-4, -22);
      g.lineTo(-22, -20);
      g.lineTo(-36, -6);
      g.lineTo(-27, 0);
      g.lineTo(-36, 9);
      g.lineTo(-20, 21);
      g.lineTo(-3, 18);
      g.lineTo(6, 12);
      g.lineTo(15, 12);
      g.lineTo(9, 3.5);
      g.closePath();
      break;
    case 18: // Ever Infinita — Unique Phoenix-Infinity Double-Blade Guitar!
      g.moveTo(10, -3.5);
      g.lineTo(18, -14.5);
      g.quadraticCurveTo(6, -11, -3, -24);
      g.lineTo(-14, -14);
      g.lineTo(-38, -23);
      g.lineTo(-27, -7.5);
      g.lineTo(-36, 0);
      g.lineTo(-27, 7.5);
      g.lineTo(-38, 23);
      g.lineTo(-14, 14);
      g.lineTo(-3, 24);
      g.quadraticCurveTo(6, 11, 18, 14.5);
      g.lineTo(10, 3.5);
      g.closePath();
      break;
    default:
      g.ellipse(-10, 0, 18, 14, 0, 0, Math.PI * 2);
  }
}

function drawNeck(g, gt, yOff = 0, len = 64) {
  // Sleek electric fretboard
  g.fillStyle = gt.neck;
  g.fillRect(4, yOff - 2.9, len, 5.8);

  // Nut (pestana)
  g.fillStyle = '#f8f5eb';
  g.fillRect(4 + len - 2, yOff - 3.1, 1.8, 6.2);

  // Electric headstock silhouette + metallic tuning pegs (tarraxas!)
  const hx = 4 + len;
  g.fillStyle = gt.head;
  const isPointy = [2, 3, 6, 7, 10, 11, 13, 14, 15, 16, 17, 18].includes(gt.sh);
  const isFender = [0, 4, 8].includes(gt.sh);

  if (gt.sh === 9) {
    // Winged Angel headstock
    g.beginPath();
    g.moveTo(hx - 1, yOff - 3.4);
    g.lineTo(hx + 14, yOff - 7.5);
    g.lineTo(hx + 10, yOff);
    g.lineTo(hx + 14, yOff + 7.5);
    g.lineTo(hx - 1, yOff + 3.4);
    g.closePath();
    g.fill();
  } else if (isPointy) {
    // Pointy Jackson / Ibanez reverse shredder headstock
    g.beginPath();
    g.moveTo(hx - 1, yOff - 3.2);
    g.lineTo(hx + 16, yOff - 6.8);
    g.lineTo(hx + 11, yOff + 3.4);
    g.lineTo(hx - 1, yOff + 3.2);
    g.closePath();
    g.fill();
  } else if (isFender) {
    // Classic 6-in-line Fender headstock
    g.beginPath();
    g.moveTo(hx - 1, yOff - 3.2);
    g.lineTo(hx + 13, yOff - 6.2);
    g.quadraticCurveTo(hx + 17, yOff - 5.2, hx + 16, yOff - 1.5);
    g.quadraticCurveTo(hx + 14, yOff + 3.5, hx + 6, yOff + 3.5);
    g.lineTo(hx - 1, yOff + 3.1);
    g.closePath();
    g.fill();
  } else {
    // Classic 3+3 Gibson Les Paul / SG open-book headstock
    g.beginPath();
    g.moveTo(hx - 1, yOff - 3.2);
    g.lineTo(hx + 13, yOff - 5.2);
    g.lineTo(hx + 11.5, yOff);
    g.lineTo(hx + 13, yOff + 5.2);
    g.lineTo(hx - 1, yOff + 3.2);
    g.closePath();
    g.fill();
  }

  // Metallic tuning pegs (instant electric guitar giveaway!)
  g.fillStyle = '#e5edf7';
  if (isFender || isPointy) {
    for (let i = 0; i < 6; i++) {
      g.fillRect(hx + 1.5 + i * 2.1, yOff - 5.6 - i * 0.32, 1.3, 2.2);
    }
  } else {
    for (let i = 0; i < 3; i++) {
      g.fillRect(hx + 2.2 + i * 3.2, yOff - 6.2, 1.5, 2.1);
      g.fillRect(hx + 2.2 + i * 3.2, yOff + 4.1, 1.5, 2.1);
    }
  }

  // Fret wires & inlays
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 1; i < 9; i++) {
    const fx = 4 + i * (len / 9);
    g.fillRect(fx, yOff - 2.9, 0.9, 5.8);
    if (i === 2 || i === 4 || i === 6) {
      g.fillStyle = 'rgba(255,245,215,.7)';
      g.fillRect(fx - len / 18 - 0.8, yOff - 0.8, 1.6, 1.6);
      g.fillStyle = 'rgba(255,255,255,.55)';
    }
  }
}

function drawPattern(g, gt, ms) {
  const pat = gt.pat;
  if (!pat) return;

  g.save();
  buildBodyPath(g, gt.sh);
  g.clip();

  if (pat === 'sunburst') {
    const gr = g.createRadialGradient(-10, 0, 2, -10, 0, 23);
    gr.addColorStop(0, '#ffe066');
    gr.addColorStop(0.55, '#d97a16');
    gr.addColorStop(1, '#3b0c04');
    g.fillStyle = gr;
    g.fillRect(-40, -30, 60, 60);
  } else if (pat === 'pickguard') {
    g.fillStyle = '#f4f0e4';
    g.beginPath();
    g.moveTo(8, -6);
    g.lineTo(-10, -8);
    g.quadraticCurveTo(-17, 4, -8, 12);
    g.lineTo(8, 9);
    g.closePath();
    g.fill();
  } else if (pat === 'racing') {
    g.fillStyle = '#eaf4ff';
    g.fillRect(-32, -12, 42, 3);
    g.fillRect(-32, -7.5, 42, 1.6);
  } else if (pat === 'tophat') {
    g.fillStyle = '#ffd23f';
    g.fillRect(-25, 5, 10, 2);
    g.fillRect(-23, -1, 6, 6);
  } else if (pat === 'horns') {
    // Classic SG black batwing pickguard
    g.fillStyle = '#140c0f';
    g.beginPath();
    g.moveTo(8, -8);
    g.lineTo(-14, -10);
    g.lineTo(-10, 10);
    g.lineTo(8, 9);
    g.closePath();
    g.fill();
  } else if (pat === 'franken') {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.6;
    for (const [x1, y1, x2, y2] of [
      [-32, -16, 12, 14],
      [-28, 18, 8, -16],
      [-14, -20, -4, 20],
      [-34, 2, 14, -6],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    g.strokeStyle = '#111';
    g.lineWidth = 1.4;
    for (const [x1, y1, x2, y2] of [
      [-30, -10, 12, 18],
      [-18, 18, 12, -12],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
  } else if (pat === 'psycho') {
    const gr = g.createLinearGradient(-28, -16, 10, 16);
    gr.addColorStop(0, '#ff70c8');
    gr.addColorStop(0.35, '#fff3d6');
    gr.addColorStop(0.7, '#70e8ff');
    gr.addColorStop(1, '#ffd23f');
    g.fillStyle = gr;
    g.globalAlpha = 0.55;
    g.fillRect(-38, -24, 58, 48);
    g.globalAlpha = 1;
  } else if (pat === 'metal') {
    g.fillStyle = '#c5d0de';
    g.beginPath();
    g.moveTo(5, -6);
    g.lineTo(-19, -9);
    g.lineTo(-15, 13);
    g.lineTo(5, 8);
    g.closePath();
    g.fill();
  } else if (pat === 'lightning') {
    g.strokeStyle = '#82f0ff';
    g.lineWidth = 1.8;
    for (const y0 of [-13, 12]) {
      g.beginPath();
      g.moveTo(-34, y0);
      g.lineTo(-21, y0 * 0.4);
      g.lineTo(-14, y0 * 0.9);
      g.lineTo(-1, 0);
      g.stroke();
    }
  } else if (pat === 'angel' || pat === 'fallen' || pat === 'seraph' || pat === 'ares_god') {
    if (pat === 'ares_god') {
      const grTop = g.createLinearGradient(-36, -28, 14, 0);
      grTop.addColorStop(0, '#fff7c2');
      grTop.addColorStop(0.5, '#ffd23f');
      grTop.addColorStop(1, '#c97e00');
      g.fillStyle = grTop;
      g.fillRect(-40, -32, 60, 32);
      const grBot = g.createLinearGradient(-36, 0, 14, 28);
      grBot.addColorStop(0, '#590822');
      grBot.addColorStop(0.55, '#c9142c');
      grBot.addColorStop(1, '#1a0616');
      g.fillStyle = grBot;
      g.fillRect(-40, 0, 60, 32);
    } else if (pat === 'seraph') {
      const gr = g.createRadialGradient(-8, 0, 2, -12, 0, 28);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.45, '#ffd23f');
      gr.addColorStop(1, '#ff5500');
      g.fillStyle = gr;
      g.fillRect(-40, -32, 60, 64);
    }
    g.strokeStyle = pat === 'fallen' ? 'rgba(255,46,99,.7)' : pat === 'angel' ? 'rgba(217,175,60,.85)' : 'rgba(255,255,255,.65)';
    g.lineWidth = 1.2;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-2, s * (4 + i * 2));
        g.quadraticCurveTo(-16, s * (10 + i * 4), -33, s * (8 + i * 5.5));
        g.stroke();
      }
    }
  } else if (pat === 'axe') {
    g.fillStyle = '#e8f1fc';
    g.fillRect(-34, -24, 48, 8);
    g.fillRect(-34, 16, 48, 8);
    g.fillStyle = '#c91422';
    g.fillRect(-30, -23, 14, 3.5);
  } else if (pat === 'scythe') {
    g.strokeStyle = '#2ee66b';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(10, -7);
    g.bezierCurveTo(2, -21, -18, -25, -36, -14);
    g.stroke();
  } else if (pat === 'skull') {
    // Silver skull emblem on dark metal shredder body
    g.fillStyle = '#dcd9cf';
    g.beginPath();
    g.ellipse(-18, 0, 9.5, 8.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#14080e';
    g.beginPath();
    g.ellipse(-20, -3.5, 2.8, 2.4, 0, 0, Math.PI * 2);
    g.ellipse(-20, 3.5, 2.8, 2.4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ff1f45';
    g.beginPath();
    g.arc(-20, -3.5, 1.4, 0, Math.PI * 2);
    g.arc(-20, 3.5, 1.4, 0, Math.PI * 2);
    g.fill();
  } else if (pat === 'flames') {
    const gr = g.createLinearGradient(-34, 0, 12, 0);
    gr.addColorStop(0, '#ff2200');
    gr.addColorStop(0.5, '#ff8800');
    gr.addColorStop(1, '#ffe040');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-36, -18);
    g.lineTo(-14, -9);
    g.lineTo(-22, -2);
    g.lineTo(-3, 0);
    g.lineTo(-22, 4);
    g.lineTo(-12, 11);
    g.lineTo(-36, 18);
    g.closePath();
    g.fill();
  } else if (pat === 'tiger') {
    g.fillStyle = '#141016';
    for (let x = -28; x <= 10; x += 6.5) {
      g.beginPath();
      g.moveTo(x, -18);
      g.lineTo(x + 3.2, -18);
      g.lineTo(x - 1, 18);
      g.lineTo(x - 3.8, 18);
      g.closePath();
      g.fill();
    }
  } else if (pat === 'checker') {
    g.fillStyle = '#141016';
    const sz = 4.6;
    for (let r = -5; r < 5; r++) {
      for (let c = -8; c < 4; c++) {
        if ((r + c) & 1) g.fillRect(c * sz, r * sz, sz, sz);
      }
    }
  } else if (pat === 'synth') {
    const sg = g.createLinearGradient(-22, -12, -22, 12);
    sg.addColorStop(0, '#ffd23f');
    sg.addColorStop(0.5, '#ff2ed1');
    sg.addColorStop(1, '#3de8ff');
    g.fillStyle = sg;
    g.beginPath();
    g.arc(-16, 0, 10, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(61,232,255,.75)';
    g.lineWidth = 1;
    for (let y = -18; y <= 18; y += 5) {
      g.beginPath();
      g.moveTo(-36, y);
      g.lineTo(14, y);
      g.stroke();
    }
  } else if (pat === 'dragon') {
    g.strokeStyle = '#ffd23f';
    g.lineWidth = 1.1;
    for (let x = -30; x < 10; x += 6) {
      for (let y = -16; y < 16; y += 6) {
        g.beginPath();
        g.arc(x, y + (x % 12 ? 3 : 0), 3, 0, Math.PI);
        g.stroke();
      }
    }
  } else if (pat === 'shark') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(-25, -11);
    g.lineTo(-14, -5);
    g.lineTo(-25, 1);
    g.lineTo(-14, 7);
    g.lineTo(-25, 13);
    g.closePath();
    g.fill();
    g.fillStyle = '#c91422';
    g.fillRect(-16, -2, 8, 4);
  } else if (pat === 'samurai') {
    g.fillStyle = '#c91422';
    g.fillRect(-26, -18, 8, 36);
    g.fillStyle = '#ffd23f';
    g.fillRect(-18, -18, 2.5, 36);
  } else if (pat === 'crystal') {
    const gr = g.createLinearGradient(-36, -22, 16, 22);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.4, '#8ceeff');
    gr.addColorStop(0.8, '#2898ff');
    gr.addColorStop(1, '#e8fbff');
    g.fillStyle = gr;
    g.fillRect(-40, -26, 62, 52);
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 1.2;
    for (const [x1, y1, x2, y2] of [
      [-10, 0, -4, -22],
      [-10, 0, -22, -20],
      [-10, 0, -36, -6],
      [-10, 0, -20, 21],
      [-10, 0, 14, -12],
      [-10, 0, 14, 12],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
  } else if (pat === 'galaxy' || pat === 'nebula') {
    const gr = g.createRadialGradient(-12, 0, 2, -12, 0, 26);
    gr.addColorStop(0, pat === 'nebula' ? '#ff5ce1' : '#3de8ff');
    gr.addColorStop(0.5, '#3b1578');
    gr.addColorStop(1, '#090418');
    g.fillStyle = gr;
    g.fillRect(-40, -28, 62, 56);
    g.fillStyle = '#fff';
    for (let i = 0; i < 15; i++) {
      const sx = -32 + ((i * 19) % 42);
      const sy = -18 + ((i * 29) % 36);
      const tw = 0.8 + 0.6 * Math.sin(ms / 180 + i * 2);
      g.fillRect(sx, sy, tw, tw);
    }
  } else if (pat === 'trident') {
    const gr = g.createLinearGradient(-38, 0, 14, 0);
    gr.addColorStop(0, '#ffae00');
    gr.addColorStop(0.4, '#ff3300');
    gr.addColorStop(1, '#260806');
    g.fillStyle = gr;
    g.fillRect(-40, -26, 62, 52);
  } else if (pat === 'bolt') {
    const gr = g.createLinearGradient(-36, -22, 14, 22);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.4, '#ffd23f');
    gr.addColorStop(1, '#ff8800');
    g.fillStyle = gr;
    g.fillRect(-40, -26, 62, 52);
  } else if (pat === 'ever_god') {
    // Ever Infinita: deep violet-to-cyan prismatic plasma + glowing ∞ infinity rune core!
    const gr = g.createLinearGradient(-38, -24, 18, 24);
    gr.addColorStop(0, '#3de8ff');
    gr.addColorStop(0.35, '#7e22ff');
    gr.addColorStop(0.7, '#1a0638');
    gr.addColorStop(1, '#ff4fd8');
    g.fillStyle = gr;
    g.fillRect(-42, -28, 66, 56);
    // Glowing prismatic infinity energy veins along the blades
    g.strokeStyle = 'rgba(255,255,255,.82)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-34, -19);
    g.lineTo(-10, -4);
    g.lineTo(12, -10);
    g.moveTo(-34, 19);
    g.lineTo(-10, 4);
    g.lineTo(12, 10);
    g.stroke();
    // Glowing ∞ emblem at the heart of the guitar
    g.strokeStyle = '#3de8ff';
    g.lineWidth = 1.7;
    g.beginPath();
    g.ellipse(-22, 0, 5.2, 3.2, 0, 0, Math.PI * 2);
    g.ellipse(-12, 0, 5.2, 3.2, 0, 0, Math.PI * 2);
    g.stroke();
  }

  g.restore();
}

function drawHardware(g, gt, yOff = 0, len = 64) {
  // Electric pickups (humbuckers / single coils with pole pieces!)
  if (gt.pat === 'redspec') {
    g.fillStyle = '#e8eef5';
    for (const x of [-1, -7, -13]) g.fillRect(x, yOff - 4.2, 2.5, 8.4);
  } else if (gt.pat === 'sunburst') {
    // Zebra humbuckers (Slash)
    for (const x of [-3, -13]) {
      g.fillStyle = '#111';
      g.fillRect(x, yOff - 4.2, 2, 8.4);
      g.fillStyle = '#f5ecd2';
      g.fillRect(x + 2, yOff - 4.2, 2, 8.4);
    }
  } else {
    for (const x of [-3, -13]) {
      g.fillStyle = '#121218';
      g.fillRect(x, yOff - 4.2, 3.8, 8.4);
      g.fillStyle = 'rgba(220,235,255,.75)';
      for (let p = -2.8; p <= 2.8; p += 1.8) {
        g.fillRect(x + 1.4, yOff + p - 0.4, 1, 0.8);
      }
    }
  }

  // Chrome / gold electric bridge + tremolo whammy bar!
  const metal = gt.trim === '#ffd23f' ? '#ffd23f' : '#d6e2f0';
  g.fillStyle = metal;
  g.fillRect(-20, yOff - 4.5, 3.4, 9);
  g.fillStyle = '#1b1d24';
  g.fillRect(-19.2, yOff - 3.6, 1.8, 7.2);

  // Tremolo whammy bar (alavanca — unmistakable electric guitar detail!)
  if (gt.sh !== 1 && gt.sh !== 12) {
    g.strokeStyle = metal;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-18.5, yOff + 4);
    g.lineTo(-10, yOff + 9.5);
    g.stroke();
  }

  // Volume / Tone knobs
  g.fillStyle = metal;
  g.beginPath();
  g.arc(-11, yOff + 8.8, 1.5, 0, Math.PI * 2);
  g.arc(-6, yOff + 9.8, 1.5, 0, Math.PI * 2);
  g.fill();

  // Metallic strings spanning bridge to nut
  g.strokeStyle = 'rgba(255,255,255,.45)';
  g.lineWidth = 0.55;
  for (const sy of [-2, -0.7, 0.7, 2]) {
    g.beginPath();
    g.moveTo(-18.5, yOff + sy);
    g.lineTo(4 + len, yOff + sy);
    g.stroke();
  }
}

export function drawGuitarArt(g, gt, ms = 0) {
  const neckLen = gt.sh === 12 ? 60 : 64;

  // 1. Neck(s) & headstock(s)
  if (gt.sh === 12) {
    drawNeck(g, gt, -8, neckLen);
    drawNeck(g, gt, 8, neckLen);
  } else {
    drawNeck(g, gt, 0, neckLen);
  }

  // Floating Angel Halo on Angel headstocks
  if (gt.sh === 9 && gt.pat !== 'fallen') {
    g.save();
    g.strokeStyle = '#ffe566';
    g.lineWidth = 2;
    g.shadowColor = '#ffd23f';
    g.shadowBlur = 8;
    g.beginPath();
    g.ellipse(76, -11 + Math.sin(ms / 240) * 1.2, 6, 2.4, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  // Floating Prismatic Diamond Crystal on Ever Infinita headstock!
  if (gt.pat === 'ever_god') {
    g.save();
    const cy = -12 + Math.sin(ms / 220) * 1.6;
    g.fillStyle = '#3de8ff';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.2;
    g.shadowColor = '#c85cff';
    g.shadowBlur = 10;
    g.beginPath();
    g.moveTo(77, cy - 5.5);
    g.lineTo(81, cy);
    g.lineTo(77, cy + 5.5);
    g.lineTo(73, cy);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  // 2. Body silhouette
  buildBodyPath(g, gt.sh);
  g.fillStyle = gt.body;
  g.fill();

  // 3. Paint pattern clipped to body
  drawPattern(g, gt, ms);

  // Subtle carved bevel sheen
  g.save();
  buildBodyPath(g, gt.sh);
  g.clip();
  const bevel = g.createLinearGradient(-32, -24, 12, 24);
  bevel.addColorStop(0, 'rgba(255,255,255,.16)');
  bevel.addColorStop(0.5, 'rgba(255,255,255,0)');
  bevel.addColorStop(1, 'rgba(0,0,0,.22)');
  g.fillStyle = bevel;
  g.fillRect(-42, -32, 66, 64);
  g.restore();

  // 4. Trim outline
  buildBodyPath(g, gt.sh);
  g.strokeStyle = gt.trim;
  g.lineWidth = 1.7;
  g.lineJoin = 'round';
  g.stroke();

  // 5. Electric hardware (pickups, bridge, whammy bar, knobs, strings)
  if (gt.sh === 12) {
    drawHardware(g, gt, -8, neckLen);
    drawHardware(g, gt, 8, neckLen);
  } else {
    drawHardware(g, gt, 0, neckLen);
  }
}

export function drawGuitarShowcase(canvas, gt, ms, owned) {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  g.clearRect(0, 0, W, H);

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#220f38');
  bg.addColorStop(1, '#0b0514');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.save();
  g.globalAlpha = 0.25 + 0.08 * Math.sin(ms / 380);
  const rad = g.createRadialGradient(W / 2, H * 0.52, 8, W / 2, H * 0.52, W * 0.48);
  rad.addColorStop(0, gt.rail || '#ffd23f');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);
  g.restore();

  // Fretboard + rail color swatch
  g.fillStyle = gt.fb;
  g.fillRect(16, H - 24, W - 32, 10);
  g.strokeStyle = gt.rail;
  g.lineWidth = 2.5;
  g.strokeRect(16, H - 24, W - 32, 10);
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.font = '11px system-ui';
  g.textAlign = 'center';
  g.fillText('Cor do braço e trilho na pista', W / 2, H - 30);

  // Floating close-up electric guitar
  g.save();
  const bob = Math.sin(ms / 520) * 5;
  g.translate(W * 0.35, H * 0.5 + bob);
  g.rotate(-0.26 + Math.sin(ms / 900) * 0.05);
  const sc = Math.min(W / 132, H / 96);
  g.scale(sc, sc);
  g.shadowColor = gt.rail || '#ffd23f';
  g.shadowBlur = 14;
  drawGuitarArt(g, gt, ms);
  g.shadowBlur = 0;
  drawInstrumentStageFx(g, gt, ms, 0.45, 0.7);
  g.restore();

  g.textAlign = 'left';
  g.font = '700 12px system-ui';
  g.fillStyle = '#3de8ff';
  g.fillText((gt.cat || 'Loja').toUpperCase(), 16, 22);

  g.textAlign = 'right';
  g.fillStyle = owned ? '#2ee66b' : '#ffd23f';
  g.fillText(owned ? '✓ SUA GUITARRA' : `$ ${gt.price} moedas`, W - 16, 22);
}
