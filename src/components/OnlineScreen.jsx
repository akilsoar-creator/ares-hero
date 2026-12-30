import React, { useEffect, useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import { CHARS, DIFFICULTIES, PLAYLISTS } from '../data/constants';
import { BUILT_IN_SONGS, SONGS_BY_ID } from '../data/songs';
import { DEFAULT_ONLINE_SERVER, onlineClient } from '../engine/onlineClient';
import { getPlayerInstrument } from '../engine/renderer';

export default function OnlineScreen() {
  const {
    coins,
    look,
    onlineState,
    onlineName,
    setOnlineName,
    onlineServer,
    setOnlineServer,
    onlineLoadingMsg,
    onlineLocalFinish,
    setScreen,
    leaveOnlineToMenu,
  } = useGame();

  const [joinCode, setJoinCode] = useState('');
  const [plFilter, setPlFilter] = useState('Todas');
  const [copied, setCopied] = useState('');
  const [localSrv, setLocalSrv] = useState({ running: false, localUrl: '', lanUrls: [], error: '' });
  const [hostingBusy, setHostingBusy] = useState(false);
  const [manualDisconnect, setManualDisconnect] = useState(false);

  const hasElectronHost = typeof window !== 'undefined' && !!window.aresOnline;
  const myChar = CHARS[look[0]?.c || 0] || CHARS[0];
  const myInst = getPlayerInstrument(look[0]);

  const myProfile = useMemo(
    () => ({
      name: (onlineName || 'Rockstar').trim() || 'Rockstar',
      charIdx: look[0]?.c || 0,
      instName: myInst?.n || 'Clássica',
      instIsBass: typeof myInst?.bsh === 'number',
    }),
    [onlineName, look, myInst]
  );

  // Auto-connect to the default/saved cloud server immediately upon opening Online 1v1!
  useEffect(() => {
    if (manualDisconnect) return;
    const target = (onlineServer || DEFAULT_ONLINE_SERVER).trim();
    if (target && onlineClient.state.status === 'disconnected') {
      onlineClient.connect(target);
    }
  }, [onlineServer, manualDisconnect]);

  useEffect(() => {
    if (!hasElectronHost) return;
    window.aresOnline
      .getLocalStatus()
      .then((st) => {
        if (st?.running) setLocalSrv(st);
      })
      .catch(() => {});
  }, [hasElectronHost]);

  const copyText = (txt, label) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(''), 2200);
  };

  const handleStartLocalServer = async () => {
    if (!hasElectronHost || hostingBusy) return;
    setHostingBusy(true);
    try {
      const info = await window.aresOnline.startLocalServer(8787);
      if (info?.ok && info.running) {
        setLocalSrv(info);
        setManualDisconnect(false);
        onlineClient.connect(info.localUrl);
      } else {
        setLocalSrv({ running: false, localUrl: '', lanUrls: [], error: info?.error || 'Falha ao iniciar servidor.' });
      }
    } catch (e) {
      setLocalSrv({ running: false, localUrl: '', lanUrls: [], error: e?.message || 'Erro ao iniciar.' });
    } finally {
      setHostingBusy(false);
    }
  };

  const handleStopLocalServer = async () => {
    if (!hasElectronHost) return;
    onlineClient.disconnect();
    await window.aresOnline.stopLocalServer();
    setLocalSrv({ running: false, localUrl: '', lanUrls: [], error: '' });
  };

  const filteredSongs = useMemo(() => {
    if (plFilter === 'Todas') return BUILT_IN_SONGS;
    return BUILT_IN_SONGS.filter((s) => s.playlist === plFilter);
  }, [plFilter]);

  const { status, room, youId, error, opponentLive, matchResult, opponentLeftName } = onlineState;
  const isConnected = status === 'connected';
  const me = room?.players?.find((p) => p.id === youId) || null;
  const rival = room?.players?.find((p) => p.id !== youId) || null;
  const isHost = !!(room && youId && room.hostId === youId);
  const isPicker = !!(room && youId && (room.pickerId === youId || (!room.pickerId && room.hostId === youId)));
  const selectedSong = room ? SONGS_BY_ID[room.songId] || BUILT_IN_SONGS[0] : BUILT_IN_SONGS[0];
  const selectedDiff = DIFFICULTIES[room?.diff ?? 1] || DIFFICULTIES[1];
  const canStart =
    room &&
    room.status === 'lobby' &&
    room.players.length === 2 &&
    (isHost || isPicker) &&
    room.players.every((p) => p.ready || p.id === youId);

  // --- VIEW 1: MATCH RESULT / WAITING FOR RIVAL TO FINISH ---
  if (room && (matchResult || (onlineLocalFinish && room.status === 'playing'))) {
    const myRes = matchResult?.results?.[youId] || onlineLocalFinish;
    const rivalId = Object.keys(matchResult?.results || {}).find((id) => id !== youId);
    const rivalRes = rivalId ? matchResult.results[rivalId] : null;
    const myReward = matchResult?.rewards?.[youId] || 0;
    const iWon = !!(matchResult && !matchResult.draw && matchResult.winnerId === youId);
    const isDraw = !!matchResult?.draw;

    return (
      <div className="screen online-screen">
        <h2>
          {!matchResult
            ? 'AGUARDANDO ADVERSÁRIO...'
            : isDraw
              ? 'EMPATE 1v1!'
              : iWon
                ? 'VITÓRIA 1v1!'
                : 'DERROTA 1v1'}
        </h2>
        <p className="desc">
          {selectedSong.name} · {selectedDiff.nm} · Sala {room.code}
        </p>

        {!matchResult ? (
          <div className="online-card" style={{ maxWidth: 680 }}>
            <p style={{ margin: '0 0 10px', color: '#ffd23f', fontWeight: 700 }}>
              Você terminou com {Math.round(myRes?.score || 0).toLocaleString('pt-BR')} pontos!
            </p>
            <p className="desc" style={{ margin: 0 }}>
              {rival?.name || 'Adversário'} ainda está tocando... placar ao vivo:{' '}
              <strong style={{ color: '#3de8ff' }}>
                {(opponentLive?.score || 0).toLocaleString('pt-BR')} pts
              </strong>{' '}
              (Combo {opponentLive?.combo || 0})
            </p>
          </div>
        ) : (
          <>
            <div className="online-vs-grid">
              {[
                { label: `${myRes?.name || myProfile.name} (Você)`, data: myRes, winner: iWon },
                { label: rivalRes?.name || rival?.name || 'Adversário', data: rivalRes, winner: !isDraw && !iWon },
              ].map((card, idx) => (
                <div key={idx} className={`online-player-card ${card.winner ? 'winner' : ''}`}>
                  <div className="online-p-head">
                    <strong>{card.label}</strong>
                    {card.winner && <span className="online-badge win">VENCEDOR</span>}
                    {isDraw && <span className="online-badge draw">EMPATE</span>}
                  </div>
                  <div className="online-p-inst">{card.data?.instName || 'Guitarra'}</div>
                  <div className="online-p-score">
                    {Math.round(card.data?.score || 0).toLocaleString('pt-BR')} <span>pts</span>
                  </div>
                  <div className="stars-row" style={{ fontSize: 22, margin: '4px 0' }}>
                    {'★'.repeat(card.data?.stars || 0)}
                    <span className="empty">{'★'.repeat(Math.max(0, 5 - (card.data?.stars || 0)))}</span>
                  </div>
                  <div className="online-p-stats">
                    <span>Acerto: {card.data?.pct ?? 0}%</span>
                    <span>Combo máx: {card.data?.maxCombo ?? 0}</span>
                    <span>{card.data?.failed ? 'Caiu do palco' : 'Completou'}</span>
                  </div>
                </div>
              ))}
            </div>

            {myReward > 0 && (
              <div className="banner-coins" style={{ maxWidth: 680 }}>
                <span className="coin-ico">$</span> +{myReward.toLocaleString('pt-BR')} moedas ganhas no duelo! (Saldo:{' '}
                {coins.toLocaleString('pt-BR')} moedas)
              </div>
            )}
            {opponentLeftName && (
              <p className="desc accent">{opponentLeftName} desconectou durante a partida.</p>
            )}

            <div className="actions-row">
              {room.players.length >= 2 && (
                <button className="menu-btn" onClick={() => onlineClient.rematch()}>
                  Revanche / Próxima Música
                </button>
              )}
              <button className="menu-btn" onClick={() => setScreen('shop')}>
                Loja ({coins.toLocaleString('pt-BR')} moedas)
              </button>
              <button className="menu-btn" onClick={() => onlineClient.leaveRoom()}>
                Sair da Sala
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="screen online-screen">
      <div className="online-top">
        <div>
          <h2>ONLINE 1v1</h2>
          <p className="desc" style={{ margin: '2px 0 0' }}>
            Um jogador escolhe a música e os dois tocam na mesma dificuldade. Quem fizer mais pontos vence e ganha moedas para a Loja!
          </p>
        </div>
        <div className="coin-pill">
          <span className="coin-ico">$</span> {coins.toLocaleString('pt-BR')} moedas
        </div>
      </div>

      {/* Player identity bar */}
      <div className="online-bar">
        <label className="online-field">
          <span>Seu apelido</span>
          <input
            type="text"
            maxLength={18}
            value={onlineName}
            onChange={(e) => setOnlineName(e.target.value)}
            placeholder="Rockstar"
            disabled={!!room}
          />
        </label>
        <div className="online-equipped">
          <span className="lbl">Equipado</span>
          <strong>
            {myChar.n} · {myInst.n} {myProfile.instIsBass ? '(Baixo)' : '(Guitarra)'}
          </strong>
        </div>
        {!room && (
          <button className="online-mini-btn" onClick={() => setScreen('chars')}>
            Trocar visual
          </button>
        )}
      </div>

      {error && <div className="online-err">{error}</div>}
      {onlineLoadingMsg && <div className="online-info">{onlineLoadingMsg}</div>}

      {/* VIEW 2: NOT CONNECTED -> CONNECT TO CLOUD OR HOST ON PC */}
      {!isConnected && (
        <div className="online-grid-2">
          <div className="online-card">
            <h3>1. Conectar a um Servidor (Nuvem ou Amigo)</h3>
            <p className="desc" style={{ marginTop: 4 }}>
              Cole a URL do servidor WebSocket na nuvem (<code>wss://...</code>) ou o endereço do PC de um amigo (
              <code>ws://IP:8787</code>).
            </p>
            <label className="online-field" style={{ marginTop: 10 }}>
              <span>Servidor personalizado (opcional)</span>
              <input
                type="text"
                value={onlineServer === DEFAULT_ONLINE_SERVER ? '' : onlineServer}
                onChange={(e) => setOnlineServer(e.target.value)}
                placeholder="Deixe vazio para usar o servidor oficial na nuvem"
              />
            </label>
            <div className="online-btn-row">
              <button
                className="online-act-btn primary"
                disabled={status === 'connecting'}
                onClick={() => {
                  setManualDisconnect(false);
                  const target = onlineServer.trim() || DEFAULT_ONLINE_SERVER;
                  onlineClient.connect(target);
                }}
              >
                {status === 'connecting'
                  ? 'Conectando...'
                  : !onlineServer.trim() || onlineServer === DEFAULT_ONLINE_SERVER
                    ? 'Conectar ao Servidor Oficial'
                    : 'Conectar ao Servidor'}
              </button>
              {onlineServer && onlineServer !== DEFAULT_ONLINE_SERVER && (
                <button
                  className="online-mini-btn"
                  onClick={() => {
                    setManualDisconnect(false);
                    setOnlineServer(DEFAULT_ONLINE_SERVER);
                    onlineClient.connect(DEFAULT_ONLINE_SERVER);
                  }}
                >
                  Usar servidor oficial
                </button>
              )}
            </div>
          </div>

          <div className="online-card">
            <h3>2. Hospedar Servidor no Seu PC (1 clique)</h3>
            <p className="desc" style={{ marginTop: 4 }}>
              Liga um servidor WebSocket leve direto no seu Ares Hero — funciona na mesma rede Wi-Fi, via Radmin VPN /
              ZeroTier, ou para testar abrindo duas janelas!
            </p>
            {hasElectronHost ? (
              <>
                <div className="online-btn-row" style={{ marginTop: 12 }}>
                  <button
                    className="online-act-btn cyan"
                    disabled={hostingBusy}
                    onClick={handleStartLocalServer}
                  >
                    {hostingBusy
                      ? 'Ligando servidor...'
                      : localSrv.running
                        ? 'Reconectar ao Servidor deste PC'
                        : 'Ligar Servidor neste PC e Entrar'}
                  </button>
                  {localSrv.running && (
                    <button className="online-mini-btn" onClick={handleStopLocalServer}>
                      Desligar
                    </button>
                  )}
                </div>
                {localSrv.error && <p className="desc accent">{localSrv.error}</p>}
              </>
            ) : (
              <p className="desc">
                No navegador, rode <code>node server/server.js</code> e conecte em <code>ws://127.0.0.1:8787</code>.
              </p>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: CONNECTED, NOT IN A ROOM -> CREATE OR JOIN */}
      {isConnected && !room && (
        <div className="online-card" style={{ maxWidth: 820 }}>
          <div className="online-conn-head">
            <span className="online-dot" />
            <span>{localSrv.running ? 'Servidor local conectado' : 'Servidor online conectado'}</span>
            <button
              className="online-mini-btn"
              onClick={() => {
                setManualDisconnect(true);
                onlineClient.disconnect();
              }}
            >
              Trocar servidor
            </button>
          </div>

          {localSrv.running && localSrv.lanUrls?.length > 0 && (
            <div className="online-lan-box">
              <span>Endereço para seu amigo conectar (mesma rede / Radmin VPN):</span>
              <div className="online-lan-row">
                <code>{localSrv.lanUrls[0]}</code>
                <button
                  className="online-mini-btn"
                  onClick={() => copyText(localSrv.lanUrls[0], 'lan')}
                >
                  {copied === 'lan' ? 'Copiado!' : 'Copiar endereço'}
                </button>
              </div>
            </div>
          )}

          <div className="online-grid-2" style={{ marginTop: 14 }}>
            <div className="online-subbox">
              <h4>Criar Nova Sala 1v1</h4>
              <p className="desc" style={{ marginTop: 4 }}>
                Gera um código tipo <strong>ARES-4821</strong> para mandar ao seu amigo.
              </p>
              <button
                className="online-act-btn primary"
                style={{ marginTop: 12 }}
                onClick={() => onlineClient.createRoom(myProfile, 'm00', 1)}
              >
                Criar Sala 1v1
              </button>
            </div>

            <div className="online-subbox">
              <h4>Entrar com Código</h4>
              <p className="desc" style={{ marginTop: 4 }}>
                Digite o código da sala (ex.: <strong>ARES-4821</strong> ou apenas <strong>4821</strong>).
              </p>
              <div className="online-join-row">
                <input
                  type="text"
                  maxLength={10}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ARES-4821"
                />
                <button
                  className="online-act-btn cyan"
                  disabled={!joinCode.trim()}
                  onClick={() => onlineClient.joinRoom(joinCode, myProfile)}
                >
                  Entrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: INSIDE ROOM LOBBY */}
      {isConnected && room && (
        <div className="online-room">
          <div className="online-room-banner">
            <div>
              <span className="lbl">CÓDIGO DA SALA</span>
              <div className="online-code">{room.code}</div>
            </div>
            <div className="online-banner-actions">
              <button className="online-mini-btn" onClick={() => copyText(room.code, 'code')}>
                {copied === 'code' ? 'Código copiado!' : 'Copiar código'}
              </button>
              {localSrv.running && localSrv.lanUrls?.[0] && (
                <button className="online-mini-btn" onClick={() => copyText(localSrv.lanUrls[0], 'lan')}>
                  {copied === 'lan' ? 'Endereço copiado!' : `Copiar IP (${localSrv.lanUrls[0]})`}
                </button>
              )}
              <button className="online-mini-btn danger" onClick={() => onlineClient.leaveRoom()}>
                Sair da sala
              </button>
            </div>
          </div>

          {/* Players VS */}
          <div className="online-vs-grid">
            {[0, 1].map((slot) => {
              const p = room.players[slot];
              if (!p) {
                return (
                  <div key={slot} className="online-player-card waiting">
                    <strong>Aguardando adversário...</strong>
                    <p className="desc" style={{ margin: '6px 0 0' }}>
                      Envie o código <strong>{room.code}</strong> para seu amigo entrar na sala!
                    </p>
                  </div>
                );
              }
              const isMe = p.id === youId;
              const isP = p.id === room.pickerId;
              return (
                <div key={p.id} className={`online-player-card ${p.ready ? 'ready' : ''}`}>
                  <div className="online-p-head">
                    <strong>
                      {p.name} {isMe ? '(Você)' : ''}
                    </strong>
                    <span className={`online-badge ${p.ready ? 'ok' : 'wait'}`}>
                      {room.status === 'loading'
                        ? p.loaded
                          ? 'CARREGADO'
                          : 'CARREGANDO...'
                        : p.ready
                          ? 'PRONTO ✓'
                          : 'AGUARDANDO'}
                    </span>
                  </div>
                  <div className="online-p-inst">
                    {(CHARS[p.charIdx] || CHARS[0]).n} · {p.instName} {p.instIsBass ? '(Baixo)' : '(Guitarra)'}
                  </div>
                  {isP && <div className="online-picker-tag">Escolhe a música desta rodada</div>}
                </div>
              );
            })}
          </div>

          {/* Song & Difficulty picker */}
          <div className="online-card">
            <div className="online-match-head">
              <div>
                <span className="lbl">MÚSICA DO DUELO</span>
                <div className="online-song-title">
                  {selectedSong.name} · <span style={{ color: '#3de8ff' }}>{selectedDiff.nm}</span>
                </div>
              </div>
              {isHost && room.players.length === 2 && room.status === 'lobby' && (
                <button className="online-mini-btn" onClick={() => onlineClient.swapPicker()}>
                  Passar escolha para {room.pickerId === youId ? rival?.name : 'Você'}
                </button>
              )}
            </div>

            {isPicker && room.status === 'lobby' ? (
              <div className="online-picker-controls">
                <div className="online-diff-row">
                  <span className="lbl">Dificuldade (mesma para os dois):</span>
                  <div className="shop-cats" style={{ margin: 0 }}>
                    {DIFFICULTIES.map((d, idx) => (
                      <button
                        key={d.nm}
                        className={`shop-cat ${room.diff === idx ? 'active' : ''}`}
                        onClick={() => onlineClient.selectMatch(room.songId, idx)}
                      >
                        {d.nm}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="shop-cats" style={{ margin: '10px 0 8px' }}>
                  {['Todas', ...PLAYLISTS].map((pl) => (
                    <button
                      key={pl}
                      className={`shop-cat ${plFilter === pl ? 'active' : ''}`}
                      onClick={() => setPlFilter(pl)}
                    >
                      {pl}
                    </button>
                  ))}
                </div>

                <div className="online-song-list">
                  {filteredSongs.map((s) => (
                    <button
                      key={s.id}
                      className={`online-song-opt ${room.songId === s.id ? 'selected' : ''}`}
                      onClick={() => onlineClient.selectMatch(s.id, room.diff)}
                    >
                      <span>{s.name}</span>
                      <small>{s.playlist}</small>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="desc" style={{ margin: '8px 0 0' }}>
                {room.status === 'loading'
                  ? 'Preparando áudio sincronizado para os dois jogadores...'
                  : `${rival?.name || 'O anfitrião'} está escolhendo a música e a dificuldade.`}
              </p>
            )}
          </div>

          {/* Ready / Start bar */}
          <div className="online-footer-actions">
            {room.status === 'lobby' && (
              <>
                {!(isHost || isPicker) && (
                  <button
                    className={`online-act-btn ${me?.ready ? 'cyan' : 'primary'}`}
                    onClick={() => onlineClient.setReady(!me?.ready)}
                  >
                    {me?.ready ? 'Cancelar Pronto' : 'Estou Pronto!'}
                  </button>
                )}
                {(isHost || isPicker) && (
                  <button
                    className="online-act-btn primary"
                    disabled={!canStart}
                    onClick={() => onlineClient.startMatch()}
                  >
                    {room.players.length < 2
                      ? 'Aguardando 2º jogador...'
                      : !canStart
                        ? 'Aguardando adversário clicar em Pronto...'
                        : 'Começar Duelo 1v1!'}
                  </button>
                )}
              </>
            )}
            <div className="online-reward-hint">
              Prêmio: <strong>+$160 a $230</strong> vencedor · <strong>+$110</strong> empate · <strong>+$60</strong>{' '}
              participação
            </div>
          </div>
        </div>
      )}

      <div className="actions-row" style={{ marginTop: 14 }}>
        <button className="menu-btn" onClick={leaveOnlineToMenu}>
          Voltar ao Menu
        </button>
      </div>
    </div>
  );
}
