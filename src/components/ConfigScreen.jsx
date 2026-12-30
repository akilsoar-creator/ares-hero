import React from 'react';
import { useGame } from '../context/GameContext';
import { SCENES } from '../data/constants';

export default function ConfigScreen() {
  const {
    settings,
    updateSettings,
    cycleScene,
    padMessage,
    startGamepadLearn,
    setScreen,
  } = useGame();

  const cycleVol = (d) =>
    updateSettings((s) => {
      let vol = Math.max(0, Math.min(100, s.vol + 20 * d));
      if (vol === 0 && d > 0) vol = 20;
      return { ...s, vol };
    });

  const cycleSfx = (d) =>
    updateSettings((s) => ({
      ...s,
      sfxv: Math.max(0, Math.min(100, s.sfxv + 20 * d)),
    }));

  const cycleSpd = (d) =>
    updateSettings((s) => {
      let spd = Math.round((s.spd + 0.25 * d) * 100) / 100;
      if (spd > 2) spd = 0.75;
      if (spd < 0.75) spd = 2;
      return { ...s, spd };
    });

  const toggleStrum = () =>
    updateSettings((s) => ({ ...s, strumOn: !s.strumOn }));

  const cycleOff = (d) =>
    updateSettings((s) => {
      let off = s.off + 25 * d;
      if (off > 500) off = -300;
      if (off < -300) off = 500;
      return { ...s, off };
    });

  const toggleFull = () => {
    if (window.aresOnline?.toggleFullscreen) {
      window.aresOnline.toggleFullscreen().catch(() => {});
      return;
    }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="screen">
      <h2>Config</h2>
      <button className="menu-btn" data-cycle-id="cfg-vol" onClick={() => cycleVol(1)}>
        Volume: {settings.vol}%
      </button>
      <button className="menu-btn" data-cycle-id="cfg-sfx" onClick={() => cycleSfx(1)}>
        Efeitos e plateia: {settings.sfxv}%
      </button>
      <button className="menu-btn" data-cycle-id="cfg-spd" onClick={() => cycleSpd(1)}>
        Velocidade das notas: {settings.spd}x
      </button>
      <button className="menu-btn" data-cycle-id="cfg-strum" onClick={toggleStrum}>
        Palhetada: {settings.strumOn ? 'ligada (segure o fret e toque ↑/↓)' : 'desligada (só apertar o botão)'}
      </button>
      <button className="menu-btn" data-cycle-id="cfg-off" onClick={() => cycleOff(1)}>
        Atraso: {settings.off} ms
      </button>
      <button className="menu-btn" onClick={() => setScreen('cal')}>
        Calibrar atraso (guiado)
      </button>
      <button className="menu-btn" onClick={startGamepadLearn}>
        Configurar controle
      </button>
      <button className="menu-btn" data-cycle-id="scene" onClick={() => cycleScene(1)}>
        Cenário: {SCENES[settings.scene]}
      </button>
      <button className="menu-btn" onClick={toggleFull}>
        Tela cheia
      </button>
      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar
      </button>

      <p className="desc accent">{padMessage}</p>
      <p className="desc">
        1 jogador, teclado: frets A S J K L · palhetada ↑ ↓ ou Enter · alavanca Shift · poder Espaço. Controle: L2 L1
        R1 R2 3 no controle genérico (PS: ✕ · Xbox: LT LB RB RT A), palhetada no direcional ↑ ↓, poder Select, pausa
        Start. Com a palhetada desligada, basta apertar o botão.
      </p>
      <p className="desc">
        2 jogadores, teclado: J1 frets A S D F G, palhetada Q ou Z, alavanca Shift esq., poder E · J2 frets H J K L Ç,
        palhetada ↑ ↓ ou Enter, alavanca Shift dir., poder P. Controles: o 1º conectado é o J1 e o 2º é o J2.
      </p>
      <p className="desc">Treino: [ marca o início, ] marca o fim e \ limpa o trecho. R reinicia na pausa.</p>
    </div>
  );
}
