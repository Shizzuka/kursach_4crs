import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClozePrompt,
  buildMatchPairsRound,
  buildQuizOptions,
  buildWordHint,
  calculateExerciseReward,
  calculateLevelInfo,
  calculateSm2Review,
  evaluateTypingAnswer,
  getModeLabelRu,
  isAnswerCorrect,
  joinBuilderTokens,
  levenshteinDistance,
  tokenizePhraseForBuilder,
} from './gamification';
import type { DictionaryEntry } from './types';

test('SM-2 увеличивает интервал при успешном повторении и сбрасывает при ошибке', () => {
  const fixedNow = new Date('2026-12-01T10:00:00.000Z');
  const first = calculateSm2Review(
    { repetitions: 0, intervalDays: 0, easeFactor: 2.5 },
    5,
    fixedNow
  );
  assert.equal(first.repetitions, 1);
  assert.equal(first.intervalDays, 1);
  assert.equal(first.masteryLevel, 2);

  const second = calculateSm2Review(first, 4, fixedNow);
  assert.equal(second.repetitions, 2);
  assert.equal(second.intervalDays, 6);
  assert.equal(second.masteryLevel, 3);

  const third = calculateSm2Review(second, 5, fixedNow);
  assert.equal(third.repetitions, 3);
  assert.ok(third.intervalDays > 6);
  assert.equal(third.masteryLevel, 4);

  const failed = calculateSm2Review(third, 1, fixedNow);
  assert.equal(failed.repetitions, 0);
  assert.equal(failed.intervalDays, 1);
  assert.equal(failed.masteryLevel, 0);
});

test('Расчёт игрового опыта (XP) учитывает режим, серию комбо и бонус за 100% точность', () => {
  const perfect = calculateExerciseReward(5, 5, 5, 'typing');
  assert.equal(perfect.accuracy, 100);
  assert.equal(perfect.baseXp, 90);
  assert.equal(perfect.comboBonusXp, 35);
  assert.equal(perfect.totalXp, 125);

  const partial = calculateExerciseReward(3, 5, 2, 'quiz');
  assert.equal(partial.accuracy, 60);
  assert.equal(partial.baseXp, 42);
  assert.equal(partial.comboBonusXp, 5);
  assert.equal(partial.totalXp, 47);

  const matchReward = calculateExerciseReward(4, 4, 4, 'match');
  assert.equal(matchReward.baseXp, 64);
  assert.equal(matchReward.totalXp, 94);
});

test('Определение уровня и прогресса по XP работает корректно', () => {
  const lvl1 = calculateLevelInfo(0);
  assert.equal(lvl1.level, 1);
  assert.equal(lvl1.progressPercent, 0);

  const lvl2 = calculateLevelInfo(225);
  assert.equal(lvl2.level, 2);
  assert.equal(lvl2.currentLevelXp, 75);
  assert.equal(lvl2.progressPercent, 50);
});

test('Нормализация ответов и конструктор грамматических фраз обрабатывают пунктуацию и порядок слов', () => {
  assert.equal(isAnswerCorrect('  Надёжный! ', 'надёжный, прочный'), true);
  assert.equal(isAnswerCorrect('прочный', 'надёжный, прочный'), true);
  assert.equal(isAnswerCorrect('хрупкий', 'надёжный, прочный'), false);

  const tokens = tokenizePhraseForBuilder('Have you ever been to Berlin');
  assert.equal(tokens.length, 6);
  assert.notEqual(tokens.join(' '), 'Have you ever been to Berlin');
});

test('Генератор вариантов ответа для квиза и игра сопоставления пар формируют корректные наборы', () => {
  const makeEntry = (id: number, translation: string): DictionaryEntry => ({
    id,
    userId: 1,
    language: 'en',
    kind: 'word',
    term: `term_${id}`,
    translation,
    transcription: '',
    exampleSentence: '',
    grammarNote: '',
    masteryLevel: 0,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: '2026-12-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
  });

  const pool = [
    makeEntry(1, 'устойчивый'),
    makeEntry(2, 'немедленно'),
    makeEntry(3, 'достижение'),
    makeEntry(4, 'предпосылка'),
  ];
  const options = buildQuizOptions(pool[0], pool);
  assert.equal(options.length, 4);
  assert.ok(options.includes('устойчивый'));
  assert.equal(new Set(options).size, 4);

  const pairs = buildMatchPairsRound(pool, 4);
  assert.equal(pairs.left.length, 4);
  assert.equal(pairs.right.length, 4);
  assert.ok(pairs.right.some((r) => r.entryId === 1 && r.text === 'устойчивый'));
});

