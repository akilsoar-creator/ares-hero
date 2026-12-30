import React from 'react';
import { useGame } from '../context/GameContext';
import { DIFFICULTIES, SCENES, getCareerSceneForSong } from '../data/constants';
import { formatTime, hasRecordedChart } from '../utils/storage';

export default function DifficultyScreen() {
  const {
    mode,
    currentSong,
    songReady,
    loadStatus,
    songDuration,
    selectedDiffs,
    setSelectedDiffs,
    duoStage,
    setDuoStage,
    lastRecDiff,
    setLastRecDiff,
    useRecorded,
    setUseRecorded,
    practice,
    settings,
    cycleScene,
    cyclePracticeRate,
    cyclePracticeSection,
    launchPlay,
    goBack,
  } = useGame();

  const songName = currentSong?.name || '';
  const anyRec = DIFFICULTIES.some((_, i) => hasRecordedChart(songName, i));
  const canRecord = (mode === 'quick' || mode === 'practice') && songReady;

  const label =
    mode === 'duo'
      ? `Jogador ${duoStage + 1}: escolha a dificuldade.`
      : mode === 'practice'
        ? 'Treino: sem derrota. Escolha a dificuldade.'
        : mode === 'career'
          ? 'Carreira: finalize a música para avançar na etapa e ganhar estrelas.'
          : '';

  const handleDiffClick = (diffIdx) => {
    if (!songReady) return;
    const nextDiffs = [...selectedDiffs];
    nextDiffs[duoStage] = diffIdx;
    setSelectedDiffs(nextDiffs);
    if (mode === 'duo' && duoStage === 0) {
      setDuoStage(1);
      return;
    }
    launchPlay({ rec: false, diffs: nextDiffs });
  };

  return (
    <div className="screen">
      <h2>{songName}</h2>
      {label && <p className="desc">{label}</p>}

      {DIFFICULTIES.map((d, i) => (
        <button key={d.nm} className="menu-btn" disabled={!songReady} onClick={() => handleDiffClick(i)}>
          {d.nm} · {d.n} pistas{hasRecordedChart(songName, i) ? ' · mapa gravado' : ''}
        </button>
      ))}

      {mode === 'practice' && (
        <>
          <button
            className="menu-btn"
            data-cycle-id="prac-rate"
            onClick={() => cyclePracticeRate(1)}
          >
            Velocidade: {Math.round(practice.rate * 100)}%
          </button>
          <button
            className="menu-btn"
            data-cycle-id="prac-sec"
            onClick={() => cyclePracticeSection(1)}
          >
            {practice.sec
              ? `Trecho repetido: ${formatTime((practice.sec - 1) * 30)} – ${formatTime(Math.min(songDuration || 999, practice.sec * 30))}`
              : 'Trecho repetido: música toda'}
          </button>
        </>
      )}

      {anyRec && (
        <button
          className="menu-btn"
          data-cycle-id="map-toggle"
          onClick={() => setUseRecorded((v) => !v)}
        >
          Mapa: {useRecorded ? 'gravado por você (quando existir)' : 'automático'}
        </button>
      )}

      {canRecord && (
        <>
          <button
            className="menu-btn"
            data-cycle-id="rec-diff"
            onClick={() => setLastRecDiff((v) => (v + 1) % 4)}
          >
            Gravar na dificuldade: {DIFFICULTIES[lastRecDiff].nm}
          </button>
          <button
            className="menu-btn record-btn"
            onClick={() => launchPlay({ rec: true })}
          >
            ● Gravar mapa em {DIFFICULTIES[lastRecDiff].nm} (toque você mesmo a guitarra)
          </button>
        </>
      )}

      {mode === 'career' ? (
        <p className="desc accent" style={{ marginTop: 8 }}>
          Palco desta etapa: <strong>{SCENES[getCareerSceneForSong(currentSong?.id)]}</strong>
        </p>
      ) : (
        <button
          className="menu-btn"
          data-cycle-id="scene"
          onClick={() => cycleScene(1)}
        >
          Cenário: {SCENES[settings.scene]}
        </button>
      )}

      <button className="menu-btn" onClick={goBack}>
        Voltar
      </button>

      {loadStatus && <p className="desc accent">{loadStatus}</p>}
    </div>
  );
}
