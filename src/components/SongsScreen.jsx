import React, { useRef } from 'react';
import { useGame } from '../context/GameContext';
import { DIFFICULTIES } from '../data/constants';
import { formatTime, getRecordKey, store } from '../utils/storage';

export default function SongsScreen() {
  const { playlist, allSongs, pickSong, addCustomSong, setScreen } = useGame();
  const fileRef = useRef(null);
  const visibleSongs = allSongs.filter((s) => s.playlist === playlist);

  const getSongMeta = (song) => {
    const durText = song.duration ? formatTime(song.duration) : 'Sua faixa';
    const recs = DIFFICULTIES.map((d, i) => [d.nm, store(getRecordKey(i, song.name))])
      .filter(([, val]) => val)
      .map(([nm, val]) => `${nm} ${val.toLocaleString('pt-BR')}`);
    return `${durText} · ${recs.length ? 'Recorde: ' + recs.join(' | ') : 'Sem recorde'}`;
  };

  return (
    <div className="screen">
      <h2>{playlist}</h2>
      <div className="song-list">
        {visibleSongs.map((song) => (
          <button key={song.id} className="menu-btn song-btn" onClick={() => pickSong(song)}>
            {song.cover && <img src={song.cover} alt="" />}
            <span className="song-meta">
              <span>{song.name}</span>
              <small>{getSongMeta(song)}</small>
            </span>
          </button>
        ))}
      </div>
      <button className="menu-btn" onClick={() => fileRef.current?.click()}>
        + Adicionar música
      </button>
      <button className="menu-btn" onClick={() => setScreen('pl')}>
        Voltar
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="audio/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            await addCustomSong(f);
            e.target.value = '';
          }
        }}
      />
    </div>
  );
}
