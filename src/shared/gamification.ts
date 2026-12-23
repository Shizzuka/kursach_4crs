import type {
  DictionaryEntry,
  ExerciseMode,
  LanguageCode,
  LanguageOption,
} from './types';

/**
 * Справочник поддерживаемых иностранных языков.
 */
export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    nameRu: 'Английский',
    nativeName: 'English',
    speechLocale: 'en-US',
    description:
      'Готовый словарь на 1 600 карточек (1 500 слов и 100 правил от A1 до C1), загрузка своих списков и помощь ИИ.',
    hasCuratedCatalog: true,
  },
  {
    code: 'de',
    nameRu: 'Немецкий',
    nativeName: 'Deutsch',
    speechLocale: 'de-DE',
    description: 'Добавляйте свои слова вручную, через ИИ или из файла.',
    hasCuratedCatalog: false,
  },
  {
    code: 'es',
    nameRu: 'Испанский',
    nativeName: 'Español',
    speechLocale: 'es-ES',
    description: 'Добавляйте свои слова вручную, через ИИ или из файла.',
    hasCuratedCatalog: false,
  },
  {
    code: 'fr',
    nameRu: 'Французский',
    nativeName: 'Français',
    speechLocale: 'fr-FR',
    description: 'Добавляйте свои слова вручную, через ИИ или из файла.',
    hasCuratedCatalog: false,
  },
  {
    code: 'ja',
    nameRu: 'Японский',
    nativeName: '日本語',
    speechLocale: 'ja-JP',
    description: 'Добавляйте свои слова и фразы вручную, через ИИ или из файла.',
    hasCuratedCatalog: false,
  },
];

export interface Sm2Input {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
}

export interface Sm2Result {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  masteryLevel: number;
  nextReviewAt: string;
}

/**
 * Реализация алгоритма интервального повторения SM-2 (SuperMemo-2).
 * При оценке качества ответа >= 3 интервал прогрессивно увеличивается;
 * при ошибке (< 3) счётчик повторений сбрасывается для закрепления материала.
 */
export function calculateSm2Review(
  prev: Sm2Input,
  quality: number,
  now: Date = new Date()
): Sm2Result {
  const clampedQuality = Math.max(0, Math.min(5, Math.round(quality)));
  let repetitions = prev.repetitions;
  let intervalDays = prev.intervalDays;
  let easeFactor = prev.easeFactor || 2.5;

  if (clampedQuality >= 3) {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    intervalDays = 1;
  }

  easeFactor =
    easeFactor +
    (0.1 - (5 - clampedQuality) * (0.08 + (5 - clampedQuality) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }
  easeFactor = Math.round(easeFactor * 100) / 100;

  let masteryLevel = 0;
  if (repetitions >= 4 && intervalDays >= 14) {
    masteryLevel = 5;
  } else if (repetitions >= 3) {
    masteryLevel = 4;
  } else if (repetitions === 2) {
    masteryLevel = 3;
  } else if (repetitions === 1) {
    masteryLevel = 2;
  } else if (clampedQuality >= 3) {
    masteryLevel = 1;
  }

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    repetitions,
    intervalDays,
    easeFactor,
    masteryLevel,
    nextReviewAt: nextDate.toISOString(),
  };
}

export interface ExerciseReward {
  accuracy: number;
  baseXp: number;
  comboBonusXp: number;
  totalXp: number;
}

/**
 * Расчёт наградного опыта (XP) и точности за игровую тренировочную сессию.
 */
