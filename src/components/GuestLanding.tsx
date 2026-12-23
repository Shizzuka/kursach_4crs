import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Layers,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Users,
  Volume2,
} from 'lucide-react';
import {
  calculateSm2Review,
  SUPPORTED_LANGUAGES,
} from '../shared/gamification';
import type { LanguageCode, PublicUser } from '../shared/types';
import { apiClient, setMemoryToken } from '../services/apiClient';
import { canSpeak, speakTerm } from '../utils/speech';

interface GuestLandingProps {
  initialMode?: 'login' | 'register';
  onAuthenticated: (user: PublicUser) => void;
  onNavigateRoute: (path: string) => void;
}

interface PreviewCard {
  id: string;
  language: LanguageCode;
  kind: 'word' | 'grammar';
  level: string;
  term: string;
  transcription: string;
  translation: string;
  example: string;
  exampleTranslation: string;
  note: string;
}

const PREVIEW_DECK: Record<LanguageCode, PreviewCard[]> = {
  en: [
    {
      id: 'en-1',
      language: 'en',
      kind: 'word',
      level: 'B2',
      term: 'Resilient',
      transcription: '[rɪˈzɪl.jənt]',
      translation: 'устойчивый, способный быстро восстанавливаться',
      example: 'She stayed resilient even after a difficult week.',
      exampleTranslation: 'Она сохраняла стойкость даже после тяжёлой недели.',
      note: 'Прилагательное — часто встречается в книгах, статьях и живой речи.',
    },
    {
      id: 'en-2',
      language: 'en',
      kind: 'grammar',
      level: 'B1',
      term: 'If I were you, I would start early',
      transcription: 'Second Conditional',
      translation: 'На твоём месте я бы начал пораньше',
      example: 'If I were you, I would review the cards before the exam.',
      exampleTranslation: 'На твоём месте я бы повторил карточки перед экзаменом.',
      note: 'Условное предложение второго типа: совет в настоящем или будущем.',
    },
  ],
  de: [
    {
      id: 'de-1',
      language: 'de',
      kind: 'word',
      level: 'B1',
      term: 'Nachhaltig',
      transcription: '[ˈnaːxˌhaltɪç]',
      translation: 'устойчивый, долговременный',
      example: 'Tägliches Lernen führt zu nachhaltigem Erfolg.',
      exampleTranslation: 'Ежедневное обучение ведёт к устойчивому успеху.',
      note: 'Прилагательное / наречие; популярно в научном и экологическом контексте.',
    },
    {
      id: 'de-2',
      language: 'de',
      kind: 'grammar',
      level: 'B1',
      term: 'Obwohl es regnet, gehen wir spazieren',
      transcription: 'Nebensatz mit obwohl',
      translation: 'Хотя идёт дождь, мы идём гулять',
      example: 'Obwohl der Text schwer ist, verstehe ich den Sinn.',
      exampleTranslation: 'Хотя текст сложный, я понимаю смысл.',
      note: 'В придаточном предложении с союзом obwohl сказуемое уходит в конец.',
    },
  ],
  es: [
    {
      id: 'es-1',
      language: 'es',
      kind: 'word',
      level: 'B1',
      term: 'Imprescindible',
      transcription: '[im.pɾes.θinˈdi.βle]',
      translation: 'незаменимый, крайне необходимый',
      example: 'La práctica constante es imprescindible para hablar bien.',
      exampleTranslation: 'Постоянная практика необходима, чтобы хорошо говорить.',
      note: 'Неизменяемое по роду прилагательное (el/la imprescindible).',
    },
    {
      id: 'es-2',
      language: 'es',
      kind: 'grammar',
      level: 'B2',
      term: 'Espero que tengas tiempo hoy',
      transcription: 'Subjuntivo presente',
      translation: 'Надеюсь, у тебя сегодня есть время',
      example: 'Espero que practiques estas palabras esta noche.',
      exampleTranslation: 'Надеюсь, ты потренируешь эти слова сегодня вечером.',
      note: 'После глаголов надежды и желания с que используется сослагательное наклонение.',
    },
  ],
  fr: [
    {
      id: 'fr-1',
      language: 'fr',
      kind: 'word',
      level: 'B1',
      term: 'Éphémère',
      transcription: '[e.fe.mɛʁ]',
      translation: 'мимолётный, недолговечный',
      example: 'La beauté des cerisiers en fleurs est éphémère.',
      exampleTranslation: 'Красота цветущей сакуры мимолётна.',
      note: 'Прилагательное общего рода: одинаково в мужском и женском роде.',
    },
    {
      id: 'fr-2',
      language: 'fr',
      kind: 'grammar',
      level: 'A2',
      term: 'Je viens de terminer le cours',
      transcription: 'Passé récent',
      translation: 'Я только что закончил занятие',
      example: 'Nous venons de répéter vingt nouvelles cartes.',
      exampleTranslation: 'Мы только что повторили двадцать новых карточек.',
      note: 'Ближайшее прошедшее время: venir (в настоящем) + de + инфинитив.',
    },
  ],
  ja: [
    {
      id: 'ja-1',
      language: 'ja',
      kind: 'word',
      level: 'N4',
      term: '習慣',
      transcription: 'しゅうかん · shūkan',
      translation: 'привычка, установившийся порядок',
      example: '毎日の復習は良い習慣です。',
      exampleTranslation: 'Ежедневное повторение — хорошая привычка.',
      note: 'Существительное; часто сочетается с する (войти в привычку).',
    },
    {
      id: 'ja-2',
      language: 'ja',
      kind: 'grammar',
      level: 'N4',
      term: '日本語を勉強しています',
      transcription: '〜ている (процесс)',
      translation: 'Я изучаю японский язык (сейчас / регулярно)',
      example: '毎朝、図書館で単語を覚えています。',
      exampleTranslation: 'Каждое утро я запоминаю слова в библиотеке.',
      note: 'Форма て-формы + いる выражает длительное действие или регулярное занятие.',
    },
  ],
};

