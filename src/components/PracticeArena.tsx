import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildClozePrompt,
  buildMatchPairsRound,
  buildQuizOptions,
  buildWordHint,
  containsJapanese,
  evaluateTypingAnswer,
  getLanguageMeta,
  isAnswerCorrect,
  joinBuilderTokens,
  tokenizePhraseForBuilder,
} from '../shared/gamification';
import type { DictionaryEntry, ExerciseMode, LanguageCode } from '../shared/types';
import { apiClient } from '../services/apiClient';
import { canSpeak, speakTerm } from '../utils/speech';
import { PracticeSetupPanel } from './practice/PracticeSetupPanel';

interface PracticeArenaProps {
  activeLanguage: LanguageCode;
  deck: DictionaryEntry[];
  onCompleted: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type DirectionMode = 'en-to-ru' | 'ru-to-en';
type DeckFilterMode = 'sm2' | 'words' | 'grammar' | 'weak' | 'random';

interface AttemptRecord {
  entryId: number;
  term: string;
  translation: string;
  quality: number;
  correct: boolean;
  almost?: boolean;
  prevMastery: number;
  prevIntervalDays: number;
  prevEaseFactor: number;
}

interface PendingFeedback {
  status: 'exact' | 'almost' | 'wrong';
  quality: number;
  correct: boolean;
  message: string;
  expectedAnswer: string;
}

interface Sm2DeltaRow extends AttemptRecord {
  nextMastery?: number;
  nextIntervalDays?: number;
  nextEaseFactor?: number;
}


function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.abs((i * 1103515245 + seed * 12345) % (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  activeLanguage,
  deck,
  onCompleted,
  onNavigate,
}) => {
  const [mode, setMode] = useState<ExerciseMode>('quiz');
  const [sessionActive, setSessionActive] = useState(false);

  // Параметры сессии (настраиваются в лобби)
  const [direction, setDirection] = useState<DirectionMode>('en-to-ru');
  const [sessionSize, setSessionSize] = useState<number>(10);
  const [deckFilter, setDeckFilter] = useState<DeckFilterMode>('sm2');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [roundSeed, setRoundSeed] = useState(1);

  // Пользовательская переопределённая колода (например, для «Отработать ошибки»)
  const [customDeckIds, setCustomDeckIds] = useState<number[] | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);

  // Состояние конкретных режимов
  const [cardFlipped, setCardFlipped] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<PendingFeedback | null>(null);

  // Для конструктора грамматики
  const [chosenTokens, setChosenTokens] = useState<number[]>([]);

  // Для режима «Сопоставление пар»
  const [selectedLeftId, setSelectedLeftId] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [failedMatchIds, setFailedMatchIds] = useState<Set<number>>(new Set());
  const [matchErrorFlash, setMatchErrorFlash] = useState<string | null>(null);

  const [sessionResult, setSessionResult] = useState<{
    xpEarned: number;
    accuracy: number;
    comboBonusXp: number;
    breakdown: Sm2DeltaRow[];
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const autoTimerRef = useRef<number | null>(null);
  const typingInputRef = useRef<HTMLInputElement | null>(null);
  const speechAvailable = canSpeak();

  const clearAutoTimer = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAutoTimer(), []);

  // Подсчёт карточек, пригодных для Cloze и Grammar Builder
  const clozeEligibleCount = useMemo(
    () => deck.filter((d) => buildClozePrompt(d) !== null).length,
    [deck]
  );

  const grammarEligibleCount = useMemo(
    () =>
      deck.filter(
        (d) =>
          d.kind === 'grammar' ||
          d.term.trim().split(/\s+/).length >= 3 ||
          (containsJapanese(d.term) && d.term.trim().length >= 5) ||
          (containsJapanese(d.exampleSentence) && d.exampleSentence.trim().length >= 6)
      ).length,
    [deck]
  );

  const activeDeck = useMemo(() => {
    if (customDeckIds && customDeckIds.length > 0) {
      const idSet = new Set(customDeckIds);
      const matched = deck.filter((d) => idSet.has(d.id));
      if (matched.length > 0) return matched;
    }

    let pool = [...deck];
    if (deckFilter === 'words') {
      const onlyWords = pool.filter((d) => d.kind === 'word');
      if (onlyWords.length > 0) pool = onlyWords;
    } else if (deckFilter === 'grammar') {
      const onlyGrammar = pool.filter((d) => d.kind === 'grammar');
      if (onlyGrammar.length > 0) pool = onlyGrammar;
    } else if (deckFilter === 'weak') {
      const weak = pool.filter((d) => d.masteryLevel <= 2);
      if (weak.length > 0) pool = weak;
    } else if (deckFilter === 'random') {
      pool = shuffleDeterministic(pool, roundSeed);
    }

    if (mode === 'cloze') {
      const clozeCards = pool.filter((d) => buildClozePrompt(d) !== null);
      if (clozeCards.length > 0) pool = clozeCards;
    } else if (mode === 'grammar') {
      const grammarOrPhrases = pool.filter(
        (d) =>
          d.kind === 'grammar' ||
          d.term.trim().split(/\s+/).length >= 3 ||
          (containsJapanese(d.term) && d.term.trim().length >= 5) ||
          (containsJapanese(d.exampleSentence) && d.exampleSentence.trim().length >= 6)
      );
      if (grammarOrPhrases.length > 0) pool = grammarOrPhrases;
    } else if (mode === 'match') {
      return pool.slice(0, Math.min(8, Math.max(4, sessionSize === 5 ? 5 : 6)));
    }

    return pool.slice(0, sessionSize);
  }, [deck, mode, deckFilter, sessionSize, roundSeed, customDeckIds]);

