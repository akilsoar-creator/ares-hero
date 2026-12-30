import React, { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { COL, getCareerSceneForSong } from '../data/constants';
import { audioEngine } from '../engine/audio';
import { gamepadPoller } from '../engine/gamepad';
import { gameRenderer } from '../engine/renderer';

const CONFETTI_COLORS = [...COL, '#ff4fa3', '#3de8ff', '#ffffff', '#c86bff'];
const FINALE_DURATION_S = 6.2;

function createSplat(x, y, fg = false) {
  const blobs = [];
  const scale = fg ? 1.45 : 0.95;
  const count = 6 + Math.floor(Math.random() * 5);
  blobs.push({ dx: 0, dy: 0, rx: 14 * scale, ry: 12 * scale, rot: Math.random() * 3 });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const dist = (10 + Math.random() * 14) * scale;
    blobs.push({
      dx: Math.cos(a) * dist,
      dy: Math.sin(a) * dist,
      rx: (4 + Math.random() * 7) * scale,
      ry: (3 + Math.random() * 6) * scale,
      rot: a,
    });
  }
  const drips = [];
  const dc = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < dc; i++) {
    drips.push({
      dx: (Math.random() - 0.5) * 20 * scale,
      dy: (4 + Math.random() * 8) * scale,
      w: (2.2 + Math.random() * 2.2) * scale,
      speed: 0.7 + Math.random() * 0.9,
    });
  }
  const seeds = [];
  for (let i = 0; i < 4; i++) {
    seeds.push({
      dx: (Math.random() - 0.5) * 18 * scale,
      dy: (Math.random() - 0.5) * 14 * scale,
      rot: Math.random() * 3,
    });
  }
  return { x, y, fg, blobs, drips, seeds, t: performance.now(), alpha: fg ? 0.82 : 0.92 };
}

