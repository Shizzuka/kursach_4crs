import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookPlus,
  Check,
  Download,
  Layers,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { getLanguageMeta } from '../shared/gamification';
import type {
  BulkImportResult,
  CatalogLevel,
  CuratedCatalogItem,
  DictionaryEntry,
  ItemKind,
  LanguageCode,
} from '../shared/types';
import { apiClient } from '../services/apiClient';
import { canSpeak, speakTerm } from '../utils/speech';
import { CatalogPaginationBar } from './dictionary/CatalogPaginationBar';

const CATALOG_LEVELS: CatalogLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const CATALOG_PAGE_SIZE = 24;

interface DictionaryViewProps {
  activeLanguage: LanguageCode;
  entries: DictionaryEntry[];
  catalog: CuratedCatalogItem[];
  onRefresh: () => Promise<void>;
  onSwitchLanguage?: (lang: LanguageCode) => Promise<void>;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  activeLanguage,
  entries,
  catalog,
  onRefresh,
  onSwitchLanguage,
}) => {
  const [kindFilter, setKindFilter] = useState<'all' | ItemKind>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Фильтры кураторского каталога
  const [catalogKindFilter, setCatalogKindFilter] = useState<'all' | ItemKind>('all');
  const [catalogLevelFilter, setCatalogLevelFilter] = useState<'all' | CatalogLevel>('all');
  const [catalogTopicFilter, setCatalogTopicFilter] = useState<string>('all');
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<'all' | 'unsaved' | 'saved'>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogPage, setCatalogPage] = useState(1);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  // Поля формы добавления
  const [term, setTerm] = useState('');
  const [translation, setTranslation] = useState('');
  const [kind, setKind] = useState<ItemKind>('word');
  const [transcription, setTranscription] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [grammarNote, setGrammarNote] = useState('');

  // Редактирование существующей карточки
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editKind, setEditKind] = useState<ItemKind>('word');
  const [editTerm, setEditTerm] = useState('');
  const [editTranslation, setEditTranslation] = useState('');
  const [editTranscription, setEditTranscription] = useState('');
  const [editExample, setEditExample] = useState('');
  const [editNote, setEditNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [importingId, setImportingId] = useState<number | null>(null);
  const [batchImporting, setBatchImporting] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importText, setImportText] = useState('');
  const [importingFile, setImportingFile] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [importReport, setImportReport] = useState<BulkImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const langMeta = getLanguageMeta(activeLanguage);
  const speechAvailable = canSpeak();

  const savedTermSet = useMemo(
    () => new Set(entries.map((e) => e.term.trim().toLowerCase())),
    [entries]
  );

  // Сброс страницы и темы при смене языка или фильтров
  useEffect(() => {
    setCatalogPage(1);
  }, [activeLanguage, catalogKindFilter, catalogLevelFilter, catalogTopicFilter, catalogStatusFilter, catalogSearch]);

  useEffect(() => {
    setCatalogTopicFilter('all');
    setCatalogLevelFilter('all');
    setCatalogStatusFilter('all');
  }, [activeLanguage]);

  // Динамический список тем каталога
  const availableTopics = useMemo(() => {
    const topics = new Set<string>();
    for (const item of catalog) {
      if (item.topic) topics.add(item.topic);
    }
    return Array.from(topics).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [catalog]);

  // Матрица покрытия уровней A1–C1
  const levelCoverage = useMemo(() => {
    return CATALOG_LEVELS.map((level) => {
      const items = catalog.filter((item) => item.level === level);
      const words = items.filter((item) => item.kind === 'word').length;
      const grammar = items.filter((item) => item.kind === 'grammar').length;
      const saved = items.filter((item) => savedTermSet.has(item.term.trim().toLowerCase())).length;
      const total = items.length;
      const percent = total > 0 ? Math.round((saved / total) * 100) : 0;
      return { level, words, grammar, saved, total, percent };
    });
  }, [catalog, savedTermSet]);

  const totalCatalogSaved = useMemo(
    () => catalog.filter((item) => savedTermSet.has(item.term.trim().toLowerCase())).length,
    [catalog, savedTermSet]
  );

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (kindFilter !== 'all' && e.kind !== kindFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        e.term.toLowerCase().includes(q) ||
        e.translation.toLowerCase().includes(q) ||
        e.grammarNote.toLowerCase().includes(q)
      );
    });
  }, [entries, kindFilter, searchQuery]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return catalog.filter((item) => {
      if (catalogKindFilter !== 'all' && item.kind !== catalogKindFilter) return false;
      if (catalogLevelFilter !== 'all' && item.level !== catalogLevelFilter) return false;
      if (catalogTopicFilter !== 'all' && item.topic !== catalogTopicFilter) return false;
      const isSaved = savedTermSet.has(item.term.trim().toLowerCase());
      if (catalogStatusFilter === 'saved' && !isSaved) return false;
      if (catalogStatusFilter === 'unsaved' && isSaved) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.grammarNote.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });
  }, [
    catalog,
    catalogKindFilter,
    catalogLevelFilter,
    catalogTopicFilter,
    catalogStatusFilter,
    catalogSearch,
    savedTermSet,
  ]);

  // Количество несохранённых карточек по серверным фильтрам (для пакетного импорта)
  const batchEligibleCount = useMemo(() => {
    return catalog.filter((item) => {
      if (catalogKindFilter !== 'all' && item.kind !== catalogKindFilter) return false;
      if (catalogLevelFilter !== 'all' && item.level !== catalogLevelFilter) return false;
      if (catalogTopicFilter !== 'all' && item.topic !== catalogTopicFilter) return false;
      return !savedTermSet.has(item.term.trim().toLowerCase());
    }).length;
  }, [catalog, catalogKindFilter, catalogLevelFilter, catalogTopicFilter, savedTermSet]);

  const totalCatalogPages = Math.max(1, Math.ceil(filteredCatalog.length / CATALOG_PAGE_SIZE));
  const safeCatalogPage = Math.min(catalogPage, totalCatalogPages);
  const paginatedCatalog = useMemo(() => {
    const start = (safeCatalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredCatalog.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredCatalog, safeCatalogPage]);

  const goToCatalogPage = (page: number) => {
    const next = Math.max(1, Math.min(totalCatalogPages, page));
    setCatalogPage(next);
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDirectCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await apiClient.addDictionaryEntry({
        language: activeLanguage,
        kind,
        term,
        translation,
        transcription,
        exampleSentence,
        grammarNote,
      });
      setTerm('');
      setTranslation('');
      setTranscription('');
      setExampleSentence('');
      setGrammarNote('');
      setShowAddForm(false);
      setNotice('Запись успешно сохранена в ваш словарь.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка добавления слова');
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (entry: DictionaryEntry) => {
    setEditingId(entry.id);
    setEditKind(entry.kind);
    setEditTerm(entry.term);
    setEditTranslation(entry.translation);
    setEditTranscription(entry.transcription);
    setEditExample(entry.exampleSentence);
    setEditNote(entry.grammarNote);
    setError(null);
    setNotice(null);
  };

  const handleSaveEdit = async (e: React.FormEvent, entryId: number) => {
    e.preventDefault();
    setSavingEdit(true);
    setError(null);
    setNotice(null);
    try {
      await apiClient.updateDictionaryEntry(entryId, {
        kind: editKind,
        term: editTerm,
        translation: editTranslation,
        transcription: editTranscription,
        exampleSentence: editExample,
        grammarNote: editNote,
      });
      setEditingId(null);
      setNotice('Изменения в карточке словаря сохранены.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка редактирования записи');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleImportCatalog = async (item: CuratedCatalogItem) => {
    setError(null);
    setNotice(null);
    setImportingId(item.id);
    try {
      await apiClient.importFromCatalog(item.id);
      setNotice(`«${item.term}» добавлено в ваш словарь.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось импортировать вариант');
    } finally {
      setImportingId(null);
    }
  };

  const handleBatchImport = async () => {
    setError(null);
    setNotice(null);
    setBatchImporting(true);
    try {
      const res = await apiClient.importCatalogBatch({
        language: activeLanguage,
        kind: catalogKindFilter,
        level: catalogLevelFilter,
        topic: catalogTopicFilter,
        limit: 20,
      });
      if (res.addedCount === 0) {
        setNotice(
          `Все подходящие карточки уже есть в вашем словаре (пропущено: ${res.skippedCount}).`
        );
      } else {
        setNotice(
          `Добавлена подборка: ${res.addedCount} карточек` +
            (res.skippedCount > 0 ? `, уже было в словаре: ${res.skippedCount}` : '') +
            (res.remainingCount > 0 ? `, осталось по фильтру: ${res.remainingCount}` : '') +
            '.'
        );
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось импортировать подборку');
    } finally {
      setBatchImporting(false);
    }
  };

  const handleDelete = async (entry: DictionaryEntry) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.deleteDictionaryEntry(entry.id);
      if (editingId === entry.id) {
        setEditingId(null);
      }
      setNotice(`Запись «${entry.term}» удалена.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const handleAiLookup = async () => {
    const query = term.trim();
    if (!query) {
      setError('Сначала введите английское слово или фразу для автозаполнения через ИИ.');
      return;
    }
    setError(null);
    setNotice(null);
    setLookingUp(true);
    try {
      const { card } = await apiClient.lookupWordCard(activeLanguage, query);
      setTranslation(card.translation);
      if (card.transcription) setTranscription(card.transcription);
      if (card.exampleSentence) setExampleSentence(card.exampleSentence);
      if (card.grammarNote) setGrammarNote(card.grammarNote);
      setKind(card.kind);
      setNotice(`Карточка «${query}» заполнена с помощью ИИ. Проверьте поля и нажмите «Сохранить».`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось получить перевод через ИИ');
    } finally {
      setLookingUp(false);
    }
  };

  const handleExportDictionary = async () => {
    setError(null);
    setNotice(null);
    setExportingCsv(true);
    try {
      const csv = await apiClient.exportDictionaryCsv(activeLanguage);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lexiforge-${activeLanguage}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setNotice('Словарь экспортирован в CSV (UTF-8, совместим с Excel и Anki).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось экспортировать словарь');
    } finally {
      setExportingCsv(false);
    }
  };

  const handleDownloadTemplate = () => {
    const template =
      '\uFEFFterm,translation,kind,level,topic,transcription,exampleSentence,grammarNote\r\n' +
      'serendipity,"счастливая случайность, удачная находка",word,C1,Мышление и речь,[ˌser.ənˈdɪp.ə.ti],"Finding this book was pure serendipity.",Неисчисляемое существительное.\r\n' +
      'resilient,"устойчивый, выносливый",word,B2,Характер и эмоции,[rɪˈzɪl.jənt],"She stayed resilient through the hard times.",Синоним — tough.\r\n' +
      'If I were you I would practice daily,"На твоём месте я бы практиковался каждый день",grammar,B1,Условные наклонения,If + Past Simple -> would + V1,"If I were you I would practice daily.",Второй тип условного предложения для советов.\r\n';
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lexiforge-import-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    setImportFormat(lower.endsWith('.json') ? 'json' : 'csv');
    try {
      const content = await file.text();
      setImportText(content);
      setImportReport(null);
      setNotice(`Файл «${file.name}» загружен (${content.length.toLocaleString('ru-RU')} симв.). Нажмите «Импортировать в словарь».`);
    } catch {
      setError('Не удалось прочитать выбранный файл.');
    } finally {
      e.target.value = '';
    }
  };

  const handleBulkFileImport = async () => {
    if (!importText.trim()) {
      setError('Загрузите файл CSV/TSV/JSON или вставьте строки в текстовое поле.');
      return;
    }
    setError(null);
    setNotice(null);
    setImportReport(null);
    setImportingFile(true);
    try {
      const report = await apiClient.importDictionaryFile({
        language: activeLanguage,
        format: importFormat,
        content: importText,
      });
      setImportReport(report);
      if (report.addedCount > 0) {
        setNotice(
          `Готово: добавлено ${report.addedCount}, пропущено дубликатов ${report.skippedCount}` +
            (report.invalidCount > 0 ? `, с ошибками ${report.invalidCount}` : '') +
            '.'
        );
        await onRefresh();
      } else {
        setNotice(
          `Новых слов не добавлено (дубликатов: ${report.skippedCount}, с ошибками: ${report.invalidCount}).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка массового импорта');
    } finally {
      setImportingFile(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Заголовок и кнопки действий */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Личный словарь · {langMeta.nameRu} ({langMeta.nativeName})
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Слова и конструкции
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowImportPanel((v) => !v);
              setImportReport(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#23425E]" />
            Импорт
          </button>
          <button
            type="button"
            disabled={exportingCsv || entries.length === 0}
            onClick={() => void handleExportDictionary()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#3E6249]" />
            {exportingCsv ? 'Скачивание...' : 'Скачать CSV'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
          >
            <BookPlus className="h-4 w-4 stroke-[2]" />
            {showAddForm ? 'Скрыть форму' : 'Добавить слово'}
          </button>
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

      {/* Панель массового импорта CSV / TSV / JSON (Oxford 3000/5000, NGSL, Anki) */}
      {showImportPanel && (
        <div className="washi-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#1E2023]">
                Импорт слов из файла ({langMeta.nameRu})
              </h2>
              <p className="text-xs leading-relaxed text-[#686258] max-w-2xl">
                Загрузите список слов в формате CSV, TSV или JSON (до 25 000 строк за раз) —
                подойдут таблицы из <strong className="text-[#1E2023]">Excel</strong>, экспорт из{' '}
                <strong className="text-[#1E2023]">Anki</strong> или готовые списки{' '}
                <strong className="text-[#1E2023]">Oxford / NGSL</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#F4EFE6] px-3 py-2 text-xs font-semibold text-[#23425E] hover:border-[#23425E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Шаблон CSV
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
              {(['csv', 'json'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setImportFormat(fmt)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase cursor-pointer transition-colors ${
                    importFormat === fmt
                      ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                      : 'text-[#686258] hover:text-[#1E2023]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.json,.txt"
              onChange={(e) => void handleImportFileSelected(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#23425E]" />
              Выбрать файл (.csv / .tsv / .json)
            </button>
          </div>

          <textarea
            rows={5}
            aria-label="Данные для импорта"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={
              importFormat === 'json'
                ? '[{"term":"ubiquitous","translation":"вездесущий","level":"C1","transcription":"[juːˈbɪk.wɪ.təs]","exampleSentence":"Smartphones are ubiquitous today."}]'
                : 'term,translation,kind,level,topic,transcription,exampleSentence,grammarNote\nubiquitous,"вездесущий",word,C1,Мышление и речь,[juːˈbɪk.wɪ.təs],"Smartphones are ubiquitous today.",Формальное прилагательное.'
            }
            className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] p-3 font-mono text-xs text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
          />

          {importReport && (
            <div className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-3.5 space-y-1.5 text-xs">
              <div className="font-semibold text-[#1E2023] tabular-nums">
                Готово: строк {importReport.totalRows} · добавлено{' '}
                <span className="text-[#3E6249]">{importReport.addedCount}</span> · пропущено{' '}
                <span className="text-[#8B6220]">{importReport.skippedCount}</span> · с ошибками{' '}
                <span className="text-[#B54636]">{importReport.invalidCount}</span>
              </div>
              {importReport.errors.length > 0 && (
                <ul className="list-disc pl-4 space-y-0.5 text-[#8F2F22]">
                  {importReport.errors.slice(0, 6).map((errLine, idx) => (
                    <li key={idx}>{errLine}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImportPanel(false)}
              className="rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] px-4 py-2 text-xs font-medium text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
            >
              Закрыть
            </button>
            <button
              type="button"
              disabled={importingFile || !importText.trim()}
              onClick={() => void handleBulkFileImport()}
              className="rounded-xl bg-[#23425E] px-4 py-2 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
            >
              {importingFile ? 'Импортирование...' : 'Импортировать в словарь'}
            </button>
          </div>
        </div>
      )}

      {/* Форма прямого добавления */}
      {showAddForm && (
        <form
          onSubmit={handleDirectCreate}
          className="washi-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#1E2023]">
              Новое слово или правило ({langMeta.nameRu})
            </h2>
            <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
              <button
                type="button"
                onClick={() => setKind('word')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  kind === 'word'
                    ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                    : 'text-[#686258] hover:text-[#1E2023]'
                }`}
              >
                Слово / фраза
              </button>
              <button
                type="button"
                onClick={() => setKind('grammar')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  kind === 'grammar'
                    ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                    : 'text-[#686258] hover:text-[#1E2023]'
                }`}
              >
                Грамматическая конструкция
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="dict-term" className="block text-xs font-semibold text-[#4D5259]">
                  {kind === 'grammar' ? 'Конструкция / формула' : 'Иностранное слово или выражение'}
                </label>
                <button
                  type="button"
                  disabled={lookingUp || !term.trim()}
                  onClick={() => void handleAiLookup()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#23425E] hover:underline disabled:opacity-45 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  {lookingUp ? 'Поиск...' : 'Заполнить через ИИ'}
                </button>
              </div>
              <input
                id="dict-term"
                type="text"
                required
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={kind === 'grammar' ? 'If I were you I would go' : 'ephemeral'}
                className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
              />
            </div>

            <div>
              <label htmlFor="dict-translation" className="block text-xs font-semibold text-[#4D5259]">
                Перевод или значение на русском
              </label>
              <input
                id="dict-translation"
                type="text"
                required
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="мимолётный, кратковременный"
                className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
              />
            </div>

            <div>
              <label htmlFor="dict-transcription" className="block text-xs font-semibold text-[#4D5259]">
                Транскрипция или схема (необязательно)
              </label>
              <input
                id="dict-transcription"
                type="text"
                value={transcription}
                onChange={(e) => setTranscription(e.target.value)}
                placeholder="[ɪˈfem.ər.əl]"
                className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-mono text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="dict-note" className="block text-xs font-semibold text-[#4D5259]">
                Грамматическая заметка (необязательно)
              </label>
              <input
                id="dict-note"
                type="text"
                value={grammarNote}
                onChange={(e) => setGrammarNote(e.target.value)}
                placeholder="Прилагательное; книжная лексика"
                className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dict-example" className="block text-xs font-semibold text-[#4D5259]">
              Пример употребления в контексте
            </label>
            <input
              id="dict-example"
              type="text"
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder="Fame in social media is often ephemeral."
              className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] px-4 py-2 text-sm font-medium text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#23425E] px-5 py-2 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Сохранение...' : 'Сохранить в словарь'}
            </button>
          </div>
        </form>
      )}

      {/* Личный словарь */}
      <section className="washi-card rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1 w-fit">
            {(['all', 'word', 'grammar'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setKindFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  kindFilter === tab
                    ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                    : 'text-[#686258] hover:text-[#1E2023]'
                }`}
              >
                {tab === 'all' ? 'Все записи' : tab === 'word' ? 'Слова' : 'Грамматика'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8E867A]" />
            <input
              type="search"
              aria-label="Поиск по словарю"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск слова или перевода..."
              className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
            />
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#C5B9A6] bg-[#F4EFE6]/60 p-8 text-center">
            <p className="text-sm font-semibold text-[#4D5259]">
              По текущему фильтру записей не найдено
            </p>
            <p className="mt-1 text-xs text-[#686258]">
              {langMeta.hasCuratedCatalog
                ? 'Добавьте слово выше или выберите готовые карточки из каталога ниже.'
                : 'Нажмите «Добавить слово» выше, чтобы сохранить первую карточку для этого языка.'}
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#E5DDD0]">
            {filteredEntries.map((entry) => {
              const isEditing = editingId === entry.id;
              if (isEditing) {
                return (
                  <form
                    key={entry.id}
                    onSubmit={(e) => void handleSaveEdit(e, entry.id)}
                    className="my-2 space-y-3 rounded-xl border border-[#23425E]/35 bg-[#F0EBE0] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#23425E]">
                        Редактирование карточки
                      </span>
                      <div className="flex items-center gap-1 rounded-lg border border-[#D8CFC0] bg-[#FAF7F0] p-0.5">
                        <button
                          type="button"
                          onClick={() => setEditKind('word')}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            editKind === 'word'
                              ? 'bg-[#23425E] text-[#FAF7F0]'
                              : 'text-[#686258]'
                          }`}
                        >
                          Слово
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditKind('grammar')}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            editKind === 'grammar'
                              ? 'bg-[#23425E] text-[#FAF7F0]'
                              : 'text-[#686258]'
                          }`}
                        >
                          Грамматика
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        aria-label="Термин"
                        value={editTerm}
                        onChange={(e) => setEditTerm(e.target.value)}
                        className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        aria-label="Перевод"
                        value={editTranslation}
                        onChange={(e) => setEditTranslation(e.target.value)}
                        className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                      />
                      <input
                        type="text"
                        aria-label="Транскрипция"
                        placeholder="Транскрипция"
                        value={editTranscription}
                        onChange={(e) => setEditTranscription(e.target.value)}
                        className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm font-mono text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                      />
                      <input
                        type="text"
                        aria-label="Грамматическая заметка"
                        placeholder="Грамматическая заметка"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label="Пример употребления"
                      placeholder="Пример употребления"
                      value={editExample}
                      onChange={(e) => setEditExample(e.target.value)}
                      className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#4D5259] hover:text-[#1E2023] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        Отмена
                      </button>
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#23425E] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {savingEdit ? 'Сохранение...' : 'Сохранить'}
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-[#1E2023]">
                        {entry.term}
                      </span>
                      {speechAvailable && (
                        <button
                          type="button"
                          title="Озвучить произношение"
                          aria-label={`Озвучить «${entry.term}»`}
                          onClick={() => speakTerm(entry.term, entry.language)}
                          className="rounded-lg p-1 text-[#686258] hover:bg-[#EEE8DC] hover:text-[#23425E] transition-colors cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {entry.transcription && (
                        <span className="font-mono text-xs text-[#686258]">
                          {entry.transcription}
                        </span>
                      )}
                      <span className="text-xs text-[#686258]">
                        · {entry.kind === 'grammar' ? 'Грамматика' : 'Слово'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#2C3137]">{entry.translation}</p>
                    {entry.exampleSentence && (
                      <p className="text-xs italic text-[#4D5259]">{entry.exampleSentence}</p>
                    )}
                    {entry.grammarNote && (
                      <p className="text-xs text-[#686258]">{entry.grammarNote}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right pr-2">
                      <div className="font-mono text-xs font-semibold text-[#1E2023] tabular-nums">
                        Освоение {entry.masteryLevel}/5
                      </div>
                      <div className="font-mono text-[11px] text-[#686258] tabular-nums">
                        Интервал: {entry.intervalDays} дн.
                      </div>
                    </div>
                    <button
                      type="button"
                      title="Редактировать"
                      aria-label={`Редактировать «${entry.term}»`}
                      onClick={() => beginEdit(entry)}
                      className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-2 text-[#4D5259] hover:border-[#23425E]/40 hover:text-[#23425E] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Удалить"
                      aria-label={`Удалить «${entry.term}»`}
                      onClick={() => void handleDelete(entry)}
                      className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] p-2 text-[#4D5259] hover:border-[#B54636]/40 hover:bg-[#B54636]/8 hover:text-[#B54636] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Кураторский каталог или режим самостоятельного добавления */}
      <section ref={catalogSectionRef} className="washi-card rounded-2xl p-6 space-y-6 scroll-mt-20">
        {!langMeta.hasCuratedCatalog ? (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-2">
              <div className="text-xs font-semibold text-[#8B6220]">
                Свои слова
              </div>
              <h2 className="font-display text-lg font-bold text-[#1E2023]">
                Личный словарь ({langMeta.nameRu})
              </h2>
              <p className="text-sm leading-relaxed text-[#4D5259]">
                Готовый каталог на 1 600 карточек пока есть только для английского. Для{' '}
                <strong className="font-semibold text-[#1E2023]">{langMeta.nameRu}</strong>{' '}
                добавляйте слова вручную, заполняйте через ИИ или загружайте из файла — все
                тренировки и повторение по расписанию работают с ними так же.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookPlus className="h-4 w-4" />
                Добавить вручную
              </button>
              {onSwitchLanguage && (
                <button
                  type="button"
                  onClick={() => void onSwitchLanguage('en')}
                  className="rounded-xl border border-[#CFC4B2] bg-[#F4EFE6] px-4 py-2.5 text-sm font-semibold text-[#1E2023] hover:border-[#23425E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Перейти к английскому (1 600)
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Шапка каталога и пакетный импорт */}
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E2023]">
                  Готовый каталог ({langMeta.nameRu})
                </h2>
                <p className="mt-1 text-xs text-[#686258] tabular-nums">
                  В вашем словаре: {totalCatalogSaved} из {catalog.length} карточек · найдено{' '}
                  {filteredCatalog.length}
                </p>
              </div>

              <button
                type="button"
                disabled={batchImporting || batchEligibleCount === 0}
                onClick={() => void handleBatchImport()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={
                  catalogSearch.trim()
                    ? 'Пакетный импорт применяется по выбранным фильтрам уровня, типа и темы'
                    : 'Добавить до 20 новых карточек из текущей подборки'
                }
              >
                <Layers className="h-3.5 w-3.5" />
                {batchImporting
                  ? 'Добавление...'
                  : batchEligibleCount === 0
                    ? 'Все уже добавлены'
                    : `Добавить подборку (${Math.min(20, batchEligibleCount)})`}
              </button>
            </div>

            {/* Матрица покрытия уровней A1–C1 */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {levelCoverage.map((row) => {
                const isActive = catalogLevelFilter === row.level;
                return (
                  <button
                    key={row.level}
                    type="button"
                    onClick={() =>
                      setCatalogLevelFilter((prev) => (prev === row.level ? 'all' : row.level))
                    }
                    className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#23425E] bg-[#E8EEF3]/75 shadow-xs'
                        : 'border-[#D8CFC0] bg-[#F4EFE6]/70 hover:border-[#23425E]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[#1E2023]">
                        {row.level}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#3E6249] tabular-nums">
                        {row.saved}/{row.total}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E0D8C9]">
                      <div
                        className="h-full rounded-full bg-[#3E6249] transition-all duration-300"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <div className="mt-1.5 font-mono text-[10px] text-[#686258] tabular-nums">
                      {row.words} сл. · {row.grammar} гр.
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Панель фильтров */}
            <div className="flex flex-col gap-3 border-t border-[#E5DDD0] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
                    {(['all', 'word', 'grammar'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCatalogKindFilter(k)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                          catalogKindFilter === k
                            ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                            : 'text-[#686258] hover:text-[#1E2023]'
                        }`}
                      >
                        {k === 'all' ? 'Все' : k === 'word' ? 'Слова' : 'Грамматика'}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
                    {(['all', ...CATALOG_LEVELS] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCatalogLevelFilter(lvl)}
                        className={`rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                          catalogLevelFilter === lvl
                            ? 'bg-[#FAF7F0] text-[#1E2023] shadow-xs'
                            : 'text-[#686258] hover:text-[#1E2023]'
                        }`}
                      >
                        {lvl === 'all' ? 'Все' : lvl}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Фильтр по теме"
                    value={catalogTopicFilter}
                    onChange={(e) => setCatalogTopicFilter(e.target.value)}
                    className="max-w-[210px] rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                  >
                    <option value="all">Все темы ({availableTopics.length})</option>
                    {availableTopics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Фильтр по статусу сохранения"
                    value={catalogStatusFilter}
                    onChange={(e) =>
                      setCatalogStatusFilter(e.target.value as 'all' | 'unsaved' | 'saved')
                    }
                    className="rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                  >
                    <option value="all">Все статусы</option>
                    <option value="unsaved">Не добавлено</option>
                    <option value="saved">В словаре</option>
                  </select>
                </div>

                <div className="relative w-full sm:w-64 lg:w-60 shrink-0">
                  <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-[#8E867A]" />
                  <input
                    type="search"
                    aria-label="Поиск по каталогу"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Слово, перевод или тема..."
                    className="w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] py-1.5 pl-8 pr-3 text-xs text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {filteredCatalog.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#C5B9A6] bg-[#F4EFE6]/60 p-8 text-center">
                <p className="text-sm font-semibold text-[#4D5259]">
                  В каталоге нет карточек по выбранным фильтрам
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {paginatedCatalog.map((item) => {
                    const alreadySaved = savedTermSet.has(item.term.trim().toLowerCase());
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D8CFC0] bg-[#F4EFE6]/70 p-5 hover:border-[#23425E]/35 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="font-mono text-[11px] text-[#686258] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span className="font-semibold text-[#23425E]">{item.level}</span>
                            <span>·</span>
                            <span>{item.kind === 'grammar' ? 'Грамматика' : 'Слово'}</span>
                            <span>·</span>
                            <span>{item.topic}</span>
                            {item.transcription ? (
                              <>
                                <span>·</span>
                                <span>{item.transcription}</span>
                              </>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="font-display text-base font-bold text-[#1E2023]">
                              {item.term}
                            </div>
                            {speechAvailable && (
                              <button
                                type="button"
                                title="Озвучить произношение"
                                aria-label={`Озвучить «${item.term}»`}
                                onClick={() => speakTerm(item.term, item.language)}
                                className="rounded-lg p-1 text-[#686258] hover:bg-[#EEE8DC] hover:text-[#23425E] cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="text-sm text-[#2C3137]">{item.translation}</div>
                          {item.exampleSentence && (
                            <div className="text-xs italic text-[#4D5259]">
                              {item.exampleSentence}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-[#E5DDD0] pt-3">
                          <span className="text-xs text-[#686258] truncate pr-2">
                            {item.grammarNote || 'Рекомендовано для повторения'}
                          </span>
                          {alreadySaved ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3E6249] whitespace-nowrap shrink-0">
                              <Check className="h-3.5 w-3.5" />
                              В словаре
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={importingId === item.id}
                              onClick={() => void handleImportCatalog(item)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#23425E]/35 bg-[#E8EEF3] px-3 py-1.5 text-xs font-semibold text-[#23425E] hover:bg-[#23425E] hover:text-[#FAF7F0] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Добавить
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <CatalogPaginationBar
                  currentPage={safeCatalogPage}
                  totalPages={totalCatalogPages}
                  pageSize={CATALOG_PAGE_SIZE}
                  totalItems={filteredCatalog.length}
                  onPageChange={goToCatalogPage}
                />
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
};