  const currentItem = activeDeck[currentIndex] ?? null;

  const clozePrompt = useMemo(() => {
    if (!currentItem || mode !== 'cloze') return null;
    return buildClozePrompt(currentItem);
  }, [currentItem, mode]);

  const quizOptions = useMemo(() => {
    if (!currentItem || mode !== 'quiz') return [];
    return buildQuizOptions(currentItem, deck, undefined, direction);
  }, [currentItem, deck, mode, direction]);

  const matchRound = useMemo(() => {
    if (mode !== 'match') return { left: [], right: [] };
    return buildMatchPairsRound(activeDeck, activeDeck.length);
  }, [activeDeck, mode]);

  const builderExpectedPhrase = useMemo(() => {
    if (!currentItem) return '';
    const example = currentItem.exampleSentence?.trim() ?? '';
    const hasRichExample =
      example.split(/\s+/).length >= 3 || (containsJapanese(example) && example.length >= 6);
    return hasRichExample ? example : currentItem.term;
  }, [currentItem]);

  const builderSourceTokens = useMemo(() => {
    if (!currentItem || !builderExpectedPhrase) return [];
    return tokenizePhraseForBuilder(builderExpectedPhrase);
  }, [currentItem, builderExpectedPhrase]);

  // Автоозвучивание новой карточки, если включён переключатель
  useEffect(() => {
    if (!sessionActive || !autoSpeak || !speechAvailable || !currentItem) return;
    if (mode === 'match' || mode === 'cloze' || mode === 'grammar') return;
    if (direction === 'ru-to-en') return;
    speakTerm(currentItem.term, currentItem.language);
  }, [sessionActive, autoSpeak, speechAvailable, currentItem, mode, direction]);

  // Автофокус на поле ввода при переходе к следующему слову
  useEffect(() => {
    if (!sessionActive || feedback !== null) return;
    if (mode === 'typing' || mode === 'cloze') {
      typingInputRef.current?.focus();
    }
  }, [sessionActive, currentIndex, mode, feedback]);

