// Universal Gamepad Engine for Ares Hero
// Supports Xbox, PlayStation (DS4/DualSense), Nintendo Switch Pro/Joy-Con,
// Generic USB / DirectInput (including POV Hat Switch D-pad), and Guitar Hero / Rock Band controllers!

export function getGamepadType(id = '') {
  if (/guitar|xplorer|les paul|rock band|harmonix|1430|12ba/i.test(id)) return 'guitar';
  if (/xbox|xinput|045e/i.test(id)) return 'xb';
  if (/054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(id)) return 'ps';
  if (/nintendo|057e|pro controller|joy-con/i.test(id)) return 'nintendo';
  return 'generic';
}

export function getGamepadTypeLabel(id = '') {
  const t = getGamepadType(id);
  if (t === 'xb') return 'Xbox';
  if (t === 'ps') return 'PlayStation';
  if (t === 'nintendo') return 'Nintendo';
  if (t === 'guitar') return 'Guitarra USB';
  return 'Controle Genérico';
}

export function getEffectiveMap(settings, gamepadId = '') {
  if (settings.mapCustom) return settings.map;
  const type = getGamepadType(gamepadId);
  if (type === 'guitar') return ['b0', 'b1', 'b3', 'b2', 'b4'];
  if (type === 'generic') return ['b6', 'b4', 'b5', 'b7', 'b2'];
  return ['b6', 'b4', 'b5', 'b7', 'b0'];
}

// Decode Windows DirectInput POV Hat Switch axis (often axis 9 on generic USB pads)
// Standard DirectInput values:
//   -1.00 = Up, -0.71 = Up-Right, -0.43 = Right, -0.14 = Down-Right,
//   +0.14 = Down, +0.43 = Down-Left, +0.71 = Left, +1.00 = Up-Left, >1.15 = Centered
function decodePovHat(v) {
  if (v == null || Math.abs(v) > 1.15) return { u: false, d: false, l: false, r: false };
  const near = (target) => Math.abs(v - target) < 0.14;
  return {
    u: near(-1.0) || near(-0.714) || near(1.0),
    r: near(-0.714) || near(-0.429) || near(-0.143),
    d: near(-0.143) || near(0.143) || near(0.429),
    l: near(0.429) || near(0.714) || near(1.0),
  };
}

export class GamepadPoller {
  constructor() {
    this.states = {};
    this.primaryId = '';
  }

