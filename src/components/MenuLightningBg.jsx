import React, { useEffect, useRef } from 'react';

function buildBoltPoints(x1, y1, x2, y2, displace, depth) {
  if (depth === 0) return [[x1, y1], [x2, y2]];
  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace * 0.45;
  const left = buildBoltPoints(x1, y1, mx, my, displace * 0.55, depth - 1);
  const right = buildBoltPoints(mx, my, x2, y2, displace * 0.55, depth - 1);
  return [...left.slice(0, -1), ...right];
}

function createLightningBolt(W, H, intense) {
  const fromEdge = Math.random();
  let x1, y1, x2, y2;
  if (fromEdge < 0.65) {
    // Classic dramatic sky-to-ground forked purple strike (biased toward right/center so text stays crisp)
    x1 = W * (0.28 + Math.random() * 0.66);
    y1 = -10;
    x2 = x1 + (Math.random() - 0.5) * W * 0.34;
    y2 = H * (0.58 + Math.random() * 0.42);
  } else if (fromEdge < 0.85) {
    // Side-to-side plasma arc across upper stage sky
    x1 = W * (0.45 + Math.random() * 0.55);
    y1 = H * (0.04 + Math.random() * 0.3);
    x2 = W * (0.1 + Math.random() * 0.45);
    y2 = H * (0.15 + Math.random() * 0.45);
  } else {
    // Upper-left diagonal accent bolt
    x1 = W * (0.05 + Math.random() * 0.35);
    y1 = -10;
    x2 = x1 + (Math.random() - 0.3) * W * 0.28;
    y2 = H * (0.45 + Math.random() * 0.35);
  }

  const main = buildBoltPoints(x1, y1, x2, y2, Math.min(W, H) * 0.16, 4);
  const branches = [];
  const branchCount = intense ? 2 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
  for (let i = 0; i < branchCount; i++) {
    const idx = 2 + Math.floor(Math.random() * Math.max(1, main.length - 5));
    const [bx, by] = main[idx];
    const dir = Math.random() < 0.5 ? -1 : 1;
    const len = Math.min(W, H) * (0.12 + Math.random() * 0.18);
    const ang = Math.PI * 0.42 + dir * (0.35 + Math.random() * 0.5);
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    branches.push(buildBoltPoints(bx, by, ex, ey, len * 0.34, 3));
  }

  return {
    main,
    branches,
    life: 0,
    maxLife: intense ? 0.52 + Math.random() * 0.35 : 0.4 + Math.random() * 0.25,
    width: intense ? 2.4 + Math.random() * 1.6 : 1.7 + Math.random() * 1.0,
    hue: Math.random() < 0.32 ? '#e040ff' : '#a83dff',
    flash: intense ? 0.18 : 0.07,
  };
}

