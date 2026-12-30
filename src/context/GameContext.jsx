import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LANE_NAMES, PRACTICE_RATES, SCENES } from '../data/constants';
import { BUILT_IN_SONGS, SONGS_BY_ID } from '../data/songs';
import { audioEngine } from '../engine/audio';
import { DEFAULT_ONLINE_SERVER, onlineClient } from '../engine/onlineClient';
import { store } from '../utils/storage';

const GameContext = createContext(null);

function loadInitialSettings() {
  const savedSmap = store('smap');
  const mapCustom = !!store('mapCustom');
  return {
    off: store('off') ?? 0,
    vol: store('vol') ?? 100,
    sfxv: store('sfx') ?? 60,
    spd: store('spd') ?? 1,
    strumOn: store('strum2') ?? false,
    scene: store('scene') ?? 0,
    map: (mapCustom && store('map')) || ['b6', 'b4', 'b5', 'b7', 'b2'],
    mapCustom,
    smap: savedSmap || ['b12', 'b13'],
    smapCustom: !!savedSmap,
    pmap: store('pmap') || 'b8',
  };
}

export function GameProvider({ children }) {
  const [screen, setScreen] = useState('title');
  const [mode, setMode] = useState('quick'); // 'quick' | 'career' | 'practice' | 'duo'
  const [playlist, setPlaylist] = useState('Rock');
  const [customSongs, setCustomSongs] = useState([]);
  const [settings, setSettings] = useState(loadInitialSettings);
  const [career, setCareer] = useState(() => store('car') || { stars: {} });
  const [coins, setCoins] = useState(() => store('coins') ?? 300);
  const [ownedGuitars, setOwnedGuitars] = useState(() => store('ownedGuitars') || []);
  const [ownedBasses, setOwnedBasses] = useState(() => store('ownedBasses') || []);
  const [bandBass, setBandBassState] = useState(() => store('bandBass') ?? 0);
  const [look, setLook] = useState(() => store('look') || [{ c: 0, g: 0, bass: null }, { c: 1, g: 1, bass: null }]);

  const [currentSong, setCurrentSong] = useState(null);
  const [songReady, setSongReady] = useState(false);
  const [loadStatus, setLoadStatus] = useState('');
  const [songDuration, setSongDuration] = useState(0);
  const rawBeatsRef = useRef([]);
  const loadTokenRef = useRef(0);

  const [selectedDiffs, setSelectedDiffs] = useState([1, 1]);
  const [duoStage, setDuoStage] = useState(0);
  const [lastRecDiff, setLastRecDiff] = useState(1);
  const [useRecorded, setUseRecorded] = useState(true);
  const [practice, setPractice] = useState({ rate: 1, sec: 0 });
  const [playConfig, setPlayConfig] = useState(null); // { rec: bool, key: number }
  const [pendingStart, setPendingStart] = useState(null);

  const [gamepadId, setGamepadId] = useState('');
  const [learnStep, setLearnStep] = useState(-1);
  const [padMessage, setPadMessage] = useState('Controle: aperte um botão para conectar.');

  const [lastResults, setLastResults] = useState(null);
  const [calibrationResult, setCalibrationResult] = useState(null);

  // Online 1v1 state
  const [onlineState, setOnlineState] = useState(() => ({ ...onlineClient.state }));
  const [onlineName, setOnlineNameState] = useState(() => store('onlineName') || 'Rockstar');
  const [onlineServer, setOnlineServerState] = useState(() => {
    const saved = store('onlineServer') || '';
    if (!saved || /^ws:\/\/(127\.0\.0\.1|localhost)/i.test(saved)) {
      return DEFAULT_ONLINE_SERVER;
    }
    return saved;
  });
  const [onlineLoadingMsg, setOnlineLoadingMsg] = useState('');
  const [onlineLocalFinish, setOnlineLocalFinish] = useState(null);
  const creditedMatchRef = useRef('');

  const setOnlineName = useCallback((val) => {
    const clean = String(val ?? '').slice(0, 18);
    setOnlineNameState(clean);
    store('onlineName', clean);
  }, []);

  const setOnlineServer = useCallback((val) => {
    const clean = String(val ?? '').trim();
    setOnlineServerState(clean);
    store('onlineServer', clean);
  }, []);

  const allSongs = useMemo(() => [...BUILT_IN_SONGS, ...customSongs], [customSongs]);

  useEffect(() => {
    audioEngine.setVolumes(settings.vol, settings.sfxv);
    audioEngine.setOffset(settings.off);
  }, [settings.vol, settings.sfxv, settings.off]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      store('off', next.off);
      store('vol', next.vol);
      store('sfx', next.sfxv);
      store('spd', next.spd);
      store('strum2', next.strumOn);
      store('scene', next.scene);
      if (next.mapCustom) {
        store('map', next.map);
        store('mapCustom', 1);
      }
      if (next.smapCustom) store('smap', next.smap);
      store('pmap', next.pmap);
      return next;
    });
  }, []);

  const updateLook = useCallback((playerIdx, patch) => {
    setLook((prev) => {
      const next = prev.map((item, idx) => (idx === playerIdx ? { ...item, ...patch } : item));
      store('look', next);
      return next;
    });
  }, []);

  const setBandBass = useCallback((bassIdx) => {
    store('bandBass', bassIdx);
    setBandBassState(bassIdx);
  }, []);

  const wakeAudio = useCallback(() => {
    audioEngine.init();
    audioEngine.resume();
  }, []);

  const pickSong = useCallback(
    async (song, forcedMode) => {
      wakeAudio();
      if (forcedMode) setMode(forcedMode);
      const token = ++loadTokenRef.current;
      setCurrentSong(song);
      setSongReady(false);
      setLoadStatus('Carregando…');
      setDuoStage(0);
      setUseRecorded(false);
      setPractice((p) => ({ ...p, sec: 0 }));
      setScreen('diff');

      try {
        let arrayBuffer;
        let precomputed = null;
        if (song.customBuffer) {
          arrayBuffer = song.customBuffer;
        } else {
          const [audioRes, beatsRes] = await Promise.all([
            fetch(song.audio),
            song.beats ? fetch(song.beats) : Promise.resolve(null),
          ]);
          if (!audioRes.ok) throw new Error('Falha ao baixar áudio');
          arrayBuffer = await audioRes.arrayBuffer();
          if (beatsRes && beatsRes.ok) {
            precomputed = await beatsRes.json();
          }
        }
        if (token !== loadTokenRef.current) return;
        const decoded = await audioEngine.decodeSong(arrayBuffer, precomputed);
        if (token !== loadTokenRef.current) return;
        rawBeatsRef.current = decoded.beats;
        setSongDuration(decoded.duration);
        setSongReady(true);
        setLoadStatus('');
      } catch {
        if (token === loadTokenRef.current) {
          setLoadStatus('Não consegui abrir esse áudio. Volte e escolha outro.');
        }
      }
    },
    [wakeAudio]
  );

  const pickSongById = useCallback(
    (id, forcedMode) => {
      const s = SONGS_BY_ID[id];
      if (s) pickSong(s, forcedMode);
    },
    [pickSong]
  );

  const addCustomSong = useCallback(
    async (file) => {
      if (!file) return;
      const buf = await file.arrayBuffer();
      const name = file.name.replace(/\.\w+$/, '');
      const song = {
        id: 'custom_' + Date.now(),
        name,
        playlist,
        duration: 0,
        cover: null,
        customBuffer: buf,
      };
      setCustomSongs((prev) => [...prev, song]);
    },
    [playlist]
  );

  const launchPlay = useCallback(
    ({ rec = false, diffs = null } = {}) => {
      if (!songReady) return;
      wakeAudio();
      const finalDiffs = diffs || selectedDiffs;
      if (diffs) setSelectedDiffs(diffs);
      if (!rec && !store('tip1')) {
        store('tip1', 1);
        setPendingStart({ rec, diffs: finalDiffs });
        setScreen('tip');
        return;
      }
      setPlayConfig({ rec, diffs: finalDiffs, key: Date.now() });
      setScreen('play');
    },
    [songReady, selectedDiffs, wakeAudio]
  );

  const confirmTipAndPlay = useCallback(() => {
    const opts = pendingStart || { rec: false, diffs: selectedDiffs };
    setPendingStart(null);
    wakeAudio();
    setPlayConfig({ rec: !!opts.rec, diffs: opts.diffs || selectedDiffs, key: Date.now() });
    setScreen('play');
  }, [pendingStart, selectedDiffs, wakeAudio]);

  const handleSessionFinish = useCallback((result) => {
    if (result.isOnline) {
      const c0 = result.cards?.[0];
      const payload = {
        score: c0?.score || 0,
        maxCombo: c0?.bestCombo || 0,
        hits: c0?.hits || 0,
        miss: c0?.miss || 0,
        pct: c0?.accuracyPct || 0,
        stars: c0?.stars || 1,
        failed: !!result.failed,
        forfeit: !!result.forfeit,
      };
      setOnlineLocalFinish(payload);
      onlineClient.sendFinish(payload);
      setScreen('online');
      return;
    }
    if (result.updatedCareer) {
      setCareer(result.updatedCareer);
    }
    if (result.coinsEarned > 0) {
      setCoins((prev) => {
        const next = prev + result.coinsEarned;
        store('coins', next);
        return next;
      });
    }
    if (result.isRecording && result.saved) {
      setUseRecorded(true);
    }
    setLastResults(result);
    if (!result.isRecording && !result.skipFinale) {
      setScreen('finale');
    } else {
      setScreen('res');
    }
  }, []);

  // Online 1v1 synchronization handlers
  useEffect(() => {
    const unsub = onlineClient.subscribe(setOnlineState);
    onlineClient.setHandlers({
      onLoadSong: async ({ songId, diff }) => {
        const song = SONGS_BY_ID[songId] || BUILT_IN_SONGS[0];
        if (!song) return;
        wakeAudio();
        const token = ++loadTokenRef.current;
        setMode('online');
        setCurrentSong(song);
        setSelectedDiffs([diff, diff]);
        setUseRecorded(false);
        setSongReady(false);
        setOnlineLocalFinish(null);
        setOnlineLoadingMsg(`Carregando "${song.name}" para o duelo 1v1...`);
        try {
          const [audioRes, beatsRes] = await Promise.all([
            fetch(song.audio),
            song.beats ? fetch(song.beats) : Promise.resolve(null),
          ]);
          if (!audioRes.ok) throw new Error('Falha ao carregar música');
          const arrayBuffer = await audioRes.arrayBuffer();
          const precomputed = beatsRes && beatsRes.ok ? await beatsRes.json() : null;
          if (token !== loadTokenRef.current) return;
          const decoded = await audioEngine.decodeSong(arrayBuffer, precomputed);
          if (token !== loadTokenRef.current) return;
          rawBeatsRef.current = decoded.beats;
          setSongDuration(decoded.duration);
          setSongReady(true);
          setOnlineLoadingMsg('Áudio pronto! Aguardando adversário...');
          onlineClient.notifySongLoaded();
        } catch {
          if (token === loadTokenRef.current) {
            setOnlineLoadingMsg('Erro ao carregar a música do duelo.');
          }
        }
      },
      onGo: ({ matchId, diff }) => {
        setOnlineLoadingMsg('');
        setOnlineLocalFinish(null);
        setMode('online');
        setSelectedDiffs([diff, diff]);
        setPlayConfig({ rec: false, diffs: [diff, diff], key: Date.now(), isOnline: true, matchId });
        setScreen('play');
      },
      onMatchResult: (res) => {
        const key = `${onlineClient.state.room?.code || ''}:${res.matchId}`;
        const youId = onlineClient.state.youId;
        const reward = res.rewards?.[youId] || 0;
        if (reward > 0 && creditedMatchRef.current !== key) {
          creditedMatchRef.current = key;
          setCoins((prev) => {
            const next = prev + reward;
            store('coins', next);
            return next;
          });
        }
        if (res.draw || res.winnerId === youId) {
          audioEngine.applause(3.2, 0.55, true);
        } else {
          audioEngine.boo(2.4);
        }
      },
    });
    return () => {
      unsub();
      onlineClient.setHandlers({});
    };
  }, [wakeAudio]);

  const leaveOnlineToMenu = useCallback(() => {
    setOnlineLoadingMsg('');
    setOnlineLocalFinish(null);
    if (onlineClient.state.room) {
      onlineClient.leaveRoom();
    }
    setScreen('main');
  }, []);

  const buyGuitar = useCallback(
    (guitar) => {
      if (!guitar || !guitar.price) return false;
      if (ownedGuitars.includes(guitar.id) || coins < guitar.price) return false;
      const nextCoins = coins - guitar.price;
      const nextOwned = [...ownedGuitars, guitar.id];
      store('coins', nextCoins);
      store('ownedGuitars', nextOwned);
      setCoins(nextCoins);
      setOwnedGuitars(nextOwned);
      return true;
    },
    [coins, ownedGuitars]
  );

  const buyBass = useCallback(
    (bass) => {
      if (!bass || !bass.price) return false;
      if (ownedBasses.includes(bass.id) || coins < bass.price) return false;
      const nextCoins = coins - bass.price;
      const nextOwned = [...ownedBasses, bass.id];
      store('coins', nextCoins);
      store('ownedBasses', nextOwned);
      setCoins(nextCoins);
      setOwnedBasses(nextOwned);
      return true;
    },
    [coins, ownedBasses]
  );

  const promptForLearnStep = useCallback((step) => {
    if (step < 5) return `Aperte o botão da pista ${step + 1} (${LANE_NAMES[step]}). Enter no teclado pula.`;
    if (step === 5) return 'Palhetada para cima (ou Enter para manter).';
    if (step === 6) return 'Palhetada para baixo (ou Enter para manter).';
    return 'Botão de poder / estrela (ou Enter para manter).';
  }, []);

  const startGamepadLearn = useCallback(() => {
    setLearnStep(0);
    setPadMessage(promptForLearnStep(0));
  }, [promptForLearnStep]);

  const advanceGamepadLearn = useCallback(
    (keyCode) => {
      setLearnStep((prev) => {
        if (prev < 0) return -1;
        if (keyCode) {
          setSettings((s) => {
            const nextMap = [...s.map];
            const nextSmap = [...s.smap];
            let nextPmap = s.pmap;
            if (prev < 5) nextMap[prev] = keyCode;
            else if (prev < 7) nextSmap[prev - 5] = keyCode;
            else nextPmap = keyCode;
            return { ...s, map: nextMap, smap: nextSmap, pmap: nextPmap };
          });
        }
        const nextStep = prev + 1;
        if (nextStep > 7) {
          setSettings((s) => {
            store('map', s.map);
            store('mapCustom', 1);
            store('smap', s.smap);
            store('pmap', s.pmap);
            return { ...s, mapCustom: true, smapCustom: true };
          });
          setPadMessage('Botões salvos.');
          return -1;
        }
        setPadMessage(promptForLearnStep(nextStep));
        return nextStep;
      });
    },
    [promptForLearnStep]
  );

  const cancelGamepadLearn = useCallback(() => {
    setLearnStep(-1);
    setPadMessage('Cancelado.');
  }, []);

  const handleGamepadId = useCallback((id) => {
    setGamepadId(id || '');
    setPadMessage((prev) => {
      if (prev.startsWith('Aperte o botão') || prev.startsWith('Palhetada') || prev.startsWith('Botão de')) return prev;
      return id ? 'Controle conectado: ' + id : 'Controle: aperte um botão para conectar.';
    });
  }, []);

  const goBack = useCallback(() => {
    setLearnStep(-1);
    setScreen((cur) => {
      if (cur === 'diff' && mode === 'duo' && duoStage === 1) {
        setDuoStage(0);
        return 'diff';
      }
      const mapBack = {
        pl: 'main',
        songs: 'pl',
        cfg: 'main',
        career: 'main',
        chars: 'main',
        shop: 'main',
        online: 'main',
        cal: 'cfg',
        calres: 'cfg',
        diff: mode === 'career' ? 'career' : 'songs',
        res: mode === 'career' ? 'career' : 'songs',
        tip: 'diff',
        bye: 'main',
      };
      return mapBack[cur] || cur;
    });
  }, [mode, duoStage]);

  const cycleScene = useCallback(
    (delta) => {
      updateSettings((s) => ({ ...s, scene: (s.scene + delta + SCENES.length) % SCENES.length }));
    },
    [updateSettings]
  );

  const cyclePracticeRate = useCallback((delta) => {
    setPractice((p) => {
      const idx = PRACTICE_RATES.findIndex((r) => Math.abs(r - p.rate) < 0.01);
      const next = PRACTICE_RATES[(idx + delta + PRACTICE_RATES.length) % PRACTICE_RATES.length];
      return { ...p, rate: next };
    });
  }, []);

  const cyclePracticeSection = useCallback(
    (delta) => {
      setPractice((p) => {
        const n = Math.max(1, Math.ceil((songDuration || 60) / 30));
        return { ...p, sec: (p.sec + delta + n + 1) % (n + 1) };
      });
    },
    [songDuration]
  );

  const value = {
    screen,
    setScreen,
    mode,
    setMode,
    playlist,
    setPlaylist,
    allSongs,
    addCustomSong,
    settings,
    updateSettings,
    career,
    setCareer,
    coins,
    ownedGuitars,
    ownedBasses,
    bandBass,
    setBandBass,
    buyGuitar,
    buyBass,
    look,
    updateLook,
    currentSong,
    songReady,
    loadStatus,
    songDuration,
    rawBeatsRef,
    selectedDiffs,
    setSelectedDiffs,
    duoStage,
    setDuoStage,
    lastRecDiff,
    setLastRecDiff,
    useRecorded,
    setUseRecorded,
    practice,
    setPractice,
    playConfig,
    launchPlay,
    confirmTipAndPlay,
    handleSessionFinish,
    gamepadId,
    handleGamepadId,
    learnStep,
    padMessage,
    startGamepadLearn,
    advanceGamepadLearn,
    cancelGamepadLearn,
    lastResults,
    calibrationResult,
    setCalibrationResult,
    onlineState,
    onlineName,
    setOnlineName,
    onlineServer,
    setOnlineServer,
    onlineLoadingMsg,
    onlineLocalFinish,
    leaveOnlineToMenu,
    wakeAudio,
    pickSong,
    pickSongById,
    goBack,
    cycleScene,
    cyclePracticeRate,
    cyclePracticeSection,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
