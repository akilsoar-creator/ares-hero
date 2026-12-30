// Pure Node.js zero-dependency RFC6455 WebSocket server + Ares Hero 1v1 Room Manager.
// Used both inside Electron ("Hospedar neste PC") and standalone in cloud hosts (Render/Fly/Railway).
const http = require('http');
const crypto = require('crypto');
const os = require('os');

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  return Buffer.concat([header, payloadBuf]);
}

class WsClient {
  constructor(socket) {
    this.id = crypto.randomBytes(6).toString('hex');
    this.socket = socket;
    this.closed = false;
    this.buf = Buffer.alloc(0);
    this.fragOpcode = 0;
    this.fragChunks = [];
    this.roomCode = null;
    this.onMessage = null;
    this.onClose = null;

    socket.setNoDelay(true);
    socket.on('data', (chunk) => this._onData(chunk));
    socket.on('close', () => this._handleClose());
    socket.on('error', () => this._handleClose());
  }

  sendJson(obj) {
    if (this.closed) return;
    try {
      const payload = Buffer.from(JSON.stringify(obj), 'utf8');
      this.socket.write(encodeFrame(0x1, payload));
    } catch {
      this._handleClose();
    }
  }

  close() {
    if (this.closed) return;
    try {
      this.socket.write(encodeFrame(0x8, Buffer.alloc(0)));
    } catch {}
    this._handleClose();
  }

  _handleClose() {
    if (this.closed) return;
    this.closed = true;
    try {
      this.socket.destroy();
    } catch {}
    if (this.onClose) this.onClose();
  }

  _onData(chunk) {
    this.buf = Buffer.concat([this.buf, chunk]);
    while (this.buf.length >= 2) {
      const b0 = this.buf[0];
      const b1 = this.buf[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this.buf.length < 4) return;
        payloadLen = this.buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (this.buf.length < 10) return;
        const hi = this.buf.readUInt32BE(2);
        const lo = this.buf.readUInt32BE(6);
        payloadLen = hi * 4294967296 + lo;
        offset = 10;
      }

      if (payloadLen > 1024 * 1024) {
        this._handleClose();
        return;
      }

      const maskLen = masked ? 4 : 0;
      if (this.buf.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? this.buf.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const payload = Buffer.from(this.buf.subarray(offset, offset + payloadLen));
      this.buf = this.buf.subarray(offset + payloadLen);

      if (maskKey) {
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= maskKey[i & 3];
        }
      }

      if (opcode === 0x8) {
        this._handleClose();
        return;
      }
      if (opcode === 0x9) {
        // Ping -> Pong
        try {
          this.socket.write(encodeFrame(0xa, payload));
        } catch {}
        continue;
      }
      if (opcode === 0xa) continue;

      if (opcode === 0x1 || opcode === 0x2) {
        if (fin) {
          this._emitText(payload.toString('utf8'));
        } else {
          this.fragOpcode = opcode;
          this.fragChunks = [payload];
        }
      } else if (opcode === 0x0 && this.fragChunks.length) {
        this.fragChunks.push(payload);
        if (fin) {
          const full = Buffer.concat(this.fragChunks);
          this.fragChunks = [];
          this._emitText(full.toString('utf8'));
        }
      }
    }
  }

  _emitText(text) {
    if (!this.onMessage) return;
    try {
      const msg = JSON.parse(text);
      this.onMessage(msg);
    } catch {}
  }
}

function makeRoomCode(rooms) {
  for (let i = 0; i < 40; i++) {
    const n = 1000 + Math.floor(Math.random() * 9000);
    const code = `ARES-${n}`;
    if (!rooms.has(code)) return code;
  }
  return `ARES-${Date.now().toString().slice(-4)}`;
}

function sanitizeName(name) {
  const s = String(name || 'Rockstar').trim().slice(0, 18);
  return s || 'Rockstar';
}

