import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Используем изолированную временную БД для серверных тестов
const tempDbPath = path.join(os.tmpdir(), `lexiforge-test-${Date.now()}.db`);
process.env.DB_PATH = tempDbPath;
process.env.DEMO_USER_PASSWORD = 'TestDemoPassword2026!';

import { initDatabase } from '../dal/database';
import { authService } from './authService';
import { dictionaryService } from './dictionaryService';
import { exerciseService } from './exerciseService';
import { socialService } from './socialService';
import { adminService } from './adminService';

import { exportEntriesToCsv, parseBulkImportContent } from '../utils/csvCatalog';

test('Контроль качества английского каталога (1 600 карточек A1–C1)', async () => {
  await initDatabase();

  const enCatalog = await dictionaryService.getCatalog('en');
  assert.equal(enCatalog.length, 1600, 'Каталог EN должен содержать ровно 1 600 карточек');

  const words = enCatalog.filter((c) => c.kind === 'word');
  const grammar = enCatalog.filter((c) => c.kind === 'grammar');
  assert.equal(words.length, 1500, 'Должно быть ровно 1 500 слов');
  assert.equal(grammar.length, 100, 'Должно быть ровно 100 грамматических конструкций');

  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
    assert.equal(
      words.filter((c) => c.level === level).length,
      300,
      `Уровень ${level} должен содержать ровно 300 слов`
    );
    assert.equal(
      grammar.filter((c) => c.level === level).length,
      20,
      `Уровень ${level} должен содержать ровно 20 грамматических конструкций`
    );
  }

  const seenTerms = new Set<string>();
  const topics = new Set<string>();
  for (const item of enCatalog) {
    const key = item.term.trim().toLowerCase();
    assert.equal(seenTerms.has(key), false, `Обнаружен дубликат термина: ${item.term}`);
    seenTerms.add(key);
    assert.ok(item.term.trim().length > 0, 'Пустой term');
    assert.ok(item.translation.trim().length > 0, `Пустой translation у ${item.term}`);
    assert.ok(item.transcription.trim().length > 0, `Пустой transcription у ${item.term}`);
    assert.ok(item.exampleSentence.trim().length > 0, `Пустой exampleSentence у ${item.term}`);
    assert.ok(item.grammarNote.trim().length > 0, `Пустой grammarNote у ${item.term}`);
    assert.ok(item.topic.trim().length > 0, `Пустой topic у ${item.term}`);
    topics.add(item.topic);
  }
  assert.ok(topics.size >= 10, 'Должно быть не менее 10 тематических категорий');

  const deCatalog = await dictionaryService.getCatalog('de');
  const esCatalog = await dictionaryService.getCatalog('es');
  const frCatalog = await dictionaryService.getCatalog('fr');
  const jaCatalog = await dictionaryService.getCatalog('ja');
  assert.equal(deCatalog.length, 0);
  assert.equal(esCatalog.length, 0);
  assert.equal(frCatalog.length, 0);
  assert.equal(jaCatalog.length, 0);
});

