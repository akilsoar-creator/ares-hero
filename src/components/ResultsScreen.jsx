import React from 'react';
import { useGame } from '../context/GameContext';

export default function ResultsScreen() {
  const { lastResults, coins, launchPlay, pickSongById, goBack, setScreen } = useGame();

  if (!lastResults) {
    return (
      <div className="screen">
        <h2>Resultado</h2>
        <button className="menu-btn" onClick={goBack}>
          Escolher música
        </button>
        <button className="menu-btn" onClick={() => setScreen('shop')}>
          Loja ({coins.toLocaleString('pt-BR')} moedas)
        </button>
      </div>
    );
  }

  return (
    <div className="screen">
      <h2>{lastResults.title}</h2>

      {lastResults.isRecording ? (
        <div className="results-grid">
          <div className="result-card">
            <h4>Gravação</h4>
            <p className="desc" style={{ marginTop: 6 }}>
              {lastResults.message}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="results-grid">
            {lastResults.cards.map((c) => (
              <div key={c.playerNum} className="result-card">
                <h4>
                  {c.multi ? `Jogador ${c.playerNum} · ` : ''}
                  {c.statusLabel}
                </h4>
                <div className="stars-row">
                  {'★'.repeat(c.stars)}
                  <span className="empty">{'★'.repeat(5 - c.stars)}</span>
                </div>
                <table>
                  <tbody>
                    <tr>
                      <td>Pontuação</td>
                      <td>
                        {c.score.toLocaleString('pt-BR')}
                        {c.isNewRecord ? ' · novo recorde!' : ''}
                      </td>
                    </tr>
                    <tr>
                      <td>Acerto</td>
                      <td>
                        {c.accuracyPct}% ({c.hits}/{c.totalNotes})
                      </td>
                    </tr>
                    <tr>
                      <td>Perfeito / Bom / Ok</td>
                      <td>
                        {c.pf} / {c.gd} / {c.ok}
                      </td>
                    </tr>
                    <tr>
                      <td>Notas perdidas</td>
                      <td>{c.miss}</td>
                    </tr>
                    <tr>
                      <td>Palhetadas erradas</td>
                      <td>{c.over}</td>
                    </tr>
                    <tr>
                      <td>Combo máximo</td>
                      <td>{c.bestCombo}</td>
                    </tr>
                    <tr>
                      <td>Notas ligadas</td>
                      <td>{c.hop}</td>
                    </tr>
                    <tr>
                      <td>Frases de poder</td>
                      <td>
                        {c.phrasesHit}/{c.phrasesTotal}
                      </td>
                    </tr>
                    <tr>
                      <td>Poderes usados</td>
                      <td>{c.powersUsed}</td>
                    </tr>
                    <tr>
                      <td>Pontos em notas longas</td>
                      <td>{c.sustainPts.toLocaleString('pt-BR')}</td>
                    </tr>
                    <tr>
                      <td>Timing médio</td>
                      <td>{c.timingAvg}</td>
                    </tr>
                    <tr>
                      <td>Dificuldade</td>
                      <td>{c.diffName}</td>
                    </tr>
                    <tr>
                      <td>Mapa</td>
                      <td>{c.mapType}</td>
                    </tr>
                    <tr>
                      <td>Recorde</td>
                      <td>{c.record.toLocaleString('pt-BR')}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="histogram">
                  {c.bins.map((h, idx) => (
                    <div key={idx} className={idx === 6 ? 'center' : ''} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="hist-labels">
                  <span>cedo</span>
                  <span>no tempo</span>
                  <span>tarde</span>
                </div>
                {c.tip && <p className="result-tip">{c.tip}</p>}
              </div>
            ))}
          </div>
          {lastResults.winnerText && <div className="banner-win">{lastResults.winnerText}</div>}
          {lastResults.coinsEarned > 0 && (
            <div className="banner-coins">
              +{lastResults.coinsEarned.toLocaleString('pt-BR')} moedas ganhas! (Saldo:{' '}
              {coins.toLocaleString('pt-BR')} moedas)
            </div>
          )}
          {lastResults.unlocks?.length > 0 && (
            <div className="banner-win">Desbloqueou: {lastResults.unlocks.join(', ')}</div>
          )}
        </>
      )}

      <div className="actions-row">
        <button className="menu-btn" onClick={() => launchPlay({ rec: !!lastResults.isRecording })}>
          {lastResults.isRecording ? 'Gravar de novo' : 'Tocar de novo'}
        </button>
        {!lastResults.isRecording && lastResults.nextCareerSongId && (
          <button className="menu-btn" onClick={() => pickSongById(lastResults.nextCareerSongId, 'career')}>
            Próxima música
          </button>
        )}
        <button className="menu-btn" onClick={goBack}>
          Escolher música
        </button>
        <button className="menu-btn" onClick={() => setScreen('shop')}>
          Loja ({coins.toLocaleString('pt-BR')} moedas)
        </button>
      </div>
    </div>
  );
}
