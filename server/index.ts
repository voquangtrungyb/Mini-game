import express from 'express';
import http from 'http';
import os from 'os';
import path from 'path';
import { existsSync } from 'fs';
import { Server } from 'socket.io';
import { GAME_CONFIG } from '../shared/constants';
import { parseQuestionsCsv, SAMPLE_CSV_TEMPLATE } from './csvParser';
import { GameRoomEngine } from './gameEngine';
import { SAMPLE_QUESTIONS } from './sampleQuestions';

interface RoomEntry {
  engine: GameRoomEngine;
  hostToken: string;
  hostSocketId: string | null;
  playerSockets: Map<string, string>; // playerId -> socketId
  timer: NodeJS.Timeout;
  dirty: boolean;
  lastActivityAt: number;
}

const PORT = Number(process.env.PORT) || (process.env.NODE_ENV === 'production' ? 3000 : 3001);
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true, credentials: true },
  pingInterval: 10000,
  pingTimeout: 20000,
});

app.use(express.json({ limit: '2mb' }));

const rooms = new Map<string, RoomEntry>();

function getLanIpv4Addresses(): string[] {
  const nets = os.networkInterfaces();
  const candidates: string[] = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push(net.address);
      }
    }
  }
  // Prefer typical Wi-Fi / LAN ranges (192.168.*, 10.*, 172.16-31.*)
  return candidates.sort((a, b) => {
    const score = (ip: string) =>
      ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2;
    return score(a) - score(b);
  });
}

function generatePin(): string {
  let pin = '';
  do {
    pin = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(pin));
  return pin;
}

function broadcastRoomState(entry: RoomEntry): void {
  const sorted = entry.engine.getSortedPlayers();
  const rankById = new Map<string, number>();
  sorted.forEach((p, idx) => {
    rankById.set(p.id, idx + 1);
  });

  const hostState = entry.engine.getPublicState({
    includePlayers: true,
    sortedPlayers: sorted,
  });
  io.to(`host:${entry.engine.pin}`).emit('room:state', hostState);

  const playerRoomState = entry.engine.getPublicState({
    includePlayers: false,
    sortedPlayers: sorted,
  });

  for (const [playerId, socketId] of entry.playerSockets.entries()) {
    const privateState = entry.engine.getPrivateState(playerId, sorted, rankById);
    if (privateState) {
      io.to(socketId).emit('player:state', {
        room: playerRoomState,
        me: privateState,
      });
    }
  }
  entry.dirty = false;
}

function emitSinglePlayerState(entry: RoomEntry, playerId: string, socketId: string): void {
  const privateState = entry.engine.getPrivateState(playerId);
  if (!privateState) return;
  io.to(socketId).emit('player:state', {
    room: entry.engine.getPublicState({ includePlayers: false }),
    me: privateState,
  });
}

function createRoomEntry(durationMs = GAME_CONFIG.DEFAULT_DURATION_MS): RoomEntry {
  const pin = generatePin();
  const engine = new GameRoomEngine({ pin, durationMs, shuffleQuestions: true });
  const hostToken = `host-${pin}-${Math.random().toString(36).slice(2, 10)}`;

  const entry: RoomEntry = {
    engine,
    hostToken,
    hostSocketId: null,
    playerSockets: new Map(),
    dirty: false,
    lastActivityAt: Date.now(),
    timer: setInterval(() => {
      const hasClients = Boolean(entry.hostSocketId) || entry.playerSockets.size > 0;
      if (!hasClients && Date.now() - entry.lastActivityAt > 30 * 60_000) {
        clearInterval(entry.timer);
        rooms.delete(pin);
        return;
      }

      const prevPhase = engine.phase;
      const { phaseChanged, eventsAdded } = engine.tick();
      const shouldTickBroadcast =
        engine.phase === 'RACING' ||
        engine.phase === 'COUNTDOWN' ||
        phaseChanged ||
        eventsAdded.length > 0 ||
        prevPhase !== engine.phase ||
        entry.dirty;

      if (shouldTickBroadcast) {
        broadcastRoomState(entry);
      }
    }, 250),
  };

  rooms.set(pin, entry);
  return entry;
}