function createAresOnlineServer() {
  const rooms = new Map();
  const clients = new Map();

  function roomSnapshot(room) {
    return {
      code: room.code,
      hostId: room.hostId,
      pickerId: room.pickerId,
      status: room.status, // 'lobby' | 'loading' | 'playing' | 'results'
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

  function broadcastRoom(room, payload) {
    for (const p of room.players) {
      const c = clients.get(p.id);
      if (c) c.sendJson(payload);
    }
  }

  function broadcastRoomState(room) {
    const snap = roomSnapshot(room);
    for (const p of room.players) {
      const c = clients.get(p.id);
      if (c) c.sendJson({ type: 'room_state', room: snap, youId: p.id });
    }
  }

  function resolveMatchIfReady(room) {
    if (room.status !== 'playing' && room.status !== 'loading') return;
    if (room.players.length === 0) return;
    const allDone = room.players.every((p) => p.finished || p.disconnected);
    if (!allDone) return;

    room.status = 'results';
    const [p1, p2] = room.players;
    const r1 = p1?.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };
    const r2 = p2?.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };

    let winnerId = null;
    let draw = false;

    if (p1 && p2) {
      if (r1.failed && !r2.failed) {
        winnerId = p2.id;
      } else if (!r1.failed && r2.failed) {
        winnerId = p1.id;
      } else if (r1.score > r2.score) {
        winnerId = p1.id;
      } else if (r2.score > r1.score) {
        winnerId = p2.id;
      } else {
        draw = true;
      }
    } else if (p1) {
      winnerId = p1.id;
    }

    const rewards = {};
    const results = {};
    for (const p of room.players) {
      const r = p.result || { score: 0, maxCombo: 0, hits: 0, miss: 0, pct: 0, stars: 1, failed: true };
      results[p.id] = {
        id: p.id,
        name: p.name,
        instName: p.instName,
        ...r,
      };
      if (p.disconnected || r.forfeit) {
        rewards[p.id] = 0;
      } else if (draw) {
        rewards[p.id] = 110;
      } else if (p.id === winnerId) {
        const starBonus = r.stars >= 5 ? 70 : r.stars >= 4 ? 35 : 0;
        rewards[p.id] = 160 + starBonus;
      } else {
        rewards[p.id] = 60;
      }
    }

    broadcastRoom(room, {
      type: 'match_result',
      matchId: room.matchId,
      songId: room.songId,
      diff: room.diff,
      winnerId,
      draw,
      results,
      rewards,
    });
    broadcastRoomState(room);
  }

  function leaveRoom(client) {
    if (!client.roomCode) return;
    const room = rooms.get(client.roomCode);
    client.roomCode = null;
    if (!room) return;

    const idx = room.players.findIndex((p) => p.id === client.id);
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
      // Notify rival immediately
      for (const p of room.players) {
        if (p.id !== client.id) {
          const c = clients.get(p.id);
          if (c) c.sendJson({ type: 'opponent_left', name: leaving.name });
        }
      }
      resolveMatchIfReady(room);
      room.players = room.players.filter((p) => !p.disconnected);
      if (room.players.length === 0) {
        rooms.delete(room.code);
        return;
      }
      if (room.hostId === client.id) room.hostId = room.players[0].id;
      if (room.pickerId === client.id) room.pickerId = room.players[0].id;
      broadcastRoomState(room);
      return;
    }

    room.players.splice(idx, 1);
    if (room.players.length === 0) {
      rooms.delete(room.code);
      return;
    }
    if (room.hostId === client.id) room.hostId = room.players[0].id;
    if (room.pickerId === client.id) room.pickerId = room.players[0].id;
    room.status = 'lobby';
    for (const p of room.players) {
      p.ready = false;
      p.loaded = false;
      p.finished = false;
      p.result = null;
    }
    broadcastRoomState(room);
  }

  function handleMessage(client, msg) {
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'ping') {
      client.sendJson({ type: 'pong', t: Date.now() });
      return;
    }

    if (msg.type === 'create') {
      leaveRoom(client);
      const code = makeRoomCode(rooms);
      const room = {
        code,
        hostId: client.id,
        pickerId: client.id,
        status: 'lobby',
        songId: msg.songId || 'm00',
        diff: Number.isInteger(msg.diff) ? Math.max(0, Math.min(3, msg.diff)) : 1,
        matchId: 0,
        players: [
          {
            id: client.id,
            name: sanitizeName(msg.name),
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
      rooms.set(code, room);
      client.roomCode = code;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'join') {
      leaveRoom(client);
      let code = String(msg.code || '').trim().toUpperCase();
      if (/^\d{4}$/.test(code)) code = `ARES-${code}`;
      const room = rooms.get(code);
      if (!room) {
        client.sendJson({ type: 'error', message: `Sala "${code}" não encontrada.` });
        return;
      }
      if (room.players.length >= 2) {
        client.sendJson({ type: 'error', message: 'Esta sala já está cheia (2/2 jogadores).' });
        return;
      }
      if (room.status !== 'lobby') {
        client.sendJson({ type: 'error', message: 'Esta sala já está em partida.' });
        return;
      }
      room.players.push({
        id: client.id,
        name: sanitizeName(msg.name),
        charIdx: Number(msg.charIdx) || 0,
        instName: String(msg.instName || 'Clássica').slice(0, 30),
        instIsBass: !!msg.instIsBass,
        ready: false,
        loaded: false,
        finished: false,
        lastScore: 0,
        result: null,
      });
      client.roomCode = code;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'leave') {
      leaveRoom(client);
      client.sendJson({ type: 'left' });
      return;
    }

    const room = client.roomCode ? rooms.get(client.roomCode) : null;
    if (!room) return;
    const me = room.players.find((p) => p.id === client.id);
    if (!me) return;

    if (msg.type === 'profile') {
      me.name = sanitizeName(msg.name);
      me.charIdx = Number(msg.charIdx) || 0;
      me.instName = String(msg.instName || me.instName).slice(0, 30);
      me.instIsBass = !!msg.instIsBass;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'select_match') {
      if (room.status !== 'lobby') return;
      if (client.id !== room.pickerId && client.id !== room.hostId) return;
      if (typeof msg.songId === 'string' && msg.songId) room.songId = msg.songId;
      if (Number.isInteger(msg.diff)) room.diff = Math.max(0, Math.min(3, msg.diff));
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'swap_picker') {
      if (room.status !== 'lobby' || client.id !== room.hostId || room.players.length < 2) return;
      const other = room.players.find((p) => p.id !== room.pickerId);
      if (other) room.pickerId = other.id;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'ready') {
      if (room.status !== 'lobby') return;
      me.ready = !!msg.ready;
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'start_match') {
      if (room.status !== 'lobby') return;
      if (client.id !== room.hostId && client.id !== room.pickerId) return;
      if (room.players.length < 2) {
        client.sendJson({ type: 'error', message: 'Aguardando o 2º jogador entrar na sala.' });
        return;
      }
      if (!room.players.every((p) => p.ready || p.id === client.id)) {
        client.sendJson({ type: 'error', message: 'O adversário precisa clicar em "Pronto" antes de começar.' });
        return;
      }
      room.status = 'loading';
      room.matchId += 1;
      for (const p of room.players) {
        p.loaded = false;
        p.finished = false;
        p.result = null;
        p.lastScore = 0;
      }
      broadcastRoom(room, {
        type: 'load_song',
        matchId: room.matchId,
        songId: room.songId,
        diff: room.diff,
      });
      broadcastRoomState(room);
      return;
    }

    if (msg.type === 'song_loaded') {
      if (room.status !== 'loading') return;
      me.loaded = true;
      if (room.players.length >= 2 && room.players.every((p) => p.loaded)) {
        room.status = 'playing';
        broadcastRoom(room, {
          type: 'go',
          matchId: room.matchId,
          songId: room.songId,
          diff: room.diff,
          startDelayMs: 450,
        });
        broadcastRoomState(room);
      } else {
        broadcastRoomState(room);
      }
      return;
    }

    if (msg.type === 'progress') {
      if (room.status !== 'playing') return;
      me.lastScore = Math.round(Number(msg.score) || 0);
      for (const p of room.players) {
        if (p.id !== client.id) {
          const rival = clients.get(p.id);
          if (rival) {
            rival.sendJson({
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
      return;
    }

    if (msg.type === 'finish') {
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
      // Forward final score as opponent_progress too
      for (const p of room.players) {
        if (p.id !== client.id) {
          const rival = clients.get(p.id);
          if (rival) {
            rival.sendJson({
              type: 'opponent_finished',
              id: me.id,
              name: me.name,
              result: me.result,
            });
          }
        }
      }
      resolveMatchIfReady(room);
      return;
    }

    if (msg.type === 'rematch') {
      if (room.status !== 'results') return;
      room.status = 'lobby';
      // Alternate who picks the next song automatically!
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
      broadcastRoomState(room);
    }
  }

  const httpServer = http.createServer((req, res) => {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(
      JSON.stringify({
        ok: true,
        service: 'ares-hero-online',
        rooms: rooms.size,
        players: clients.size,
      })
    );
  });

  httpServer.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key) {
      socket.destroy();
      return;
    }
    const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const client = new WsClient(socket);
    clients.set(client.id, client);
    client.sendJson({ type: 'welcome', id: client.id });

    client.onMessage = (msg) => handleMessage(client, msg);
    client.onClose = () => {
      leaveRoom(client);
      clients.delete(client.id);
    };
  });

  function getLanUrls(port) {
    const urls = [];
    const nets = os.networkInterfaces();
    for (const ifaces of Object.values(nets)) {
      for (const ni of ifaces || []) {
        if (ni.family === 'IPv4' && !ni.internal) {
          urls.push(`ws://${ni.address}:${port}`);
        }
      }
    }
    return urls;
  }

  return {
    server: httpServer,
    start(port = 8787, host = '0.0.0.0') {
      return new Promise((resolve, reject) => {
        httpServer.once('error', reject);
        httpServer.listen(port, host, () => {
          httpServer.off('error', reject);
          const actualPort = httpServer.address().port;
          resolve({
            ok: true,
            port: actualPort,
            localUrl: `ws://127.0.0.1:${actualPort}`,
            lanUrls: getLanUrls(actualPort),
          });
        });
      });
    },
    stop() {
      return new Promise((resolve) => {
        for (const c of clients.values()) c.close();
        clients.clear();
        rooms.clear();
        httpServer.close(() => resolve({ ok: true }));
      });
    },
  };
}

module.exports = { createAresOnlineServer };
