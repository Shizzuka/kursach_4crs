import React from 'react';
import { Ban, CheckCircle2, Eye, Search, Shield, Trash2, Users } from 'lucide-react';
import { getLanguageMeta } from '../../shared/gamification';
import type { AdminDashboardStats } from '../../shared/types';

type AdminUserRow = AdminDashboardStats['users'][number];

interface AdminUsersTableProps {
  users: AdminUserRow[];
  totalUsersCount: number;
  currentUserId: number;
  userQuery: string;
  onChangeUserQuery: (q: string) => void;
  confirmDeleteId: number | null;
  onSetConfirmDeleteId: (id: number | null) => void;
  onInspectUser: (userId: number) => void;
  onToggleRole: (userId: number, currentRole: 'user' | 'admin') => void;
  onToggleBlock: (userId: number, isBlocked: boolean) => void;
  onDeleteUser: (userId: number) => void;
}

export const AdminUsersTable: React.FC<AdminUsersTableProps> = ({
  users,
  totalUsersCount,
  currentUserId,
  userQuery,
  onChangeUserQuery,
  confirmDeleteId,
  onSetConfirmDeleteId,
  onInspectUser,
  onToggleRole,
  onToggleBlock,
  onDeleteUser,
}) => (
  <section className="washi-card rounded-2xl overflow-hidden">
    <div className="border-b border-[#D8CFC0] px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <h2 className="font-display text-base font-bold text-[#1E2023] flex items-center gap-2">
          <Users className="h-4 w-4 text-[#23425E]" />
          Управление пользователями
        </h2>
        <span className="font-mono text-xs text-[#686258] tabular-nums">
          ({users.length} из {totalUsersCount})
        </span>
      </div>

      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8E867A]" />
        <input
          type="search"
          aria-label="Фильтр пользователей"
          value={userQuery}
          onChange={(e) => onChangeUserQuery(e.target.value)}
          placeholder="Поиск по логину, имени или email..."
          className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
        />
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#D8CFC0] bg-[#EEE8DC]/75 text-xs font-semibold text-[#4D5259]">
          <tr>
            <th className="px-5 py-3">Пользователь</th>
            <th className="px-5 py-3">Роль</th>
            <th className="px-5 py-3">Язык</th>
            <th className="px-5 py-3 text-right">Слова</th>
            <th className="px-5 py-3 text-right">Сессии</th>
            <th className="px-5 py-3 text-right">Точность</th>
            <th className="px-5 py-3 text-right">XP</th>
            <th className="px-5 py-3">Статус</th>
            <th className="px-5 py-3 text-right">Действия</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5DDD0]">
          {users.map((u) => {
            const isSelf = u.id === currentUserId;
            return (
              <tr key={u.id} className="hover:bg-[#F0EBE0]/60 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="font-semibold text-[#1E2023]">{u.displayName}</div>
                  <div className="text-xs text-[#686258]">
                    @{u.username} · {u.email}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs font-medium text-[#2C3137]">
                  {u.role === 'admin' ? 'Администратор' : 'Пользователь'}
                </td>
                <td className="px-5 py-3.5 text-xs text-[#4D5259]">
                  {getLanguageMeta(u.targetLanguage).nameRu}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#2C3137]">
                  {u.wordsCount}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#2C3137]">
                  {u.sessionsCount}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#1E2023]">
                  {u.avgAccuracy}%
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#23425E] tabular-nums">
                  {u.xp}
                </td>
                <td className="px-5 py-3.5 text-xs">
                  {u.isBlocked ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#B54636]">
                      <Ban className="h-3.5 w-3.5" />
                      Заблокирован
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#3E6249]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Активен
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {isSelf ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        title="Детальная статистика"
                        aria-label={`Подробнее о ${u.username}`}
                        onClick={() => onInspectUser(u.id)}
                        className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:text-[#23425E] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs text-[#686258]">Текущий</span>
                    </div>
                  ) : confirmDeleteId === u.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteUser(u.id)}
                        className="rounded-lg bg-[#B54636] px-2.5 py-1 text-xs font-semibold text-[#FAF7F0] hover:bg-[#99382B] cursor-pointer"
                      >
                        Подтвердить
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetConfirmDeleteId(null)}
                        className="rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-2.5 py-1 text-xs text-[#4D5259] cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Детальная статистика"
                        aria-label={`Подробнее о ${u.username}`}
                        onClick={() => onInspectUser(u.id)}
                        className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:text-[#23425E] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Сменить роль"
                        aria-label={`Сменить роль ${u.username}`}
                        onClick={() => onToggleRole(u.id, u.role)}
                        className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
                      >
                        <Shield className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={u.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                        aria-label={`${u.isBlocked ? 'Разблокировать' : 'Заблокировать'} ${u.username}`}
                        onClick={() => onToggleBlock(u.id, u.isBlocked)}
                        className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:border-[#8B6220]/45 hover:text-[#8B6220] cursor-pointer"
                      >
                        <Ban className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Удалить пользователя"
                        aria-label={`Удалить ${u.username}`}
                        onClick={() => onSetConfirmDeleteId(u.id)}
                        className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:border-[#B54636]/45 hover:text-[#B54636] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </section>
);
