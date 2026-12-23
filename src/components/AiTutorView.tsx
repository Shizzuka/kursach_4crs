import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, LayoutGrid, RotateCcw, Send, Sparkles, Trash2 } from 'lucide-react';
import { extractAiChoiceOptions } from '../shared/aiChoiceParser';
import { getLanguageMeta } from '../shared/gamification';
import type { AiChatMessage, AiPreset, DictionaryEntry, LanguageCode } from '../shared/types';
import { apiClient } from '../services/apiClient';
import { AiChoiceTiles } from './AiChoiceTiles';

interface AiTutorViewProps {
  activeLanguage: LanguageCode;
  dictionarySample: DictionaryEntry[];
}

export const AiTutorView: React.FC<AiTutorViewProps> = ({
  activeLanguage,
  dictionarySample,
}) => {
  const [preset, setPreset] = useState<AiPreset>('study');
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualInputMode, setManualInputMode] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const langMeta = getLanguageMeta(activeLanguage);

  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  const activeChoices = useMemo(() => {
    if (loadingHistory || sending || !lastMessage || lastMessage.sender !== 'assistant') {
      return [];
    }
    return extractAiChoiceOptions(lastMessage.content);
  }, [lastMessage, loadingHistory, sending]);

  useEffect(() => {
    setManualInputMode(false);
  }, [lastMessage?.id, preset, activeLanguage]);

  const loadHistory = async (targetPreset: AiPreset, lang: LanguageCode) => {
    setLoadingHistory(true);
    setError(null);
    try {
      const res = await apiClient.getAiHistory(targetPreset, lang);
      setMessages(res.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки истории диалога');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    void loadHistory(preset, activeLanguage);
  }, [preset, activeLanguage]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, activeChoices.length]);

  const sendPrompt = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const tempId = -Date.now();
    const optimisticUserMsg: AiChatMessage = {
      id: tempId,
      userId: 0,
      preset,
      language: activeLanguage,
      sender: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setSending(true);
    setError(null);
    setInput('');
    setMessages((prev) => [...prev, optimisticUserMsg]);
    try {
      const res = await apiClient.sendAiMessage({
        preset,
        language: activeLanguage,
        message: trimmed,
      });
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.userMessage,
        res.assistantMessage,
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(trimmed);
      setError(err instanceof Error ? err.message : 'Не удалось получить ответ ИИ-помощника');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendPrompt(input);
  };

  const handleClear = async () => {
    setError(null);
    try {
      await apiClient.clearAiHistory(preset, activeLanguage);
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось очистить историю');
    }
  };

  const quickPrompts =
    preset === 'review'
      ? [
          'Проведи мини-тест по моим последним 3 словам из словаря',
          'Дай предложение с пропуском, чтобы я проверил грамматику',
          'Проверь мой перевод: сделай опрос с вариантами ответа',
        ]
      : [
          `Объясни разницу сложных конструкций (${langMeta.nameRu}) на простых примерах`,
          dictionarySample[0]
            ? `Разбери слово «${dictionarySample[0].term}» и дай 2 примера употребления`
            : 'Подбери 3 полезных академических слова для уровня B1',
          'Как лучше запоминать устойчивые глаголы и предлоги?',
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258]">
            Язык: {langMeta.nameRu} ({langMeta.nativeName})
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Чат с ИИ
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-[#D8CFC0] bg-[#EEE8DC] p-1">
            <button
              type="button"
              onClick={() => setPreset('study')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                preset === 'study'
                  ? 'bg-[#23425E] text-[#FAF7F0]'
                  : 'text-[#686258] hover:text-[#1E2023]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Изучение
            </button>
            <button
              type="button"
              onClick={() => setPreset('review')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                preset === 'review'
                  ? 'bg-[#23425E] text-[#FAF7F0]'
                  : 'text-[#686258] hover:text-[#1E2023]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Повторение
            </button>
          </div>

          <button
            type="button"
            onClick={handleClear}
            aria-label="Очистить диалог"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#4D5259] hover:text-[#B54636] hover:border-[#B54636]/40 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Очистить
          </button>
        </div>
      </div>

      {/* Описание пресета + быстрый контекст словаря */}
      <div className="washi-card rounded-2xl px-5 py-4 space-y-3">
        <div className="text-sm text-[#4D5259]">
          {preset === 'study' ? (
            <span>
              <strong className="text-[#1E2023]">Пресет «Изучение»:</strong> подробное объяснение
              новых слов, грамматических правил и живых примеров употребления.
            </span>
          ) : (
            <span>
              <strong className="text-[#1E2023]">Пресет «Повторение»:</strong> интерактивные тесты,
              вопросы и задания по словам из вашего словаря.
            </span>
          )}
        </div>

        {dictionarySample.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#E5DDD0] pt-3">
            <span className="text-xs font-medium text-[#686258]">
              Из вашего словаря:
            </span>
            {dictionarySample.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={sending}
                onClick={() =>
                  void sendPrompt(
                    preset === 'review'
                      ? `Проверь, как я помню слово или конструкцию «${item.term}»`
                      : `Разбери слово или конструкцию «${item.term}» (${item.translation}) с примерами`
                  )
                }
                className="rounded-lg border border-[#D8CFC0] bg-[#F4EFE6] px-2.5 py-1 text-xs font-medium text-[#1E2023] hover:border-[#23425E]/50 hover:text-[#23425E] transition-colors cursor-pointer"
              >
                {item.term}
              </button>
            ))}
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

      {/* Окно диалога */}
      <div className="washi-card flex h-[calc(100dvh-340px)] min-h-[380px] max-h-[680px] flex-col rounded-2xl overflow-hidden sm:h-[calc(100dvh-270px)] sm:min-h-[500px]">
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 sm:p-5 sm:space-y-4">
          {loadingHistory ? (
            <div className="py-12 text-center text-sm text-[#686258]">Загрузка истории...</div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#23425E]/25 bg-[#E8EEF3] text-[#23425E]">
                <Sparkles className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold text-[#1E2023]">
                {preset === 'study' ? 'Спросите о слове или правиле' : 'Проверьте свои знания'}
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#686258]">
                Выберите подсказку ниже или напишите свой вопрос.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendPrompt(prompt)}
                    className="rounded-xl border border-[#D8CFC0] bg-[#F4EFE6] px-3.5 py-2 text-xs font-medium text-[#1E2023] hover:border-[#23425E]/50 hover:text-[#23425E] transition-colors cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-[#23425E] text-[#FAF7F0] font-medium'
                      : 'border border-[#D8CFC0] bg-[#F0EBE0] text-[#1E2023]'
                  }`}
                >
                  {msg.content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                    part.startsWith('**') && part.endsWith('**') ? (
                      <strong key={idx} className="font-semibold">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      <React.Fragment key={idx}>{part}</React.Fragment>
                    )
                  )}
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[#D8CFC0] bg-[#F0EBE0] px-4 py-3 text-xs text-[#686258]">
                Думаю над ответом...
              </div>
            </div>
          )}
        </div>

        {activeChoices.length >= 2 && !manualInputMode ? (
          <AiChoiceTiles
            options={activeChoices}
            disabled={sending}
            onSelect={(option) => void sendPrompt(option.sendText)}
            onSwitchToTyping={() => setManualInputMode(true)}
          />
        ) : (
          <div className="border-t border-[#D8CFC0] bg-[#EEE8DC]/70 p-3.5 space-y-2">
            {activeChoices.length >= 2 && manualInputMode && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setManualInputMode(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[#23425E] hover:bg-[#E4DCCE] transition-colors cursor-pointer"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Показать варианты ответа
                </button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <input
                type="text"
                aria-label="Сообщение ИИ-помощнику"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={sending}
                placeholder={
                  preset === 'study'
                    ? 'Спросите о значении слова или грамматическом правиле...'
                    : 'Напишите «Начни тест» или дайте ответ на задание...'
                }
                className="flex-1 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none focus:ring-2 focus:ring-[#23425E]/15"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Отправить
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