  poll({
    mode, // 'menu' | 'play' | 'pause' | 'cal'
    screen,
    settings,
    session,
    learnStep,
    onLearnKey,
    onGamepadId,
    onCalTap,
    onCalCancel,
    onPauseToggle,
    onPauseNav,
    onPauseConfirm,
    onQuitSong,
    onRestartSong,
    onMenuNav,
    onMenuLeftRight,
    onMenuCycle,
    onMenuPage,
    onMenuConfirm,
    onMenuBack,
  }) {
    const now = performance.now();

    if (session?.players) {
      session.players.forEach((p) => {
        p.wg = 0;
      });
    }

    const gps = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
    if (!gps.length) {
      if (this.primaryId) {
        this.primaryId = '';
        onGamepadId?.('');
      }
      return;
    }

    const isStrumKey = (k) =>
      settings.smap.includes(k) ||
      (!settings.smapCustom &&
        (k === 'b12' || k === 'b13' || k === 'a1-' || k === 'a1+' || k === 'hatU' || k === 'hatD'));

    gps.forEach((pad, idx) => {
      const padType = getGamepadType(pad.id);
      const isGeneric = padType === 'generic';
      const isGuitar = padType === 'guitar';
      const activeMap = getEffectiveMap(settings, pad.id);
      const isUsedAxis = (i) =>
        (!settings.smapCustom && i === 1) ||
        [...activeMap, ...settings.smap, settings.pmap].some((k) => k === `a${i}+` || k === `a${i}-`);

      const S =
        this.states[pad.index] ||
        (this.states[pad.index] = { prev: {}, base: [], hatAxis: -1, holdDir: '', holdAt: 0, lastRep: 0 });

      const cur = {};
      const btns = pad.buttons || [];
      for (let i = 0; i < btns.length; i++) {
        const b = btns[i];
        cur['b' + i] = !!(b && (b.pressed || (typeof b.value === 'number' && b.value > 0.4)));
      }

      const axes = pad.axes || [];
      // Detect DirectInput POV Hat axis (typically axis 9, resting > 1.15 on Windows Chromium)
      if (S.hatAxis < 0 && pad.mapping !== 'standard') {
        for (let i = 4; i < axes.length; i++) {
          if (Math.abs(axes[i]) > 1.15) {
            S.hatAxis = i;
            break;
          }
        }
      }

      for (let i = 0; i < axes.length; i++) {
        const v = axes[i];
        if (i === S.hatAxis) {
          const hat = decodePovHat(v);
          cur.hatU = hat.u;
          cur.hatD = hat.d;
          cur.hatL = hat.l;
          cur.hatR = hat.r;
          continue;
        }
        if (S.base[i] === undefined) S.base[i] = Math.abs(v) > 0.8 ? v : 0;
        const d = v - S.base[i];
        cur[`a${i}+`] = d > 0.55;
        cur[`a${i}-`] = d < -0.55;
      }

      // Non-standard secondary D-pad axes (axes 6/7 on some DirectInput pads)
      if (pad.mapping !== 'standard' && axes.length >= 8 && S.hatAxis !== 6 && S.hatAxis !== 7) {
        if (cur['a6-']) cur.hatL = true;
        if (cur['a6+']) cur.hatR = true;
        if (cur['a7-']) cur.hatU = true;
        if (cur['a7+']) cur.hatD = true;
      }

      if (idx === 0 && this.primaryId !== pad.id) {
        this.primaryId = pad.id;
        onGamepadId?.(pad.id);
      }

      const pl =
        (mode === 'play' || mode === 'pause') && session
          ? session.players.length > 1
            ? session.players[idx] || null
            : idx === 0
              ? session.players[0]
              : null
          : null;

      // Helper for directional inputs (D-pad + Left Stick + POV Hat)
      const dirState = {
        up: !!(cur.b12 || cur['a1-'] || cur.hatU),
        down: !!(cur.b13 || cur['a1+'] || cur.hatD),
        left: !!(cur.b14 || cur['a0-'] || cur.hatL),
        right: !!(cur.b15 || cur['a0+'] || cur.hatR),
      };
      const prevDirState = {
        up: !!(S.prev.b12 || S.prev['a1-'] || S.prev.hatU),
        down: !!(S.prev.b13 || S.prev['a1+'] || S.prev.hatD),
        left: !!(S.prev.b14 || S.prev['a0-'] || S.prev.hatL),
        right: !!(S.prev.b15 || S.prev['a0+'] || S.prev.hatR),
      };

      // Unified hold-to-repeat for menus & pause navigation
      if ((mode === 'menu' || mode === 'pause') && learnStep < 0) {
        const activeDir = dirState.up
          ? 'up'
          : dirState.down
            ? 'down'
            : dirState.left
              ? 'left'
              : dirState.right
                ? 'right'
                : '';

        const fireDir = (d) => {
          if (mode === 'pause') {
            if (d === 'up') onPauseNav?.(-1);
            else if (d === 'down') onPauseNav?.(1);
          } else {
            if (d === 'up') onMenuNav?.(-1);
            else if (d === 'down') onMenuNav?.(1);
            else if (d === 'left') (onMenuLeftRight || onMenuCycle)?.(-1);
            else if (d === 'right') (onMenuLeftRight || onMenuCycle)?.(1);
          }
        };

        if (activeDir) {
          const justPressed = !prevDirState[activeDir];
          if (justPressed || S.holdDir !== activeDir) {
            S.holdDir = activeDir;
            S.holdAt = now;
            S.lastRep = now;
            fireDir(activeDir);
          } else if (now - S.holdAt > 360 && now - S.lastRep > 115) {
            S.lastRep = now;
            fireDir(activeDir);
          }
        } else {
          S.holdDir = '';
        }
      } else {
        S.holdDir = '';
      }

      // Button edge events
      const startKeys = new Set(['b9']);
      if (isGeneric && btns.length > 11 && !activeMap.includes('b11')) startKeys.add('b11');

      const confirmDown =
        (cur.b0 && !S.prev.b0) ||
        (isGeneric && cur.b2 && !S.prev.b2) ||
        (cur.b9 && !S.prev.b9);

      const backDown =
        (cur.b1 && !S.prev.b1) ||
        (!isGuitar && cur.b8 && !S.prev.b8);

      if (learnStep >= 0) {
        for (const k in cur) {
          if (cur[k] && !S.prev[k]) {
            onLearnKey?.(k);
            break;
          }
        }
      } else if (mode === 'cal') {
        if (cur.b9 && !S.prev.b9) {
          onCalCancel?.();
        } else {
          for (const k in cur) {
            if (cur[k] && !S.prev[k]) {
              onCalTap?.();
              break;
            }
          }
        }
      } else if (mode === 'play' && pl && session) {
        for (const k in cur) {
          const down = cur[k] && !S.prev[k];
          const up = !cur[k] && S.prev[k];
          const l = activeMap.indexOf(k);
          if (l >= 0 && l < pl.n) {
            if (down) session.fretDown(pl, l, false);
            if (up) session.fretUp(pl, l);
          } else if (isStrumKey(k)) {
            if (down) session.strum(pl);
          } else if (down && k === settings.pmap) {
            session.usePower(pl);
          }
          if (down && startKeys.has(k) && idx === 0) onPauseToggle?.();
        }
      } else if (mode === 'pause') {
        if (cur.b9 && !S.prev.b9) {
          onPauseToggle?.();
        } else if (confirmDown) {
          if (onPauseConfirm) onPauseConfirm();
          else onPauseToggle?.();
        } else if (cur.b1 && !S.prev.b1) {
          onQuitSong?.();
        } else if (((!isGeneric && cur.b2 && !S.prev.b2) || (isGeneric && cur.b3 && !S.prev.b3)) && !session?.rec) {
          onRestartSong?.();
        }
      } else if (mode === 'menu') {
        if (screen === 'title') {
          // On Title Screen, ANY face button or Start enters the game immediately!
          const anyFace = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b8', 'b9'].some((k) => cur[k] && !S.prev[k]);
          if (anyFace) onMenuConfirm?.();
        } else {
          if (confirmDown) onMenuConfirm?.();
          else if (backDown) onMenuBack?.();
          else if (cur.b4 && !S.prev.b4) onMenuPage?.(-1);
          else if (cur.b5 && !S.prev.b5) onMenuPage?.(1);
        }
      }

      // Whammy bar axis during play (excluding POV Hat axis so D-pad never triggers whammy!)
      if (pl && mode === 'play') {
        let w = 0;
        axes.forEach((v, i) => {
          if (i < 2 || i === S.hatAxis || isUsedAxis(i)) return;
          const d = Math.abs(v - (S.base[i] || 0));
          if (d > 0.25) w = Math.max(w, d);
        });
        pl.wg = Math.min(1, w);
      }

      S.prev = cur;
    });
  }
}

export const gamepadPoller = new GamepadPoller();
