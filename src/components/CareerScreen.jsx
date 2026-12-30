import React from 'react';
import { useGame } from '../context/GameContext';
import { NEED_SONGS, TIERS } from '../data/constants';
import { SONGS_BY_ID } from '../data/songs';
import { getTierCompleted, getTierStars, getTotalStars, isTierOpen } from '../utils/storage';

export default function CareerScreen() {
  const { career, pickSongById, setScreen } = useGame();
  const total = getTotalStars(career);

  return (
    <div className="screen">
      <h2>Carreira</h2>
      <p className="desc">
        Você tem {total}★. Toque e finalize pelo menos {NEED_SONGS} músicas de uma etapa para liberar a próxima. Mais
        estrelas desbloqueiam personagens e guitarras.
      </p>
      <div className="song-list">
        {TIERS.map((tier, idx) => {
          const open = isTierOpen(idx, career);
          const earned = getTierStars(idx, career);
          const completed = getTierCompleted(idx, career);
          const maxStars = tier.s.length * 5;
          return (
            <React.Fragment key={tier.n}>
              <h3>
                {idx + 1}. {tier.n} · {completed}/{tier.s.length} concluídas · {earned}/{maxStars}★
                {!open ? ` · bloqueada: finalize ${NEED_SONGS} músicas em ${TIERS[idx - 1].n}` : ''}
              </h3>
              {tier.s.map((id) => {
                const song = SONGS_BY_ID[id];
                if (!song) return null;
                const stars = career.stars?.[song.name] || 0;
                return (
                  <button
                    key={id}
                    className="menu-btn song-btn"
                    disabled={!open}
                    onClick={() => pickSongById(id, 'career')}
                  >
                    {song.cover && <img src={song.cover} alt="" />}
                    <span className="song-meta">
                      <span>{song.name}</span>
                      <small>
                        {open
                          ? `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} · ${song.playlist}${stars >= 1 ? ' · ✓ Concluída' : ''}`
                          : `🔒 · ${song.playlist}`}
                      </small>
                    </span>
                  </button>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
      <button className="menu-btn" onClick={() => setScreen('main')}>
        Voltar
      </button>
    </div>
  );
}
