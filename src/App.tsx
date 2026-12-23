import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Flame,
  Gamepad2,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  calculateLevelInfo,
  SUPPORTED_LANGUAGES,
} from './shared/gamification';
import type {
  CuratedCatalogItem,
  DictionaryEntry,
  LanguageCode,
  PublicUser,
  UserStatistics,
} from './shared/types';
import { apiClient, setMemoryToken } from './services/apiClient';
import { AdminSetupView } from './components/AdminSetupView';
import { AdminView } from './components/AdminView';
import { AiTutorView } from './components/AiTutorView';
import { CollabArenaView } from './components/CollabArenaView';
import { DashboardView } from './components/DashboardView';
import { DictionaryView } from './components/DictionaryView';
import { FriendsView } from './components/FriendsView';
import { GuestLanding } from './components/GuestLanding';
import { PracticeArena } from './components/PracticeArena';
import { ProfileView } from './components/ProfileView';

type AppRoute =
  | '/'
  | '/login'
  | '/register'
  | '/dictionary'
  | '/practice'
  | '/ai-tutor'
  | '/collab'
  | '/friends'
  | '/profile'
  | '/admin';

function normalizeRoute(pathname: string): AppRoute {
  const valid: AppRoute[] = [
    '/',
    '/login',
    '/register',
    '/dictionary',
    '/practice',
    '/ai-tutor',
    '/collab',
    '/friends',
    '/profile',
    '/admin',
  ];
  return valid.includes(pathname as AppRoute) ? (pathname as AppRoute) : '/';
}

