import React from 'react';
import { useGame } from '../context/GameContext';
import { PLAYLISTS } from '../data/constants';

export default function PlaylistScreen() {
  const { mode, setPlaylist, setScreen } = useGame();
  const title =
    mode === 'practice'
      ? 'Treino · playlists'
      : mode === 'duo'
        ? '2 Jogadores · playlists'
        : 'Playlists';

  return (
    <div className="screen">
      <h2>{title}</h2>
      {PLAYLISTS.map((pl) => (
        <button
          key={pl}
          className="menu-btn"
          onClick={() => {
            setPlaylist(pl);
            setScreen('songs');
          }}
        >
          {pl}
        </button>
      ))}
      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar
      </button>
    </div>
  );
}
