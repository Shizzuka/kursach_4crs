import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ExerciseMode, LanguageCode } from '../../shared/types';

export type PracticeDirectionMode = 'en-to-ru' | 'ru-to-en';
export type PracticeDeckFilterMode = 'sm2' | 'words' | 'grammar' | 'weak' | 'random';

const DECK_FILTER_LABELS: Array<{ id: PracticeDeckFilterMode; label: string }> = [
  { id: 'sm2', label: 'По расписанию' },
  { id: 'words', label: 'Только слова' },
  { id: 'grammar', label: 'Грамматика' },
  { id: 'weak', label: 'Сложные' },
  { id: 'random', label: 'Случайные' },
];

const SESSION_SIZE_OPTIONS = [5, 10, 15, 20] as const;

interface PracticeSetupPanelProps {
  activeLanguage: LanguageCode;
  direction: PracticeDirectionMode;
  onChangeDirection: (dir: PracticeDirectionMode) => void;
  sessionSize: number;
  onChangeSessionSize: (size: number) => void;
  deckFilter: PracticeDeckFilterMode;
  onChangeDeckFilter: (filter: PracticeDeckFilterMode) => void;
  autoAdvance: boolean;
  onToggleAutoAdvance: (checked: boolean) => void;
  speechAvailable: boolean;
  autoSpeak: boolean;
  onToggleAutoSpeak: (checked: boolean) => void;
  clozeEligibleCount: number;
  grammarEligibleCount: number;
  onStartSession: (mode: ExerciseMode) => void;
}

export const PracticeSetupPanel: React.FC<PracticeSetupPanelProps> = ({
  activeLanguage,
  direction,
  onChangeDirection,
  sessionSize,
  onChangeSessionSize,
  deckFilter,
  onChangeDeckFilter,
  autoAdvance,
  onToggleAutoAdvance,
  speechAvailable,
  autoSpeak,
  onToggleAutoSpeak,
  clozeEligibleCount,
  grammarEligibleCount,
  onStartSession,
}) => {
  const modeCards = [
    {
      id: 'quiz' as const,
      num: '01',
      title: 'Выбор перевода',
      sub: '4 варианта',
      desc: 'Выберите правильный перевод из четырёх похожих вариантов. После ответа сразу покажем пример.',
      xp: '14 XP / ответ',
      meta:
        direction === 'ru-to-en'
          ? `RU → ${activeLanguage.toUpperCase()}`
          : `${activeLanguage.toUpperCase()} → RU`,
    },
    {
      id: 'cloze' as const,
      num: '02',
      title: 'Вставить слово',
      sub: 'В предложении',
      desc: 'Впишите пропущенное слово в живое предложение. Мелкие опечатки засчитываются.',
      xp: '19 XP / ответ',
      meta: `Карточек: ${clozeEligibleCount}`,
    },
    {
      id: 'flashcards' as const,
      num: '03',
      title: 'Карточки',
      sub: 'Проверка памяти',
      desc: 'Переворачивайте карточки и отмечайте, насколько легко вспомнили ответ (Пробел и 1–4).',
      xp: '10 XP / карточка',
      meta: 'По расписанию',
    },
    {
      id: 'match' as const,
      num: '04',
      title: 'Найти пару',
      sub: 'Слово и перевод',
      desc: 'Соедините слова с правильными переводами и постарайтесь не сбить серию ответов.',
      xp: '16 XP / пара',
      meta: '4–6 пар',
    },
    {
      id: 'typing' as const,
      num: '05',
      title: 'Ввод перевода',
      sub: 'С проверкой опечаток',
      desc: 'Напишите перевод с клавиатуры. Небольшие опечатки не портят результат (H — подсказка).',
      xp: '18 XP / ответ',
      meta: 'Клавиатура',
    },
    {
      id: 'grammar' as const,
      num: '06',
      title: 'Собрать фразу',
      sub: 'Порядок слов',
      desc: 'Составьте предложение из отдельных слов в нужном порядке (Backspace — отменить, H — подсказка).',
      xp: '20 XP / фраза',
      meta: `Фраз: ${grammarEligibleCount}`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="washi-card rounded-2xl px-5 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
            {(
              [
                { id: 'en-to-ru', label: `${activeLanguage.toUpperCase()} → RU` },
                { id: 'ru-to-en', label: `RU → ${activeLanguage.toUpperCase()}` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDirection(opt.id)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer transition-colors ${
                  direction === opt.id
                    ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                    : 'text-[#686258] hover:text-[#1E2023]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
            {SESSION_SIZE_OPTIONS.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeSessionSize(sz)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer transition-colors ${
                  sessionSize === sz
                    ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                    : 'text-[#686258] hover:text-[#1E2023]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <select
            aria-label="Фильтр выборки колоды"
            value={deckFilter}
            onChange={(e) => onChangeDeckFilter(e.target.value as PracticeDeckFilterMode)}
            className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
          >
            {DECK_FILTER_LABELS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#4D5259]">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => onToggleAutoAdvance(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#23425E]"
            />
            Автопереход
          </label>
          {speechAvailable && (
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => onToggleAutoSpeak(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#23425E]"
              />
              Автоозвучивание
            </label>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modeCards.map((item, idx) => (
          <div
            key={item.id}
            className="washi-card washi-card-hover rounded-2xl p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#686258]">
                  {item.num} / {item.sub}
                </span>
                <span className="font-mono text-xs font-semibold text-[#23425E]">{item.xp}</span>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#1E2023]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4D5259]">{item.desc}</p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onStartSession(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  idx === 0
                    ? 'bg-[#23425E] text-[#FAF7F0] hover:bg-[#193247]'
                    : 'border border-[#CFC4B2] bg-[#F0EBE0] text-[#1E2023] group-hover:border-[#23425E] group-hover:text-[#23425E]'
                }`}
              >
                Начать
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono text-[11px] text-[#686258]">{item.meta}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
