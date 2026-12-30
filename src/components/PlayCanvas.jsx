import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { getCareerSceneForSong } from '../data/constants';
import { gamepadPoller } from '../engine/gamepad';
import { GameSession } from '../engine/gameSession';
import { onlineClient } from '../engine/onlineClient';
import { gameRenderer, liveStarsOf } from '../engine/renderer';

export default function PlayCanvas() {
  const {
    mode,
    currentSong,
    songDuration,
    rawBeatsRef,
    playConfig,
    lastRecDiff,
    useRecorded,
    practice,
    settings,
    career,
    look,
    bandBass,
    gamepadId,
    handleGamepadId,
    handleSessionFinish,
    launchPlay,
  } = useGame();

  const canvasRef = useRef(null);
  const sessionRef = useRef(null);
  const settingsRef = useRef(settings);
  const lookRef = useRef(look);
  const bandBassRef = useRef(bandBass);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  // Auto-focus first button in Pause overlay for 100% controller navigation
  useEffect(() => {
    if (!paused) return;
    const id = requestAnimationFrame(() => {
      const first = document.querySelector('.pause-overlay button:not(:disabled)');
      first?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [paused]);
  settingsRef.current = settings;
  lookRef.current = look;
  bandBassRef.current = bandBass;

  useEffect(() => {
    if (!playConfig || !currentSong) return;
    pausedRef.current = false;
    setPaused(false);

    const session = new GameSession({
      mode,
      songName: currentSong.name,
      rawBeats: rawBeatsRef.current,
      dur: songDuration,
      selectedDiffs: playConfig.diffs,
      lastRecDiff,
      rec: playConfig.rec,
      useRecorded,
      prac: practice,
      settings: settingsRef.current,
      career,
      gamepadId,
      onFinish: handleSessionFinish,
      onPauseChange: (isPaused) => setPaused(isPaused),
    });
    sessionRef.current = session;

    const touchMap = {};

    const isOnline = mode === 'online';
    const onKeyDown = (e) => {
      const c = e.code;
      if (e.repeat) return;
      if (isOnline && pausedRef.current) {
        if (c === 'Escape') {
          pausedRef.current = false;
          setPaused(false);
        } else if (c === 'KeyQ') {
          session.finish('Desistiu do duelo', false, true);
        }
        return;
      }
      if (session.status === 'pause') {
        if (c === 'Escape') session.togglePause();
        else if (c === 'KeyQ') session.finish(session.rec ? 'Gravação salva' : 'Parou', false, true);
        else if (c === 'KeyR' && !session.rec) launchPlay({ rec: false, diffs: playConfig.diffs });
        return;
      }
      if (session.status !== 'play') return;
      if (c === 'Escape') {
        if (isOnline) {
          pausedRef.current = true;
          setPaused(true);
        } else {
          session.togglePause();
        }
        return;
      }
      if (mode === 'practice' && !session.rec) {
        if (c === 'BracketLeft') session.markPracticeStart();
        if (c === 'BracketRight') session.markPracticeEnd();
        if (c === 'Backslash') session.clearPracticeLoop();
      }
      for (const p of session.players) {
        const k = p.kb;
        const l = k.f.indexOf(c);
        if (l >= 0 && l < p.n) {
          e.preventDefault();
          session.fretDown(p, l, false);
        }
        if (k.s.includes(c)) {
          e.preventDefault();
          session.strum(p);
        }
        if (k.w.includes(c)) p.wk = 1;
        if (k.p.includes(c)) {
          e.preventDefault();
          session.usePower(p);
        }
      }
    };

    const onKeyUp = (e) => {
      if (session.status !== 'play' && session.status !== 'pause') return;
      for (const p of session.players) {
        const k = p.kb;
        const l = k.f.indexOf(e.code);
        if (l >= 0 && l < p.n) session.fretUp(p, l);
        if (k.w.includes(e.code)) p.wk = 0;
      }
    };

    const onBlur = () => {
      if (!isOnline && session.status === 'play') session.togglePause();
      session.players.forEach((p) => {
        p.held.fill(0);
        p.wk = 0;
      });
    };

    const onPointerDown = (e) => {
      if (session.status !== 'play') return;
      if (e.clientY < 60) {
        session.togglePause();
        return;
      }
      const p = session.players[0];
      if (e.clientY < 130) {
        session.usePower(p);
        return;
      }
      const G = p.geo;
      if (!G || session.players.length > 1) return;
      const l = Math.floor(((e.clientX - (G.cx - G.nw / 2)) / G.nw) * G.n);
      if (l >= 0 && l < G.n) {
        touchMap[e.pointerId] = l;
        session.fretDown(p, l, true);
      }
    };

    const onPointerUp = (e) => {
      if (e.pointerId in touchMap) {
        session.fretUp(session.players[0], touchMap[e.pointerId]);
        delete touchMap[e.pointerId];
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    const cv = canvasRef.current;
    cv?.addEventListener('pointerdown', onPointerDown);
    cv?.addEventListener('pointerup', onPointerUp);
    cv?.addEventListener('pointercancel', onPointerUp);

    let lastMs = performance.now();
    let lastOnlineSend = 0;
    let rafId;

    const frame = () => {
      const ms = performance.now();
      const dt = Math.min(0.1, (ms - lastMs) / 1000);
      lastMs = ms;

      const navPause = (delta) => {
        const btns = [...document.querySelectorAll('.pause-overlay button:not(:disabled)')];
        if (!btns.length) return;
        const idx = btns.indexOf(document.activeElement);
        const next = idx < 0 ? 0 : (idx + delta + btns.length) % btns.length;
        btns[next].focus();
      };
      const confirmPause = () => {
        const btns = [...document.querySelectorAll('.pause-overlay button:not(:disabled)')];
        if (!btns.length) return;
        if (btns.includes(document.activeElement)) document.activeElement.click();
        else btns[0].click();
      };

      gamepadPoller.poll({
        mode: pausedRef.current || session.status === 'pause' ? 'pause' : 'play',
        screen: 'play',
        settings: settingsRef.current,
        session,
        learnStep: -1,
        onGamepadId: (id) => {
          session.gamepadId = id;
          handleGamepadId(id);
        },
        onPauseToggle: () => {
          if (isOnline) {
            pausedRef.current = !pausedRef.current;
            setPaused(pausedRef.current);
          } else {
            session.togglePause();
          }
        },
        onPauseNav: navPause,
        onPauseConfirm: confirmPause,
        onQuitSong: () => session.finish(session.rec ? 'Gravação salva' : 'Parou', false, true),
        onRestartSong: () => {
          if (!isOnline) launchPlay({ rec: false, diffs: playConfig.diffs });
        },
      });

      gameRenderer.updateBeat(session.audio, session.players, session.crowd, ms, dt);
      session.update(dt);
      if (session.finished) return;

      if (isOnline && ms - lastOnlineSend > 200 && session.players[0]) {
        lastOnlineSend = ms;
        const p0 = session.players[0];
        const tot = p0.ev.filter((e) => e.k !== 3).length || 1;
        onlineClient.sendProgress({
          score: Math.round(p0.score),
          combo: p0.combo,
          stars: liveStarsOf(p0),
          life: Math.round(p0.life),
          act: !!p0.act,
          pct: Math.round((p0.hits / tot) * 100),
          failed: !!p0.out,
        });
      }

      if (cv) {
        const rival = isOnline ? onlineClient.state.opponentLive : null;
        const effectiveSettings =
          mode === 'career' && currentSong
            ? { ...settingsRef.current, scene: getCareerSceneForSong(currentSong.id) }
            : settingsRef.current;
        gameRenderer.renderFrame(
          cv,
          cv.getContext('2d'),
          session,
          effectiveSettings,
          lookRef.current,
          ms,
          dt,
          bandBassRef.current,
          rival
        );
      }
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      cv?.removeEventListener('pointerdown', onPointerDown);
      cv?.removeEventListener('pointerup', onPointerUp);
      cv?.removeEventListener('pointercancel', onPointerUp);
      session.destroy();
      sessionRef.current = null;
    };
    // Intentionally keyed on playConfig.key so a new play/restart recreates the session cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playConfig?.key]);

  return (
    <>
      <canvas ref={canvasRef} className="stage-canvas" />
      {paused && (
        <div
          className="pause-overlay"
          onMouseOver={(e) => {
            const btn = e.target.closest?.('button:not(:disabled)');
            if (btn && btn !== document.activeElement) btn.focus({ preventScroll: true });
          }}
        >
          <h2>{mode === 'online' ? 'DUELO ONLINE 1v1' : 'PAUSADO'}</h2>
          <button
            className="menu-btn"
            onClick={() => {
              if (mode === 'online') {
                pausedRef.current = false;
                setPaused(false);
              } else {
                sessionRef.current?.togglePause();
              }
            }}
          >
            Continuar
          </button>
          {!playConfig?.rec && mode !== 'online' && (
            <button className="menu-btn" onClick={() => launchPlay({ rec: false, diffs: playConfig.diffs })}>
              Reiniciar
            </button>
          )}
          <button
            className="menu-btn"
            onClick={() =>
              sessionRef.current?.finish(
                playConfig?.rec ? 'Gravação salva' : mode === 'online' ? 'Desistiu do duelo' : 'Parou',
                false,
                true
              )
            }
          >
            {playConfig?.rec ? 'Salvar e sair' : mode === 'online' ? 'Desistir do duelo' : 'Sair'}
          </button>
          <p className="pause-hint">
            {mode === 'online'
              ? 'A música continua tocando durante o duelo online · Esc: voltar · Q: desistir'
              : `Esc ou ✕/A: continuar · ${!playConfig?.rec ? 'R ou □/X: reiniciar · ' : ''}Q ou ○/B: ${playConfig?.rec ? 'salvar e sair' : 'sair'}`}
          </p>
        </div>
      )}
    </>
  );
}
