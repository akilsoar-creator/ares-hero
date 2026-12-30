import React, { useCallback, useEffect } from 'react';
import ByeScreen from './components/ByeScreen';
import CalibrationScreen from './components/CalibrationScreen';
import CareerScreen from './components/CareerScreen';
import CharactersScreen from './components/CharactersScreen';
import ConfigScreen from './components/ConfigScreen';
import DifficultyScreen from './components/DifficultyScreen';
import FinaleScreen from './components/FinaleScreen';
import HowToPlayScreen from './components/HowToPlayScreen';
import MainMenu from './components/MainMenu';
import MenuLightningBg from './components/MenuLightningBg';
import OnlineScreen from './components/OnlineScreen';
import PlayCanvas from './components/PlayCanvas';
import PlaylistScreen from './components/PlaylistScreen';
import ResultsScreen from './components/ResultsScreen';
import ShopScreen from './components/ShopScreen';
import SongsScreen from './components/SongsScreen';
import TitleScreen from './components/TitleScreen';
import { useGame } from './context/GameContext';
import { gamepadPoller } from './engine/gamepad';

export default function App() {
  const {
    screen,
    duoStage,
    settings,
    updateSettings,
    learnStep,
    advanceGamepadLearn,
    cancelGamepadLearn,
    handleGamepadId,
    goBack,
    cycleScene,
    cyclePracticeRate,
    cyclePracticeSection,
    setUseRecorded,
    setLastRecDiff,
  } = useGame();

  const isCanvasScreen = screen === 'play' || screen === 'calrun' || screen === 'finale';

  // Detect controller connect/disconnect immediately even before first button press
  useEffect(() => {
    const onConn = (e) => {
      if (e.gamepad?.id) handleGamepadId(e.gamepad.id);
    };
    const onDisc = () => {
      const gps = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
      handleGamepadId(gps[0]?.id || '');
    };
    window.addEventListener('gamepadconnected', onConn);
    window.addEventListener('gamepaddisconnected', onDisc);
    return () => {
      window.removeEventListener('gamepadconnected', onConn);
      window.removeEventListener('gamepaddisconnected', onDisc);
    };
  }, [handleGamepadId]);

  const getVisibleButtons = useCallback(
    () =>
      [...document.querySelectorAll('.menu-shell button:not(:disabled)')].filter(
        (b) => b.offsetParent !== null && !b.hasAttribute('aria-hidden')
      ),
    []
  );

  const focusButton = useCallback((el) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, []);

  // Smart 2D spatial + sequential menu navigation (works across lists, tabs, Shop grid, Songs, Online!)
  const navSpatial = useCallback(
    (dir) => {
      const btns = getVisibleButtons();
      if (!btns.length) return;
      const cur = document.activeElement;
      const idx = btns.indexOf(cur);
      if (idx < 0) {
        focusButton(btns[0]);
        return;
      }

      const r0 = cur.getBoundingClientRect();
      const cx0 = r0.left + r0.width / 2;
      const cy0 = r0.top + r0.height / 2;

      if (dir === 'left' || dir === 'right') {
        const wantRight = dir === 'right';
        // Look for buttons roughly on the same row first
        let best = null;
        let bestScore = Infinity;
        for (const b of btns) {
          if (b === cur) continue;
          const r = b.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = cx - cx0;
          const dy = Math.abs(cy - cy0);
          if (wantRight ? dx <= 6 : dx >= -6) continue;
          if (dy > Math.max(r0.height, r.height) * 0.9 + 14) continue;
          const score = Math.abs(dx) + dy * 3;
          if (score < bestScore) {
            bestScore = score;
            best = b;
          }
        }
        if (best) {
          focusButton(best);
          return;
        }
        // Fallback to prev/next button in DOM order
        focusButton(btns[(idx + (wantRight ? 1 : -1) + btns.length) % btns.length]);
        return;
      }

      const wantDown = dir === 'down';
      // Check if there are multiple buttons horizontally on this row (grid/tabs) -> move vertically by geometry
      const sameRowCount = btns.filter((b) => {
        const r = b.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - cy0) < Math.max(r0.height, r.height) * 0.7;
      }).length;

      if (sameRowCount > 1) {
        let best = null;
        let bestScore = Infinity;
        for (const b of btns) {
          if (b === cur) continue;
          const r = b.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dy = cy - cy0;
          if (wantDown ? dy <= 10 : dy >= -10) continue;
          const dx = Math.abs(cx - cx0);
          const score = Math.abs(dy) * 1.4 + dx * 0.85;
          if (score < bestScore) {
            bestScore = score;
            best = b;
          }
        }
        if (best) {
          focusButton(best);
          return;
        }
      }

      // Standard vertical list wrap-around
      focusButton(btns[(idx + (wantDown ? 1 : -1) + btns.length) % btns.length]);
    },
    [getVisibleButtons, focusButton]
  );

  const navMenu = useCallback(
    (delta) => navSpatial(delta > 0 ? 'down' : 'up'),
    [navSpatial]
  );

  const cycleActive = useCallback(
    (delta) => {
      const id = document.activeElement?.dataset?.cycleId;
      if (!id) return;
      if (id === 'scene') cycleScene(delta);
      else if (id === 'prac-rate') cyclePracticeRate(delta);
      else if (id === 'prac-sec') cyclePracticeSection(delta);
      else if (id === 'map-toggle') setUseRecorded((v) => !v);
      else if (id === 'rec-diff') setLastRecDiff((v) => (v + delta + 4) % 4);
      else if (id === 'cfg-vol')
        updateSettings((s) => {
          let vol = Math.max(0, Math.min(100, s.vol + 20 * delta));
          if (vol === 0 && delta > 0) vol = 20;
          return { ...s, vol };
        });
      else if (id === 'cfg-sfx')
        updateSettings((s) => ({ ...s, sfxv: Math.max(0, Math.min(100, s.sfxv + 20 * delta)) }));
      else if (id === 'cfg-spd')
        updateSettings((s) => {
          let spd = Math.round((s.spd + 0.25 * delta) * 100) / 100;
          if (spd > 2) spd = 0.75;
          if (spd < 0.75) spd = 2;
          return { ...s, spd };
        });
      else if (id === 'cfg-strum') updateSettings((s) => ({ ...s, strumOn: !s.strumOn }));
      else if (id === 'cfg-off')
        updateSettings((s) => {
          let off = s.off + 25 * delta;
          if (off > 500) off = -300;
          if (off < -300) off = 500;
          return { ...s, off };
        });
      else if (window.__charCycles?.[id]) window.__charCycles[id](delta);
    },
    [cycleScene, cyclePracticeRate, cyclePracticeSection, setUseRecorded, setLastRecDiff, updateSettings]
  );

  const handleLeftRight = useCallback(
    (delta) => {
      if (document.activeElement?.dataset?.cycleId) {
        cycleActive(delta);
      } else {
        navSpatial(delta > 0 ? 'right' : 'left');
      }
    },
    [cycleActive, navSpatial]
  );

  const handleMenuPage = useCallback(
    (delta) => {
      if (window.__menuPage) {
        window.__menuPage(delta);
        return;
      }
      const btns = getVisibleButtons();
      if (!btns.length) return;
      const idx = Math.max(0, btns.indexOf(document.activeElement));
      const next = (idx + delta * 4 + btns.length * 4) % btns.length;
      focusButton(btns[next]);
    },
    [getVisibleButtons, focusButton]
  );

  const handleMenuConfirm = useCallback(() => {
    const btns = getVisibleButtons();
    if (!btns.length) return;
    if (btns.includes(document.activeElement)) {
      document.activeElement.click();
    } else {
      focusButton(btns[0]);
      btns[0].click();
    }
  }, [getVisibleButtons, focusButton]);

  // Auto-focus first button on menu change
  useEffect(() => {
    if (isCanvasScreen) return;
    const id = requestAnimationFrame(() => {
      const btns = getVisibleButtons();
      btns[0]?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [screen, duoStage, isCanvasScreen, getVisibleButtons]);

  // Menu keyboard shortcuts & gamepad learn cancel/skip
  useEffect(() => {
    if (isCanvasScreen) return;
    const onKeyDown = (e) => {
      const c = e.code;
      if (learnStep >= 0) {
        if (c === 'Enter') {
          e.preventDefault();
          advanceGamepadLearn(null);
        } else if (c === 'Escape') {
          e.preventDefault();
          cancelGamepadLearn();
        }
        return;
      }
      if (e.repeat) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (c === 'Escape') document.activeElement.blur();
        return;
      }
      if (c === 'ArrowDown' || c === 'ArrowUp') {
        e.preventDefault();
        navMenu(c === 'ArrowDown' ? 1 : -1);
      } else if (c === 'ArrowLeft' || c === 'ArrowRight') {
        e.preventDefault();
        handleLeftRight(c === 'ArrowRight' ? 1 : -1);
      } else if (c === 'Escape') {
        goBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCanvasScreen, learnStep, advanceGamepadLearn, cancelGamepadLearn, navMenu, handleLeftRight, goBack]);

  // Menu gamepad polling
  useEffect(() => {
    if (isCanvasScreen) return;
    let rafId;
    const poll = () => {
      gamepadPoller.poll({
        mode: 'menu',
        screen,
        settings,
        learnStep,
        onLearnKey: advanceGamepadLearn,
        onGamepadId: handleGamepadId,
        onMenuNav: navMenu,
        onMenuLeftRight: handleLeftRight,
        onMenuCycle: cycleActive,
        onMenuPage: handleMenuPage,
        onMenuConfirm: handleMenuConfirm,
        onMenuBack: goBack,
      });
      rafId = requestAnimationFrame(poll);
    };
    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, [
    isCanvasScreen,
    screen,
    settings,
    learnStep,
    advanceGamepadLearn,
    handleGamepadId,
    navMenu,
    handleLeftRight,
    cycleActive,
    handleMenuPage,
    handleMenuConfirm,
    goBack,
  ]);

  if (screen === 'play') {
    return <PlayCanvas />;
  }

  if (screen === 'calrun') {
    return <CalibrationScreen />;
  }

  if (screen === 'finale') {
    return <FinaleScreen />;
  }

  return (
    <div
      className="menu-shell"
      onMouseOver={(e) => {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
        const btn = e.target.closest?.('button:not(:disabled)');
        if (btn && btn !== document.activeElement) {
          btn.focus({ preventScroll: true });
        }
      }}
    >
      <MenuLightningBg intense={screen === 'title' || screen === 'main'} />
      {screen === 'title' && <TitleScreen />}
      {screen === 'main' && <MainMenu />}
      {screen === 'pl' && <PlaylistScreen />}
      {screen === 'songs' && <SongsScreen />}
      {screen === 'career' && <CareerScreen />}
      {screen === 'diff' && <DifficultyScreen />}
      {screen === 'chars' && <CharactersScreen />}
      {screen === 'shop' && <ShopScreen />}
      {screen === 'online' && <OnlineScreen />}
      {screen === 'cfg' && <ConfigScreen />}
      {(screen === 'cal' || screen === 'calres') && <CalibrationScreen />}
      {screen === 'tip' && <HowToPlayScreen />}
      {screen === 'res' && <ResultsScreen />}
      {screen === 'bye' && <ByeScreen />}
    </div>
  );
}