test('Японские фразы без пробелов корректно разбиваются на токены, склеиваются и нормализуются', () => {
  const jaPhrase = '毎日の復習は良い習慣です。';
  const tokens = tokenizePhraseForBuilder(jaPhrase);
  assert.ok(tokens.length >= 4, `Ожидалось минимум 4 токена, получено: ${tokens.length}`);
  assert.ok(!tokens.includes('。'), 'Пунктуация не должна попадать в токены');

  const joinedJa = joinBuilderTokens(['毎日', 'の', '復習'], 'ja');
  assert.equal(joinedJa, '毎日の復習');

  const joinedEn = joinBuilderTokens(['Good', 'morning'], 'en');
  assert.equal(joinedEn, 'Good morning');

  assert.equal(isAnswerCorrect('毎日の復習は良い習慣です', jaPhrase), true);
  assert.equal(isAnswerCorrect('毎日 の 復習は 良い習慣です！', jaPhrase), true);
  assert.equal(isAnswerCorrect('今日は雨です。', jaPhrase), false);
});

test('Оценка письменных ответов поддерживает расстояние Левенштейна и подсказки', () => {
  assert.equal(levenshteinDistance('resilient', 'resilint'), 1);
  assert.equal(levenshteinDistance('architecture', 'archtektur'), 3);

  const exact = evaluateTypingAnswer('Resilient!', 'resilient');
  assert.equal(exact.status, 'exact');
  assert.equal(exact.correct, true);
  assert.equal(exact.quality, 5);

  const typo1 = evaluateTypingAnswer('resilint', 'resilient');
  assert.equal(typo1.status, 'almost');
  assert.equal(typo1.correct, true);
  assert.equal(typo1.quality, 4);

  const wrong = evaluateTypingAnswer('fragile', 'resilient');
  assert.equal(wrong.status, 'wrong');
  assert.equal(wrong.correct, false);
  assert.equal(wrong.quality, 1);

  assert.equal(buildWordHint('resilient'), 'r_______ (9)');
  assert.equal(buildWordHint('go up'), 'g_ u_');
});

test('Контекстный пропуск Cloze и умные дистракторы квиза работают корректно', () => {
  const makeEntry = (
    id: number,
    kind: 'word' | 'grammar',
    term: string,
    translation: string,
    exampleSentence: string
  ): DictionaryEntry => ({
    id,
    userId: 1,
    language: 'en',
    kind,
    term,
    translation,
    transcription: '',
    exampleSentence,
    grammarNote: '',
    masteryLevel: 0,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: '2026-12-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
  });

  const wordCard = makeEntry(
    10,
    'word',
    'resilient',
    'устойчивый',
    'A resilient system recovers quickly after errors.'
  );
  const cloze = buildClozePrompt(wordCard);
  assert.ok(cloze !== null);
  assert.equal(cloze.maskedSentence, 'A _____ system recovers quickly after errors.');
  assert.equal(cloze.targetWord, 'resilient');

  const inflectedCard = makeEntry(
    11,
    'word',
    'evaluate',
    'оценивать',
    'We carefully evaluated every module before defense.'
  );
  const inflectedCloze = buildClozePrompt(inflectedCard);
  assert.ok(inflectedCloze !== null);
  assert.equal(inflectedCloze.targetWord, 'evaluated');

  const grammarCard = makeEntry(
    12,
    'grammar',
    'If I were you I would go',
    'На твоём месте я бы пошёл',
    'If I were you I would go early.'
  );
  assert.equal(buildClozePrompt(grammarCard), null);

  const pool = [
    wordCard,
    makeEntry(13, 'word', 'robust', 'надёжный', ''),
    makeEntry(14, 'word', 'clarity', 'ясность', ''),
    makeEntry(15, 'word', 'balance', 'баланс', ''),
    grammarCard,
  ];
  const optsRu = buildQuizOptions(wordCard, pool, undefined, 'en-to-ru');
  assert.equal(optsRu.length, 4);
  assert.ok(optsRu.includes('устойчивый'));
  assert.ok(!optsRu.includes('На твоём месте я бы пошёл'), 'Грамматика не должна подмешиваться к словам при достаточном пуле');

  const optsEn = buildQuizOptions(wordCard, pool, undefined, 'ru-to-en');
  assert.equal(optsEn.length, 4);
  assert.ok(optsEn.includes('resilient'));

  const clozeXp = calculateExerciseReward(5, 5, 5, 'cloze');
  assert.equal(clozeXp.baseXp, 95);
  assert.equal(getModeLabelRu('cloze'), 'Вставить слово');
});

