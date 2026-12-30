// Lightweight WebSocket client for Ares Hero Online 1v1 Mode

export const DEFAULT_ONLINE_SERVER = 'wss://ares-hero-online.ares-hero-fffsamaro.workers.dev';

export function normalizeWsUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('wss://') || s.startsWith('ws://')) return s;
  if (s.startsWith('https://')) return 'wss://' + s.slice(8);
  if (s.startsWith('http://')) return 'ws://' + s.slice(7);
  if (/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(s)) {
    return 'ws://' + s;
  }
  return 'wss://' + s;
}

class OnlineClient {
  constructor() {
    this.ws = null;
    this.pingTimer = null;
    this.listeners = new Set();
    this.handlers = {};
    this.state = {
      status: 'disconnected', // 'disconnected' | 'connecting' | 'connected' | 'error'
      serverUrl: '',
      error: '',
      youId: null,
      room: null,
      opponentLive: null,
      matchResult: null,
      opponentLeftName: '',
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => this.listeners.delete(fn);
  }

  setHandlers(h) {
    this.handlers = h || {};
  }

  _emit() {
    const snap = { ...this.state };
    for (const fn of this.listeners) fn(snap);
  }

  _patch(partial) {
    Object.assign(this.state, partial);
    this._emit();
  }

  connect(rawUrl) {
    const url = normalizeWsUrl(rawUrl);
    if (!url) {
      this._patch({ status: 'error', error: 'Informe o endereço do servidor (ex.: wss://... ou ws://127.0.0.1:8787).' });
      return;
    }
    this.disconnect(true);
    this._patch({
      status: 'connecting',
      serverUrl: url,
      error: '',
      room: null,
      opponentLive: null,
      matchResult: null,
      opponentLeftName: '',
    });

    let ws;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      this._patch({ status: 'error', error: 'Endereço inválido: ' + (err?.message || url) });
      return;
    }
    this.ws = ws;

    const connectTimeout = setTimeout(() => {
      if (this.ws === ws && this.state.status === 'connecting') {
        try {
          ws.close();
        } catch {}
        this._patch({
          status: 'error',
          error: 'Tempo esgotado ao conectar. Verifique o endereço ou se o servidor está ativo.',
        });
      }
    }, 9000);

    ws.onopen = () => {
      clearTimeout(connectTimeout);
      if (this.ws !== ws) return;
      this._patch({ status: 'connected', error: '' });
      this.pingTimer = setInterval(() => {
        this.send({ type: 'ping' });
      }, 20000);
    };

    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      this._handleMessage(msg);
    };

    ws.onerror = () => {
      clearTimeout(connectTimeout);
      if (this.ws !== ws) return;
      this._patch({
        status: 'error',
        error: 'Não foi possível conectar ao servidor WebSocket.',
      });
    };

    ws.onclose = () => {
      clearTimeout(connectTimeout);
      if (this.ws !== ws) return;
      this._clearPing();
      const wasError = this.state.status === 'error';
      this.ws = null;
      this._patch({
        status: wasError ? 'error' : 'disconnected',
        room: null,
        youId: null,
        opponentLive: null,
        error: wasError ? this.state.error : 'Conexão com o servidor encerrada.',
      });
    };
  }

  _clearPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  disconnect(silent = false) {
    this._clearPing();
    const old = this.ws;
    this.ws = null;
    if (old) {
      try {
        old.onopen = old.onmessage = old.onerror = old.onclose = null;
        old.close();
      } catch {}
    }
    if (!silent) {
      this._patch({
        status: 'disconnected',
        error: '',
        youId: null,
        room: null,
        opponentLive: null,
        matchResult: null,
        opponentLeftName: '',
      });
    }
  }

  send(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  _handleMessage(msg) {
    if (!msg || !msg.type) return;

    if (msg.type === 'welcome') {
      this._patch({ youId: msg.id });
    } else if (msg.type === 'error') {
      this._patch({ error: msg.message || 'Erro na sala.' });
      this.handlers.onError?.(msg.message);
    } else if (msg.type === 'left') {
      this._patch({ room: null, opponentLive: null, matchResult: null, opponentLeftName: '', error: '' });
    } else if (msg.type === 'room_state') {
      const next = {
        room: msg.room,
        youId: msg.youId || this.state.youId,
        error: '',
      };
      if (msg.room?.status === 'lobby') {
        next.matchResult = null;
        next.opponentLive = null;
        next.opponentLeftName = '';
      }
      this._patch(next);
    } else if (msg.type === 'load_song') {
      this._patch({
        matchResult: null,
        opponentLeftName: '',
        opponentLive: {
          score: 0,
          combo: 0,
          stars: 0,
          life: 60,
          act: false,
          pct: 0,
          failed: false,
          finished: false,
        },
      });
      this.handlers.onLoadSong?.(msg);
    } else if (msg.type === 'go') {
      this.handlers.onGo?.(msg);
    } else if (msg.type === 'opponent_progress') {
      this._patch({
        opponentLive: {
          name: msg.name,
          score: msg.score,
          combo: msg.combo,
          stars: msg.stars,
          life: msg.life,
          act: msg.act,
          pct: msg.pct,
          failed: msg.failed,
          finished: false,
        },
      });
    } else if (msg.type === 'opponent_finished') {
      const r = msg.result || {};
      this._patch({
        opponentLive: {
          name: msg.name,
          score: r.score || 0,
          combo: r.maxCombo || 0,
          stars: r.stars || 1,
          life: r.failed ? 0 : 100,
          act: false,
          pct: r.pct || 0,
          failed: !!r.failed,
          finished: true,
        },
      });
    } else if (msg.type === 'opponent_left') {
      this._patch({ opponentLeftName: msg.name || 'Adversário' });
    } else if (msg.type === 'match_result') {
      this._patch({ matchResult: msg });
      this.handlers.onMatchResult?.(msg);
    }
  }

  createRoom(profile, songId, diff) {
    this.send({ type: 'create', ...profile, songId, diff });
  }

  joinRoom(code, profile) {
    this.send({ type: 'join', code, ...profile });
  }

  leaveRoom() {
    this.send({ type: 'leave' });
  }

  selectMatch(songId, diff) {
    this.send({ type: 'select_match', songId, diff });
  }

  swapPicker() {
    this.send({ type: 'swap_picker' });
  }

  setReady(ready) {
    this.send({ type: 'ready', ready });
  }

  startMatch() {
    this.send({ type: 'start_match' });
  }

  notifySongLoaded() {
    this.send({ type: 'song_loaded' });
  }

  sendProgress(data) {
    this.send({ type: 'progress', ...data });
  }

  sendFinish(data) {
    this.send({ type: 'finish', ...data });
  }

  rematch() {
    this.send({ type: 'rematch' });
  }
}

export const onlineClient = new OnlineClient();
