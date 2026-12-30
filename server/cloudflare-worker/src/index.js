// Cloudflare Worker + SQLite Durable Object for Ares Hero 1v1 Online Mode
// Free tier compatible, 24/7 permanent wss:// URL, zero router config!
import { DurableObject } from 'cloudflare:workers';

export class AresLobbyDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rooms = new Map();
    this.sockets = new Map(); // id -> { id, ws, roomCode }
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'ares-hero-online-cf',
          rooms: this.rooms.size,
          players: this.sockets.size,
        }),
        { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
      );
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const entry = { id, ws: server, roomCode: null };
    this.sockets.set(id, entry);

    this._send(entry, { type: 'welcome', id });

    server.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
        this._handleMessage(entry, msg);
      } catch {}
    });
    server.addEventListener('close', () => {
      this._leaveRoom(entry);
      this.sockets.delete(id);
    });
    server.addEventListener('error', () => {
      this._leaveRoom(entry);
      this.sockets.delete(id);
    });

    return new Response(null, { status: 101, webSocket: client });
  }

  _send(entry, obj) {
    try {
      entry.ws.send(JSON.stringify(obj));
    } catch {}
  }

  _makeCode() {
    for (let i = 0; i < 40; i++) {
      const code = `ARES-${1000 + Math.floor(Math.random() * 9000)}`;
      if (!this.rooms.has(code)) return code;
    }
    return `ARES-${Date.now().toString().slice(-4)}`;
  }

  _snap(room) {
    return {
      code: room.code,
      hostId: room.hostId,
      pickerId: room.pickerId,
      status: room.status,
      songId: room.songId,
      diff: room.diff,
      matchId: room.matchId,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        charIdx: p.charIdx,
        instName: p.instName,
        instIsBass: p.instIsBass,
        ready: p.ready,
        loaded: p.loaded,
        finished: p.finished,
      })),
    };
  }

  _broadcast(room, payload) {
    for (const p of room.players) {
      const s = this.sockets.get(p.id);
      if (s) this._send(s, payload);
    }
  }

  _broadcastState(room) {
    const snap = this._snap(room);
    for (const p of room.players) {
      const s = this.sockets.get(p.id);
      if (s) this._send(s, { type: 'room_state', room: snap, youId: p.id });
    }
  }

  _resolveIfReady(room) {
    if (room.status !== 'playing' && room.status !== 'loading') return;
    if (!room.players.length || !room.players.every((p) => p.finished || p.disconnected)) return;

    room.status = 'results';
    const [p1, p2] = room.players;
    const r1 = p1?.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };
    const r2 = p2?.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };

    let winnerId = null;
    let draw = false;
    if (p1 && p2) {
      if (r1.failed && !r2.failed) winnerId = p2.id;
      else if (!r1.failed && r2.failed) winnerId = p1.id;
      else if (r1.score > r2.score) winnerId = p1.id;
      else if (r2.score > r1.score) winnerId = p2.id;
      else draw = true;
    } else if (p1) {
      winnerId = p1.id;
    }

    const rewards = {};
    const results = {};
    for (const p of room.players) {
      const r = p.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };
      results[p.id] = { id: p.id, name: p.name, instName: p.instName, ...r };
      if (p.disconnected || r.forfeit) rewards[p.id] = 0;
      else if (draw) rewards[p.id] = 110;
      else if (p.id === winnerId) rewards[p.id] = 160 + (r.stars >= 5 ? 70 : r.stars >= 4 ? 35 : 0);
      else rewards[p.id] = 60;
    }

    this._broadcast(room, {
      type: 'match_result',
      matchId: room.matchId,
      songId: room.songId,
      diff: room.diff,
      winnerId,
      draw,
      results,
      rewards,
    });
    this._broadcastState(room);
  }

  _leaveRoom(entry) {
    if (!entry.roomCode) return;
    const room = this.rooms.get(entry.roomCode);
    entry.roomCode = null;
    if (!room) return;
    const idx = room.players.findIndex((p) => p.id === entry.id);
    if (idx < 0) return;

    if (room.status === 'playing' || room.status === 'loading') {
      const leaving = room.players[idx];
      leaving.disconnected = true;
      leaving.finished = true;
      leaving.result = leaving.result || {
        score: leaving.lastScore || 0,
        maxCombo: 0,
        hits: 0,
        miss: 0,
        pct: 0,
        stars: 1,
        failed: true,
        forfeit: true,
      };
      for (const p of room.players) {
        if (p.id !== entry.id) {
          const s = this.sockets.get(p.id);
          if (s) this._send(s, { type: 'opponent_left', name: leaving.name });
        }
      }
      this._resolveIfReady(room);
      room.players = room.players.filter((p) => !p.disconnected);
      if (!room.players.length) {
        this.rooms.delete(room.code);
        return;
      }
      if (room.hostId === entry.id) room.hostId = room.players[0].id;
      if (room.pickerId === entry.id) room.pickerId = room.players[0].id;
      this._broadcastState(room);
      return;
    }

    room.players.splice(idx, 1);
    if (!room.players.length) {
      this.rooms.delete(room.code);
      return;
    }
    if (room.hostId === entry.id) room.hostId = room.players[0].id;
    if (room.pickerId === entry.id) room.pickerId = room.players[0].id;
    room.status = 'lobby';
    for (const p of room.players) {
      p.ready = false;
      p.loaded = false;
      p.finished = false;
      p.result = null;
    }
    this._broadcastState(room);
  }

  _handleMessage(entry, msg) {
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'ping') {
      this._send(entry, { type: 'pong', t: Date.now() });
      return;
    }
    const cleanName = (n) => String(n || 'Rockstar').trim().slice(0, 18) || 'Rockstar';

    if (msg.type === 'create') {
      this._leaveRoom(entry);
      const code = this._makeCode();
      const room = {
        code,
        hostId: entry.id,
        pickerId: entry.id,
        status: 'lobby',
        songId: msg.songId || 'm00',
        diff: Number.isInteger(msg.diff) ? Math.max(0, Math.min(3, msg.diff)) : 1,
        matchId: 0,
        players: [
          {
            id: entry.id,
            name: cleanName(msg.name),
            charIdx: Number(msg.charIdx) || 0,
            instName: String(msg.instName || 'Clássica').slice(0, 30),
            instIsBass: !!msg.instIsBass,
            ready: true,
            loaded: false,
            finished: false,
            lastScore: 0,
            result: null,
          },
        ],
      };
      this.rooms.set(code, room);
      entry.roomCode = code;
      this._broadcastState(room);
      return;
    }

    if (msg.type === 'join') {
      this._leaveRoom(entry);
      let code = String(msg.code || '').trim().toUpperCase();
      if (/^\d{4}$/.test(code)) code = `ARES-${code}`;
      const room = this.rooms.get(code);
      if (!room) return this._send(entry, { type: 'error', message: `Sala "${code}" não encontrada.` });
      if (room.players.length >= 2) return this._send(entry, { type: 'error', message: 'Esta sala já está cheia.' });
      if (room.status !== 'lobby') return this._send(entry, { type: 'error', message: 'Esta sala já está em partida.' });
      room.players.push({
        id: entry.id,
        name: cleanName(msg.name),
        charIdx: Number(msg.charIdx) || 0,
        instName: String(msg.instName || 'Clássica').slice(0, 30),
        instIsBass: !!msg.instIsBass,
        ready: false,
        loaded: false,
        finished: false,
        lastScore: 0,
        result: null,
      });
      entry.roomCode = code;
      this._broadcastState(room);
      return;
    }

    if (msg.type === 'leave') {
      this._leaveRoom(entry);
      this._send(entry, { type: 'left' });
      return;
    }

    const room = entry.roomCode ? this.rooms.get(entry.roomCode) : null;
    if (!room) return;
    const me = room.players.find((p) => p.id === entry.id);
    if (!me) return;

    if (msg.type === 'profile') {
      me.name = cleanName(msg.name);
      me.charIdx = Number(msg.charIdx) || 0;
      me.instName = String(msg.instName || me.instName).slice(0, 30);
      me.instIsBass = !!msg.instIsBass;
      this._broadcastState(room);
    } else if (msg.type === 'select_match') {
      if (room.status !== 'lobby' || (entry.id !== room.pickerId && entry.id !== room.hostId)) return;
      if (typeof msg.songId === 'string' && msg.songId) room.songId = msg.songId;
      if (Number.isInteger(msg.diff)) room.diff = Math.max(0, Math.min(3, msg.diff));
      this._broadcastState(room);
    } else if (msg.type === 'swap_picker') {
      if (room.status !== 'lobby' || entry.id !== room.hostId || room.players.length < 2) return;
      const other = room.players.find((p) => p.id !== room.pickerId);
      if (other) room.pickerId = other.id;
      this._broadcastState(room);
    } else if (msg.type === 'ready') {
      if (room.status !== 'lobby') return;
      me.ready = !!msg.ready;
      this._broadcastState(room);
    } else if (msg.type === 'start_match') {
      if (room.status !== 'lobby' || (entry.id !== room.hostId && entry.id !== room.pickerId)) return;
      if (room.players.length < 2) return this._send(entry, { type: 'error', message: 'Aguardando o 2º jogador.' });
      if (!room.players.every((p) => p.ready || p.id === entry.id)) {
        return this._send(entry, { type: 'error', message: 'O adversário precisa clicar em "Pronto".' });
      }
      room.status = 'loading';
      room.matchId += 1;
      for (const p of room.players) {
        p.loaded = false;
        p.finished = false;
        p.result = null;
        p.lastScore = 0;
      }
      this._broadcast(room, { type: 'load_song', matchId: room.matchId, songId: room.songId, diff: room.diff });
      this._broadcastState(room);
    } else if (msg.type === 'song_loaded') {
      if (room.status !== 'loading') return;
      me.loaded = true;
      if (room.players.length >= 2 && room.players.every((p) => p.loaded)) {
        room.status = 'playing';
        this._broadcast(room, {
          type: 'go',
          matchId: room.matchId,
          songId: room.songId,
          diff: room.diff,
          startDelayMs: 450,
        });
      }
      this._broadcastState(room);
    } else if (msg.type === 'progress') {
      if (room.status !== 'playing') return;
      me.lastScore = Math.round(Number(msg.score) || 0);
      for (const p of room.players) {
        if (p.id !== entry.id) {
          const s = this.sockets.get(p.id);
          if (s) {
            this._send(s, {
              type: 'opponent_progress',
              id: me.id,
              name: me.name,
              score: me.lastScore,
              combo: Number(msg.combo) || 0,
              stars: Number(msg.stars) || 0,
              life: Number(msg.life) || 0,
              act: !!msg.act,
              pct: Number(msg.pct) || 0,
              failed: !!msg.failed,
            });
          }
        }
      }
    } else if (msg.type === 'finish') {
      if (room.status !== 'playing' && room.status !== 'loading') return;
      me.finished = true;
      me.result = {
        score: Math.round(Number(msg.score) || 0),
        maxCombo: Number(msg.maxCombo) || 0,
        hits: Number(msg.hits) || 0,
        miss: Number(msg.miss) || 0,
        pct: Number(msg.pct) || 0,
        stars: Number(msg.stars) || 1,
        failed: !!msg.failed,
        forfeit: !!msg.forfeit,
      };
      for (const p of room.players) {
        if (p.id !== entry.id) {
          const s = this.sockets.get(p.id);
          if (s) this._send(s, { type: 'opponent_finished', id: me.id, name: me.name, result: me.result });
        }
      }
      this._resolveIfReady(room);
    } else if (msg.type === 'rematch') {
      if (room.status !== 'results') return;
      room.status = 'lobby';
      if (room.players.length >= 2) {
        const nextPicker = room.players.find((p) => p.id !== room.pickerId);
        if (nextPicker) room.pickerId = nextPicker.id;
      }
      for (const p of room.players) {
        p.ready = p.id === room.hostId;
        p.loaded = false;
        p.finished = false;
        p.result = null;
      }
      this._broadcastState(room);
    }
  }
}

export default {
  async fetch(request, env) {
    const stub = env.ARES_LOBBY.getByName('global-lobby');
    return stub.fetch(request);
  },
};
