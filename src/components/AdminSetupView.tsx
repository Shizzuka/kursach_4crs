import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import type { PublicUser } from '../shared/types';
import { apiClient, setMemoryToken } from '../services/apiClient';

interface AdminSetupViewProps {
  onAuthenticated: (user: PublicUser) => void;
  onBackToLogin: () => void;
}

/**
 * Служебная форма первичной инициализации администратора,
 * доступная только при прямом переходе на /admin до создания первого администратора.
 */
export const AdminSetupView: React.FC<AdminSetupViewProps> = ({
  onAuthenticated,
  onBackToLogin,
}) => {
  const [username, setUsername] = useState('admin');
  const [email, setEmail] = useState('admin@lexiforge.local');
  const [displayName, setDisplayName] = useState('Администратор системы');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.bootstrapAdmin({
        username,
        email,
        password,
        displayName,
      });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания администратора');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-[#1E2023]">
      <div className="washi-card w-full max-w-md rounded-xl p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#23425E]/20 bg-[#23425E]/10 text-[#23425E]">
            <Shield className="h-5 w-5" />
          </span>
          <h1 className="font-display text-xl font-semibold leading-snug text-[#1E2023]">
            Настройка администратора
          </h1>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#4D5259]">
          Администратор ещё не создан. Заполните данные ниже, чтобы открыть панель управления.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#B54636]/30 bg-[#B54636]/10 px-4 py-3 text-sm text-[#8E3224]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="adm-user" className="block text-xs font-medium text-[#4D5259]">
              Логин
            </label>
            <input
              id="adm-user"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
            />
          </div>
          <div>
            <label htmlFor="adm-email" className="block text-xs font-medium text-[#4D5259]">
              Email
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
            />
          </div>
          <div>
            <label htmlFor="adm-name" className="block text-xs font-medium text-[#4D5259]">
              Имя
            </label>
            <input
              id="adm-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
            />
          </div>
          <div>
            <label htmlFor="adm-pass" className="block text-xs font-medium text-[#4D5259]">
              Пароль (от 6 символов)
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Создание...' : 'Создать администратора'}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToLogin}
          className="mt-5 w-full text-center text-xs font-medium text-[#686258] hover:text-[#1E2023] transition-colors cursor-pointer"
        >
          Вернуться на страницу входа
        </button>
      </div>
    </div>
  );
};
