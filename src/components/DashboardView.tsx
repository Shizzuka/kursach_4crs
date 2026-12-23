import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Gamepad2,
  History,
} from 'lucide-react';
import { calculateLevelInfo, getLanguageMeta, getModeLabelRu } from '../shared/gamification';
import type { DictionaryEntry, PublicUser, UserStatistics } from '../shared/types';

interface DashboardViewProps {
  user: PublicUser;
  stats: UserStatistics | null;
  dueWords: DictionaryEntry[];
  onNavigate: (path: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  stats,
  dueWords,
  onNavigate,
}) => {
  const levelInfo = calculateLevelInfo(user.xp);
  const activeLang = getLanguageMeta(user.targetLanguage);
  const dailyGoal = stats?.dailyGoal ?? user.dailyGoal;
  const todayXp = stats?.todayXp ?? 0;
  const dailyPercent = Math.min(100, Math.round((todayXp / Math.max(1, dailyGoal)) * 100));

  const activity = stats?.dailyActivity ?? [];
  const maxChartXp = Math.max(40, ...activity.map((d) => d.xpEarned));

  // Радиальный индикатор дневной цели
  const ringSize = 86;
  const ringStroke = 7;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - dailyPercent / 100);

  // Геометрия SVG-графика активности за 7 дней
  const svgW = 560;
  const svgH = 180;
  const padTop = 24;
  const padBottom = 28;
  const plotH = svgH - padTop - padBottom;
  const colW = activity.length > 0 ? svgW / activity.length : svgW / 7;
  const barW = 36;

  return (
    <div className="space-y-7">
      {/* Приветствие и единственное целевое действие */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Уровень {levelInfo.level} · {levelInfo.title} · {activeLang.nameRu}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-3xl">
            С возвращением, {user.displayName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/practice')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Gamepad2 className="h-4 w-4" />
          Начать тренировку
        </button>
      </div>

      {/* Асимметричная сетка показателей */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 washi-card rounded-xl p-6 flex items-center justify-between gap-5">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#686258]">Дневная цель</div>
            <div className="mt-2 font-display text-2xl font-bold text-[#1E2023] tabular-nums sm:text-3xl">
              {todayXp}{' '}
              <span className="font-mono text-base font-medium text-[#686258]">/ {dailyGoal}</span>
            </div>
            <p className="mt-2 text-xs text-[#4D5259] tabular-nums">
              Выполнено {dailyPercent}% плана · До ур. {levelInfo.level + 1}:{' '}
              <span className="font-mono font-semibold text-[#23425E] whitespace-nowrap">
                {levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP
              </span>
            </p>
          </div>

          <div className="relative shrink-0">
            <svg width={ringSize} height={ringSize} className="-rotate-90">
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringRadius}
                fill="none"
                stroke="#DDD5C6"
                strokeWidth={ringStroke}
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringRadius}
                fill="none"
                stroke="#23425E"
                strokeWidth={ringStroke}
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold text-[#1E2023] tabular-nums">
              {dailyPercent}%
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="washi-card rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#686258]">
              <span>Словарь</span>
              <BookOpen className="h-4 w-4 text-[#23425E]" />
            </div>
            <div className="mt-4 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
              {stats?.totalWords ?? 0}
            </div>
            <p className="mt-1.5 text-xs text-[#686258]">
              Освоено:{' '}
              <span className="font-mono font-semibold text-[#3E6249] tabular-nums">
                {stats?.masteredWords ?? 0}
              </span>{' '}
              · Грамм.: <span className="font-mono tabular-nums">{stats?.grammarCount ?? 0}</span>
            </p>
          </div>

          <div className="washi-card rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#686258]">
              <span>К повторению</span>
              <CheckCircle2 className="h-4 w-4 text-[#3E6249]" />
            </div>
            <div className="mt-4 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
              {stats?.dueForReview ?? 0}
            </div>
            <p className="mt-1.5 text-xs text-[#686258]">
              Точность:{' '}
              <span className="font-mono font-semibold text-[#1E2023] tabular-nums">
                {stats?.averageAccuracy ?? 0}%
              </span>
            </p>
          </div>

          <div className="washi-card rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-[#686258]">
              <span>Серия дней</span>
              <Flame className="h-4 w-4 text-[#B54636]" />
            </div>
            <div className="mt-4 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
              {user.streakDays} дн.
            </div>
            <p className="mt-1.5 text-xs text-[#686258]">
              Тренировок:{' '}
              <span className="font-mono font-semibold text-[#1E2023] tabular-nums">
                {stats?.totalSessions ?? 0}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* График активности и очередь повторения */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 washi-card rounded-xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E2023]">
                Активность за 7 дней
              </h2>
              <p className="mt-0.5 text-xs text-[#686258]">
                Очки опыта за тренировки по дням
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#23425E] tabular-nums whitespace-nowrap">
              {user.xp} XP
            </span>
          </div>

          <div className="mt-5 border-b border-[#E3DACB] pb-4">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-48 overflow-visible"
              role="img"
              aria-label="График набранного опыта XP за последние 7 дней"
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + plotH * (1 - ratio);
                return (
                  <line
                    key={ratio}
                    x1={0}
                    y1={y}
                    x2={svgW}
                    y2={y}
                    stroke="#E0D8CA"
                    strokeDasharray="3 5"
                    strokeWidth={1}
                  />
                );
              })}
              <line
                x1={0}
                y1={padTop + plotH}
                x2={svgW}
                y2={padTop + plotH}
                stroke="#C5B9A6"
                strokeWidth={1}
              />

              {activity.map((point, idx) => {
                const xCenter = idx * colW + colW / 2;
                const barX = xCenter - barW / 2;
                const rawH =
                  point.xpEarned > 0
                    ? Math.max(10, Math.round((point.xpEarned / maxChartXp) * plotH))
                    : 4;
                const barY = padTop + plotH - rawH;
                const shortDate = point.date.slice(5).split('-').reverse().join('.');
                return (
                  <g key={point.date}>
                    <text
                      x={xCenter}
                      y={barY - 8}
                      textAnchor="middle"
                      className={`text-[11px] font-mono tabular-nums ${
                        point.xpEarned > 0 ? 'fill-[#1E2023] font-semibold' : 'fill-[#686258]'
                      }`}
                    >
                      {point.xpEarned}
                    </text>
                    <rect
                      x={barX}
                      y={barY}
                      width={barW}
                      height={rawH}
                      rx={4}
                      fill={point.xpEarned > 0 ? '#23425E' : '#DED6C8'}
                    >
                      <title>{`${point.date}: ${point.xpEarned} XP (${point.exercisesCount} сесс.)`}</title>
                    </rect>
                    <text
                      x={xCenter}
                      y={svgH - 6}
                      textAnchor="middle"
                      className="fill-[#686258] text-[11px] font-mono tabular-nums"
                    >
                      {shortDate}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-5">
            <h3 className="text-xs font-semibold text-[#686258]">Освоение по языкам</h3>
            {stats && stats.byLanguage.length > 0 ? (
              <div className="mt-3 space-y-3">
                {stats.byLanguage.map((item) => {
                  const meta = getLanguageMeta(item.language);
                  const pct = Math.round((item.mastered / Math.max(1, item.count)) * 100);
                  return (
                    <div key={item.language} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1E2023]">
                          {meta.nameRu} <span className="text-[#686258]">· {meta.nativeName}</span>
                        </span>
                        <span className="font-mono text-[#4D5259] tabular-nums">
                          {item.mastered} / {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3DACB]">
                        <div
                          className="h-full rounded-full bg-[#3E6249]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#686258]">
                Добавьте первые слова, чтобы видеть распределение по языкам.
              </p>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 washi-card rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-[#1E2023]">
                К повторению ({activeLang.nameRu})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('/dictionary')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#23425E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Словарь
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#686258]">
              Слова, которые пора освежить в памяти.
            </p>

            {dueWords.length === 0 ? (
              <div className="mt-8 rounded-lg border border-dashed border-[#C5B9A6] bg-[#F4EFE6]/60 p-6 text-center">
                <p className="text-sm font-medium text-[#4D5259]">
                  По этому языку пока нет карточек
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/dictionary')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                >
                  Добавить в словарь
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[#E3DACB]">
                {dueWords.slice(0, 6).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0 pr-3">
                      <div className="truncate text-sm font-semibold text-[#1E2023]">
                        {entry.term}
                      </div>
                      <div className="truncate text-xs text-[#686258]">
                        {entry.translation} ·{' '}
                        {entry.kind === 'grammar' ? 'Грамматика' : 'Слово'}
                      </div>
                    </div>
                    <div className="shrink-0 font-mono text-xs font-medium text-[#4D5259] tabular-nums">
                      {entry.masteryLevel}/5
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-[#E3DACB] pt-4 flex items-center justify-between gap-2">
            <span className="text-xs text-[#686258] tabular-nums truncate">
              Уровень {levelInfo.level + 1}: {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/ai-tutor')}
              className="text-xs font-semibold text-[#23425E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Разобрать с ИИ →
            </button>
          </div>
        </section>
      </div>

      {/* История последних тренировок */}
      <section className="washi-card rounded-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E3DACB] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-[#23425E]" />
            <h2 className="font-display text-lg font-semibold text-[#1E2023]">
              История последних тренировок
            </h2>
          </div>
          <span className="font-mono text-xs text-[#686258] tabular-nums">
            Всего: {stats?.totalSessions ?? 0}
          </span>
        </div>

        {!stats || stats.recentSessions.length === 0 ? (
          <div className="p-6 text-sm text-[#686258]">
            Вы ещё не проходили тренировки. Откройте раздел «Тренировки», чтобы начать.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E3DACB] bg-[#F0EBE0] text-xs font-semibold text-[#4D5259]">
                <tr>
                  <th className="px-6 py-3">Режим</th>
                  <th className="px-6 py-3">Язык</th>
                  <th className="px-6 py-3 text-right">Верно / Всего</th>
                  <th className="px-6 py-3 text-right">Точность</th>
                  <th className="px-6 py-3 text-right">Опыт</th>
                  <th className="px-6 py-3 text-right">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE2D3]">
                {stats.recentSessions.map((sess) => {
                  const dateFormatted = new Date(sess.createdAt).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <tr key={sess.id} className="hover:bg-[#F4EFE6]/70 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-[#1E2023]">
                        {getModeLabelRu(sess.mode)}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-[#4D5259]">
                        {getLanguageMeta(sess.language).nameRu}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs tabular-nums text-[#4D5259]">
                        {sess.correctItems} / {sess.totalItems}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs tabular-nums text-[#1E2023]">
                        {sess.accuracy}%
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#23425E]">
                        +{sess.xpEarned} XP
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs tabular-nums text-[#686258]">
                        {dateFormatted}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