test('Полный серверный сценарий: каталог EN, пакетный импорт, async-авторизация, валидация профиля, SM-2, друзья и администрирование', async () => {
  await initDatabase();

  // 1. Первичная настройка администратора
  const bootStatusBefore = await authService.getBootstrapStatus();
  assert.equal(bootStatusBefore.needsAdminSetup, true);

  const adminReg = await authService.bootstrapFirstAdmin({
    username: 'rootadmin',
    email: 'root@lexiforge.test',
    password: 'AdminPassword123',
    displayName: 'Главный Администратор',
  });
  assert.equal(adminReg.user.role, 'admin');

  const bootStatusAfter = await authService.getBootstrapStatus();
  assert.equal(bootStatusAfter.needsAdminSetup, false);

  // 2. Регистрация на английском (получает 8 стартовых карточек: 6 слов + 2 конструкции)
  const enStudent = await authService.registerUser({
    username: 'student_en',
    email: 'en@lexiforge.test',
    password: 'UserPass123',
    displayName: 'Студент EN',
    targetLanguage: 'en',
  });
  const enInitialWords = await dictionaryService.getUserDictionary(enStudent.user.id, 'en');
  assert.equal(enInitialWords.length, 8);
  assert.equal(enInitialWords.filter((w) => w.kind === 'grammar').length, 2);

  // Пакетный импорт из каталога (пропускает уже добавленные, добирает следующие при повторе)
  const batch1 = await dictionaryService.addBatchFromCatalog(enStudent.user.id, {
    language: 'en',
    kind: 'grammar',
    level: 'C1',
    limit: 10,
  });
  assert.equal(batch1.addedCount, 10);
  assert.equal(batch1.remainingCount, 10);

  const batch2 = await dictionaryService.addBatchFromCatalog(enStudent.user.id, {
    language: 'en',
    kind: 'grammar',
    level: 'C1',
    limit: 20,
  });
  assert.equal(batch2.addedCount, 10);
  assert.equal(batch2.skippedCount, 10);
  assert.equal(batch2.remainingCount, 0);

  const batch3 = await dictionaryService.addBatchFromCatalog(enStudent.user.id, {
    language: 'en',
    kind: 'grammar',
    level: 'C1',
    limit: 10,
  });
  assert.equal(batch3.addedCount, 0);
  assert.equal(batch3.skippedCount, 20);

  await assert.rejects(
    () =>
      dictionaryService.addBatchFromCatalog(enStudent.user.id, {
        language: 'en',
        limit: 500,
      }),
    /от 1 до 100/
  );

  // 3. Регистрация на немецком (режим самостоятельного добавления — пустой старт)
  const studentReg = await authService.registerUser({
    username: 'student_one',
    email: 's1@lexiforge.test',
    password: 'UserPass123',
    displayName: 'Студент Первый',
    targetLanguage: 'de',
  });
  assert.equal(studentReg.user.role, 'user');
  assert.equal(studentReg.user.targetLanguage, 'de');

  const initialDeWords = await dictionaryService.getUserDictionary(studentReg.user.id, 'de');
  assert.equal(initialDeWords.length, 0);

  // 4. Проверка валидации обновления профиля (SoC через authService)
  await assert.rejects(
    () => authService.updateProfile(studentReg.user.id, { targetLanguage: 'xx' }),
    /неподдерживаемый/
  );
  await assert.rejects(
    () => authService.updateProfile(studentReg.user.id, { dailyGoal: 9999 }),
    /Дневная цель/
  );
  const updatedProfile = await authService.updateProfile(studentReg.user.id, {
    displayName: 'Студент DE',
    dailyGoal: 80,
    bio: 'Учу немецкий самостоятельно',
  });
  assert.equal(updatedProfile.displayName, 'Студент DE');
  assert.equal(updatedProfile.dailyGoal, 80);

  // 5. Добавление своих слов и прохождение тренировки SM-2
  const added1 = await dictionaryService.addDirectEntry(studentReg.user.id, {
    language: 'de',
    kind: 'word',
    term: 'die Schnittstelle',
    translation: 'интерфейс',
    exampleSentence: 'Eine klare Schnittstelle trennt Module.',
  });
  const added2 = await dictionaryService.addDirectEntry(studentReg.user.id, {
    language: 'de',
    kind: 'word',
    term: 'die Zuverlässigkeit',
    translation: 'надёжность',
  });
  assert.equal(added1.term, 'die Schnittstelle');

  const updatedEntry = await dictionaryService.updateEntry(studentReg.user.id, added1.id, {
    translation: 'программный интерфейс',
    grammarNote: 'die + существительное женского рода',
  });
  assert.equal(updatedEntry.translation, 'программный интерфейс');

  const sessionRes = await exerciseService.completeSession(studentReg.user.id, {
    language: 'de',
    mode: 'quiz',
    maxCombo: 2,
    attempts: [
      { entryId: added1.id, quality: 5, correct: true },
      { entryId: added2.id, quality: 4, correct: true },
    ],
  });
  assert.equal(sessionRes.accuracy, 100);
  assert.ok(sessionRes.xpEarned > 0);

  const matchRes = await exerciseService.completeSession(studentReg.user.id, {
    language: 'de',
    mode: 'match',
    maxCombo: 2,
    attempts: [
      { entryId: added1.id, quality: 5, correct: true },
      { entryId: added2.id, quality: 5, correct: true },
    ],
  });
  assert.equal(matchRes.accuracy, 100);

  await authService.changePassword(studentReg.user.id, 'UserPass123', 'NewUserPass456');
  const relogin = await authService.loginUser({
    login: 'student_one',
    password: 'NewUserPass456',
  });
  assert.equal(relogin.user.id, studentReg.user.id);

  // 6. Друзья: заявка и принятие
  const peers = await socialService.searchUsers('nikita', studentReg.user.id);
  assert.ok(peers.length >= 1);
  await socialService.sendFriendRequest(studentReg.user.id, peers[0].id);
  const relations = await socialService.listFriendsAndRequests(peers[0].id);
  const reqFromStudent = relations.find((r) => r.userId === studentReg.user.id);
  assert.ok(reqFromStudent);
  await socialService.respondToRequest(reqFromStudent.friendshipId, peers[0].id, true);
  const acceptedList = await socialService.listFriendsAndRequests(studentReg.user.id);
  assert.ok(acceptedList.some((r) => r.userId === peers[0].id && r.status === 'accepted'));

  // 7. Администрирование: аналитика, демо-пользователи, CRUD каталога и блокировка
  const adminDash = await adminService.getDashboardStats();
  assert.ok(adminDash.totalUsers >= 5);
  const elenaRow = adminDash.users.find((u) => u.username === 'elena');
  const marcusRow = adminDash.users.find((u) => u.username === 'marcus');
  assert.ok(elenaRow && elenaRow.wordsCount >= 6 && elenaRow.sessionsCount >= 3);
  assert.ok(marcusRow && marcusRow.wordsCount >= 6 && marcusRow.sessionsCount >= 2);

  const createdCat = await adminService.createCatalogItem({
    language: 'en',
    kind: 'word',
    level: 'C1',
    topic: 'IT и инженерия',
    term: 'orchestrate',
    translation: 'координировать, оркестрировать',
    transcription: '[ˈɔː.kɪ.streɪt]',
    exampleSentence: 'Kubernetes helps orchestrate containers.',
    grammarNote: 'Правильный глагол.',
  });
  assert.equal(createdCat.term, 'orchestrate');
  assert.equal(createdCat.level, 'C1');
  assert.equal(createdCat.topic, 'IT и инженерия');

  await assert.rejects(
    () =>
      adminService.createCatalogItem({
        language: 'en',
        kind: 'word',
        level: 'C1',
        term: 'ORCHESTRATE',
        translation: 'дубликат',
      }),
    /уже есть в каталоге/
  );

  const editedCat = await adminService.updateCatalogItem(createdCat.id, {
    translation: 'согласовывать, оркестрировать',
    topic: 'Работа и карьера',
  });
  assert.equal(editedCat.translation, 'согласовывать, оркестрировать');
  assert.equal(editedCat.topic, 'Работа и карьера');
  await adminService.deleteCatalogItem(createdCat.id);

  const detail = await adminService.getUserDetail(studentReg.user.id);
  assert.equal(detail.user.username, 'student_one');
  assert.ok(detail.stats.recentSessions.length >= 2);

  await adminService.toggleBlockUser(adminReg.user.id, studentReg.user.id, true);
  await assert.rejects(
    () => authService.loginUser({ login: 'student_one', password: 'NewUserPass456' }),
    /заблокирована/
  );

  // 8. Массовый импорт/экспорт CSV/TSV/JSON (RFC-4180, BOM, Anki) + режим cloze и защита от дубликатов
  const csvWithQuotesAndBom =
    '\uFEFFterm,translation,level,topic,exampleSentence\r\n' +
    'serendipity,"счастливая случайность, ""удача""",C1,Мышление и речь,"Finding it was pure serendipity."\r\n' +
    ',пустой термин,A1,Тест,\r\n' +
    'eloquent,"красноречивый",B2,Общение,"She gave an eloquent defense."\r\n';
  const parsedCsv = parseBulkImportContent('csv', csvWithQuotesAndBom, 'en');
  assert.equal(parsedCsv.items.length, 2);
  assert.equal(parsedCsv.invalidCount, 1);
  assert.equal(parsedCsv.items[0].translation, 'счастливая случайность, "удача"');

  const headerlessTsv = 'ubiquitous\tвездесущий\tPhones are ubiquitous.\n';
  const parsedTsv = parseBulkImportContent('csv', headerlessTsv, 'en');
  assert.equal(parsedTsv.items.length, 1);
  assert.equal(parsedTsv.items[0].term, 'ubiquitous');

  const userImport1 = await dictionaryService.importEntriesFromData(enStudent.user.id, {
    language: 'en',
    format: 'csv',
    content: csvWithQuotesAndBom,
  });
  assert.equal(userImport1.addedCount, 2);
  assert.equal(userImport1.invalidCount, 1);

  const userImport2 = await dictionaryService.importEntriesFromData(enStudent.user.id, {
    language: 'en',
    format: 'json',
    content: JSON.stringify([
      { term: 'serendipity', translation: 'дубликат' },
      { term: 'quixotic', translation: 'дон-кихотский', level: 'C1' },
    ]),
  });
  assert.equal(userImport2.addedCount, 1);
  assert.equal(userImport2.skippedCount, 1);

  const exportedCsv = await dictionaryService.exportUserDictionaryCsv(enStudent.user.id, 'en');
  assert.ok(exportedCsv.startsWith('\uFEFFterm,translation'));
  assert.ok(exportedCsv.includes('serendipity'));
  assert.ok(exportedCsv.includes('quixotic'));
  assert.equal(exportEntriesToCsv([]).startsWith('\uFEFFterm,translation'), true);

  const adminImport = await adminService.importCatalogFromData({
    language: 'en',
    format: 'json',
    content: JSON.stringify([
      { term: 'epistemology', translation: 'эпистемология', level: 'C1', topic: 'Учёба и наука' },
      { term: 'serendipity', translation: 'удачная находка', level: 'C1', topic: 'Мышление и речь' },
    ]),
  });
  assert.equal(adminImport.addedCount, 1);
  assert.equal(adminImport.skippedCount, 1);

  // Режим cloze + защита от дублирующегося entryId и out-of-range quality
  const clozeRes = await exerciseService.completeSession(enStudent.user.id, {
    language: 'en',
    mode: 'cloze',
    maxCombo: 1,
    attempts: [
      { entryId: enInitialWords[0].id, quality: 99, correct: true },
      { entryId: enInitialWords[0].id, quality: 1, correct: false },
    ],
  });
  assert.equal(clozeRes.updatedEntries.length, 1);
  assert.equal(clozeRes.accuracy, 100);

  // Очистка временной БД
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(`${tempDbPath}${suffix}`);
    } catch {
      // Игнорируем если файл уже удалён
    }
  }
});
