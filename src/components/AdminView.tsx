import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { getLanguageMeta, getModeLabelRu, SUPPORTED_LANGUAGES } from '../shared/gamification';
import type {
  AdminDashboardStats,
  AdminUserDetail,
  BulkImportResult,
  CatalogLevel,
  CuratedCatalogItem,
  ItemKind,
  LanguageCode,
  PublicUser,
} from '../shared/types';
import { apiClient } from '../services/apiClient';
import { AdminUsersTable } from './admin/AdminUsersTable';

const ADMIN_CATALOG_LEVELS: CatalogLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const ADMIN_CATALOG_PAGE_SIZE = 30;

interface AdminViewProps {
  currentUser: PublicUser;
}

export const AdminView: React.FC<AdminViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'catalog'>('users');

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [catalogItems, setCatalogItems] = useState<CuratedCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [userQuery, setUserQuery] = useState('');

  // Модальное окно детальной статистики пользователя
  const [inspectDetail, setInspectDetail] = useState<AdminUserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Фильтры и CRUD для вкладки «Каталог»
  const [catLangFilter, setCatLangFilter] = useState<'all' | LanguageCode>('en');
  const [catKindFilter, setCatKindFilter] = useState<'all' | ItemKind>('all');
  const [catLevelFilter, setCatLevelFilter] = useState<'all' | CatalogLevel>('all');
  const [catTopicFilter, setCatTopicFilter] = useState<string>('all');
  const [catSearch, setCatSearch] = useState('');
  const [catPage, setCatPage] = useState(1);
  const [showAddCatForm, setShowAddCatForm] = useState(false);
  const [newCatLang, setNewCatLang] = useState<LanguageCode>('en');
  const [newCatKind, setNewCatKind] = useState<ItemKind>('word');
  const [newCatLevel, setNewCatLevel] = useState<CatalogLevel>('B1');
  const [newCatTopic, setNewCatTopic] = useState('Общая лексика');
  const [newCatTerm, setNewCatTerm] = useState('');
  const [newCatTranslation, setNewCatTranslation] = useState('');
  const [newCatTranscription, setNewCatTranscription] = useState('');
  const [newCatExample, setNewCatExample] = useState('');
  const [newCatNote, setNewCatNote] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCatKind, setEditCatKind] = useState<ItemKind>('word');
  const [editCatLevel, setEditCatLevel] = useState<CatalogLevel>('A1');
  const [editCatTopic, setEditCatTopic] = useState('');
  const [editCatTerm, setEditCatTerm] = useState('');
  const [editCatTranslation, setEditCatTranslation] = useState('');
  const [editCatTranscription, setEditCatTranscription] = useState('');
  const [editCatExample, setEditCatExample] = useState('');
  const [editCatNote, setEditCatNote] = useState('');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<number | null>(null);

  // Массовый импорт кураторского каталога CSV/JSON
  const [showCatImport, setShowCatImport] = useState(false);
  const [catImportLang, setCatImportLang] = useState<LanguageCode>('en');
  const [catImportFormat, setCatImportFormat] = useState<'csv' | 'json'>('csv');
  const [catImportText, setCatImportText] = useState('');
  const [catImporting, setCatImporting] = useState(false);
  const [catImportReport, setCatImportReport] = useState<BulkImportResult | null>(null);
  const catFileRef = useRef<HTMLInputElement | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, catRes] = await Promise.all([
        apiClient.getAdminDashboard(),
        apiClient.getAdminCatalog(),
      ]);
      setStats(dashRes.stats);
      setCatalogItems(catRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки панели администратора');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const filteredUsers = useMemo(() => {
    if (!stats) return [];
    const q = userQuery.trim().toLowerCase();
    if (!q) return stats.users;
    return stats.users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [stats, userQuery]);

  const availableCatTopics = useMemo(() => {
    const topics = new Set<string>();
    for (const item of catalogItems) {
      if (catLangFilter !== 'all' && item.language !== catLangFilter) continue;
      if (item.topic) topics.add(item.topic);
    }
    return Array.from(topics).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [catalogItems, catLangFilter]);

  useEffect(() => {
    setCatPage(1);
  }, [catLangFilter, catKindFilter, catLevelFilter, catTopicFilter, catSearch]);

  const filteredCatalog = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (catLangFilter !== 'all' && item.language !== catLangFilter) return false;
      if (catKindFilter !== 'all' && item.kind !== catKindFilter) return false;
      if (catLevelFilter !== 'all' && item.level !== catLevelFilter) return false;
      if (catTopicFilter !== 'all' && item.topic !== catTopicFilter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.grammarNote.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });
  }, [catalogItems, catLangFilter, catKindFilter, catLevelFilter, catTopicFilter, catSearch]);

  const totalCatPages = Math.max(1, Math.ceil(filteredCatalog.length / ADMIN_CATALOG_PAGE_SIZE));
  const safeCatPage = Math.min(catPage, totalCatPages);
  const paginatedCatalog = useMemo(() => {
    const start = (safeCatPage - 1) * ADMIN_CATALOG_PAGE_SIZE;
    return filteredCatalog.slice(start, start + ADMIN_CATALOG_PAGE_SIZE);
  }, [filteredCatalog, safeCatPage]);

  const handleInspectUser = async (userId: number) => {
    setLoadingDetail(true);
    setError(null);
    try {
      const res = await apiClient.getAdminUserDetail(userId);
      setInspectDetail(res.detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить статистику пользователя');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleExportCsv = () => {
    if (!stats) return;
    const headers = [
      'ID',
      'Username',
      'DisplayName',
      'Email',
      'Role',
      'Language',
      'Words',
      'Sessions',
      'AvgAccuracy',
      'XP',
      'StreakDays',
      'Status',
    ];
    const rows = stats.users.map((u) => [
      u.id,
      u.username,
      `"${u.displayName.replace(/"/g, '""')}"`,
      u.email,
      u.role,
      u.targetLanguage,
      u.wordsCount,
      u.sessionsCount,
      u.avgAccuracy,
      u.xp,
      u.streakDays,
      u.isBlocked ? 'blocked' : 'active',
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lexiforge-users-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleRole = async (targetId: number, currentRole: 'user' | 'admin') => {
    setError(null);
    setNotice(null);
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await apiClient.setUserRole(targetId, nextRole);
      setNotice(`Роль пользователя обновлена на «${nextRole}».`);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось изменить роль');
    }
  };

  const handleToggleBlock = async (targetId: number, currentlyBlocked: boolean) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.toggleUserBlocked(targetId, !currentlyBlocked);
      setNotice(currentlyBlocked ? 'Пользователь разблокирован.' : 'Пользователь заблокирован.');
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка изменения статуса блокировки');
    }
  };

  const handleDeleteUser = async (targetId: number) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.deleteUser(targetId);
      setConfirmDeleteId(null);
      setNotice('Учётная запись удалена из системы.');
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления пользователя');
    }
  };

  const handleCreateCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiClient.createAdminCatalogItem({
        language: newCatLang,
        kind: newCatKind,
        level: newCatLevel,
        topic: newCatTopic,
        term: newCatTerm,
        translation: newCatTranslation,
        transcription: newCatTranscription,
        exampleSentence: newCatExample,
        grammarNote: newCatNote,
      });
      setCatalogItems((prev) => [res.item, ...prev]);
      setNewCatTerm('');
      setNewCatTranslation('');
      setNewCatTranscription('');
      setNewCatExample('');
      setNewCatNote('');
      setShowAddCatForm(false);
      setNotice(`Карточка «${res.item.term}» добавлена в каталог.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания карточки каталога');
    } finally {
      setSavingCat(false);
    }
  };

  const startEditCatalogItem = (item: CuratedCatalogItem) => {
    setEditingCatId(item.id);
    setEditCatKind(item.kind);
    setEditCatLevel(item.level);
    setEditCatTopic(item.topic || 'Общая лексика');
    setEditCatTerm(item.term);
    setEditCatTranslation(item.translation);
    setEditCatTranscription(item.transcription);
    setEditCatExample(item.exampleSentence);
    setEditCatNote(item.grammarNote);
    setError(null);
    setNotice(null);
  };

  const handleSaveCatalogEdit = async (e: React.FormEvent, itemId: number) => {
    e.preventDefault();
    setSavingCat(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiClient.updateAdminCatalogItem(itemId, {
        kind: editCatKind,
        level: editCatLevel,
        topic: editCatTopic,
        term: editCatTerm,
        translation: editCatTranslation,
        transcription: editCatTranscription,
        exampleSentence: editCatExample,
        grammarNote: editCatNote,
      });
      setCatalogItems((prev) => prev.map((it) => (it.id === itemId ? res.item : it)));
      setEditingCatId(null);
      setNotice(`Карточка «${res.item.term}» обновлена.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления карточки каталога');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCatalogItem = async (itemId: number) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.deleteAdminCatalogItem(itemId);
      setCatalogItems((prev) => prev.filter((it) => it.id !== itemId));
      setConfirmDeleteCatId(null);
      setNotice('Карточка удалена из каталога.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления карточки каталога');
    }
  };

  const handleCatFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCatImportFormat(file.name.toLowerCase().endsWith('.json') ? 'json' : 'csv');
    try {
      const content = await file.text();
      setCatImportText(content);
      setCatImportReport(null);
      setNotice(`Файл «${file.name}» загружен. Нажмите «Загрузить в каталог».`);
    } catch {
      setError('Не удалось прочитать выбранный файл.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCatalogBulkImport = async () => {
    if (!catImportText.trim()) {
      setError('Выберите файл или вставьте данные CSV/JSON.');
      return;
    }
    setCatImporting(true);
    setError(null);
    setNotice(null);
    setCatImportReport(null);
    try {
      const report = await apiClient.importAdminCatalogFile({
        language: catImportLang,
        format: catImportFormat,
        content: catImportText,
      });
      setCatImportReport(report);
      setNotice(
        `Массовый импорт каталога: добавлено ${report.addedCount}, пропущено дубликатов ${report.skippedCount}, отклонено ${report.invalidCount}.`
      );
      if (report.addedCount > 0) {
        const refreshed = await apiClient.getAdminCatalog();
        setCatalogItems(refreshed.items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка массового импорта каталога');
    } finally {
      setCatImporting(false);
    }
  };

  if (loading && !stats) {
    return <div className="py-12 text-center text-sm text-[#686258]">Загрузка аналитики...</div>;
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Пользователи и общий каталог слов
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Админ-панель
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'users'
                  ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                  : 'text-[#686258] hover:text-[#1E2023]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Пользователи
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'catalog'
                  ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                  : 'text-[#686258] hover:text-[#1E2023]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Каталог ({catalogItems.length})
            </button>
          </div>

          {activeTab === 'users' && stats && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-4 py-2 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#23425E]" />
              Экспорт CSV
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
        >
          {notice}
        </div>
      )}

      {activeTab === 'users' && stats && (
        <>
          {/* Системные KPI */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="washi-card rounded-2xl p-5">
              <div className="text-xs font-medium text-[#686258]">Пользователей всего</div>
              <div className="mt-3 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
                {stats.totalUsers}
              </div>
              <div className="mt-1.5 text-xs text-[#686258] tabular-nums">
                Активны за 7 дн.: {stats.activeUsers7d} · Блокировок: {stats.blockedUsers}
              </div>
            </div>

            <div className="washi-card rounded-2xl p-5">
              <div className="text-xs font-medium text-[#686258]">Записей в словарях</div>
              <div className="mt-3 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
                {stats.totalDictionaryEntries}
              </div>
              <div className="mt-1.5 text-xs text-[#686258]">Сохранённые слова и правила</div>
            </div>

            <div className="washi-card rounded-2xl p-5">
              <div className="text-xs font-medium text-[#686258]">Тренировок</div>
              <div className="mt-3 font-display text-2xl font-bold text-[#1E2023] tabular-nums">
                {stats.totalExerciseSessions}
              </div>
              <div className="mt-1.5 text-xs text-[#686258]">Завершённые раунды</div>
            </div>

            <div className="washi-card rounded-2xl p-5">
              <div className="text-xs font-medium text-[#686258]">Средняя точность</div>
              <div className="mt-3 font-display text-2xl font-bold text-[#3E6249] tabular-nums">
                {stats.averagePlatformAccuracy}%
              </div>
              <div className="mt-1.5 text-xs text-[#686258]">По всем пользователям</div>
            </div>
          </div>

          {/* Распределение по языкам */}
          <section className="washi-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-[#1E2023]">
              Распределение по изучаемым языкам
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {stats.languageDistribution.map((row) => (
                <div
                  key={row.language}
                  className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6]/80 p-4"
                >
                  <div className="text-sm font-bold text-[#1E2023]">
                    {getLanguageMeta(row.language).nameRu}
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-[#686258] tabular-nums">
                    Учеников: {row.learners} · Слов: {row.entries}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <AdminUsersTable
            users={filteredUsers}
            totalUsersCount={stats.users.length}
            currentUserId={currentUser.id}
            userQuery={userQuery}
            onChangeUserQuery={setUserQuery}
            confirmDeleteId={confirmDeleteId}
            onSetConfirmDeleteId={setConfirmDeleteId}
            onInspectUser={(id) => void handleInspectUser(id)}
            onToggleRole={(id, role) => void handleToggleRole(id, role)}
            onToggleBlock={(id, blocked) => void handleToggleBlock(id, blocked)}
            onDeleteUser={(id) => void handleDeleteUser(id)}
          />
        </>
      )}

      {/* Вкладка «Каталог»: CRUD для кураторских слов и грамматики */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#4D5259]">
              Управляйте предложенными карточками: добавляйте новые слова, корректируйте переводы
              и примеры или удаляйте устаревшие записи.
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowCatImport((v) => !v);
                  setCatImportReport(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] whitespace-nowrap cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#23425E]" />
                {showCatImport ? 'Скрыть импорт' : 'Импорт CSV/JSON'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddCatForm((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {showAddCatForm ? 'Скрыть форму' : 'Добавить в каталог'}
              </button>
            </div>
          </div>

          {showCatImport && (
            <div className="washi-card rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#1E2023]">
                  Загрузка карточек из файла
                </h2>
                <p className="mt-1 text-xs text-[#686258]">
                  Загрузите CSV, TSV или JSON (до 25 000 строк за раз). Уже существующие слова
                  пропускаются без перезаписи.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Язык импорта каталога"
                  value={catImportLang}
                  onChange={(e) => setCatImportLang(e.target.value as LanguageCode)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023]"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nameRu}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
                  {(['csv', 'json'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setCatImportFormat(fmt)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase cursor-pointer ${
                        catImportFormat === fmt ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs' : 'text-[#686258]'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
                <input
                  ref={catFileRef}
                  type="file"
                  accept=".csv,.tsv,.json,.txt"
                  onChange={(e) => void handleCatFileSelect(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => catFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#23425E]" />
                  Выбрать файл
                </button>
              </div>
              <textarea
                rows={4}
                value={catImportText}
                onChange={(e) => setCatImportText(e.target.value)}
                placeholder="term,translation,kind,level,topic,transcription,exampleSentence,grammarNote"
                className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] p-3 font-mono text-xs text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
              {catImportReport && (
                <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#1E2023] tabular-nums">
                    Строк: {catImportReport.totalRows} · добавлено{' '}
                    <span className="text-[#3E6249]">{catImportReport.addedCount}</span> · дубликатов{' '}
                    <span className="text-[#8B6220]">{catImportReport.skippedCount}</span> · отклонено{' '}
                    <span className="text-[#B54636]">{catImportReport.invalidCount}</span>
                  </div>
                  {catImportReport.errors.length > 0 && (
                    <ul className="list-disc pl-4 text-[#8F2F22]">
                      {catImportReport.errors.slice(0, 5).map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={catImporting || !catImportText.trim()}
                  onClick={() => void handleCatalogBulkImport()}
                  className="rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                >
                  {catImporting ? 'Загрузка...' : 'Загрузить в каталог'}
                </button>
              </div>
            </div>
          )}

          {showAddCatForm && (
            <form
              onSubmit={(e) => void handleCreateCatalogItem(e)}
              className="washi-card rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-[#1E2023]">
                Новая карточка каталога
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <select
                  aria-label="Язык карточки"
                  value={newCatLang}
                  onChange={(e) => setNewCatLang(e.target.value as LanguageCode)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nameRu}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Тип карточки"
                  value={newCatKind}
                  onChange={(e) => setNewCatKind(e.target.value as ItemKind)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  <option value="word">Слово / фраза</option>
                  <option value="grammar">Грамматическая конструкция</option>
                </select>
                <select
                  aria-label="Уровень сложности"
                  value={newCatLevel}
                  onChange={(e) => setNewCatLevel(e.target.value as CatalogLevel)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  {ADMIN_CATALOG_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  aria-label="Тема карточки"
                  placeholder="Тема (например, IT и инженерия)"
                  value={newCatTopic}
                  onChange={(e) => setNewCatTopic(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Термин или конструкция"
                  value={newCatTerm}
                  onChange={(e) => setNewCatTerm(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Перевод на русский"
                  value={newCatTranslation}
                  onChange={(e) => setNewCatTranslation(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Транскрипция или схема"
                  value={newCatTranscription}
                  onChange={(e) => setNewCatTranscription(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-sm font-mono text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Грамматическая заметка"
                  value={newCatNote}
                  onChange={(e) => setNewCatNote(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Пример употребления"
                value={newCatExample}
                onChange={(e) => setNewCatExample(e.target.value)}
                className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCatForm(false)}
                  className="rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] px-4 py-2 text-xs font-medium text-[#4D5259] cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                >
                  {savingCat ? 'Сохранение...' : 'Сохранить карточку'}
                </button>
              </div>
            </form>
          )}

          <section className="washi-card rounded-2xl overflow-hidden">
            <div className="border-b border-[#D8CFC0] px-6 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Фильтр языка каталога"
                  value={catLangFilter}
                  onChange={(e) => setCatLangFilter(e.target.value as 'all' | LanguageCode)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  <option value="all">Все языки</option>
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nameRu}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Фильтр типа каталога"
                  value={catKindFilter}
                  onChange={(e) => setCatKindFilter(e.target.value as 'all' | ItemKind)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  <option value="all">Слова и грамматика</option>
                  <option value="word">Только слова</option>
                  <option value="grammar">Только грамматика</option>
                </select>
                <select
                  aria-label="Фильтр уровня каталога"
                  value={catLevelFilter}
                  onChange={(e) => setCatLevelFilter(e.target.value as 'all' | CatalogLevel)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  <option value="all">Все уровни</option>
                  {ADMIN_CATALOG_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Фильтр темы каталога"
                  value={catTopicFilter}
                  onChange={(e) => setCatTopicFilter(e.target.value)}
                  className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  <option value="all">Все темы ({availableCatTopics.length})</option>
                  {availableCatTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
                <span className="font-mono text-xs text-[#686258] tabular-nums pl-1">
                  Найдено: {filteredCatalog.length}
                </span>
              </div>

              <div className="relative w-full lg:w-64">
                <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-[#8E867A]" />
                <input
                  type="search"
                  aria-label="Поиск по каталогу администратора"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Поиск термина или перевода..."
                  className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] py-1.5 pl-8 pr-3 text-xs text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                />
              </div>
            </div>

            {filteredCatalog.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#686258]">
                По выбранным фильтрам карточки в каталоге не найдены.
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#E5DDD0]">
                  {paginatedCatalog.map((item) => {
                    const isEditing = editingCatId === item.id;
                    if (isEditing) {
                      return (
                        <form
                          key={item.id}
                          onSubmit={(e) => void handleSaveCatalogEdit(e, item.id)}
                          className="p-5 bg-[#F0EBE0] space-y-3"
                        >
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                            <select
                              aria-label="Тип"
                              value={editCatKind}
                              onChange={(e) => setEditCatKind(e.target.value as ItemKind)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            >
                              <option value="word">Слово</option>
                              <option value="grammar">Грамматика</option>
                            </select>
                            <select
                              aria-label="Уровень"
                              value={editCatLevel}
                              onChange={(e) => setEditCatLevel(e.target.value as CatalogLevel)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            >
                              {ADMIN_CATALOG_LEVELS.map((lvl) => (
                                <option key={lvl} value={lvl}>
                                  {lvl}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              aria-label="Тема"
                              placeholder="Тема"
                              value={editCatTopic}
                              onChange={(e) => setEditCatTopic(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              required
                              value={editCatTerm}
                              onChange={(e) => setEditCatTerm(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              required
                              value={editCatTranslation}
                              onChange={(e) => setEditCatTranslation(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Транскрипция"
                              value={editCatTranscription}
                              onChange={(e) => setEditCatTranscription(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-mono"
                            />
                            <input
                              type="text"
                              placeholder="Заметка"
                              value={editCatNote}
                              onChange={(e) => setEditCatNote(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Пример"
                              value={editCatExample}
                              onChange={(e) => setEditCatExample(e.target.value)}
                              className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCatId(null)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3 py-1.5 text-xs cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                              Отмена
                            </button>
                            <button
                              type="submit"
                              disabled={savingCat}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#23425E] px-3 py-1.5 text-xs font-semibold text-[#FAF7F0] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Сохранить
                            </button>
                          </div>
                        </form>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F0EBE0]/50 transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#23425E]">
                              {item.level}
                            </span>
                            <span className="font-mono text-[11px] text-[#686258]">
                              {getLanguageMeta(item.language).nameRu} ·{' '}
                              {item.kind === 'grammar' ? 'Грамматика' : 'Слово'} · {item.topic}
                            </span>
                            <span className="font-display text-sm font-bold text-[#1E2023]">
                              {item.term}
                            </span>
                            {item.transcription && (
                              <span className="font-mono text-[11px] text-[#686258]">
                                {item.transcription}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#2C3137]">{item.translation}</div>
                          {item.exampleSentence && (
                            <div className="text-xs italic text-[#686258]">
                              {item.exampleSentence}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {confirmDeleteCatId === item.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleDeleteCatalogItem(item.id)}
                                className="rounded-lg bg-[#B54636] px-2.5 py-1 text-xs font-semibold text-[#FAF7F0] cursor-pointer"
                              >
                                Удалить
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCatId(null)}
                                className="rounded-lg border border-[#CFC4B2] bg-[#FAF7F0] px-2.5 py-1 text-xs text-[#4D5259] cursor-pointer"
                              >
                                Отмена
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                aria-label={`Редактировать «${item.term}»`}
                                onClick={() => startEditCatalogItem(item)}
                                className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:text-[#23425E] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Удалить «${item.term}»`}
                                onClick={() => setConfirmDeleteCatId(item.id)}
                                className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] p-1.5 text-[#4D5259] hover:text-[#B54636] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalCatPages > 1 && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#D8CFC0] px-6 py-4">
                    <span className="font-mono text-xs text-[#686258] tabular-nums">
                      Показано {(safeCatPage - 1) * ADMIN_CATALOG_PAGE_SIZE + 1}–
                      {Math.min(safeCatPage * ADMIN_CATALOG_PAGE_SIZE, filteredCatalog.length)} из{' '}
                      {filteredCatalog.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safeCatPage <= 1}
                        onClick={() => setCatPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Назад
                      </button>
                      <span className="font-mono text-xs font-semibold text-[#23425E] tabular-nums px-2">
                        Стр. {safeCatPage} / {totalCatPages}
                      </span>
                      <button
                        type="button"
                        disabled={safeCatPage >= totalCatPages}
                        onClick={() => setCatPage((p) => Math.min(totalCatPages, p + 1))}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Далее
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {/* Модальное окно детального просмотра статистики пользователя */}
      {(inspectDetail || loadingDetail) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2023]/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Детальная статистика пользователя"
        >
          <div className="washi-card w-full max-w-2xl rounded-2xl p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto">
            {loadingDetail || !inspectDetail ? (
              <div className="py-8 text-center text-sm text-[#686258]">Загрузка сведений...</div>
            ) : (
              <>
                <div className="flex items-start justify-between border-b border-[#E5DDD0] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1E2023]">
                      {inspectDetail.user.displayName}
                    </h3>
                    <p className="text-xs text-[#686258]">
                      @{inspectDetail.user.username} · {inspectDetail.user.email} · Язык:{' '}
                      {getLanguageMeta(inspectDetail.user.targetLanguage).nameRu}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Закрыть окно"
                    onClick={() => setInspectDetail(null)}
                    className="rounded-xl border border-[#D8CFC0] bg-[#F0EBE0] p-1.5 text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3.5">
                    <div className="text-xs text-[#686258]">Слов в словаре</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[#1E2023] tabular-nums">
                      {inspectDetail.stats.totalWords}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3.5">
                    <div className="text-xs text-[#686258]">Освоено</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[#3E6249] tabular-nums">
                      {inspectDetail.stats.masteredWords}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3.5">
                    <div className="text-xs text-[#686258]">Сессий</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[#1E2023] tabular-nums">
                      {inspectDetail.stats.totalSessions}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3.5">
                    <div className="text-xs text-[#686258]">Точность</div>
                    <div className="mt-1 font-mono text-lg font-semibold text-[#23425E] tabular-nums">
                      {inspectDetail.stats.averageAccuracy}%
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-xs font-semibold text-[#686258]">
                    Последние тренировки
                  </h4>
                  {inspectDetail.stats.recentSessions.length === 0 ? (
                    <p className="text-xs text-[#686258]">
                      Пользователь ещё не проходил тренировки.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5DDD0] rounded-xl border border-[#D8CFC0] bg-[#F4EFE6]">
                      {inspectDetail.stats.recentSessions.slice(0, 6).map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-semibold text-[#1E2023]">
                            {getModeLabelRu(s.mode)} · {getLanguageMeta(s.language).nameRu}
                          </span>
                          <span className="font-mono text-[#4D5259] tabular-nums">
                            {s.correctItems}/{s.totalItems} ({s.accuracy}%) ·{' '}
                            <span className="text-[#23425E] font-semibold">+{s.xpEarned} XP</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