const ROUTE_META: Record<AppRoute, { group: string; title: string }> = {
  '/': { group: 'Обучение', title: 'Обзор' },
  '/dictionary': { group: 'Обучение', title: 'Словарь' },
  '/practice': { group: 'Обучение', title: 'Тренировки' },
  '/ai-tutor': { group: 'Обучение', title: 'Чат с ИИ' },
  '/collab': { group: 'Общение', title: 'Совместная игра' },
  '/friends': { group: 'Общение', title: 'Друзья' },
  '/profile': { group: 'Аккаунт', title: 'Профиль' },
  '/admin': { group: 'Управление', title: 'Админ-панель' },
  '/login': { group: 'Вход', title: 'Вход' },
  '/register': { group: 'Регистрация', title: 'Регистрация' },
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname)
  );
  const [user, setUser] = useState<PublicUser | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);

  const [stats, setStats] = useState<UserStatistics | null>(null);
  const [dictionary, setDictionary] = useState<DictionaryEntry[]>([]);
  const [catalog, setCatalog] = useState<CuratedCatalogItem[]>([]);
  const [practiceDeck, setPracticeDeck] = useState<DictionaryEntry[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useCallback((path: string) => {
    const next = normalizeRoute(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    setMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadWorkspaceData = useCallback(async (activeUser: PublicUser) => {
    const [statsRes, dictRes, catRes, deckRes] = await Promise.all([
      apiClient.getStats(),
      apiClient.getDictionary(activeUser.targetLanguage),
      apiClient.getCatalog(activeUser.targetLanguage),
      apiClient.getPracticeDeck(activeUser.targetLanguage),
    ]);
    setStats(statsRes.stats);
    setDictionary(dictRes.entries);
    setCatalog(catRes.items);
    setPracticeDeck(deckRes.entries);
  }, []);

  const refreshAll = useCallback(async () => {
    const meRes = await apiClient.me();
    if (meRes.token) {
      setMemoryToken(meRes.token);
    }
    if (meRes.user) {
      setUser(meRes.user);
      await loadWorkspaceData(meRes.user);
    }
  }, [loadWorkspaceData]);

  useEffect(() => {
    const init = async () => {
      try {
        const [meRes, bootRes] = await Promise.all([
          apiClient.me(),
          apiClient.getBootstrapStatus(),
        ]);
        setNeedsAdminSetup(bootRes.needsAdminSetup);
        if (meRes.token) {
          setMemoryToken(meRes.token);
        }
        if (meRes.user) {
          setUser(meRes.user);
          await loadWorkspaceData(meRes.user);
        }
      } catch {
        // Гостевой режим
      } finally {
        setBootstrapping(false);
      }
    };
    void init();
  }, [loadWorkspaceData]);

  const handleAuthenticated = async (authedUser: PublicUser) => {
    setUser(authedUser);
    const bootRes = await apiClient.getBootstrapStatus().catch(() => ({ needsAdminSetup: false }));
    setNeedsAdminSetup(bootRes.needsAdminSetup);
    await loadWorkspaceData(authedUser);
    if (route === '/login' || route === '/register') {
      navigate('/');
    }
  };

  const handleLogout = async () => {
    await apiClient.logout().catch(() => undefined);
    setMemoryToken(null);
    setUser(null);
    setStats(null);
    setDictionary([]);
    navigate('/login');
  };

  const handleSwitchLanguage = async (lang: LanguageCode) => {
    const res = await apiClient.switchLanguage(lang);
    await loadWorkspaceData(res.user);
    setUser(res.user);
  };

  if (bootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[#686258]">
        Загрузка...
      </div>
    );
  }

  // Гостевые маршруты
  if (!user) {
    if (route === '/admin' && needsAdminSetup) {
      return (
        <AdminSetupView
          onAuthenticated={handleAuthenticated}
          onBackToLogin={() => navigate('/login')}
        />
      );
    }
    const initialMode = route === '/register' ? 'register' : 'login';
    return (
      <GuestLanding
        initialMode={initialMode}
        onAuthenticated={handleAuthenticated}
        onNavigateRoute={navigate}
      />
    );
  }

  const levelInfo = calculateLevelInfo(user.xp);
  const initials = user.displayName
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const learningNav: Array<{ path: AppRoute; label: string; icon: React.ReactNode }> = [
    { path: '/', label: 'Обзор', icon: <BarChart3 className="h-4 w-4 shrink-0" /> },
    { path: '/dictionary', label: 'Словарь', icon: <BookOpen className="h-4 w-4 shrink-0" /> },
    { path: '/practice', label: 'Тренировки', icon: <Gamepad2 className="h-4 w-4 shrink-0" /> },
    { path: '/ai-tutor', label: 'Чат с ИИ', icon: <MessageSquare className="h-4 w-4 shrink-0" /> },
  ];

  const socialNav: Array<{ path: AppRoute; label: string; icon: React.ReactNode }> = [
    { path: '/collab', label: 'Совместная игра', icon: <Users className="h-4 w-4 shrink-0" /> },
    { path: '/friends', label: 'Друзья', icon: <UserCheck className="h-4 w-4 shrink-0" /> },
    { path: '/profile', label: 'Профиль', icon: <UserCog className="h-4 w-4 shrink-0" /> },
  ];

  const allNav = [
    ...learningNav,
    ...socialNav,
    ...(user.role === 'admin'
      ? [{ path: '/admin' as AppRoute, label: 'Админ-панель', icon: <Shield className="h-4 w-4 shrink-0" /> }]
      : []),
  ];

  const currentMeta = ROUTE_META[route] ?? ROUTE_META['/'];

  return (
    <div className="min-h-screen text-[#1E2023] flex">
      {/* Левая боковая панель в оттенке старой бумаги */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#D2C7B4] bg-[#ECE5D8]/90 backdrop-blur-sm lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#D2C7B4] px-5">
          <span className="hanko-seal flex h-7 w-7 shrink-0 items-center justify-center rounded-sm font-display text-xs font-bold">
            記
          </span>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#1E2023] whitespace-nowrap"
          >
            LexiForge
          </a>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-6" aria-label="Основная навигация">
          <div>
            <div className="px-3 pb-2 text-[11px] font-semibold text-[#686258]">
              Обучение
            </div>
            <div className="space-y-1">
              {learningNav.map((item) => {
                const active = route === item.path;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#23425E] text-[#FAF7F0] shadow-sm'
                        : 'text-[#4D5259] hover:bg-[#E2D9C8] hover:text-[#1E2023]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <div className="px-3 pb-2 text-[11px] font-semibold text-[#686258]">
              Общение и профиль
            </div>
            <div className="space-y-1">
              {socialNav.map((item) => {
                const active = route === item.path;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#23425E] text-[#FAF7F0] shadow-sm'
                        : 'text-[#4D5259] hover:bg-[#E2D9C8] hover:text-[#1E2023]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {user.role === 'admin' && (
            <div>
              <div className="px-3 pb-2 text-[11px] font-semibold text-[#686258]">
                Управление
              </div>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  route === '/admin'
                    ? 'bg-[#23425E] text-[#FAF7F0] shadow-sm'
                    : 'text-[#4D5259] hover:bg-[#E2D9C8] hover:text-[#1E2023]'
                }`}
              >
                <Shield className="h-4 w-4 shrink-0" />
                <span>Админ-панель</span>
              </a>
            </div>
          )}
        </nav>

        {/* Карточка профиля внизу сайдбара */}
        <div className="border-t border-[#D2C7B4] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C5B9A6] bg-[#FAF7F0] font-display text-xs font-bold text-[#23425E]">
              {initials || 'LF'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[#1E2023]">
                {user.displayName}
              </div>
              <div className="truncate text-xs text-[#686258]">
                Ур. {levelInfo.level} · <span className="font-mono tabular-nums">{user.xp} XP</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Выйти из аккаунта"
              aria-label="Выйти из аккаунта"
              className="rounded-lg p-1.5 text-[#686258] hover:bg-[#E2D9C8] hover:text-[#1E2023] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8CFC0]">
            <div
              className="h-full rounded-full bg-[#23425E] transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Основная область */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Чистый полупрозрачный Top Bar */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-[#D8CFC0] bg-[#F4EFE6]/85 backdrop-blur-md px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Открыть меню"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] p-2 text-[#1E2023] lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#686258]">{currentMeta.group}</span>
              <span className="hidden sm:inline text-[#B5A894]">/</span>
              <span className="font-semibold text-[#1E2023] truncate">{currentMeta.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#4D5259]">
              <Flame className="h-3.5 w-3.5 text-[#B54636]" />
              <span className="font-mono font-semibold tabular-nums text-[#1E2023]">
                {user.streakDays} дн.
              </span>
              <span className="text-[#C5B9A6]">·</span>
              <span className="font-mono font-semibold tabular-nums text-[#23425E]">
                {user.xp} XP
              </span>
            </div>

            <label htmlFor="topbar-lang-select" className="sr-only">
              Активный изучаемый язык
            </label>
            <select
              id="topbar-lang-select"
              value={user.targetLanguage}
              onChange={(e) => void handleSwitchLanguage(e.target.value as LanguageCode)}
              className="rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] hover:border-[#23425E]/50 focus:border-[#23425E] focus:outline-none transition-colors cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nameRu} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Мобильное меню */}
        {mobileMenuOpen && (
          <div className="border-b border-[#D2C7B4] bg-[#ECE5D8] px-4 py-3 lg:hidden space-y-1">
            {allNav.map((item) => {
              const active = route === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active ? 'bg-[#23425E] text-[#FAF7F0]' : 'text-[#4D5259]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-2 rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2.5 text-sm font-medium text-[#4D5259]"
            >
              <LogOut className="h-4 w-4" />
              Выйти
            </button>
          </div>
        )}

        {/* Контент активного маршрута */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
          {route === '/' && (
            <DashboardView
              user={user}
              stats={stats}
              dueWords={practiceDeck}
              onNavigate={navigate}
            />
          )}

          {route === '/dictionary' && (
            <DictionaryView
              activeLanguage={user.targetLanguage}
              entries={dictionary}
              catalog={catalog}
              onRefresh={refreshAll}
              onSwitchLanguage={handleSwitchLanguage}
            />
          )}

          {route === '/practice' && (
            <PracticeArena
              activeLanguage={user.targetLanguage}
              deck={practiceDeck}
              onCompleted={refreshAll}
              onNavigate={navigate}
            />
          )}

          {route === '/ai-tutor' && (
            <AiTutorView
              activeLanguage={user.targetLanguage}
              dictionarySample={dictionary}
            />
          )}

          {route === '/collab' && (
            <CollabArenaView user={user} onRefreshUser={refreshAll} />
          )}

          {route === '/friends' && <FriendsView onNavigate={navigate} />}

          {route === '/profile' && (
            <ProfileView
              user={user}
              onUserUpdated={(updated) => {
                setUser(updated);
                void loadWorkspaceData(updated);
              }}
            />
          )}

          {route === '/admin' &&
            (user.role === 'admin' ? (
              <AdminView currentUser={user} />
            ) : (
              <div className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/10 p-6 text-sm text-[#8E3224]">
                Доступ запрещён: раздел предназначен только для администраторов.
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}
