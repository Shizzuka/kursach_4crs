/**
 * Сервис ИИ-помощника по изучению языков (на базе @google/genai Interactions API).
 * Поддерживает два режима (пресета): «Изучение» (study) и «Повторение» (review).
 */
import { GoogleGenAI } from '@google/genai';
import type { AiChatMessage, AiPreset, LanguageCode } from '../../src/shared/types';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import { chatRepository } from '../dal/chatRepository';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { ServiceError } from './authService';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ServiceError(
      'ИИ-помощник временно недоступен. Попробуйте позже.',
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function generateAiText(
  ai: GoogleGenAI,
  input: string,
  systemInstruction: string,
  logTag: string,
  fallbackErrMsg: string
): Promise<string> {
  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-2.5-flash';
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: primaryModel,
        input,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });
      return interaction.output_text?.trim() ?? '';
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Ошибка обращения к Gemini API';
      const isRateLimit = detail.includes('429') || detail.includes('RESOURCE_EXHAUSTED');
      if (isRateLimit && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        continue;
      }
      if (isRateLimit) {
        throw new ServiceError(
          'Слишком много запросов подряд. Подождите несколько секунд и повторите.',
          429
        );
      }

      // Для локального запуска с внешним ключом Gemini или Vertex AI Express (AQ.*),
      // где preview-алиас или Interactions endpoint могут быть недоступны, пробуем fallback-модель.
      const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
      const isVertexExpressKey =
        process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true' || apiKey.startsWith('AQ.');
      const isAuthFailure =
        !isVertexExpressKey &&
        (detail.includes('401') ||
          detail.includes('403') ||
          detail.includes('API_KEY_INVALID') ||
          detail.includes('PERMISSION_DENIED'));

      if (!isAuthFailure) {
        try {
          const fallbackClient = isVertexExpressKey
            ? new GoogleGenAI({
                apiKey,
                vertexai: true,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
              })
            : ai;
          const response = await fallbackClient.models.generateContent({
            model: fallbackModel,
            contents: input,
            config: {
              systemInstruction,
            },
          });
          const fallbackText = response.text?.trim() ?? '';
          if (fallbackText) return fallbackText;
        } catch (fallbackErr) {
          const fbDetail =
            fallbackErr instanceof Error ? fallbackErr.message : 'Fallback error';
          console.error(`[${logTag} fallback]`, fbDetail);
        }
      }

      console.error(`[${logTag}]`, detail);
      throw new ServiceError(fallbackErrMsg, 502);
    }
  }
  return '';
}

function buildSystemInstruction(
  preset: AiPreset,
  language: LanguageCode,
  vocabularySample: Array<{ term: string; translation: string; kind: string }>
): string {
  const langMeta = getLanguageMeta(language);
  const wordsBlock =
    vocabularySample.length > 0
      ? vocabularySample
          .map((w) => `- ${w.term} (${w.kind === 'grammar' ? 'грамматика' : 'слово'}) — ${w.translation}`)
          .join('\n')
      : 'Словарь пользователя пока пуст.';

  if (preset === 'review') {
    return [
      `Ты — персональный языковой тренер-экзаменатор по языку: ${langMeta.nameRu} (${langMeta.nativeName}).`,
      `Режим работы: «ПОВТОРЕНИЕ» (активная тренировка памяти и проверка знаний).`,
      `Словарь пользователя для повторения:\n${wordsBlock}`,
      `Правила общения:`,
      `1. Отвечай на русском языке, используя примеры и задания на изучаемом языке (${langMeta.nativeName}).`,
      `2. Веди интерактивную тренировку: предлагай перевести слово, составить короткую фразу или выбрать правильную грамматическую форму из словаря пользователя.`,
      `3. Оценивай ответ пользователя кратко, хвали за точность, при ошибке мягко объясняй правило и сразу давай следующее задание.`,
      `4. Держи ответы компактными и структурированными (3–6 предложений).`,
      `5. Когда предлагаешь пользователю выбрать один из вариантов ответа (перевод, форму глагола, предлог, пропуск или выбор режима), всегда выводи 2–4 коротких варианта В КОНЦЕ сообщения, каждый с новой строки строго в формате:`,
      `A) вариант 1`,
      `B) вариант 2`,
      `C) вариант 3`,
      `D) вариант 4`,
      `Не добавляй длинных пояснений после списка вариантов.`,
    ].join('\n');
  }

  return [
    `Ты — опытный преподаватель-лингвист по языку: ${langMeta.nameRu} (${langMeta.nativeName}).`,
    `Режим работы: «ИЗУЧЕНИЕ» (глубокое и понятное объяснение новой лексики и грамматических конструкций).`,
    `Текущие сохранённые слова пользователя:\n${wordsBlock}`,
    `Правила общения:`,
    `1. Объясняй материал на русском языке чётко и без воды.`,
    `2. Для каждого нового слова или конструкции приводи: значение, нюансы употребления, 2 живых примера на ${langMeta.nativeName} с переводом и мнемоническую подсказку.`,
    `3. Если уместно, связывай новый материал со словами из текущего словаря студента.`,
    `4. Завершай объяснение коротким предложением закрепить тему на практике.`,
    `5. Если предлагаешь пользователю выбрать один из вариантов ответа (мини-вопрос, тест или выбор следующего шага), оформляй 2–4 коротких варианта В КОНЦЕ сообщения с новой строки строго в формате «A) ...», «B) ...», «C) ...», «D) ...» без длинных пояснений после них.`,
  ].join('\n');
}