export function calculateExerciseReward(
  correctCount: number,
  totalCount: number,
  maxCombo: number,
  mode: ExerciseMode
): ExerciseReward {
  const safeTotal = Math.max(1, totalCount);
  const safeCorrect = Math.max(0, Math.min(safeTotal, correctCount));
  const accuracy = Math.round((safeCorrect / safeTotal) * 100);

  const modeMultiplier: Record<ExerciseMode, number> = {
    flashcards: 10,
    quiz: 14,
    match: 16,
    typing: 18,
    cloze: 19,
    grammar: 20,
  };

  const baseXp = safeCorrect * modeMultiplier[mode];
  const comboBonusXp = Math.max(0, maxCombo - 1) * 5 + (accuracy === 100 ? 15 : 0);

  return {
    accuracy,
    baseXp,
    comboBonusXp,
    totalXp: baseXp + comboBonusXp,
  };
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_TITLES = [
  'Новичок',
  'Ученик',
  'Практик',
  'Лингвист',
  'Эрудит',
  'Полиглот',
  'Мастер слова',
];

/**
 * Определяет текущий игровой уровень пользователя и прогресс до следующего ранга.
 */
export function calculateLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const step = 150;
  const level = Math.floor(safeXp / step) + 1;
  const currentLevelXp = safeXp % step;
  const nextLevelXp = step;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / step) * 100));
  const titleIndex = Math.min(LEVEL_TITLES.length - 1, level - 1);

  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp,
    nextLevelXp,
    progressPercent,
  };
}

/**
 * Проверяет, содержит ли строка японские символы (хирагана, катакана, кандзи).
 */
export function containsJapanese(text: string): boolean {
  return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text);
}

/**
 * Склеивает выбранные токены в конструкторе фраз (для японского без пробелов).
 */
export function joinBuilderTokens(tokens: string[], language?: LanguageCode): string {
  const isJa = language === 'ja' || tokens.some((t) => containsJapanese(t));
  return isJa ? tokens.join('') : tokens.join(' ');
}

/**
 * Разбивает фразу или грамматическую конструкцию на перемешанные токены
 * для игрового режима сборки предложения (поддерживает как европейские языки,
 * так и японский без пробелов через Intl.Segmenter).
 */