const SYSTEM_INDEX_ROWS = [
  {
    num: '01',
    title: 'Словарь и карточки',
    detail: '1 600 готовых английских карточек (A1–C1), свои слова, заполнение через ИИ и импорт из CSV, TSV или Anki.',
    icon: BookOpen,
    meta: '1 600 карточек',
  },
  {
    num: '02',
    title: 'Шесть режимов тренировок',
    detail: 'Выбор перевода, вставка слова в предложение, карточки, пары, ввод с проверкой опечаток и сборка фраз.',
    icon: Layers,
    meta: '6 тренажёров',
  },
  {
    num: '03',
    title: 'Чат с ИИ-помощником',
    detail: 'Пресет «Изучение» объясняет слова и конструкции на примерах, «Повторение» гоняет по вашему словарю.',
    icon: MessageSquare,
    meta: 'Изучение и повторение',
  },
  {
    num: '04',
    title: 'Совместные комнаты',
    detail: 'Добавляйте друзей, делитесь кодом комнаты и проходите одни и те же задания вместе.',
    icon: Users,
    meta: 'Онлайн-комнаты',
  },
  {
    num: '05',
    title: 'Прогресс и статистика',
    detail: 'Дневная цель, серия занятий, история тренировок и статистика отдельно по каждому языку.',
    icon: ShieldCheck,
    meta: 'Статистика',
  },
];

const SM2_QUALITY_PRESETS = [
  { quality: 1, label: 'Забыл', tone: 'text-[#B54636] border-[#B54636]/35 bg-[#B54636]/8' },
  { quality: 3, label: 'Сложно', tone: 'text-[#8B6220] border-[#8B6220]/35 bg-[#F4EBD6]' },
  { quality: 4, label: 'Хорошо', tone: 'text-[#23425E] border-[#23425E]/35 bg-[#E8EEF3]' },
  { quality: 5, label: 'Легко', tone: 'text-[#3E6249] border-[#3E6249]/35 bg-[#E6EFE8]' },
];