export default function MenuLightningBg({ intense = true }) {
  const canvasRef = useRef(null);
  const intenseRef = useRef(intense);
  intenseRef.current = intense;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const g = cv.getContext('2d');

    const bolts = [];
    const sparks = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.02 + Math.random() * 0.045,
      vx: (Math.random() - 0.5) * 0.018,
      r: 1.2 + (i % 4) * 0.85,
      ph: Math.random() * 6.28,
    }));

    let flashAlpha = 0;
    let nextStrike = performance.now() + 260;
    let lastMs = performance.now();
    let rafId;

    const drawPath = (pts) => {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
    };

    const frame = (ms) => {
      const dt = Math.min(0.08, Math.max(0.001, (ms - lastMs) / 1000));
      lastMs = ms;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const W = window.innerWidth;
      const H = window.innerHeight;
      const cw = Math.round(W * dpr);
      const ch = Math.round(H * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      const hi = intenseRef.current;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);

      // Ambient pulsing electric purple nebula clouds
      const pulse = 0.5 + 0.5 * Math.sin(ms / 1400);
      g.save();
      g.globalCompositeOperation = 'lighter';
      const cloud1 = g.createRadialGradient(W * 0.74, H * 0.24, 10, W * 0.74, H * 0.24, Math.max(W, H) * 0.52);
      cloud1.addColorStop(0, `rgba(164, 54, 255, ${(hi ? 0.22 : 0.1) + pulse * 0.06})`);
      cloud1.addColorStop(0.5, `rgba(110, 22, 196, ${hi ? 0.1 : 0.05})`);
      cloud1.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cloud1;
      g.fillRect(0, 0, W, H);

      const cloud2 = g.createRadialGradient(W * 0.22, H * 0.78, 10, W * 0.22, H * 0.78, Math.max(W, H) * 0.44);
      cloud2.addColorStop(0, `rgba(216, 46, 220, ${(hi ? 0.14 : 0.06) + (1 - pulse) * 0.04})`);
      cloud2.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cloud2;
      g.fillRect(0, 0, W, H);

      // Spawn forked purple lightning bolts!
      if (ms >= nextStrike) {
        const b = createLightningBolt(W, H, hi);
        bolts.push(b);
        flashAlpha = Math.max(flashAlpha, b.flash);
        // Occasional dramatic double-bolt on Title / Main Menu!
        if (hi && Math.random() < 0.42) {
          bolts.push(createLightningBolt(W, H, true));
        }
        nextStrike = ms + (hi ? 650 + Math.random() * 1400 : 2200 + Math.random() * 2800);
      }

      if (flashAlpha > 0.004) {
        const fg = g.createRadialGradient(W * 0.65, H * 0.22, 20, W * 0.65, H * 0.3, Math.max(W, H) * 0.85);
        fg.addColorStop(0, `rgba(204, 120, 255, ${flashAlpha})`);
        fg.addColorStop(1, 'rgba(110, 20, 210, 0)');
        g.fillStyle = fg;
        g.fillRect(0, 0, W, H);
        flashAlpha = Math.max(0, flashAlpha - dt * 0.75);
      }

      // Draw active lightning bolts with 3-layer neon purple glow + white hot core
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          bolts.splice(i, 1);
          continue;
        }
        const prog = b.life / b.maxLife;
        const flicker = prog < 0.22 ? 0.8 + 0.2 * Math.sin(ms / 18) : 1;
        const a = Math.pow(1 - prog, 1.4) * flicker;

        // Outer electric purple aura
        g.globalAlpha = a * 0.34;
        g.strokeStyle = b.hue;
        g.lineWidth = b.width * 6.5;
        drawPath(b.main);

        // Mid vivid violet bolt
        g.globalAlpha = a * 0.78;
        g.strokeStyle = '#d378ff';
        g.lineWidth = b.width * 2.2;
        drawPath(b.main);

        // Hot white-lavender core
        g.globalAlpha = a;
        g.strokeStyle = '#ffffff';
        g.lineWidth = b.width * 0.85;
        drawPath(b.main);

        // Forked branches
        for (const br of b.branches) {
          g.globalAlpha = a * 0.26;
          g.strokeStyle = b.hue;
          g.lineWidth = b.width * 3.6;
          drawPath(br);

          g.globalAlpha = a * 0.68;
          g.strokeStyle = '#e6b8ff';
          g.lineWidth = b.width * 1.1;
          drawPath(br);
        }
      }

      // Ambient drifting electric purple sparks
      const sparkCount = hi ? sparks.length : 14;
      for (let i = 0; i < sparkCount; i++) {
        const sp = sparks[i];
        sp.y -= sp.vy * dt;
        sp.x += (sp.vx + Math.sin(ms / 700 + sp.ph) * 0.008) * dt;
        if (sp.y < -0.02) {
          sp.y = 1.04;
          sp.x = Math.random();
        }
        if (sp.x < -0.02) sp.x = 1.02;
        if (sp.x > 1.02) sp.x = -0.02;

        const tw = 0.45 + 0.55 * Math.sin(ms / 240 + sp.ph);
        g.globalAlpha = (hi ? 0.72 : 0.32) * tw;
        g.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#d88aff' : '#a83dff';
        g.beginPath();
        g.arc(sp.x * W, sp.y * H, sp.r, 0, Math.PI * 2);
        g.fill();
      }

      g.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="menu-lightning-canvas" aria-hidden="true" />;
}