export function tokenizePhraseForBuilder(phrase: string): string[] {
  const trimmed = phrase.trim().replace(/[。！？?!.]+$/g, '');
  let cleanTokens: string[] = [];

  if (/\s+/.test(trimmed)) {
    cleanTokens = trimmed.split(/\s+/).filter((token) => token.length > 0);
  } else if (containsJapanese(trimmed)) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter('ja', { granularity: 'word' });
      cleanTokens = Array.from(segmenter.segment(trimmed))
        .map((seg) => seg.segment.trim())
        .filter((s) => s.length > 0 && !/^[。、！？「」・,.!?]+$/.test(s));
    } else {
      cleanTokens = trimmed
        .split(/(?<=[はがをにでへともの])/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  } else {
    cleanTokens = trimmed ? [trimmed] : [];
  }

  if (cleanTokens.length <= 1) {
    return cleanTokens;
  }
  const rotated = [...cleanTokens.slice(1), cleanTokens[0]];
  const result = [...rotated];
  for (let i = result.length - 1; i > 0; i--) {
    const j = (i * 3 + cleanTokens.length) % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  if (result.join('') === cleanTokens.join('') && result.length > 1) {
    [result[0], result[1]] = [result[1], result[0]];
  }
  return result;
}

export interface MatchPairTile {
  entryId: number;
  text: string;
}

/**
 * Формирует левый (термины) и перемешанный правый (переводы) столбцы
 * для игры «Сопоставление пар».
 */
export function buildMatchPairsRound(
  entries: DictionaryEntry[],
  maxPairs = 5
): { left: MatchPairTile[]; right: MatchPairTile[] } {
  const selected = entries.slice(0, maxPairs);
  const left = selected.map((e) => ({ entryId: e.id, text: e.term }));
  const right = selected.map((e) => ({ entryId: e.id, text: e.translation }));

  // Детерминированное перемешивание правого столбца
  for (let i = right.length - 1; i > 0; i--) {
    const j = (i * 5 + 2) % (i + 1);
    const tmp = right[i];
    right[i] = right[j];
    right[j] = tmp;
  }
  if (right.length > 1 && right.every((item, idx) => item.entryId === left[idx].entryId)) {
    [right[0], right[1]] = [right[1], right[0]];
  }

  return { left, right };
}

/**
 * Нормализация ответа пользователя при проверке в режиме ввода текста и конструктора.
 * Удаляет европейскую и японскую пунктуацию.
 */
export function normalizeAnswer(value: string): string {
  const stripped = value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'«»()[\]{}。、！？「」『』・（）]/g, '');
  if (containsJapanese(stripped)) {
    return stripped.replace(/\s+/g, '');
  }
  return stripped.replace(/\s+/g, ' ');
}

export interface TypingEvaluation {
  status: 'exact' | 'almost' | 'wrong';
  correct: boolean;
  quality: 5 | 4 | 1;
  distance: number;
  matchedVariant: string;
}

/**
 * Расстояние Левенштейна (число вставок, удалений и замен символов)
 * для толерантной оценки опечаток в письменных тренажёрах.
 */
export function levenshteinDistance(a: string, b: string): number {
  const s = a;
  const t = b;
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[n];
}

/**
 * Извлекает нормализованные допустимые варианты перевода/термина.
 */
function extractAnswerVariants(expected: string): string[] {
  const rawList = [expected, ...expected.split(/[,;/]/)];
  const unique = new Set<string>();
  for (const item of rawList) {
    const norm = normalizeAnswer(item);
    if (norm) unique.add(norm);
  }
  return Array.from(unique);
}

/**
 * Оценивает письменный ответ пользователя с поддержкой мягкой терпимости к опечаткам:
 * - точное совпадение -> exact (quality: 5)
 * - 1 опечатка (или 2 для слов >= 8 символов) -> almost (quality: 4, засчитывается)
 * - иначе -> wrong (quality: 1)
 */
export function evaluateTypingAnswer(userInput: string, expected: string): TypingEvaluation {
  const normalizedInput = normalizeAnswer(userInput);
  const variants = extractAnswerVariants(expected);
  const fallbackVariant = variants[0] ?? normalizeAnswer(expected);

  if (!normalizedInput) {
    return { status: 'wrong', correct: false, quality: 1, distance: 99, matchedVariant: fallbackVariant };
  }

  if (variants.includes(normalizedInput)) {
    return { status: 'exact', correct: true, quality: 5, distance: 0, matchedVariant: normalizedInput };
  }

  let bestDistance = Number.POSITIVE_INFINITY;
  let bestVariant = fallbackVariant;
  for (const variant of variants) {
    const d = levenshteinDistance(normalizedInput, variant);
    if (d < bestDistance) {
      bestDistance = d;
      bestVariant = variant;
    }
  }

  const maxTypoTolerance = bestVariant.length >= 8 ? 2 : bestVariant.length >= 4 ? 1 : 0;
  if (bestDistance > 0 && bestDistance <= maxTypoTolerance) {
    return {
      status: 'almost',
      correct: true,
      quality: 4,
      distance: bestDistance,
      matchedVariant: bestVariant,
    };
  }

  return {
    status: 'wrong',
    correct: false,
    quality: 1,
    distance: Number.isFinite(bestDistance) ? bestDistance : 99,
    matchedVariant: bestVariant,
  };
}

/**
 * Проверяет, совпадает ли ответ пользователя с одним из допустимых переводов (строгий режим).
 */
export function isAnswerCorrect(userInput: string, expected: string): boolean {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;
  return extractAnswerVariants(expected).includes(normalizedInput);
}

/**
 * Строит подсказку-маску для слова или фразы (первая буква + подчёркивания + длина).
 */
export function buildWordHint(target: string): string {
  const primary = target.split(/[,;/]/)[0]?.trim() || target.trim();
  if (!primary) return '';
  return primary
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 2) return `${word[0]}_`;
      return `${word[0]}${'_'.repeat(Math.min(7, word.length - 1))} (${word.length})`;
    })
    .join(' ');
}