export const aiTutorService = {
  async getHistory(
    userId: number,
    preset: string,
    language: string
  ): Promise<AiChatMessage[]> {
    const validPreset: AiPreset = preset === 'review' ? 'review' : 'study';
    const validLang: LanguageCode = SUPPORTED_LANGUAGES.some((l) => l.code === language)
      ? (language as LanguageCode)
      : 'en';
    return chatRepository.listMessages(userId, validPreset, validLang);
  },

  async clearHistory(userId: number, preset: string, language: string): Promise<void> {
    const validPreset: AiPreset = preset === 'review' ? 'review' : 'study';
    const validLang: LanguageCode = SUPPORTED_LANGUAGES.some((l) => l.code === language)
      ? (language as LanguageCode)
      : 'en';
    await chatRepository.clearHistory(userId, validPreset, validLang);
  },

  async sendMessage(params: {
    userId: number;
    preset: string;
    language: string;
    message: string;
  }): Promise<{ userMessage: AiChatMessage; assistantMessage: AiChatMessage }> {
    const validPreset: AiPreset = params.preset === 'review' ? 'review' : 'study';
    const validLang: LanguageCode = SUPPORTED_LANGUAGES.some((l) => l.code === params.language)
      ? (params.language as LanguageCode)
      : 'en';
    const text = params.message?.trim() ?? '';

    if (!text) {
      throw new ServiceError('Сообщение не может быть пустым');
    }
    if (text.length > 1500) {
      throw new ServiceError('Сообщение слишком длинное (максимум 1500 символов)');
    }

    const ai = getAiClient();

    const userWords = await dictionaryRepository.listByUser(params.userId, validLang);
    const sample = userWords.slice(0, 15).map((w) => ({
      term: w.term,
      translation: w.translation,
      kind: w.kind,
    }));

    const priorMessages = await chatRepository.listMessages(
      params.userId,
      validPreset,
      validLang
    );

    const historyContext = priorMessages
      .slice(-10)
      .map((m) => `${m.sender === 'user' ? 'Студент' : 'Наставник'}: ${m.content}`)
      .join('\n');

    const fullPrompt = historyContext
      ? `Предыдущий контекст диалога:\n${historyContext}\n\nНовое сообщение студента: ${text}`
      : text;

    const systemInstruction = buildSystemInstruction(validPreset, validLang, sample);

    const replyText = await generateAiText(
      ai,
      fullPrompt,
      systemInstruction,
      'aiTutorService.sendMessage',
      'Не удалось получить ответ. Попробуйте ещё раз.'
    );

    if (!replyText) {
      throw new ServiceError('ИИ-помощник вернул пустой ответ. Попробуйте переформулировать запрос.', 502);
    }

    const userMessage = await chatRepository.appendMessage({
      userId: params.userId,
      preset: validPreset,
      language: validLang,
      sender: 'user',
      content: text,
    });

    const assistantMessage = await chatRepository.appendMessage({
      userId: params.userId,
      preset: validPreset,
      language: validLang,
      sender: 'assistant',
      content: replyText,
    });

    return { userMessage, assistantMessage };
  },

  async lookupWordCard(params: {
    language: string;
    term: string;
  }): Promise<{
    translation: string;
    transcription: string;
    exampleSentence: string;
    grammarNote: string;
    kind: 'word' | 'grammar';
  }> {
    const validLang: LanguageCode = SUPPORTED_LANGUAGES.some((l) => l.code === params.language)
      ? (params.language as LanguageCode)
      : 'en';
    const langMeta = getLanguageMeta(validLang);
    const term = params.term?.trim() ?? '';

    if (!term || term.length > 160) {
      throw new ServiceError('Введите слово или фразу (от 1 до 160 символов)');
    }

    const ai = getAiClient();
    const systemInstruction = [
      `Ты — лексикограф для словаря иностранного языка (${langMeta.nameRu} / ${langMeta.nativeName} -> русский).`,
      `Верни ТОЛЬКО валидный JSON-объект без markdown-блоков и пояснений со следующими полями:`,
      `{"translation":"краткий точный перевод на русский (1-3 значения через запятую)","transcription":"фонетическая транскрипция в квадратных скобках [ ... ]","exampleSentence":"одно естественное предложение на ${langMeta.nativeName} с точным использованием термина","grammarNote":"короткая грамматическая или употребительная заметка на русском (до 120 символов)","kind":"word или grammar"}`,
    ].join('\n');

    const rawText = await generateAiText(
      ai,
      `Заполни словарную карточку для термина: "${term}"`,
      systemInstruction,
      'aiTutorService.lookupWordCard',
      'Не удалось заполнить карточку. Попробуйте ещё раз.'
    );

    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleaned) as Record<string, unknown>;
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new ServiceError('ИИ вернул некорректный формат карточки. Попробуйте ещё раз.', 502);
      }
      parsed = JSON.parse(match[0]) as Record<string, unknown>;
    }

    const translation = String(parsed.translation ?? '').trim().slice(0, 220);
    if (!translation) {
      throw new ServiceError('ИИ не смог определить перевод для этого термина.', 502);
    }

    return {
      translation,
      transcription: String(parsed.transcription ?? '').trim().slice(0, 120),
      exampleSentence: String(parsed.exampleSentence ?? '').trim().slice(0, 320),
      grammarNote: String(parsed.grammarNote ?? '').trim().slice(0, 260),
      kind: parsed.kind === 'grammar' ? 'grammar' : 'word',
    };
  },
};