export default function FinaleScreen() {
  const { mode, currentSong, lastResults, settings, look, bandBass, setScreen, handleGamepadId } = useGame();
  const canvasRef = useRef(null);
  const startMsRef = useRef(performance.now());

  useEffect(() => {
    if (!lastResults) {
      setScreen('res');
      return;
    }

    const isWin = lastResults.finaleType === 'win';
    const startMs = performance.now();
    startMsRef.current = startMs;
    const W = window.innerWidth;
    const H = window.innerHeight;

    // Trigger crowd audio right away + second wave
    let waveTimer = null;
    if (isWin) {
      audioEngine.applause(5.2, lastResults.bestStars >= 4 ? 0.72 : 0.52, true);
      if (lastResults.bestStars >= 4) {
        waveTimer = setTimeout(() => audioEngine.applause(3.2, 0.58, true), 1600);
      }
    } else {
      audioEngine.boo(5.2);
      waveTimer = setTimeout(() => audioEngine.boo(3.4), 2100);
    }

    // Build initial confetti for win
    const confetti = [];
    if (isWin) {
      for (let i = 0; i < 150; i++) {
        confetti.push({
          x: Math.random() * W,
          y: -Math.random() * H * 0.9 - 20,
          vx: (Math.random() - 0.5) * 130,
          vy: 110 + Math.random() * 210,
          w: 7 + Math.random() * 7,
          h: 4 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8,
          phase: Math.random() * Math.PI * 2,
          col: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        });
      }
    }

    const finale = {
      type: isWin ? 'win' : 'boo',
      stars: lastResults.bestStars || 1,
      failed: !!lastResults.failed,
      playerCount: lastResults.playerCount || 1,
      startMs,
      confetti,
      tomatoes: [],
      splats: [],
      droplets: [],
      nextTomatoAt: startMs + 220,
      fgSplats: 0,
    };

    const spawnTomato = (nowMs) => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      const fromX = cw * (0.08 + Math.random() * 0.84);
      const fromY = ch + 20;
      const hitForeground = finale.fgSplats < 2 && Math.random() < 0.18 && nowMs - startMs > 1200;
      const targetX = hitForeground
        ? cw * (Math.random() < 0.5 ? 0.14 + Math.random() * 0.14 : 0.72 + Math.random() * 0.14)
        : cw * (0.16 + Math.random() * 0.68);
      const targetY = hitForeground
        ? ch * (0.28 + Math.random() * 0.34)
        : ch * (0.46 + Math.random() * 0.25);

      const flightDur = 0.52 + Math.random() * 0.28;
      const gAcc = 1350;
      const vx = (targetX - fromX) / flightDur;
      const vy = (targetY - fromY - 0.5 * gAcc * flightDur * flightDur) / flightDur;

      finale.tomatoes.push({
        x: fromX,
        y: fromY,
        vx,
        vy,
        gAcc,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 14,
        r: hitForeground ? 14 : 11 + Math.random() * 4,
        age: 0,
        flightDur,
        hitForeground,
      });
    };

    const proceed = () => {
      setScreen('res');
    };

    const onKeyDown = (e) => {
      if (e.repeat) return;
      if (performance.now() - startMs < 450) return;
      if (['Enter', 'Space', 'Escape'].includes(e.code)) {
        e.preventDefault();
        proceed();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    let lastMs = performance.now();
    let rafId;

    const frame = () => {
      const ms = performance.now();
      const dt = Math.min(0.08, (ms - lastMs) / 1000);
      lastMs = ms;
      const cw = window.innerWidth;
      const ch = window.innerHeight;

      gamepadPoller.poll({
        mode: 'menu',
        screen: 'finale',
        settings,
        learnStep: -1,
        onGamepadId: handleGamepadId,
        onMenuConfirm: () => {
          if (ms - startMs > 450) proceed();
        },
        onMenuBack: () => {
          if (ms - startMs > 450) proceed();
        },
      });

      if (isWin) {
        for (const cf of finale.confetti) {
          cf.x += (cf.vx + Math.sin(ms / 300 + cf.phase) * 45) * dt;
          cf.y += cf.vy * dt;
          cf.rot += cf.vrot * dt;
          if (cf.y > ch + 20) {
            cf.y = -20;
            cf.x = Math.random() * cw;
          }
          if (cf.x < -20) cf.x = cw + 20;
          if (cf.x > cw + 20) cf.x = -20;
        }
      } else {
        if (ms >= finale.nextTomatoAt && ms - startMs < (FINALE_DURATION_S - 0.6) * 1000) {
          spawnTomato(ms);
          finale.nextTomatoAt = ms + 240 + Math.random() * 260;
        }

        for (let i = finale.tomatoes.length - 1; i >= 0; i--) {
          const tm = finale.tomatoes[i];
          tm.age += dt;
          tm.x += tm.vx * dt;
          tm.y += tm.vy * dt;
          tm.vy += tm.gAcc * dt;
          tm.rot += tm.vrot * dt;
          if (tm.hitForeground) tm.r += dt * 18;

          if (tm.age >= tm.flightDur) {
            if (tm.hitForeground) finale.fgSplats++;
            finale.splats.push(createSplat(tm.x, tm.y, tm.hitForeground));
            audioEngine.splat();
            for (let k = 0; k < 10; k++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 70 + Math.random() * 200;
              finale.droplets.push({
                x: tm.x,
                y: tm.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 60,
                r: 2.5 + Math.random() * 3.5,
                life: 0.45 + Math.random() * 0.25,
                maxLife: 0.7,
              });
            }
            finale.tomatoes.splice(i, 1);
          }
        }

        for (let i = finale.droplets.length - 1; i >= 0; i--) {
          const dr = finale.droplets[i];
          dr.life -= dt;
          dr.x += dr.vx * dt;
          dr.y += dr.vy * dt;
          dr.vy += 650 * dt;
          if (dr.life <= 0) finale.droplets.splice(i, 1);
        }
      }

      const cv = canvasRef.current;
      if (cv) {
        const effectiveSettings =
          mode === 'career' && currentSong
            ? { ...settings, scene: getCareerSceneForSong(currentSong.id) }
            : settings;
        gameRenderer.renderFinale(cv, cv.getContext('2d'), finale, effectiveSettings, look, ms, dt, bandBass);
      }

      if ((ms - startMs) / 1000 >= FINALE_DURATION_S) {
        proceed();
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (waveTimer) clearTimeout(waveTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lastResults, settings, look, bandBass, setScreen, handleGamepadId]);

  return (
    <div
      className="finale-wrap"
      onClick={() => {
        if (performance.now() - startMsRef.current > 450) setScreen('res');
      }}
    >
      <canvas ref={canvasRef} className="stage-canvas" />
      <button
        className="finale-skip"
        onClick={(e) => {
          e.stopPropagation();
          setScreen('res');
        }}
      >
        Ver resultado →
      </button>
    </div>
  );
}