export interface ClozePrompt {
  maskedSentence: string;
  targetWord: string;
  hintMask: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Создаёт задание «Контекстный пропуск» (Cloze) на основе примера употребления карточки.
 * Ищет точное слово или его словоформу (префикс >= 4 символов) без учёта регистра.
 */
export function buildClozePrompt(entry: DictionaryEntry): ClozePrompt | null {
  const sentence = entry.exampleSentence?.trim();
  const term = entry.term?.trim();
  if (!sentence || !term || entry.kind !== 'word') return null;

  const exactRegex = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
  const exactMatch = sentence.match(exactRegex);
  if (exactMatch && exactMatch[0]) {
    const matched = exactMatch[0];
    return {
      maskedSentence: sentence.replace(exactRegex, '_____'),
      targetWord: matched,
      hintMask: buildWordHint(matched),
    };
  }

  // Попытка найти словоформу с общим корнем (например, изучать -> studied / studies)
  if (term.length >= 5 && !/\s/.test(term)) {
    const stem = term.slice(0, Math.max(4, term.length - 2));
    const stemRegex = new RegExp(`\\b${escapeRegex(stem)}[a-zA-Z]*\\b`, 'i');
    const stemMatch = sentence.match(stemRegex);
    if (stemMatch && stemMatch[0]) {
      const matched = stemMatch[0];
      return {
        maskedSentence: sentence.replace(stemRegex, '_____'),
        targetWord: matched,
        hintMask: buildWordHint(matched),
      };
    }
  }

  return null;
}

/**
 * Формирует список из 4 правдоподобных вариантов ответа для квиза:
 * - приоритет дистракторам того же типа (word/grammar) и похожей длины;
 * - детерминированная ротация пула по target.id, чтобы варианты не повторялись между вопросами.
 */
export function buildQuizOptions(
  target: DictionaryEntry,
  pool: DictionaryEntry[],
  fallbackDistractors: string[] = ['время', 'движение', 'результат', 'сообщество', 'структура'],
  direction: 'en-to-ru' | 'ru-to-en' = 'en-to-ru'
): string[] {
  const pickField = (item: DictionaryEntry) =>
    direction === 'ru-to-en' ? item.term : item.translation;

  const targetText = pickField(target);
  const targetNorm = normalizeAnswer(targetText);
  const targetLen = targetText.length;

  const candidates = pool.filter(
    (item) =>
      item.id !== target.id && normalizeAnswer(pickField(item)) !== targetNorm
  );

  // Сначала того же типа (word vs grammar) и схожей длины
  const sorted = [...candidates].sort((a, b) => {
    const aKindPenalty = a.kind === target.kind ? 0 : 1;
    const bKindPenalty = b.kind === target.kind ? 0 : 1;
    if (aKindPenalty !== bKindPenalty) return aKindPenalty - bKindPenalty;
    const aLenDiff = Math.abs(pickField(a).length - targetLen);
    const bLenDiff = Math.abs(pickField(b).length - targetLen);
    if (Math.abs(aLenDiff - bLenDiff) > 4) return aLenDiff - bLenDiff;
    const aHash = ((a.id * 2654435761) ^ (target.id * 40503)) >>> 0;
    const bHash = ((b.id * 2654435761) ^ (target.id * 40503)) >>> 0;
    return aHash - bHash;
  });

  const distractors: string[] = [];
  const seenNorm = new Set<string>([targetNorm]);
  for (const item of sorted) {
    const candidate = pickField(item);
    const norm = normalizeAnswer(candidate);
    if (!seenNorm.has(norm)) {
      seenNorm.add(norm);
      distractors.push(candidate);
    }
    if (distractors.length >= 3) break;
  }

  for (const fb of fallbackDistractors) {
    if (distractors.length >= 3) break;
    const norm = normalizeAnswer(fb);
    if (!seenNorm.has(norm)) {
      seenNorm.add(norm);
      distractors.push(fb);
    }
  }

  const combined = [targetText, ...distractors.slice(0, 3)];
  const shift = ((target.id * 7) + combined.length) % combined.length;
  return [...combined.slice(shift), ...combined.slice(0, shift)];
}

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? SUPPORTED_LANGUAGES[0]
  );
}

export function getModeLabelRu(mode: ExerciseMode): string {
  const labels: Record<ExerciseMode, string> = {
    quiz: 'Выбор перевода',
    flashcards: 'Карточки',
    typing: 'Ввод перевода',
    cloze: 'Вставить слово',
    grammar: 'Собрать фразу',
    match: 'Найти пару',
  };
  return labels[mode] ?? mode;
}
