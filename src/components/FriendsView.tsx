import React, { useEffect, useState } from 'react';
import { Check, Search, UserMinus, UserPlus, X } from 'lucide-react';
import { getLanguageMeta } from '../shared/gamification';
import type { FriendRelation, PublicUser } from '../shared/types';
import { apiClient } from '../services/apiClient';

interface FriendsViewProps {
  onNavigate: (path: string) => void;
}

export const FriendsView: React.FC<FriendsViewProps> = ({ onNavigate }) => {
  const [relations, setRelations] = useState<FriendRelation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadFriends = async () => {
    setLoading(true);
    try {
      const res = await apiClient.getFriends();
      setRelations(res.relations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки списка друзей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadFriends();
    void handleSearch('');
  }, []);

  const handleSearch = async (queryText: string) => {
    setSearching(true);
    try {
      const res = await apiClient.searchUsers(queryText);
      setSearchResults(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка поиска пользователей');
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (targetUser: PublicUser) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.sendFriendRequest(targetUser.id);
      setNotice(`Заявка в друзья отправлена пользователю ${targetUser.displayName}.`);
      await loadFriends();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заявку');
    }
  };

  const handleRespond = async (friendshipId: number, accept: boolean) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.respondFriendRequest(friendshipId, accept);
      setNotice(accept ? 'Заявка в друзья принята.' : 'Заявка отклонена.');
      await loadFriends();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обработки заявки');
    }
  };

  const handleRemove = async (friendshipId: number) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.removeFriend(friendshipId);
      setNotice('Связь удалена.');
      await loadFriends();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const incoming = relations.filter((r) => r.direction === 'incoming');
  const outgoing = relations.filter((r) => r.direction === 'outgoing');
  const friends = relations.filter((r) => r.direction === 'connected');

  const relatedUserIds = new Set(relations.map((r) => r.userId));

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Друзей: {friends.length} · Заявки: {incoming.length}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Друзья
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/collab')}
          className="rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Играть вместе
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
        >
          {notice}
        </div>
      )}

      {/* Входящие заявки */}
      {incoming.length > 0 && (
        <section className="washi-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-[#1E2023]">
            Входящие заявки в друзья
          </h2>
          <div className="mt-4 divide-y divide-[#E5DDD0]">
            {incoming.map((req) => (
              <div key={req.friendshipId} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-semibold text-[#1E2023]">{req.displayName}</div>
                  <div className="text-xs text-[#686258]">
                    @{req.username} · {getLanguageMeta(req.targetLanguage).nameRu} ·{' '}
                    <span className="font-mono tabular-nums text-[#23425E]">{req.xp} XP</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRespond(req.friendshipId, true)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#23425E] px-3 py-1.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Принять
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRespond(req.friendshipId, false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-3 py-1.5 text-xs font-medium text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Отклонить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Мои друзья */}
        <section className="lg:col-span-6 washi-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-[#1E2023]">Мои друзья</h2>
          {loading ? (
            <p className="mt-4 text-sm text-[#686258]">Загрузка...</p>
          ) : friends.length === 0 ? (
            <p className="mt-4 text-sm text-[#686258]">
              Список друзей пока пуст. Найдите участников справа и отправьте заявку.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5DDD0]">
              {friends.map((friend) => (
                <div key={friend.friendshipId} className="flex items-center justify-between py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[#1E2023]">{friend.displayName}</div>
                    <div className="text-xs text-[#686258]">
                      @{friend.username} · {getLanguageMeta(friend.targetLanguage).nameRu} ·{' '}
                      <span className="font-mono tabular-nums text-[#4D5259]">
                        {friend.xp} XP · серия {friend.streakDays} дн.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Удалить из друзей ${friend.displayName}`}
                    onClick={() => void handleRemove(friend.friendshipId)}
                    className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-2 text-[#4D5259] hover:border-[#B54636]/40 hover:bg-[#B54636]/8 hover:text-[#B54636] transition-colors cursor-pointer"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {outgoing.length > 0 && (
            <div className="mt-6 border-t border-[#E5DDD0] pt-4">
              <h3 className="text-xs font-semibold text-[#686258]">Исходящие заявки</h3>
              <div className="mt-2.5 space-y-2">
                {outgoing.map((out) => (
                  <div
                    key={out.friendshipId}
                    className="flex items-center justify-between text-xs text-[#4D5259]"
                  >
                    <span>
                      {out.displayName} (@{out.username})
                    </span>
                    <span className="text-[#8B6220] font-medium">Ожидает подтверждения</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Поиск пользователей */}
        <section className="lg:col-span-6 washi-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-[#1E2023]">
            Поиск друзей
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSearch(searchQuery);
            }}
            className="mt-4 flex gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8E867A]" />
              <input
                type="search"
                aria-label="Поиск пользователей по имени или логину"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Имя или логин..."
                className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-4 py-2 text-sm font-semibold text-[#1E2023] hover:border-[#23425E] cursor-pointer"
            >
              Найти
            </button>
          </form>

          <div className="mt-5 divide-y divide-[#E5DDD0]">
            {searchResults.length === 0 ? (
              <p className="py-4 text-sm text-[#686258]">Пользователи не найдены.</p>
            ) : (
              searchResults.map((peer) => {
                const alreadyLinked = relatedUserIds.has(peer.id);
                return (
                  <div key={peer.id} className="flex items-center justify-between py-3">
                    <div>
                      <div className="text-sm font-semibold text-[#1E2023]">{peer.displayName}</div>
                      <div className="text-xs text-[#686258]">
                        @{peer.username} · {getLanguageMeta(peer.targetLanguage).nameRu} ·{' '}
                        <span className="font-mono tabular-nums text-[#4D5259]">{peer.xp} XP</span>
                      </div>
                    </div>
                    {alreadyLinked ? (
                      <span className="text-xs font-medium text-[#686258]">Добавлен</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleSendRequest(peer)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#23425E]/35 bg-[#E8EEF3] px-3 py-1.5 text-xs font-semibold text-[#23425E] hover:bg-[#23425E] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Добавить
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