export const GuestLanding: React.FC<GuestLandingProps> = ({
  initialMode = 'login',
  onAuthenticated,
  onNavigateRoute,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>(initialMode);
  const [loginValue, setLoginValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');

  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regLanguage, setRegLanguage] = useState<LanguageCode>('en');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Восстановление пароля по коду из email
  const [forgotMode, setForgotMode] = useState<'none' | 'request' | 'confirm'>('none');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetPreviewCode, setResetPreviewCode] = useState<string | null>(null);

  // Интерактивное превью живой карточки
  const [previewLang, setPreviewLang] = useState<LanguageCode>('ja');
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewFlipped, setPreviewFlipped] = useState(false);

  // Интерактивная демонстрация интервалов SM-2
  const [sm2Quality, setSm2Quality] = useState<number>(4);
  const speechAvailable = canSpeak();

  const currentCard = PREVIEW_DECK[previewLang][previewIdx % PREVIEW_DECK[previewLang].length];

  const sm2Steps = useMemo(() => {
    const fixedNow = new Date('2026-12-01T10:00:00.000Z');
    const history: Array<{
      step: string;
      interval: string;
      ease: string;
      mastery: string;
      note: string;
    }> = [
      {
        step: 'Старт',
        interval: '0 дн.',
        ease: '2.50',
        mastery: '0/5',
        note: 'Новое слово',
      },
    ];
    let state = { repetitions: 0, intervalDays: 0, easeFactor: 2.5 };
    for (let i = 1; i <= 4; i += 1) {
      const next = calculateSm2Review(state, sm2Quality, fixedNow);
      history.push({
        step: `Повтор ${i}`,
        interval: `${next.intervalDays} дн.`,
        ease: next.easeFactor.toFixed(2),
        mastery: `${next.masteryLevel}/5`,
        note:
          sm2Quality < 3
            ? 'Повторим завтра'
            : next.masteryLevel >= 5
              ? 'Хорошо запомнили'
              : `Интервал растёт`,
      });
      state = {
        repetitions: next.repetitions,
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
      };
    }
    return history;
  }, [sm2Quality]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.login({ login: loginValue, password: passwordValue });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось выполнить вход');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.register({
        username: regUsername,
        email: regEmail,
        password: regPassword,
        displayName: regDisplayName || regUsername,
        targetLanguage: regLanguage,
      });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthNotice(null);
    setLoading(true);
    try {
      const res = await apiClient.requestPasswordReset(resetEmail.trim());
      setResetPreviewCode(res.previewCode ?? null);
      setForgotMode('confirm');
      setAuthNotice(res.message || 'Если аккаунт существует, код отправлен на указанную почту.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось запросить код сброса');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthNotice(null);
    setLoading(true);
    try {
      await apiClient.resetPasswordWithCode({
        email: resetEmail.trim(),
        code: resetCode.trim(),
        newPassword: resetNewPassword,
      });
      setLoginValue(resetEmail.trim());
      setPasswordValue('');
      setResetCode('');
      setResetNewPassword('');
      setResetPreviewCode(null);
      setForgotMode('none');
      setAuthNotice('Пароль успешно обновлён. Войдите с новым паролем.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сбросить пароль');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab: 'login' | 'register') => {
    setAuthTab(tab);
    setForgotMode('none');
    setError(null);
    setAuthNotice(null);
    onNavigateRoute(tab === 'login' ? '/login' : '/register');
  };

  const selectPreviewLanguage = (code: LanguageCode) => {
    setPreviewLang(code);
    setPreviewIdx(0);
    setPreviewFlipped(false);
  };

  const handleNextCard = () => {
    setPreviewFlipped(false);
    setPreviewIdx((prev) => (prev + 1) % PREVIEW_DECK[previewLang].length);
  };

  return (
    <div className="min-h-screen text-[#1E2023]">
      {/* Верхняя полоса на тёплой бумаге васи (3 зоны) */}
      <header className="sticky top-0 z-20 border-b border-[#D8CFC0]/90 bg-[#F4EFE6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateRoute('/');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="hanko-seal flex h-7 w-7 items-center justify-center rounded-md font-display text-sm font-bold leading-none transition-transform duration-150 group-hover:scale-105">
              記
            </span>
            <span className="font-display text-base font-bold tracking-tight text-[#1E2023]">
              LexiForge
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D5259]">
            <a href="#demo" className="hover:text-[#1E2023] transition-colors whitespace-nowrap shrink-0">
              Пример
            </a>
            <a href="#method" className="hover:text-[#1E2023] transition-colors whitespace-nowrap shrink-0">
              Как работает
            </a>
            <a href="#contents" className="hover:text-[#1E2023] transition-colors whitespace-nowrap shrink-0">
              Возможности
            </a>
            <a href="#languages" className="hover:text-[#1E2023] transition-colors whitespace-nowrap shrink-0">
              Языки
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                switchTab('register');
                document.getElementById('auth-panel')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#23425E] px-4 py-2 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Начать обучение
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.25]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
        {/* Первый экран: асимметричная редакционная композиция + панель входа */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#686258]">
                <span className="text-[#23425E] font-semibold">Пять языков</span>
                <span className="text-[#C5B9A6]">·</span>
                <span>SM-2</span>
                <span className="text-[#C5B9A6]">·</span>
                <span>6 тренажёров</span>
                <span className="text-[#C5B9A6]">·</span>
                <span>ИИ-разбор</span>
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-[#1E2023] sm:text-[42px] lg:leading-[1.14]">
                Личный словарь и{' '}
                <span className="text-[#B54636]">тренажёры по языкам</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#4D5259]">
                1 600 готовых английских карточек от A1 до C1 и свои списки для немецкого,
                испанского, французского и японского. Интервальное повторение, шесть режимов
                практики и общие комнаты для друзей.
              </p>
            </div>

            <figure className="washi-card overflow-hidden rounded-2xl p-2.5">
              <div className="overflow-hidden rounded-xl bg-[#F4EFE6]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/sketchbook_hero_desk_1798049281316.jpg"
                    alt="Карандашный набросок стола у окна: открытая тетрадь, стопка карточек, перьевая ручка и кружка чая"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-64 w-full object-cover sm:h-[300px]"
                  />
                ) : (
                  <div className="flex h-64 w-full items-center justify-center bg-[#ECE5D8] text-[#686258] sm:h-[300px]">
                    <BookOpen className="h-10 w-10" />
                  </div>
                )}
              </div>
              <figcaption className="flex flex-col gap-3 px-2.5 pb-1.5 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-3 divide-x divide-[#D8CFC0] w-full">
                  <div className="pr-3">
                    <div className="font-display text-lg font-bold text-[#1E2023] tabular-nums">
                      1 600 карточек
                    </div>
                    <div className="text-xs text-[#686258]">Английский от A1 до C1</div>
                  </div>
                  <div className="px-3 sm:px-5">
                    <div className="font-display text-lg font-bold text-[#23425E] tabular-nums">
                      6 режимов
                    </div>
                    <div className="text-xs text-[#686258]">Тесты, ввод, фразы, пары</div>
                  </div>
                  <div className="pl-3 sm:pl-5">
                    <div className="font-display text-lg font-bold text-[#3E6249] tabular-nums">
                      По расписанию
                    </div>
                    <div className="text-xs text-[#686258]">Умное повторение слов</div>
                  </div>
                </div>
              </figcaption>
            </figure>
          </div>

          {/* Правая колонка: панель аутентификации */}
          <div id="auth-panel" className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="washi-card rounded-2xl p-6 sm:p-8">
              <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#EEE8DC] p-1 border border-[#D8CFC0]">
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    authTab === 'login'
                      ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                      : 'text-[#686258] hover:text-[#1E2023]'
                  }`}
                >
                  Вход
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('register')}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    authTab === 'register'
                      ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                      : 'text-[#686258] hover:text-[#1E2023]'
                  }`}
                >
                  Регистрация
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
                >
                  {error}
                </div>
              )}

              {authNotice && (
                <div
                  role="status"
                  className="mb-4 rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
                >
                  {authNotice}
                </div>
              )}

              {authTab === 'login' ? (
                forgotMode === 'request' ? (
                  <form onSubmit={(e) => void handleRequestReset(e)} className="space-y-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E2023]">
                        Восстановление пароля
                      </h2>
                      <p className="mt-1.5 text-sm text-[#686258]">
                        Укажите email от аккаунта — мы отправим шестизначный код для сброса пароля.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="reset-email" className="block text-xs font-semibold text-[#4D5259]">
                        Электронная почта
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="name@mail.ru"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-[#23425E] px-4 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {loading ? 'Отправка кода...' : 'Получить код'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode('none');
                        setError(null);
                      }}
                      className="w-full text-center text-xs font-semibold text-[#686258] hover:text-[#1E2023] cursor-pointer"
                    >
                      Вернуться ко входу
                    </button>
                  </form>
                ) : forgotMode === 'confirm' ? (
                  <form onSubmit={(e) => void handleConfirmReset(e)} className="space-y-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E2023]">
                        Новый пароль
                      </h2>
                      <p className="mt-1.5 text-sm text-[#686258]">
                        Введите код из письма и задайте новый пароль (от 6 символов).
                      </p>
                    </div>

                    {resetPreviewCode && (
                      <div className="rounded-xl border border-[#23425E]/25 bg-[#E8EEF3] px-3.5 py-2 text-xs text-[#23425E]">
                        Почтовый сервер не настроен — код для локального запуска:{' '}
                        <strong className="font-mono tracking-widest">{resetPreviewCode}</strong>
                      </div>
                    )}

                    <div>
                      <label htmlFor="reset-code" className="block text-xs font-semibold text-[#4D5259]">
                        Шестизначный код
                      </label>
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 font-mono text-sm tracking-widest text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="reset-new-pass" className="block text-xs font-semibold text-[#4D5259]">
                        Новый пароль
                      </label>
                      <input
                        id="reset-new-pass"
                        type="password"
                        required
                        minLength={6}
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        placeholder="Минимум 6 символов"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || resetCode.length !== 6}
                      className="w-full rounded-xl bg-[#23425E] px-4 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {loading ? 'Сохранение...' : 'Сбросить пароль'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode('request');
                        setError(null);
                      }}
                      className="w-full text-center text-xs font-semibold text-[#686258] hover:text-[#1E2023] cursor-pointer"
                    >
                      Запросить код заново
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1E2023]">
                        Вход в аккаунт
                      </h2>
                      <p className="mt-1.5 text-sm text-[#686258]">
                        Введите логин или почту, чтобы продолжить обучение.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="login-input" className="block text-xs font-semibold text-[#4D5259]">
                        Логин или email
                      </label>
                      <input
                        id="login-input"
                        type="text"
                        required
                        value={loginValue}
                        onChange={(e) => setLoginValue(e.target.value)}
                        placeholder="Логин или name@mail.ru"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15 transition-colors"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="password-input" className="block text-xs font-semibold text-[#4D5259]">
                          Пароль
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMode('request');
                            setResetEmail(loginValue.includes('@') ? loginValue : '');
                            setError(null);
                            setAuthNotice(null);
                          }}
                          className="text-xs font-medium text-[#23425E] hover:underline cursor-pointer"
                        >
                          Забыли пароль?
                        </button>
                      </div>
                      <input
                        id="password-input"
                        type="password"
                        required
                        value={passwordValue}
                        onChange={(e) => setPasswordValue(e.target.value)}
                        placeholder="Введите пароль"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15 transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-[#23425E] px-4 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {loading ? 'Выполняется вход...' : 'Войти'}
                    </button>
                  </form>
                )
              ) : (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1E2023]">
                      Регистрация
                    </h2>
                    <p className="mt-1.5 text-sm text-[#686258]">
                      Для английского сразу добавляются 8 стартовых карточек.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="reg-username" className="block text-xs font-semibold text-[#4D5259]">
                        Логин
                      </label>
                      <input
                        id="reg-username"
                        type="text"
                        required
                        minLength={3}
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="alexey"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-display" className="block text-xs font-semibold text-[#4D5259]">
                        Имя в профиле
                      </label>
                      <input
                        id="reg-display"
                        type="text"
                        value={regDisplayName}
                        onChange={(e) => setRegDisplayName(e.target.value)}
                        placeholder="Алексей"
                        className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-[#4D5259]">
                      Электронная почта
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@mail.ru"
                      className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-lang" className="block text-xs font-semibold text-[#4D5259]">
                      Изучаемый язык
                    </label>
                    <select
                      id="reg-lang"
                      value={regLanguage}
                      onChange={(e) => setRegLanguage(e.target.value as LanguageCode)}
                      className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.nameRu} ({lang.nativeName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#4D5259]">
                      Пароль (от 6 символов)
                    </label>
                    <input
                      id="reg-pass"
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Минимум 6 символов"
                      className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#23425E] px-4 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {loading ? 'Создание аккаунта...' : 'Зарегистрироваться'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Интерактивное превью живой карточки (5 языков) */}
        <section id="demo" className="mt-24 border-t border-[#D8CFC0] pt-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-semibold text-[#B54636]">
                Карточки
              </span>
              <h2 className="font-display text-2xl font-bold leading-tight text-[#1E2023] sm:text-3xl">
                Пример карточки
              </h2>
              <p className="text-sm leading-relaxed text-[#4D5259]">
                Нажмите на карточку, чтобы увидеть перевод, пример и грамматическую заметку.
                Произношение можно послушать через кнопку сверху.
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const active = previewLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => selectPreviewLanguage(lang.code)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#23425E] bg-[#23425E] text-[#FAF7F0]'
                          : 'border-[#D8CFC0] bg-[#FAF7F0] text-[#4D5259] hover:border-[#23425E]/40 hover:text-[#1E2023]'
                      }`}
                    >
                      {lang.nameRu}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="washi-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[290px]">
                <div className="flex items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
                  <div className="text-xs font-mono text-[#686258]">
                    {currentCard.kind === 'grammar' ? 'Грамматика' : 'Слово'} ·{' '}
                    {currentCard.level}
                  </div>
                  <div className="flex items-center gap-2">
                    {speechAvailable && (
                      <button
                        type="button"
                        onClick={() => speakTerm(currentCard.term, currentCard.language)}
                        title="Озвучить карточку"
                        aria-label={`Озвучить «${currentCard.term}»`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-[#F0EBE0] px-2.5 py-1.5 text-xs font-medium text-[#23425E] hover:border-[#23425E]/50 transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Слушать
                      </button>
                    )}
                    <span className="font-mono text-xs text-[#686258] tabular-nums">
                      {(previewIdx % PREVIEW_DECK[previewLang].length) + 1} /{' '}
                      {PREVIEW_DECK[previewLang].length}
                    </span>
                  </div>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewFlipped((v) => !v)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewFlipped((v) => !v);
                    }
                  }}
                  aria-label="Перевернуть карточку"
                  className="py-8 text-center cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#23425E]/30 rounded-xl"
                >
                  {!previewFlipped ? (
                    <div className="space-y-2.5">
                      <div className="font-display text-3xl font-bold text-[#1E2023] sm:text-4xl">
                        {currentCard.term}
                      </div>
                      <div className="font-mono text-sm text-[#686258]">
                        {currentCard.transcription}
                      </div>
                      <p className="pt-4 text-xs text-[#686258]">
                        Нажмите на карточку, чтобы увидеть перевод и контекст
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 text-left max-w-xl mx-auto">
                      <div className="text-xs font-mono text-[#3E6249] font-medium">
                        {currentCard.term} · {currentCard.transcription}
                      </div>
                      <div className="font-display text-xl font-bold text-[#1E2023]">
                        {currentCard.translation}
                      </div>
                      <div className="rounded-xl border border-[#E5DDD0] bg-[#F0EBE0] px-4 py-3 text-sm space-y-1">
                        <p className="font-medium text-[#1E2023]">{currentCard.example}</p>
                        <p className="text-xs text-[#686258]">{currentCard.exampleTranslation}</p>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4D5259]">{currentCard.note}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DDD0] pt-4">
                  <button
                    type="button"
                    onClick={() => setPreviewFlipped((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23425E] hover:text-[#193247] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {previewFlipped ? 'Показать лицевую сторону' : 'Перевернуть карточку'}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CFC0] bg-[#F0EBE0] px-3.5 py-2 text-xs font-semibold text-[#1E2023] hover:border-[#23425E]/50 transition-colors cursor-pointer"
                  >
                    Следующая карточка
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Интерактивная шкала интервалов SM-2 */}
        <section id="method" className="mt-24 border-t border-[#D8CFC0] pt-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-2.5">
              <span className="text-xs font-semibold text-[#B54636]">
                Алгоритм SM-2
              </span>
              <h2 className="font-display text-2xl font-bold text-[#1E2023] sm:text-3xl">
                Как считаются интервалы
              </h2>
              <p className="text-sm leading-relaxed text-[#4D5259]">
                Выберите оценку ответа ниже, чтобы посмотреть, как растёт или сбрасывается пауза
                до следующего повторения.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SM2_QUALITY_PRESETS.map((preset) => {
                const selected = sm2Quality === preset.quality;
                return (
                  <button
                    key={preset.quality}
                    type="button"
                    onClick={() => setSm2Quality(preset.quality)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      selected
                        ? preset.tone
                        : 'border-[#D8CFC0] bg-[#FAF7F0] text-[#4D5259] hover:border-[#23425E]/40'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {sm2Steps.map((node, idx) => (
              <div
                key={node.step}
                className="washi-card rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-[#686258]">
                  <span className="font-medium">{node.step}</span>
                </div>
                <div className="my-5">
                  <div
                    className={`font-display text-2xl font-bold tabular-nums ${
                      idx === 4 && sm2Quality >= 3
                        ? 'text-[#3E6249]'
                        : sm2Quality < 3 && idx > 0
                          ? 'text-[#B54636]'
                          : 'text-[#23425E]'
                    }`}
                  >
                    {node.interval}
                  </div>
                  <div className="mt-1 text-xs text-[#686258]">{node.note}</div>
                </div>
                <div className="border-t border-[#E5DDD0] pt-3 flex items-center justify-between text-xs">
                  <span className="text-[#686258]">Прогресс</span>
                  <span className="font-mono font-semibold text-[#1E2023] tabular-nums">
                    {node.mastery}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Возможности приложения */}
        <section id="contents" className="mt-24 border-t border-[#D8CFC0] pt-16">
          <div className="max-w-xl space-y-2.5 mb-10">
            <span className="text-xs font-semibold text-[#B54636]">
              Разделы
            </span>
            <h2 className="font-display text-2xl font-bold text-[#1E2023] sm:text-3xl">
              Состав приложения
            </h2>
          </div>

          <div className="border-t border-[#D8CFC0] divide-y divide-[#D8CFC0]">
            {SYSTEM_INDEX_ROWS.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.num}
                  className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center hover:bg-[#FAF7F0]/60 transition-colors px-2 rounded-lg"
                >
                  <div className="md:col-span-4 flex items-center gap-4">
                    <span className="font-mono text-xs text-[#686258] tabular-nums w-6 shrink-0">
                      {row.num}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] text-[#23425E] shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="font-display text-base font-bold text-[#1E2023]">
                      {row.title}
                    </h3>
                  </div>
                  <p className="md:col-span-6 text-sm leading-relaxed text-[#4D5259]">
                    {row.detail}
                  </p>
                  <div className="md:col-span-2 md:text-right font-mono text-xs text-[#686258]">
                    {row.meta}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Изучаемые языки */}
        <section id="languages" className="mt-24 border-t border-[#D8CFC0] pt-16 pb-12">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold text-[#B54636]">
                Языки
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#1E2023] sm:text-3xl">
                Пять языков
              </h2>
            </div>
            <p className="text-sm text-[#686258]">
              Словарь и прогресс ведутся отдельно для каждого языка.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang.code}
                className="washi-card washi-card-hover rounded-2xl p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#686258]">
                      {lang.code.toUpperCase()}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8E867A] group-hover:text-[#23425E] transition-colors" />
                  </div>
                  <div className="mt-4 font-display text-base font-bold text-[#1E2023]">
                    {lang.nameRu}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#23425E]">{lang.nativeName}</div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#4D5259]">{lang.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#D8CFC0] bg-[#ECE5D8]/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#686258]">
          <div className="flex items-center gap-2.5">
            <span className="hanko-seal flex h-5 w-5 items-center justify-center rounded font-display text-[11px] font-bold">
              記
            </span>
            <span className="font-display font-bold text-[#1E2023]">LexiForge</span>
            <span>·</span>
            <span>Словарь, повторение, тренировки</span>
          </div>
          <div>Английский · Немецкий · Испанский · Французский · Японский</div>
        </div>
      </footer>
    </div>
  );
};
