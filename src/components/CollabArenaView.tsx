import React, { useEffect, useRef, useState } from 'react';
import { Bell, Play, Plus, RotateCcw, Send, Trophy, Users, X } from 'lucide-react';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../shared/gamification';
import type { CollabRoomState, FriendRelation, LanguageCode, PublicUser } from '../shared/types';
import { apiClient, getMemoryToken } from '../services/apiClient';

interface CollabArenaViewProps {
  user: PublicUser;
  onRefreshUser: () => Promise<void>;
}

interface LobbyRoomSummary {
  roomCode: string;
  language: LanguageCode;
  status: string;
  participantsCount: number;
  hostName: string;
}

interface IncomingInvite {
  roomCode: string;
  fromUserId: number;
  fromName: string;
  language: LanguageCode;
}

export const CollabArenaView: React.FC<CollabArenaViewProps> = ({
  user,
  onRefreshUser,
}) => {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [lobbyRooms, setLobbyRooms] = useState<LobbyRoomSummary[]>([]);
  const [room, setRoom] = useState<CollabRoomState | null>(null);
  const [createLanguage, setCreateLanguage] = useState<LanguageCode>(user.targetLanguage);
  const [joinCode, setJoinCode] = useState('');
  const [answeredQuestionIdx, setAnsweredQuestionIdx] = useState<number | null>(null);
  const [friends, setFriends] = useState<FriendRelation[]>([]);
  const [invitedUserIds, setInvitedUserIds] = useState<number[]>([]);
  const [incomingInvite, setIncomingInvite] = useState<IncomingInvite | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    apiClient
      .getFriends()
      .then((res) => {
        setFriends(res.relations.filter((r) => r.status === 'accepted'));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setCreateLanguage(user.targetLanguage);
  }, [user.targetLanguage]);

  useEffect(() => {
    const token = getMemoryToken();
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = token
      ? `${protocol}//${window.location.host}/ws/collab?token=${encodeURIComponent(token)}`
      : `${protocol}//${window.location.host}/ws/collab`;
    const socket = new WebSocket(wsUrl);
    wsRef.current = socket;

    socket.onopen = () => {
      setConnected(true);
      setError(null);
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'lobby:list') {
          setLobbyRooms(msg.rooms ?? []);
        } else if (msg.type === 'room:state') {
          setRoom(msg.room);
          setIncomingInvite(null);
          if (msg.room?.status === 'finished') {
            void onRefreshUser();
          }
        } else if (msg.type === 'room:invite') {
          setIncomingInvite({
            roomCode: msg.roomCode,
            fromUserId: msg.fromUserId,
            fromName: msg.fromName,
            language: msg.language,
          });
        } else if (msg.type === 'error') {
          setError(msg.message || 'Ошибка комнаты');
        }
      } catch {
        // Игнорирование некорректного кадра
      }
    };

    socket.onclose = () => {
      setConnected(false);
    };

    return () => {
      socket.close();
      wsRef.current = null;
    };
  }, [onRefreshUser]);

  useEffect(() => {
    setAnsweredQuestionIdx(null);
  }, [room?.currentQuestionIndex, room?.status]);

  const sendWs = (payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  const handleCreateRoom = () => {
    setError(null);
    setInvitedUserIds([]);
    sendWs({ type: 'room:create', language: createLanguage });
  };

  const handleJoinRoom = (code: string) => {
    if (!code.trim()) return;
    setError(null);
    setIncomingInvite(null);
    sendWs({ type: 'room:join', roomCode: code.trim().toUpperCase() });
  };

  const handleInviteFriend = (friendUserId: number) => {
    sendWs({ type: 'room:invite', targetUserId: friendUserId });
    setInvitedUserIds((prev) => (prev.includes(friendUserId) ? prev : [...prev, friendUserId]));
  };

  const handleAnswer = (option: string) => {
    if (!room || answeredQuestionIdx === room.currentQuestionIndex) return;
    setAnsweredQuestionIdx(room.currentQuestionIndex);
    sendWs({
      type: 'room:answer',
      questionIndex: room.currentQuestionIndex,
      answer: option,
    });
  };

  const handleLeave = () => {
    sendWs({ type: 'room:leave' });
    setRoom(null);
    setInvitedUserIds([]);
    sendWs({ type: 'lobby:list' });
  };

  const currentQuestion =
    room && room.status === 'active' ? room.questions[room.currentQuestionIndex] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Игра в реальном времени ·{' '}
            <span className={connected ? 'text-[#3E6249] font-semibold' : 'text-[#8B6220] font-semibold'}>
              {connected ? 'в сети' : 'подключение...'}
            </span>
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Совместная игра
          </h1>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
        >
          {error}
        </div>
      )}

      {incomingInvite && !room && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#23425E]/35 bg-[#E8EEF3] px-5 py-4">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-[#23425E] shrink-0" />
            <div className="text-sm text-[#1E2023]">
              <strong>{incomingInvite.fromName}</strong> приглашает вас в комнату{' '}
              <span className="font-mono font-bold text-[#23425E]">{incomingInvite.roomCode}</span> (
              {getLanguageMeta(incomingInvite.language).nameRu})
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleJoinRoom(incomingInvite.roomCode)}
              className="rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
            >
              Присоединиться
            </button>
            <button
              type="button"
              aria-label="Скрыть приглашение"
              onClick={() => setIncomingInvite(null)}
              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] p-2 text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {!room ? (
        <div className="space-y-6">
          {/* Вводный баннер с ручной иллюстрацией */}
          <div className="washi-card grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden items-stretch">
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-[#B54636]">Онлайн-комнаты</span>
                <h2 className="mt-2 font-display text-xl font-bold text-[#1E2023]">
                  Создайте комнату или войдите по коду
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4D5259]">
                  Отправьте код комнаты друзьям и решайте один набор карточек на скорость.
                </p>
              </div>

              <div className="mt-7 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Язык совместной тренировки"
                    value={createLanguage}
                    onChange={(e) => setCreateLanguage(e.target.value as LanguageCode)}
                    className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nameRu} ({l.nativeName})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={handleCreateRoom}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4 stroke-[2.25]" />
                    Создать комнату
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleJoinRoom(joinCode);
                  }}
                  className="flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    aria-label="Код комнаты"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Код комнаты (A1B2C3)"
                    className="w-56 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 font-mono text-sm uppercase placeholder:normal-case text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!connected || !joinCode.trim()}
                    className="rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-4 py-2.5 text-sm font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-50 cursor-pointer"
                  >
                    Войти
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-6 p-3 bg-[#ECE5D8]/60 border-t lg:border-t-0 lg:border-l border-[#D8CFC0]">
              <div className="overflow-hidden rounded-xl h-full bg-[#F4EFE6]">
                {!bannerFailed ? (
                  <img
                    src="/src/assets/images/sketchbook_collab_study_1798049282806.jpg"
                    alt="Набросок тушью и акварелью: двое друзей за деревянным столом с тетрадями, карточками и чашками кофе"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerFailed(true)}
                    className="h-64 w-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center text-[#686258] lg:h-full">
                    <Users className="h-10 w-10" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Открытые комнаты */}
          <section className="washi-card rounded-2xl p-6">
            <h3 className="font-display text-base font-bold text-[#1E2023]">
              Открытые комнаты
            </h3>
            {lobbyRooms.length === 0 ? (
              <p className="mt-3 text-sm text-[#686258]">
                Сейчас нет открытых комнат. Создайте свою выше и отправьте код другу.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E5DDD0]">
                {lobbyRooms.map((item) => (
                  <div key={item.roomCode} className="flex items-center justify-between py-3.5">
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#1E2023]">
                        Комната {item.roomCode}
                      </div>
                      <div className="text-xs text-[#686258]">
                        Организатор: {item.hostName} · {getLanguageMeta(item.language).nameRu} ·
                        Участников: {item.participantsCount}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinRoom(item.roomCode)}
                      className="rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                    >
                      Присоединиться
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Активная комната */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 washi-card rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
              <div>
                <span className="text-xs text-[#686258]">
                  Комната · {getLanguageMeta(room.language).nameRu}
                </span>
                <h2 className="font-mono text-xl font-bold text-[#23425E]">{room.roomCode}</h2>
              </div>
              <button
                type="button"
                onClick={handleLeave}
                className="rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-3.5 py-2 text-xs font-semibold text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
              >
                Выйти из комнаты
              </button>
            </div>

            {room.status === 'waiting' && (
              <div className="py-8 space-y-6">
                <div className="text-center space-y-3">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#23425E]/25 bg-[#E8EEF3] text-[#23425E]">
                    <Users className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#1E2023]">
                    Ждём игроков
                  </h3>
                  <p className="mx-auto max-w-md text-sm text-[#4D5259]">
                    Передайте код{' '}
                    <span className="font-mono font-bold text-[#23425E]">{room.roomCode}</span> другу
                    или отправьте прямое приглашение ниже.
                  </p>
                  {room.hostUserId === user.id && (
                    <button
                      type="button"
                      onClick={() => sendWs({ type: 'room:start' })}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                    >
                      <Play className="h-4 w-4" />
                      Запустить ({room.totalQuestions} вопр.)
                    </button>
                  )}
                </div>

                {friends.length > 0 && (
                  <div className="rounded-2xl border border-[#D8CFC0] bg-[#F0EBE0] p-4">
                    <div className="mb-3 text-xs font-semibold text-[#4D5259]">
                      Пригласить друзей в комнату
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {friends.map((fr) => {
                        const alreadyInRoom = room.participants.some((p) => p.userId === fr.userId);
                        const sent = invitedUserIds.includes(fr.userId);
                        return (
                          <div
                            key={fr.friendshipId}
                            className="flex items-center justify-between rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3.5 py-2.5"
                          >
                            <div className="min-w-0 pr-2">
                              <div className="truncate text-sm font-semibold text-[#1E2023]">
                                {fr.displayName}
                              </div>
                              <div className="text-xs text-[#686258]">@{fr.username}</div>
                            </div>
                            {alreadyInRoom ? (
                              <span className="text-xs font-semibold text-[#3E6249]">В комнате</span>
                            ) : sent ? (
                              <span className="text-xs font-medium text-[#686258]">Отправлено</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleInviteFriend(fr.userId)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#23425E]/35 bg-[#E8EEF3] px-2.5 py-1 text-xs font-semibold text-[#23425E] hover:bg-[#23425E] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                              >
                                <Send className="h-3 w-3" />
                                Позвать
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {room.status === 'active' && currentQuestion && (
              <div className="mt-6 space-y-6">
                <div className="flex items-center justify-between text-xs font-mono text-[#686258] tabular-nums">
                  <span>
                    Вопрос {room.currentQuestionIndex + 1} / {room.totalQuestions}
                  </span>
                  <span>{currentQuestion.hint}</span>
                </div>

                <div className="py-5 text-center">
                  <div className="font-display text-3xl font-bold text-[#1E2023]">
                    {currentQuestion.term}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {currentQuestion.options.map((opt) => {
                    const locked = answeredQuestionIdx === room.currentQuestionIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={locked}
                        onClick={() => handleAnswer(opt)}
                        className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-4 py-3.5 text-left text-sm font-medium text-[#1E2023] hover:border-[#23425E] hover:bg-[#F0EBE0] disabled:opacity-50 transition-all cursor-pointer"
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answeredQuestionIdx === room.currentQuestionIndex && (
                  <p className="text-center text-xs text-[#686258]">
                    Ответ принят. Ждём остальных игроков...
                  </p>
                )}
              </div>
            )}

            {room.status === 'finished' && (
              <div className="py-10 text-center space-y-4">
                <Trophy className="mx-auto h-10 w-10 text-[#B54636]" />
                <h3 className="font-display text-xl font-bold text-[#1E2023]">
                  Игра завершена
                </h3>
                <p className="text-sm text-[#4D5259]">
                  Очки уже добавлены в ваш профиль.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {room.hostUserId === user.id && (
                    <button
                      type="button"
                      onClick={() => sendWs({ type: 'room:rematch' })}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Сыграть реванш
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLeave}
                    className="rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-5 py-2.5 text-sm font-semibold text-[#1E2023] hover:border-[#23425E] cursor-pointer"
                  >
                    К списку комнат
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Таблица участников */}
          <aside className="lg:col-span-4 washi-card rounded-2xl p-6">
            <h3 className="font-display text-base font-bold text-[#1E2023]">
              Игроки
            </h3>
            <div className="mt-4 divide-y divide-[#E5DDD0]">
              {[...room.participants]
                .sort((a, b) => b.score - a.score)
                .map((p) => (
                  <div key={p.userId} className="flex items-center justify-between py-3">
                    <div>
                      <div className="text-sm font-semibold text-[#1E2023]">
                        {p.displayName} {p.userId === user.id ? '(Вы)' : ''}
                      </div>
                      <div className="text-xs text-[#686258]">
                        @{p.username} · Ответов: {p.answeredCount}
                      </div>
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#23425E] tabular-nums">
                      {p.score} XP
                    </div>
                  </div>
                ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