  const resetCardState = () => {
    clearAutoTimer();
    setCardFlipped(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setShowHint(false);
    setFeedback(null);
    setChosenTokens([]);
  };

  const startSession = (selectedMode: ExerciseMode, retryIds: number[] | null = null) => {
    clearAutoTimer();
    setCustomDeckIds(retryIds);
    setRoundSeed((s) => s + 1);
    setMode(selectedMode);
    setSessionActive(true);
    setCurrentIndex(0);
    setCombo(0);
    setMaxCombo(0);
    setAttempts([]);
    setCardFlipped(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setShowHint(false);
    setFeedback(null);
    setChosenTokens([]);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setFailedMatchIds(new Set());
    setMatchErrorFlash(null);
    setSessionResult(null);
    setError(null);
  };

  const finishSession = async (finalAttempts: AttemptRecord[], nextMaxCombo: number) => {
    clearAutoTimer();
    setSaving(true);
    setError(null);
    try {
      const res = await apiClient.completePractice({
        language: activeLanguage,
        mode,
        maxCombo: nextMaxCombo,
        attempts: finalAttempts.map((a) => ({
          entryId: a.entryId,
          quality: a.quality,
          correct: a.correct,
        })),
      });

      const updatedById = new Map<number, DictionaryEntry>();
      for (const updated of res.updatedEntries ?? []) {
        updatedById.set(updated.id, updated);
      }

      const breakdown: Sm2DeltaRow[] = finalAttempts.map((a) => {
        const after = updatedById.get(a.entryId);
        return {
          ...a,
          nextMastery: after?.masteryLevel,
          nextIntervalDays: after?.intervalDays,
          nextEaseFactor: after?.easeFactor,
        };
      });

      setSessionResult({
        xpEarned: res.xpEarned,
        accuracy: res.accuracy,
        comboBonusXp: res.comboBonusXp,
        breakdown,
      });
      setSessionActive(false);
      setCustomDeckIds(null);
      await onCompleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения результата');
    } finally {
      setSaving(false);
    }
  };

  const commitCurrentAttemptAndProceed = async (
    item: DictionaryEntry,
    quality: number,
    correct: boolean,
    almost = false
  ) => {
    clearAutoTimer();
    const nextCombo = correct ? combo + 1 : 0;
    const nextMax = Math.max(maxCombo, nextCombo);
    setCombo(nextCombo);
    setMaxCombo(nextMax);

    const nextAttempts: AttemptRecord[] = [
      ...attempts,
      {
        entryId: item.id,
        term: item.term,
        translation: item.translation,
        quality,
        correct,
        almost,
        prevMastery: item.masteryLevel,
        prevIntervalDays: item.intervalDays,
        prevEaseFactor: item.easeFactor,
      },
    ];
    setAttempts(nextAttempts);

    if (currentIndex + 1 < activeDeck.length) {
      setCurrentIndex((i) => i + 1);
      resetCardState();
      return;
    }

    await finishSession(nextAttempts, nextMax);
  };

  const showAnswerFeedback = (nextFeedback: PendingFeedback, item: DictionaryEntry) => {
    setFeedback(nextFeedback);
    if (autoSpeak && speechAvailable && (mode === 'cloze' || mode === 'grammar' || direction === 'ru-to-en')) {
      speakTerm(mode === 'grammar' ? builderExpectedPhrase : item.term, item.language);
    }
    if (autoAdvance) {
      clearAutoTimer();
      autoTimerRef.current = window.setTimeout(() => {
        void commitCurrentAttemptAndProceed(
          item,
          nextFeedback.quality,
          nextFeedback.correct,
          nextFeedback.status === 'almost'
        );
      }, 1150);
    }
  };

  const handleProceedAfterFeedback = () => {
    if (!currentItem || !feedback || saving) return;
    void commitCurrentAttemptAndProceed(
      currentItem,
      feedback.quality,
      feedback.correct,
      feedback.status === 'almost'
    );
  };

  const handleQuizPick = (option: string) => {
    if (!currentItem || selectedOption !== null || feedback !== null) return;
    setSelectedOption(option);
    const expectedAnswer = direction === 'ru-to-en' ? currentItem.term : currentItem.translation;
    const correct = option === expectedAnswer;
    showAnswerFeedback(
      {
        status: correct ? 'exact' : 'wrong',
        quality: correct ? 5 : 1,
        correct,
        message: correct ? 'Верно!' : 'Неверно — правильный ответ ниже.',
        expectedAnswer,
      },
      currentItem
    );
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || feedback !== null) return;
    const expectedAnswer = direction === 'ru-to-en' ? currentItem.term : currentItem.translation;
    const evaluation = evaluateTypingAnswer(typedAnswer, expectedAnswer);
    const quality = evaluation.correct && showHint ? Math.min(evaluation.quality, 3) : evaluation.quality;
    showAnswerFeedback(
      {
        status: evaluation.status,
        quality,
        correct: evaluation.correct,
        message:
          evaluation.status === 'exact'
            ? showHint
              ? 'Верно (с подсказкой).'
              : 'Верно!'
            : evaluation.status === 'almost'
              ? `Почти! Небольшая опечатка — засчитано («${evaluation.matchedVariant}»).`
              : 'Неверно — проверьте написание ниже.',
        expectedAnswer,
      },
      currentItem
    );
  };

  const handleClozeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || feedback !== null) return;
    const targetWord = clozePrompt?.targetWord ?? currentItem.term;
    const evaluation = evaluateTypingAnswer(typedAnswer, `${targetWord};${currentItem.term}`);
    const quality = evaluation.correct && showHint ? Math.min(evaluation.quality, 3) : evaluation.quality;
    showAnswerFeedback(
      {
        status: evaluation.status,
        quality,
        correct: evaluation.correct,
        message:
          evaluation.status === 'exact'
            ? showHint
              ? 'Верно (с подсказкой).'
              : 'Точно в контексте!'
            : evaluation.status === 'almost'
              ? `Почти точно! Засчитано, корректная форма: «${targetWord}».`
              : `В предложении пропущено слово «${targetWord}».`,
        expectedAnswer: targetWord,
      },
      currentItem
    );
  };

  const handleBuilderCheck = () => {
    if (!currentItem || feedback !== null) return;
    const selectedTokenStrings = chosenTokens.map((idx) => builderSourceTokens[idx]);
    const assembled = joinBuilderTokens(selectedTokenStrings, currentItem.language);
    const correct = isAnswerCorrect(assembled, builderExpectedPhrase);
    showAnswerFeedback(
      {
        status: correct ? 'exact' : 'wrong',
        quality: correct ? (showHint ? 4 : 5) : 2,
        correct,
        message: correct
          ? 'Отлично! Порядок слов и грамматическая форма собраны верно.'
          : 'Сравните собранную фразу с эталонным примером.',
        expectedAnswer: builderExpectedPhrase,
      },
      currentItem
    );
  };

  const handleMatchRightClick = (rightEntryId: number) => {
    if (selectedLeftId === null || matchedIds.includes(rightEntryId) || saving) return;

    if (selectedLeftId === rightEntryId) {
      const nextMatched = [...matchedIds, rightEntryId];
      const nextCombo = combo + 1;
      const nextMax = Math.max(maxCombo, nextCombo);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setMatchErrorFlash(null);

      if (nextMatched.length >= matchRound.left.length) {
        const finalAttempts: AttemptRecord[] = activeDeck
          .slice(0, matchRound.left.length)
          .map((entry) => {
            const hadError = failedMatchIds.has(entry.id);
            return {
              entryId: entry.id,
              term: entry.term,
              translation: entry.translation,
              quality: hadError ? 2 : 5,
              correct: !hadError,
              prevMastery: entry.masteryLevel,
              prevIntervalDays: entry.intervalDays,
              prevEaseFactor: entry.easeFactor,
            };
          });
        autoTimerRef.current = window.setTimeout(() => {
          void finishSession(finalAttempts, nextMax);
        }, 450);
      }
    } else {
      const nextFailed = new Set(failedMatchIds);
      nextFailed.add(selectedLeftId);
      setFailedMatchIds(nextFailed);
      setCombo(0);
      setMatchErrorFlash('Пара не совпадает — попробуйте другой перевод.');
      setSelectedLeftId(null);
    }
  };

  // Горячие клавиши: 1–4, Space, Enter, H (подсказка), R (озвучивание), Backspace (откат токена)
  useEffect(() => {
    if (!sessionActive || saving) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInputFocused = tag === 'INPUT' || tag === 'TEXTAREA';

      if (feedback !== null && (e.key === 'Enter' || (!isInputFocused && e.code === 'Space'))) {
        e.preventDefault();
        handleProceedAfterFeedback();
        return;
      }

      if (isInputFocused) return;

      if (e.key.toLowerCase() === 'r' && speechAvailable && currentItem && mode !== 'match') {
        e.preventDefault();
        speakTerm(mode === 'grammar' ? builderExpectedPhrase : currentItem.term, currentItem.language);
        return;
      }

      if (e.key.toLowerCase() === 'h' && feedback === null && (mode === 'typing' || mode === 'cloze' || mode === 'grammar')) {
        e.preventDefault();
        setShowHint((prev) => !prev);
        return;
      }

      if (mode === 'quiz' && selectedOption === null && feedback === null) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < quizOptions.length) {
          e.preventDefault();
          handleQuizPick(quizOptions[idx]);
        }
      } else if (mode === 'flashcards') {
        if (e.code === 'Space' && !cardFlipped) {
          e.preventDefault();
          setCardFlipped(true);
        } else if (cardFlipped && currentItem) {
          const map: Record<string, { q: number; ok: boolean }> = {
            '1': { q: 1, ok: false },
            '2': { q: 3, ok: true },
            '3': { q: 4, ok: true },
            '4': { q: 5, ok: true },
          };
          const picked = map[e.key];
          if (picked) {
            e.preventDefault();
            void commitCurrentAttemptAndProceed(currentItem, picked.q, picked.ok);
          }
        }
      } else if (mode === 'grammar' && e.key === 'Backspace' && feedback === null && chosenTokens.length > 0) {
        e.preventDefault();
        setChosenTokens((prev) => prev.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const langMeta = getLanguageMeta(activeLanguage);
  const missedEntries = useMemo(
    () => (sessionResult ? sessionResult.breakdown.filter((b) => !b.correct) : []),
    [sessionResult]
  );

  if (deck.length === 0) {
    return (
      <div className="washi-card rounded-2xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-[#1E2023]">
          Словарь по языку «{langMeta.nameRu}» пуст
        </h1>
        <p className="mt-2 text-sm text-[#4D5259]">
          Добавьте хотя бы одно слово или грамматическую конструкцию, чтобы запустить игровые
          упражнения.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/dictionary')}
          className="mt-6 rounded-xl bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
        >
          Открыть словарь
        </button>
      </div>
    );
  }

  const promptHintMask = (() => {
    if (!currentItem) return '';
    if (mode === 'cloze') return clozePrompt?.hintMask ?? buildWordHint(currentItem.term);
    if (mode === 'typing') {
      return buildWordHint(direction === 'ru-to-en' ? currentItem.term : currentItem.translation);
    }
    return '';
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            {langMeta.nameRu} · Карточек в словаре: {deck.length}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Тренировки
          </h1>
        </div>

        {sessionActive && (
          <div className="flex items-center gap-4 font-mono text-sm tabular-nums">
            <span className="text-[#4D5259]">
              {mode === 'match'
                ? `Пар: ${matchedIds.length} / ${matchRound.left.length}`
                : `Шаг ${currentIndex + 1} / ${activeDeck.length}`}
            </span>
            <span className="font-semibold text-[#B54636]">Комбо x{combo}</span>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
        >
          {error}
        </div>
      )}

      {/* Итоговый баннер с SM-2 дельтами и кнопкой «Отработать ошибки» */}
      {sessionResult && !sessionActive && (
        <div className="rounded-2xl border border-[#3E6249]/35 bg-[#E6EFE8] p-6 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-6 w-6 text-[#3E6249] shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E2023]">
                  Тренировка завершена
                </h2>
                <p className="mt-1 text-sm text-[#2C4834] tabular-nums">
                  Точность: {sessionResult.accuracy}% · +{sessionResult.xpEarned} XP
                  {sessionResult.comboBonusXp > 0 ? ` (за серию +${sessionResult.comboBonusXp} XP)` : ''}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {missedEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startSession(
                      mode === 'match' ? 'quiz' : mode,
                      missedEntries.map((m) => m.entryId)
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-[#B54636]/40 bg-[#FAF7F0] px-4 py-2.5 text-sm font-semibold text-[#8F2F22] hover:bg-[#B54636]/8 whitespace-nowrap cursor-pointer"
                >
                  Отработать ошибки ({missedEntries.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => startSession(mode)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Новый раунд
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] p-4 overflow-x-auto">
            <div className="mb-2 text-xs font-medium text-[#686258]">
              Когда повторить слова снова
            </div>
            <div className="divide-y divide-[#E5DDD0] min-w-[520px]">
              {sessionResult.breakdown.map((item, idx) => (
                <div
                  key={`${item.entryId}-${idx}`}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#1E2023]">{item.term}</span>
                    <span className="text-[#8E867A]"> — </span>
                    <span className="text-[#4D5259]">{item.translation}</span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    {item.nextIntervalDays !== undefined && item.nextMastery !== undefined && (
                      <div className="font-mono text-[11px] text-[#686258] tabular-nums text-right">
                        <span>
                          через <strong className="text-[#1E2023]">{item.nextIntervalDays} дн.</strong>
                        </span>
                        <span className="mx-1.5 text-[#CFC4B2]">·</span>
                        <span>
                          знание {item.prevMastery}→{item.nextMastery}/5
                        </span>
                      </div>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold w-24 justify-end ${
                        item.correct
                          ? item.almost
                            ? 'text-[#8B6220]'
                            : 'text-[#3E6249]'
                          : 'text-[#B54636]'
                      }`}
                    >
                      {item.correct ? (
                        item.almost ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Почти
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Верно
                          </>
                        )
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Повторить
                        </>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Настройки сессии + Лобби выбора из 6 режимов */}
      {!sessionActive && (
        <PracticeSetupPanel
          activeLanguage={activeLanguage}
          direction={direction}
          onChangeDirection={setDirection}
          sessionSize={sessionSize}
          onChangeSessionSize={setSessionSize}
          deckFilter={deckFilter}
          onChangeDeckFilter={setDeckFilter}
          autoAdvance={autoAdvance}
          onToggleAutoAdvance={setAutoAdvance}
          speechAvailable={speechAvailable}
          autoSpeak={autoSpeak}
          onToggleAutoSpeak={setAutoSpeak}
          clozeEligibleCount={clozeEligibleCount}
          grammarEligibleCount={grammarEligibleCount}
          onStartSession={startSession}
        />
      )}

      {/* Активный этап: режим «Сопоставление пар» */}
      {sessionActive && mode === 'match' && (
        <div className="mx-auto max-w-3xl washi-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E2023]">
                Соедините слово и перевод
              </h2>
              <p className="mt-1 text-xs text-[#686258]">
                Сначала выберите слово в левом столбце, затем подходящий перевод справа.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#23425E] tabular-nums">
              {matchedIds.length} / {matchRound.left.length}
            </span>
          </div>

          {matchErrorFlash && (
            <div className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-2.5 text-xs font-medium text-[#8F2F22]">
              {matchErrorFlash}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2.5">
              {matchRound.left.map((tile) => {
                const isDone = matchedIds.includes(tile.entryId);
                const isSelected = selectedLeftId === tile.entryId;
                return (
                  <button
                    key={`l-${tile.entryId}`}
                    type="button"
                    disabled={isDone || saving}
                    onClick={() => {
                      setSelectedLeftId(tile.entryId);
                      setMatchErrorFlash(null);
                    }}
                    className={`w-full rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${
                      isDone
                        ? 'border-[#3E6249]/30 bg-[#E6EFE8] text-[#3E6249] opacity-70'
                        : isSelected
                          ? 'border-[#23425E] bg-[#E8EEF3] text-[#23425E]'
                          : 'border-[#D8CFC0] bg-[#FAF7F0] text-[#1E2023] hover:border-[#23425E]/50'
                    }`}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {matchRound.right.map((tile) => {
                const isDone = matchedIds.includes(tile.entryId);
                return (
                  <button
                    key={`r-${tile.entryId}`}
                    type="button"
                    disabled={isDone || selectedLeftId === null || saving}
                    onClick={() => handleMatchRightClick(tile.entryId)}
                    className={`w-full rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                      isDone
                        ? 'border-[#3E6249]/30 bg-[#E6EFE8] text-[#3E6249] opacity-70'
                        : selectedLeftId !== null
                          ? 'border-[#CFC4B2] bg-[#F0EBE0] text-[#1E2023] hover:border-[#23425E] hover:bg-[#E8EEF3]'
                          : 'border-[#E5DDD0] bg-[#F4EFE6]/60 text-[#8E867A]'
                    }`}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#E5DDD0] pt-4 text-right">
            <button
              type="button"
              onClick={() => {
                clearAutoTimer();
                setSessionActive(false);
              }}
              className="text-xs font-medium text-[#686258] hover:text-[#1E2023] cursor-pointer"
            >
              Завершить досрочно
            </button>
          </div>
        </div>
      )}

      {/* Активный этап: режимы с поочерёдными карточками */}
      {sessionActive && mode !== 'match' && currentItem && (
        <div className="mx-auto max-w-2xl washi-card rounded-2xl p-6 sm:p-10">
          {/* Прогресс-бар */}
          <div className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DDD0]">
            <div
              className="h-full rounded-full bg-[#23425E] transition-all duration-300"
              style={{ width: `${Math.round(((currentIndex + 1) / activeDeck.length) * 100)}%` }}
            />
          </div>

          <div className="text-center">
            <p className="text-xs font-medium text-[#686258]">
              {mode === 'cloze'
                ? 'Вставьте пропущенное слово'
                : currentItem.kind === 'grammar'
                  ? 'Грамматика'
                  : 'Слово'}
              {mode !== 'cloze' && direction === 'en-to-ru' && currentItem.transcription
                ? ` · ${currentItem.transcription}`
                : ''}
            </p>

            {mode === 'cloze' ? (
              <div className="mt-4 space-y-3">
                <p className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#1E2023]">
                  {clozePrompt ? clozePrompt.maskedSentence : currentItem.term}
                </p>
                <p className="text-sm font-medium text-[#23425E]">
                  Подсказка перевода: {currentItem.translation}
                </p>
              </div>
            ) : (
              <div className="mt-3 flex items-center justify-center gap-3">
                <h2 className="font-display text-2xl font-bold text-[#1E2023] sm:text-3xl">
                  {mode === 'grammar'
                    ? currentItem.translation
                    : direction === 'ru-to-en'
                      ? currentItem.translation
                      : currentItem.term}
                </h2>
                {speechAvailable && mode !== 'grammar' && direction === 'en-to-ru' && (
                  <button
                    type="button"
                    title="Озвучить произношение (R)"
                    aria-label={`Озвучить «${currentItem.term}»`}
                    onClick={() => speakTerm(currentItem.term, currentItem.language)}
                    className="rounded-xl border border-[#D8CFC0] bg-[#F0EBE0] p-2.5 text-[#4D5259] hover:border-[#23425E]/40 hover:text-[#23425E] transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {currentItem.grammarNote && mode !== 'grammar' && mode !== 'cloze' && (
              <p className="mt-2.5 text-xs text-[#686258]">{currentItem.grammarNote}</p>
            )}
            {mode === 'grammar' && showHint && (
              <p className="mt-2.5 rounded-lg border border-[#8B6220]/25 bg-[#F4EBD6]/70 px-3 py-1.5 text-xs text-[#6E4D16] inline-block">
                Схема: {currentItem.transcription || currentItem.grammarNote || 'Обратите внимание на порядок слов'}
              </p>
            )}
          </div>

          {/* Режим: Флеш-карточки */}
          {mode === 'flashcards' && (
            <div className="mt-9 space-y-6">
              {!cardFlipped ? (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setCardFlipped(true)}
                    className="rounded-xl bg-[#23425E] px-6 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] cursor-pointer"
                  >
                    Показать ответ и пример (Пробел)
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="rounded-xl border border-[#E5DDD0] bg-[#F0EBE0] p-5 text-center space-y-2">
                    <div className="font-display text-xl font-bold text-[#1E2023]">
                      {direction === 'ru-to-en' ? currentItem.term : currentItem.translation}
                    </div>
                    {direction === 'ru-to-en' && currentItem.transcription && (
                      <div className="font-mono text-xs text-[#686258]">{currentItem.transcription}</div>
                    )}
                    {currentItem.exampleSentence && (
                      <p className="text-sm italic text-[#4D5259]">{currentItem.exampleSentence}</p>
                    )}
                  </div>

                  <div>
                    <p className="mb-3 text-center text-xs text-[#686258]">
                      Насколько уверенно вы вспомнили значение? (клавиши 1–4)
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void commitCurrentAttemptAndProceed(currentItem, 1, false)}
                        className="rounded-xl border border-[#B54636]/35 bg-[#B54636]/8 px-3 py-2.5 text-xs font-semibold text-[#8F2F22] hover:bg-[#B54636]/15 cursor-pointer"
                      >
                        1 · Забыл
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void commitCurrentAttemptAndProceed(currentItem, 3, true)}
                        className="rounded-xl border border-[#8B6220]/35 bg-[#F4EBD6] px-3 py-2.5 text-xs font-semibold text-[#6E4D16] hover:bg-[#EFE2C2] cursor-pointer"
                      >
                        2 · Сложно
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void commitCurrentAttemptAndProceed(currentItem, 4, true)}
                        className="rounded-xl border border-[#23425E]/35 bg-[#E8EEF3] px-3 py-2.5 text-xs font-semibold text-[#23425E] hover:bg-[#DCE6EE] cursor-pointer"
                      >
                        3 · Хорошо
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void commitCurrentAttemptAndProceed(currentItem, 5, true)}
                        className="rounded-xl border border-[#3E6249]/35 bg-[#E6EFE8] px-3 py-2.5 text-xs font-semibold text-[#2C4834] hover:bg-[#D8E7DC] cursor-pointer"
                      >
                        4 · Легко
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Режим: Квиз-блиц */}
          {mode === 'quiz' && (
            <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {quizOptions.map((option, optIdx) => {
                const expectedAnswer = direction === 'ru-to-en' ? currentItem.term : currentItem.translation;
                const isSelected = selectedOption === option;
                const isRight = option === expectedAnswer;
                let btnStyle =
                  'border-[#D8CFC0] bg-[#FAF7F0] text-[#1E2023] hover:border-[#23425E] hover:bg-[#F0EBE0]';
                if (selectedOption !== null) {
                  if (isRight) {
                    btnStyle = 'border-[#3E6249] bg-[#E6EFE8] text-[#2C4834]';
                  } else if (isSelected) {
                    btnStyle = 'border-[#B54636] bg-[#B54636]/10 text-[#8F2F22]';
                  } else {
                    btnStyle = 'border-[#E5DDD0] bg-[#F4EFE6]/60 text-[#8E867A]';
                  }
                }
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={selectedOption !== null || saving}
                    onClick={() => handleQuizPick(option)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${btnStyle}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#D8CFC0] bg-[#F0EBE0] font-mono text-[11px] text-[#4D5259]">
                      {optIdx + 1}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Режимы: Спринт перевода и Контекстный пропуск */}
          {(mode === 'typing' || mode === 'cloze') && (
            <form
              onSubmit={mode === 'cloze' ? handleClozeSubmit : handleTypingSubmit}
              className="mt-9 space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="typing-answer" className="block text-xs font-semibold text-[#4D5259]">
                    {mode === 'cloze'
                      ? 'Введите пропущенное слово (или его начальную форму)'
                      : direction === 'ru-to-en'
                        ? `Введите слово на языке «${langMeta.nameRu}»`
                        : 'Введите перевод на русском языке'}
                  </label>
                  {feedback === null && (
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B6220] hover:underline cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showHint ? 'Скрыть подсказку' : 'Подсказка (H)'}
                    </button>
                  )}
                </div>
                {showHint && feedback === null && promptHintMask && (
                  <p className="mt-1.5 font-mono text-xs text-[#8B6220]">
                    Маска: {promptHintMask}
                  </p>
                )}
                <input
                  ref={typingInputRef}
                  id="typing-answer"
                  type="text"
                  autoFocus
                  required
                  disabled={feedback !== null}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder={mode === 'cloze' ? 'Пропущенное слово...' : 'Ваш ответ...'}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-4 py-3 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
                />
              </div>

              {feedback === null && (
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-[#23425E] px-4 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 cursor-pointer"
                >
                  Проверить ответ (Enter)
                </button>
              )}
            </form>
          )}

          {/* Режим: Конструктор фраз */}
          {mode === 'grammar' && (
            <div className="mt-9 space-y-5">
              <div className="min-h-14 rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] p-3.5 flex flex-wrap gap-2">
                {chosenTokens.length === 0 ? (
                  <span className="text-xs text-[#686258]">
                    Нажимайте на фрагменты ниже, чтобы собрать фразу (Backspace — отменить последний)...
                  </span>
                ) : (
                  chosenTokens.map((tokenIdx, pos) => (
                    <button
                      key={`${tokenIdx}-${pos}`}
                      type="button"
                      disabled={feedback !== null}
                      onClick={() =>
                        setChosenTokens((prev) => prev.filter((_, idx) => idx !== pos))
                      }
                      className="rounded-lg border border-[#23425E]/40 bg-[#E8EEF3] px-3 py-1.5 text-sm font-semibold text-[#23425E] hover:bg-[#B54636]/10 hover:border-[#B54636]/40 hover:text-[#B54636] transition-colors cursor-pointer"
                    >
                      {builderSourceTokens[tokenIdx]}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {builderSourceTokens.map((tok, idx) => {
                  const used = chosenTokens.includes(idx);
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      disabled={used || feedback !== null}
                      onClick={() => setChosenTokens((prev) => [...prev, idx])}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                        used
                          ? 'border-[#E5DDD0] bg-[#F4EFE6]/60 text-[#A89F92]'
                          : 'border-[#CFC4B2] bg-[#FAF7F0] text-[#1E2023] hover:border-[#23425E]'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              {feedback === null && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setChosenTokens([])}
                      className="rounded-xl border border-[#D8CFC0] bg-[#F0EBE0] px-4 py-2 text-xs font-medium text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
                    >
                      Сбросить
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#F4EBD6]/70 px-3 py-2 text-xs font-semibold text-[#8B6220] hover:border-[#8B6220]/45 cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showHint ? 'Скрыть схему' : 'Подсказка (H)'}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={chosenTokens.length === 0 || saving}
                    onClick={handleBuilderCheck}
                    className="rounded-xl bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                  >
                    Проверить фразу
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Панель мгновенного разбора ответа + ручной переход «Далее →» */}
          {feedback !== null && (
            <div
              className={`mt-6 rounded-xl border p-4 space-y-2.5 ${
                feedback.status === 'exact'
                  ? 'border-[#3E6249]/35 bg-[#E6EFE8]'
                  : feedback.status === 'almost'
                    ? 'border-[#8B6220]/35 bg-[#F4EBD6]'
                    : 'border-[#B54636]/35 bg-[#B54636]/8'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div
                    className={`flex items-center gap-1.5 text-sm font-bold ${
                      feedback.status === 'exact'
                        ? 'text-[#2C4834]'
                        : feedback.status === 'almost'
                          ? 'text-[#6E4D16]'
                          : 'text-[#8F2F22]'
                    }`}
                  >
                    {feedback.status === 'exact' ? (
                      <Sparkles className="h-4 w-4 shrink-0" />
                    ) : feedback.status === 'almost' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                  {!feedback.correct && (
                    <p className="text-xs font-semibold text-[#1E2023]">
                      Правильный ответ: {feedback.expectedAnswer}
                    </p>
                  )}
                  {currentItem.exampleSentence && (
                    <p className="text-xs italic text-[#2C3137]">
                      {currentItem.exampleSentence}
                    </p>
                  )}
                  {currentItem.grammarNote && (mode === 'cloze' || mode === 'grammar' || direction === 'ru-to-en') && (
                    <p className="text-[11px] text-[#4D5259]">{currentItem.grammarNote}</p>
                  )}
                </div>

                {speechAvailable && (
                  <button
                    type="button"
                    title="Озвучить (R)"
                    aria-label="Озвучить пример"
                    onClick={() =>
                      speakTerm(mode === 'grammar' ? builderExpectedPhrase : currentItem.term, currentItem.language)
                    }
                    className="rounded-lg border border-[#D8CFC0] bg-[#FAF7F0] p-2 text-[#23425E] hover:border-[#23425E] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleProceedAfterFeedback}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-5 py-2 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                >
                  {currentIndex + 1 < activeDeck.length ? 'Далее' : 'Завершить раунд'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Подвал карточки: горячие клавиши и выход */}
          <div className="mt-8 border-t border-[#E5DDD0] pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#686258]">
            <div className="font-mono">
              {mode === 'quiz' && '1–4 выбрать · Enter далее · R звук'}
              {mode === 'flashcards' && 'Пробел открыть · 1–4 оценить · R звук'}
              {(mode === 'typing' || mode === 'cloze') && 'Enter проверить/далее · H подсказка'}
              {mode === 'grammar' && 'Backspace отменить · H схема · Enter далее'}
            </div>
            <button
              type="button"
              onClick={() => {
                clearAutoTimer();
                setSessionActive(false);
              }}
              className="font-medium text-[#686258] hover:text-[#1E2023] cursor-pointer"
            >
              Завершить досрочно
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
