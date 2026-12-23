/**
 * WebSocket-сервер реального времени (/ws/collab) для совместных игровых упражнений
 * между пользователями (серверно-авторитативное состояние комнат).
 *
 * Гарантии безопасности и целостности:
 * - correctAnswer никогда не передаётся клиенту;
 * - вход в завершённую комнату заблокирован;
 * - приглашения проверяют подтверждённую дружбу;
 * - результаты завершённой дуэли сохраняются в exercise_sessions и опыт (XP).
 */
import crypto from 'node:crypto';
import type { Server as HttpServer } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import type {
  CollabParticipant,
  CollabPublicQuestion,
  CollabQuestion,
  CollabRoomState,
  LanguageCode,
  PublicUser,
} from '../../src/shared/types';
import { isAnswerCorrect, SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { socialRepository } from '../dal/socialRepository';
import { statsRepository } from '../dal/statsRepository';
import { userRepository } from '../dal/userRepository';
import { authService } from '../services/authService';

interface InternalRoom {
  roomCode: string;
  language: LanguageCode;
  hostUserId: number;
  status: 'waiting' | 'active' | 'finished';
  currentQuestionIndex: number;
  totalQuestions: number;
  questions: CollabQuestion[];
  participants: CollabParticipant[];
  answeredInCurrentRound: Set<number>;
  correctCounts: Map<number, number>;
}

interface AuthedSocket extends WebSocket {
  user?: PublicUser;
  roomCode?: string;
}

const rooms = new Map<string, InternalRoom>();

function sanitizeQuestionForClient(q: CollabQuestion): CollabPublicQuestion {
  return {
    index: q.index,
    term: q.term,
    kind: q.kind,
    hint: q.hint,
    options: q.options,
  };
}

function sanitizeRoomForClient(room: InternalRoom): CollabRoomState {
  return {
    roomCode: room.roomCode,
    language: room.language,
    hostUserId: room.hostUserId,
    status: room.status,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.totalQuestions,
    questions: room.questions.map(sanitizeQuestionForClient),
    participants: room.participants,
  };
}

function listOpenRoomsSummary() {
  return Array.from(rooms.values())
    .filter((r) => r.status !== 'finished')
    .map((r) => ({
      roomCode: r.roomCode,
      language: r.language,
      status: r.status,
      participantsCount: r.participants.length,
      hostName:
        r.participants.find((p) => p.userId === r.hostUserId)?.displayName || 'Участник',
    }));
}

async function generateRoomQuestions(
  userId: number,
  language: LanguageCode
): Promise<CollabQuestion[]> {
  const userWords = await dictionaryRepository.listByUser(userId, language);
  const catalog = await dictionaryRepository.listCatalog(language);

  const pool = [
    ...userWords.map((w) => ({
      term: w.term,
      translation: w.translation,
      kind: w.kind,
      hint: w.grammarNote || w.transcription || 'Из вашего словаря',
    })),
    ...catalog.map((c) => ({
      term: c.term,
      translation: c.translation,
      kind: c.kind,
      hint: c.grammarNote || c.transcription || `Уровень ${c.level}`,
    })),
  ];

  // Удаление дубликатов по term и случайное перемешивание вопросов
  const seen = new Set<string>();
  const uniquePool = pool.filter((item) => {
    const key = item.term.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  for (let i = uniquePool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniquePool[i], uniquePool[j]] = [uniquePool[j], uniquePool[i]];
  }

  const selected = uniquePool.slice(0, 5);
  const fallbackDistractors = ['система', 'алгоритм', 'практика', 'решение', 'структура'];

  return selected.map((item, idx) => {
    const distractors: string[] = [];
    for (const candidate of uniquePool) {
      if (
        candidate.term !== item.term &&
        candidate.translation !== item.translation &&
        !distractors.includes(candidate.translation)
      ) {
        distractors.push(candidate.translation);
      }
      if (distractors.length >= 3) break;
    }
    for (const fb of fallbackDistractors) {
      if (distractors.length >= 3) break;
      if (fb !== item.translation && !distractors.includes(fb)) {
        distractors.push(fb);
      }
    }

    const opts = [item.translation, ...distractors.slice(0, 3)];
    const shift = (idx + item.term.length) % opts.length;
    const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];

    return {
      index: idx,
      term: item.term,
      kind: item.kind,
      hint: item.hint,
      options: rotated,
      correctAnswer: item.translation,
    };
  });
}

export function attachCollabWebSocket(server: HttpServer): void {
  const wss = new WebSocketServer({ server, path: '/ws/collab' });

  const broadcastToRoom = (roomCode: string, payload: unknown) => {
    const data = JSON.stringify(payload);
    for (const client of wss.clients) {
      const sock = client as AuthedSocket;
      if (sock.readyState === WebSocket.OPEN && sock.roomCode === roomCode) {
        sock.send(data);
      }
    }
  };

  const broadcastLobbyList = () => {
    const data = JSON.stringify({ type: 'lobby:list', rooms: listOpenRoomsSummary() });
    for (const client of wss.clients) {
      const sock = client as AuthedSocket;
      if (sock.readyState === WebSocket.OPEN && !sock.roomCode) {
        sock.send(data);
      }
    }
  };

  const parseSessionCookie = (cookieHeader: string | undefined): string => {
    if (!cookieHeader) return '';
    for (const part of cookieHeader.split(';')) {
      const idx = part.indexOf('=');
      if (idx > 0 && part.slice(0, idx).trim() === 'lexiforge_session') {
        try {
          return decodeURIComponent(part.slice(idx + 1).trim());
        } catch {
          return part.slice(idx + 1).trim();
        }
      }
    }
    return '';
  };

  const advanceRoundOrFinish = async (room: InternalRoom): Promise<void> => {
    if (room.status !== 'active' || room.participants.length === 0) return;
    if (room.answeredInCurrentRound.size < room.participants.length) return;

    if (room.currentQuestionIndex + 1 < room.totalQuestions) {
      room.currentQuestionIndex += 1;
      room.answeredInCurrentRound.clear();
    } else {
      room.status = 'finished';
      for (const p of room.participants) {
        const correctItems = room.correctCounts.get(p.userId) ?? 0;
        const accuracy =
          room.totalQuestions > 0
            ? Math.round((correctItems / room.totalQuestions) * 100)
            : 0;
        await statsRepository.recordSession({
          userId: p.userId,
          language: room.language,
          mode: 'quiz',
          totalItems: room.totalQuestions,
          correctItems,
          accuracy,
          xpEarned: p.score,
        });
        if (p.score > 0) {
          await userRepository.addXpAndTouchStreak(p.userId, p.score);
        }
      }
      broadcastLobbyList();
    }
  };

  const removeParticipantFromRoom = async (roomCode: string, userId: number) => {
    const room = rooms.get(roomCode);
    if (!room) return;
    room.participants = room.participants.filter((p) => p.userId !== userId);
    room.answeredInCurrentRound.delete(userId);
    if (room.participants.length === 0) {
      rooms.delete(roomCode);
    } else {
      if (room.hostUserId === userId) {
        room.hostUserId = room.participants[0].userId;
      }
      if (room.status === 'active') {
        await advanceRoundOrFinish(room);
      }
      broadcastToRoom(roomCode, { type: 'room:state', room: sanitizeRoomForClient(room) });
    }
  };

  wss.on('connection', async (ws: AuthedSocket, req) => {
    try {
      const reqUrl = new URL(req.url ?? '/ws/collab', 'http://localhost');
      const token =
        reqUrl.searchParams.get('token')?.trim() || parseSessionCookie(req.headers.cookie);
      const user = await authService.resolveAuthenticatedUser(token);
      if (!user) {
        ws.send(JSON.stringify({ type: 'error', message: 'Ошибка входа. Обновите страницу.' }));
        ws.close();
        return;
      }
      ws.user = user;
      ws.send(JSON.stringify({ type: 'lobby:list', rooms: listOpenRoomsSummary() }));
    } catch {
      ws.close();
      return;
    }

    const sendToUser = (targetUserId: number, payload: unknown) => {
      const data = JSON.stringify(payload);
      for (const client of wss.clients) {
        const sock = client as AuthedSocket;
        if (sock.readyState === WebSocket.OPEN && sock.user?.id === targetUserId) {
          sock.send(data);
        }
      }
    };

    ws.on('message', async (raw) => {
      if (!ws.user) return;
      let msg: {
        type?: string;
        roomCode?: string;
        language?: string;
        answer?: string;
        questionIndex?: number;
        targetUserId?: number;
      };
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (msg.type === 'lobby:list') {
        ws.send(JSON.stringify({ type: 'lobby:list', rooms: listOpenRoomsSummary() }));
        return;
      }

      if (msg.type === 'room:create') {
        const lang: LanguageCode = SUPPORTED_LANGUAGES.some((l) => l.code === msg.language)
          ? (msg.language as LanguageCode)
          : ws.user.targetLanguage;

        const questions = await generateRoomQuestions(ws.user.id, lang);
        if (questions.length === 0) {
          ws.send(
            JSON.stringify({
              type: 'error',
              message:
                'Для этого языка пока нет слов. Добавьте минимум одно слово в личный словарь или выберите английский.',
            })
          );
          return;
        }

        // Закрываем предыдущую ожидающую комнату этого же организатора, чтобы избежать дубликатов
        if (ws.roomCode) {
          await removeParticipantFromRoom(ws.roomCode, ws.user.id);
          ws.roomCode = undefined;
        }
        for (const [existingCode, existingRoom] of rooms.entries()) {
          if (existingRoom.hostUserId === ws.user.id && existingRoom.status === 'waiting') {
            rooms.delete(existingCode);
          }
        }

        const code = crypto.randomBytes(3).toString('hex').toUpperCase();
        const newRoom: InternalRoom = {
          roomCode: code,
          language: lang,
          hostUserId: ws.user.id,
          status: 'waiting',
          currentQuestionIndex: 0,
          totalQuestions: questions.length,
          questions,
          participants: [
            {
              userId: ws.user.id,
              username: ws.user.username,
              displayName: ws.user.displayName,
              score: 0,
              answeredCount: 0,
              ready: true,
            },
          ],
          answeredInCurrentRound: new Set(),
          correctCounts: new Map(),
        };

        rooms.set(code, newRoom);
        ws.roomCode = code;
        ws.send(JSON.stringify({ type: 'room:state', room: sanitizeRoomForClient(newRoom) }));
        broadcastLobbyList();
        return;
      }

      if (msg.type === 'room:join') {
        const code = String(msg.roomCode ?? '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          ws.send(JSON.stringify({ type: 'error', message: `Комната ${code} не найдена` }));
          return;
        }
        if (room.status === 'finished') {
          ws.send(
            JSON.stringify({
              type: 'error',
              message: `Комната ${code} уже завершила тренировку`,
            })
          );
          return;
        }
        if (ws.roomCode && ws.roomCode !== code) {
          await removeParticipantFromRoom(ws.roomCode, ws.user.id);
        }
        if (!room.participants.some((p) => p.userId === ws.user!.id)) {
          room.participants.push({
            userId: ws.user.id,
            username: ws.user.username,
            displayName: ws.user.displayName,
            score: 0,
            answeredCount: 0,
            ready: true,
          });
        }
        ws.roomCode = code;
        broadcastToRoom(code, { type: 'room:state', room: sanitizeRoomForClient(room) });
        broadcastLobbyList();
        return;
      }

      if (msg.type === 'room:start' && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.hostUserId !== ws.user.id || room.status !== 'waiting') return;
        room.status = 'active';
        room.currentQuestionIndex = 0;
        room.answeredInCurrentRound.clear();
        room.correctCounts.clear();
        broadcastToRoom(room.roomCode, {
          type: 'room:state',
          room: sanitizeRoomForClient(room),
        });
        broadcastLobbyList();
        return;
      }

      if (msg.type === 'room:invite' && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        const targetUserId = Number(msg.targetUserId);
        if (
          !room ||
          room.status === 'finished' ||
          !Number.isInteger(targetUserId) ||
          targetUserId <= 0 ||
          targetUserId === ws.user.id
        ) {
          return;
        }

        // Приглашать в комнату можно только подтверждённого друга
        const relation = await socialRepository.findBetween(ws.user.id, targetUserId);
        if (!relation || relation.status !== 'accepted') {
          ws.send(
            JSON.stringify({
              type: 'error',
              message: 'Приглашать в совместную комнату можно только пользователей из списка друзей.',
            })
          );
          return;
        }

        sendToUser(targetUserId, {
          type: 'room:invite',
          roomCode: room.roomCode,
          fromUserId: ws.user.id,
          fromName: ws.user.displayName,
          language: room.language,
        });
        return;
      }

      if (msg.type === 'room:rematch' && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.hostUserId !== ws.user.id) return;
        const freshQuestions = await generateRoomQuestions(ws.user.id, room.language);
        if (freshQuestions.length === 0) {
          ws.send(
            JSON.stringify({
              type: 'error',
              message: 'Недостаточно слов для нового раунда.',
            })
          );
          return;
        }
        room.questions = freshQuestions;
        room.totalQuestions = freshQuestions.length;
        room.currentQuestionIndex = 0;
        room.status = 'active';
        room.answeredInCurrentRound.clear();
        room.correctCounts.clear();
        for (const p of room.participants) {
          p.score = 0;
          p.answeredCount = 0;
        }
        broadcastToRoom(room.roomCode, {
          type: 'room:state',
          room: sanitizeRoomForClient(room),
        });
        broadcastLobbyList();
        return;
      }

      if (msg.type === 'room:answer' && ws.roomCode) {
        const room = rooms.get(ws.roomCode);
        if (!room || room.status !== 'active') return;
        if (msg.questionIndex !== room.currentQuestionIndex) return;
        if (room.answeredInCurrentRound.has(ws.user.id)) return;

        const currentQ = room.questions[room.currentQuestionIndex];
        if (!currentQ) return;

        room.answeredInCurrentRound.add(ws.user.id);
        const participant = room.participants.find((p) => p.userId === ws.user!.id);
        const correct = isAnswerCorrect(String(msg.answer ?? ''), currentQ.correctAnswer);

        if (participant) {
          participant.answeredCount += 1;
          if (correct) {
            participant.score += 20;
            room.correctCounts.set(
              ws.user.id,
              (room.correctCounts.get(ws.user.id) ?? 0) + 1
            );
          }
        }

        // Если все участники ответили, переходим к следующему вопросу или завершаем сессию
        await advanceRoundOrFinish(room);

        broadcastToRoom(room.roomCode, {
          type: 'room:state',
          room: sanitizeRoomForClient(room),
        });
        return;
      }

      if (msg.type === 'room:leave' && ws.roomCode) {
        const code = ws.roomCode;
        ws.roomCode = undefined;
        await removeParticipantFromRoom(code, ws.user.id);
        broadcastLobbyList();
      }
    });

    ws.on('close', () => {
      if (ws.roomCode && ws.user) {
        const code = ws.roomCode;
        const uid = ws.user.id;
        void removeParticipantFromRoom(code, uid).then(() => broadcastLobbyList());
      }
    });
  });
}
