import test from 'node:test';
import assert from 'node:assert/strict';
import { extractAiChoiceOptions } from './aiChoiceParser';

test('extracts Latin A/B/C/D options on separate lines', () => {
  const msg = [
    'Отлично! Проверим слово **resilient**.',
    'Как оно переводится?',
    'A) Хрупкий',
    'B) Устойчивый, жизнестойкий',
    'C) Нетерпеливый',
    'D) Случайный',
  ].join('\n');

  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 4);
  assert.deepEqual(options[0], { badge: 'A', label: 'Хрупкий', sendText: 'A) Хрупкий' });
  assert.deepEqual(options[1], {
    badge: 'B',
    label: 'Устойчивый, жизнестойкий',
    sendText: 'B) Устойчивый, жизнестойкий',
  });
  assert.equal(options[3].badge, 'D');
});

test('extracts bold-prefixed and trailing-hint lettered options', () => {
  const msg = [
    'Выберите правильный предлог: She is interested ___ art.',
    '**A)** on',
    '**B)** at',
    '**C)** in',
    'Напиши букву ответа.',
  ].join('\n');

  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 3);
  assert.equal(options[2].label, 'in');
  assert.equal(options[2].sendText, 'C) in');
});

test('extracts Cyrillic А/Б/В/Г options', () => {
  const msg = [
    'Какое время здесь нужно?',
    'А) Present Simple',
    'Б) Present Perfect',
    'В) Past Simple',
    'Г) Future Continuous',
  ].join('\n');

  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 4);
  assert.deepEqual(options[1], {
    badge: 'Б',
    label: 'Present Perfect',
    sendText: 'Б) Present Perfect',
  });
});

test('extracts inline lettered options when message asks a question', () => {
  const msg = 'Какой вариант верный? A) go B) goes C) going D) gone';
  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 4);
  assert.equal(options[1].sendText, 'B) goes');
});

test('extracts numbered quiz options when preceded by question cue', () => {
  const msg = [
    'Выберите правильный перевод слова **subtle**:',
    '1. Грубый',
    '2. Тонкий, едва уловимый',
    '3. Быстрый',
  ].join('\n');

  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 3);
  assert.deepEqual(options[1], {
    badge: '2',
    label: 'Тонкий, едва уловимый',
    sendText: '2) Тонкий, едва уловимый',
  });
});

test('extracts bullet options only after a strong choice cue', () => {
  const msg = [
    'Выберите вариант, который хотите потренировать:',
    '- Перевод слов',
    '- Грамматика с пропусками',
    '- Составление предложений',
  ].join('\n');

  const options = extractAiChoiceOptions(msg);
  assert.equal(options.length, 3);
  assert.equal(options[0].sendText, 'Перевод слов');
});

test('does NOT trigger tiles on explanatory numbered study breakdown', () => {
  const msg = [
    'Разберём слово **breakthrough**:',
    '1. **Значение**: прорыв, крупное достижение.',
    '2. **Нюансы употребления**: часто используется в науке и бизнесе.',
    '3. **Примеры**: A major breakthrough in medicine.',
  ].join('\n');

  assert.deepEqual(extractAiChoiceOptions(msg), []);
});

test('does NOT trigger tiles on plain bullet examples without choice cue', () => {
  const msg = [
    'Вот примеры употребления:',
    '- I am looking forward to seeing you.',
    '- She looks forward to the weekend.',
    '- They look forward to the trip.',
  ].join('\n');

  assert.deepEqual(extractAiChoiceOptions(msg), []);
});

test('does NOT trigger tiles on empty message or single option', () => {
  assert.deepEqual(extractAiChoiceOptions(''), []);
  assert.deepEqual(extractAiChoiceOptions('Вопрос?\nA) Один вариант'), []);
});

test('does NOT trigger tiles when long explanation follows options', () => {
  const msg = [
    'Ранее были варианты:',
    'A) run',
    'B) ran',
    'Правильный ответ здесь — B, потому что действие произошло вчера в конкретный момент.',
    'В английском языке для завершённых действий в прошлом используется Past Simple.',
    'Запомните неправильную форму глагола run — ran — run.',
  ].join('\n');

  assert.deepEqual(extractAiChoiceOptions(msg), []);
});
