import React, { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { audioEngine } from '../engine/audio';
import { gamepadPoller } from '../engine/gamepad';
import { gameRenderer } from '../engine/renderer';

export default function CalibrationScreen() {
  const {
    screen,
    setScreen,
    settings,
    updateSettings,
    calibrationResult,
    setCalibrationResult,
    wakeAudio,
    handleGamepadId,
  } = useGame();

  const canvasRef = useRef(null);
  const calRef = useRef(null);

  useEffect(() => {
    if (screen !== 'calrun') return;
    wakeAudio();
    const ac = audioEngine.init();
    const c0 = ac.currentTime + 1.4;
    const gap = 0.6;
    const cal = { c0, gap, n: 16, dl: {}, tap: 0, last: null };
    for (let k = 0; k < cal.n; k++) {
      audioEngine.click(c0 + k * gap, k < 4);
    }
    calRef.current = cal;

    const recordTap = () => {
      const c = calRef.current;
      if (!c) return;
      const t = ac.currentTime;
      const k = Math.round((t - c.c0) / c.gap);
      const d = t - (c.c0 + k * c.gap);
      if (k >= 4 && k < c.n && Math.abs(d) < 0.3 && !(k in c.dl)) {
        c.dl[k] = d;
        c.last = d;
      }
      c.tap = performance.now();
    };

    const finishCal = (completed) => {
      const c = calRef.current;
      calRef.current = null;
      if (!completed || !c) {
        setScreen('cal');
        return;
      }
      const ds = Object.values(c.dl).sort((a, b) => a - b);
      const n = ds.length;
      if (n < 6) {
        setCalibrationResult({
          value: null,
          text: `Só ${n} toques foram reconhecidos (precisa de pelo menos 6). Refaça e toque junto com cada clique.`,
        });
      } else {
        const med = ds[n >> 1];
        const dv = ds.map((x) => Math.abs(x - med)).sort((a, b) => a - b);
        const mad = dv[dv.length >> 1];
        const res = Math.max(-300, Math.min(500, Math.round(med * 1000)));
        setCalibrationResult({
          value: res,
          text: `Atraso medido: ${Math.round(med * 1000)} ms (${n} toques, variação ±${Math.round(mad * 1000)} ms). ${
            mad > 0.05 ? 'Seus toques variaram bastante; vale refazer. ' : ''
          }Aplicar muda o atraso de ${settings.off} ms para ${res} ms.`,
        });
      }
      setScreen('calres');
    };

    const onKeyDown = (e) => {
      if (e.repeat) return;
      e.preventDefault();
      if (e.code === 'Escape') finishCal(false);
      else recordTap();
    };

    const onPointerDown = () => recordTap();

    window.addEventListener('keydown', onKeyDown);
    const cv = canvasRef.current;
    cv?.addEventListener('pointerdown', onPointerDown);

    let rafId;
    const loop = () => {
      gamepadPoller.poll({
        mode: 'cal',
        screen: 'calrun',
        settings,
        learnStep: -1,
        onGamepadId: handleGamepadId,
        onCalTap: recordTap,
        onCalCancel: () => finishCal(false),
      });
      const c = calRef.current;
      if (!c) return;
      if (cv) {
        gameRenderer.drawCalibration(cv, cv.getContext('2d'), c, ac.currentTime);
      }
      if (ac.currentTime > c.c0 + c.n * c.gap + 0.4) {
        finishCal(true);
        return;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      cv?.removeEventListener('pointerdown', onPointerDown);
    };
  }, [screen, settings, wakeAudio, setScreen, setCalibrationResult, handleGamepadId]);

  if (screen === 'calrun') {
    return <canvas ref={canvasRef} className="stage-canvas" />;
  }

  if (screen === 'calres') {
    return (
      <div className="screen">
        <h2>Resultado</h2>
        <p className="desc">{calibrationResult?.text}</p>
        {calibrationResult?.value != null && (
          <button
            className="menu-btn"
            onClick={() => {
              updateSettings({ off: calibrationResult.value });
              setScreen('cfg');
            }}
          >
            Aplicar
          </button>
        )}
        <button className="menu-btn" onClick={() => setScreen('calrun')}>
          Refazer
        </button>
        <button className="menu-btn" onClick={() => setScreen('cfg')}>
          Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="screen">
      <h2>Calibração</h2>
      <p className="desc">
        Vão tocar 16 cliques, um a cada 0,6 s, com uma luz piscando junto. Toque no ritmo (qualquer fret, palhetada,
        Espaço, clique ou toque na tela). Os 4 primeiros cliques são só para pegar o ritmo. Use o mesmo fone ou caixa
        de som com que vai jogar.
      </p>
      <button
        className="menu-btn"
        onClick={() => {
          wakeAudio();
          setScreen('calrun');
        }}
      >
        Começar
      </button>
      <button className="menu-btn" onClick={() => setScreen('cfg')}>
        Voltar
      </button>
    </div>
  );
}