app.get('/api/network-info', (_req, res) => {
  res.json({
    lanIps: getLanIpv4Addresses(),
    port: PORT,
  });
});

app.get('/api/sample-csv', (_req, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="cau-hoi-dua-ngua.csv"');
  res.send(SAMPLE_CSV_TEMPLATE);
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

// Serve built frontend in production
const distDir = path.resolve(import.meta.dirname, '..', 'dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

io.on('connection', (socket) => {
  let boundRoomPin: string | null = null;
  let boundRole: 'host' | 'player' | null = null;
  let boundPlayerId: string | null = null;

  socket.on('host:create_room', (payload: { durationMs?: number } | undefined, cb) => {
    const entry = createRoomEntry(payload?.durationMs);
    entry.hostSocketId = socket.id;
    boundRoomPin = entry.engine.pin;
    boundRole = 'host';
    socket.join(`host:${entry.engine.pin}`);

    cb?.({
      ok: true,
      pin: entry.engine.pin,
      hostToken: entry.hostToken,
      state: entry.engine.getPublicState(),
    });
  });

  socket.on('host:rejoin', (payload: { pin: string; hostToken: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false, error: 'Phòng không tồn tại hoặc hết phiên.' });
      return;
    }
    entry.hostSocketId = socket.id;
    boundRoomPin = entry.engine.pin;
    boundRole = 'host';
    socket.join(`host:${entry.engine.pin}`);
    cb?.({ ok: true, state: entry.engine.getPublicState() });
  });

  socket.on('host:upload_csv', (payload: { pin: string; hostToken: string; csvText: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false, error: 'Không có quyền thao tác phòng này.' });
      return;
    }
    const parsed = parseQuestionsCsv(payload.csvText ?? '');
    if (parsed.questions.length === 0) {
      cb?.({
        ok: false,
        error: parsed.errors[0] || 'Không đọc được câu hỏi hợp lệ từ file CSV.',
        errors: parsed.errors,
      });
      return;
    }
    try {
      entry.engine.setQuestions(parsed.questions);
      broadcastRoomState(entry);
      cb?.({
        ok: true,
        count: parsed.questions.length,
        errors: parsed.errors,
      });
    } catch (err) {
      cb?.({ ok: false, error: (err as Error).message });
    }
  });

  socket.on('host:reset_sample_questions', (payload: { pin: string; hostToken: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false, error: 'Không có quyền thao tác phòng này.' });
      return;
    }
    try {
      entry.engine.setQuestions(SAMPLE_QUESTIONS);
      broadcastRoomState(entry);
      cb?.({ ok: true, count: SAMPLE_QUESTIONS.length });
    } catch (err) {
      cb?.({ ok: false, error: (err as Error).message });
    }
  });

  socket.on('host:set_duration', (payload: { pin: string; hostToken: string; durationMs: number }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false, error: 'Không có quyền.' });
      return;
    }
    try {
      entry.engine.setDurationMs(payload.durationMs);
      broadcastRoomState(entry);
      cb?.({ ok: true });
    } catch (err) {
      cb?.({ ok: false, error: (err as Error).message });
    }
  });

  socket.on('host:kick_player', (payload: { pin: string; hostToken: string; playerId: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false });
      return;
    }
    const removed = entry.engine.removePlayerInLobby(payload.playerId);
    if (removed) {
      const targetSocketId = entry.playerSockets.get(payload.playerId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('player:kicked');
        entry.playerSockets.delete(payload.playerId);
      }
      broadcastRoomState(entry);
    }
    cb?.({ ok: removed });
  });

  socket.on('host:start_match', (payload: { pin: string; hostToken: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false, error: 'Không có quyền.' });
      return;
    }
    const res = entry.engine.startMatch();
    if (res.ok) {
      broadcastRoomState(entry);
    }
    cb?.(res);
  });

  socket.on('host:finish_match', (payload: { pin: string; hostToken: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false });
      return;
    }
    entry.engine.forceFinish();
    broadcastRoomState(entry);
    cb?.({ ok: true });
  });

  socket.on('host:reset_room', (payload: { pin: string; hostToken: string }, cb) => {
    const entry = rooms.get(payload?.pin);
    if (!entry || entry.hostToken !== payload?.hostToken) {
      cb?.({ ok: false });
      return;
    }
    entry.engine.resetToLobby();
    broadcastRoomState(entry);
    cb?.({ ok: true });
  });

  socket.on(
    'player:join',
    (
      payload: { pin: string; name: string; avatarId: number; token?: string },
      cb
    ) => {
      const cleanPin = (payload?.pin ?? '').trim();
      const entry = rooms.get(cleanPin);
      if (!entry) {
        cb?.({ ok: false, error: 'Mã PIN không đúng hoặc phòng đã đóng.' });
        return;
      }

      const result = entry.engine.addOrReconnectPlayer({
        id: socket.id,
        token: payload.token,
        name: payload.name ?? '',
        avatarId: Number(payload.avatarId ?? 0),
      });

      if (result.error || !result.player) {
        cb?.({ ok: false, error: result.error });
        return;
      }

      let player = result.player;
      if (player.id !== socket.id) {
        const oldId = player.id;
        entry.playerSockets.delete(oldId);
        player = entry.engine.setPlayerSocketId(oldId, socket.id) ?? player;
      }

      entry.playerSockets.set(player.id, socket.id);
      entry.lastActivityAt = Date.now();
      boundRoomPin = cleanPin;
      boundRole = 'player';
      boundPlayerId = player.id;

      if (entry.engine.phase === 'LOBBY') {
        io.to(`host:${entry.engine.pin}`).emit(
          'room:state',
          entry.engine.getPublicState({ includePlayers: true })
        );
      } else {
        entry.dirty = true;
      }

      cb?.({
        ok: true,
        token: player.token,
        room: entry.engine.getPublicState({ includePlayers: false }),
        me: entry.engine.getPrivateState(player.id),
      });
    }
  );

  socket.on('player:answer', (payload: { pin: string; optionIndex: number }, cb) => {
    const entry = rooms.get(payload?.pin ?? boundRoomPin ?? '');
    if (!entry || !boundPlayerId) {
      cb?.({ accepted: false, reason: 'Mất kết nối phòng.' });
      return;
    }
    entry.lastActivityAt = Date.now();
    const result = entry.engine.submitAnswer(boundPlayerId, payload.optionIndex);
    emitSinglePlayerState(entry, boundPlayerId, socket.id);
    entry.dirty = true;
    cb?.(result);
  });

  socket.on('player:pick_target', (payload: { pin: string; targetId: string }, cb) => {
    const entry = rooms.get(payload?.pin ?? boundRoomPin ?? '');
    if (!entry || !boundPlayerId) {
      cb?.({ accepted: false, reason: 'Mất kết nối phòng.' });
      return;
    }
    entry.lastActivityAt = Date.now();
    const result = entry.engine.selectPowerUpTarget(boundPlayerId, payload.targetId);
    emitSinglePlayerState(entry, boundPlayerId, socket.id);
    entry.dirty = true;
    cb?.(result);
  });

  socket.on('disconnect', () => {
    if (!boundRoomPin) return;
    const entry = rooms.get(boundRoomPin);
    if (!entry) return;
    entry.lastActivityAt = Date.now();

    if (boundRole === 'player' && boundPlayerId) {
      entry.engine.markDisconnected(boundPlayerId);
      entry.dirty = true;
    } else if (boundRole === 'host' && entry.hostSocketId === socket.id) {
      entry.hostSocketId = null;
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLanIpv4Addresses();
  console.log(`🐎 Derby Wheel Quiz Server listening on http://localhost:${PORT}`);
  if (ips.length > 0) {
    console.log(`📱 Classroom LAN IP: http://${ips[0]}:${PORT}`);
  }
});
