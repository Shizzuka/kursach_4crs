/**
 * Извлечение вариантов ответа из сообщений ИИ-помощника для отображения
 * в виде интерактивных плиток вместо поля ввода.
 */

export interface AiChoiceOption {
  /** Короткая метка на плитке (например, 'A', 'B', '1', '2'). */
  badge: string;
  /** Текст варианта, отображаемый пользователю. */
  label: string;
  /** Текст, который будет отправлен в чат при нажатии на плитку. */
  sendText: string;
}

const LATIN_SEQ = ['A', 'B', 'C', 'D', 'E', 'F'];
const CYRILLIC_SEQ = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];

const EXPLANATION_HEADING_RE =
  /^(?:значение|перевод|смысл|нюансы|примеры?|употреблени[ея]|правил[оа]|мнемоник[аи]|совет[ыа]?|примечани[ея]|важно|шаг\s*\d*|итог[и]?|вывод[ы]?|объяснени[ея]|комментарий|заметк[аи]|произношени[ея]|транскрипци[яи]|синоним[ы]?|антоним[ы]?|форма|формы|структур[аы]|контекст)\b/i;

const CHOICE_CUE_RE =
  /(\?|выбер[ие]\w*|вариант\w*|какой|какая|какое|какие|какую|какого|как\s+перевод\w*|как\s+перевест\w*|что\s+означа\w*|что\s+знач\w*|правильн\w*|верн\w*|подход\w*|пропуск\w*|встав\w*|___|…{1}|\.{3}|ответь\w*|ответ[:\s]|опрос\w*|тест\w*|квиз\w*|укажите|найд[ие]\w*|определ[ие]\w*|предпочит\w*|хочешь|хотите|с\s+чего\s+нач\w*|дальше)/i;

const STRONG_BULLET_CUE_RE =
  /(выбер[ие]\w*|вариант\w*|один\s+из|одну\s+из|какой|какая|какое|какие|какую|что\s+ты\s+выбер\w*|что\s+хоч\w*|с\s+чего\s+нач\w*|ответь\w*)\s*[^.\n]*[:?]$/i;

function stripMarkdownFormatting(raw: string): string {
  return raw
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSequentialLabels(badges: string[], sequence: string[]): boolean {
  if (badges.length < 2 || badges.length > 6) return false;
  return badges.every((b, idx) => b.toUpperCase() === sequence[idx]);
}

function isNumericSequence(badges: string[]): boolean {
  if (badges.length < 2 || badges.length > 6) return false;
  return badges.every((b, idx) => Number(b) === idx + 1);
}

function looksLikeExplanatoryList(items: Array<{ rawText: string; label: string }>): boolean {
  return items.some((item) => {
    const rawTrimmed = item.rawText.trim();
    if (item.label.length > 140) return true;
    // Заголовки вида "**Значение**: ..." или "Примеры: ..." характерны для разбора, а не теста
    if (/^\*\*[^*]{2,40}\*\*\s*[:—–-]/.test(rawTrimmed)) return true;
    if (EXPLANATION_HEADING_RE.test(item.label) && /[:—–-]/.test(item.label.slice(0, 45))) {
      return true;
    }
    return false;
  });
}

/**
 * Распознаёт варианты на отдельных строках вида:
 * A) ..., B) ..., C) ...
 * A. ..., B. ...
 * А) ..., Б) ..., В) ...
 * 1) ..., 2) ..., 3) ...
 * 1. ..., 2. ..., 3. ...
 */
function parseBlockOptions(
  lines: string[],
  mode: 'letter' | 'number' | 'bullet'
): { options: AiChoiceOption[]; rawItems: Array<{ rawText: string; label: string }>; startIdx: number; endIdx: number } | null {
  const regex =
    mode === 'letter'
      ? /^(?:[-•*]\s+)?(?:\*\*)?([A-Fa-fА-Еа-е])\s*(?:\*\*)?[.)]\s*(?:\*\*)?\s*(.+)$/
      : mode === 'number'
        ? /^(?:\*\*)?([1-6])\s*(?:\*\*)?[.)]\s*(.+)$/
        : /^[-•*]\s+(.+)$/;

  // Ищем последний непрерывный блок вариантов в сообщении (обычно вопрос и варианты в самом конце)
  let best: {
    options: AiChoiceOption[];
    rawItems: Array<{ rawText: string; label: string }>;
    startIdx: number;
    endIdx: number;
  } | null = null;

  let i = 0;
  while (i < lines.length) {
    const match = lines[i].trim().match(regex);
    if (!match) {
      i++;
      continue;
    }

    const startIdx = i;
    const badges: string[] = [];
    const options: AiChoiceOption[] = [];
    const rawItems: Array<{ rawText: string; label: string }> = [];

    let j = i;
    while (j < lines.length) {
      const line = lines[j].trim();
      if (!line) {
        // Допускаем одиночную пустую строку между вариантами, только если дальше идёт следующий вариант
        const nextNonEmpty = lines[j + 1]?.trim() ?? '';
        if (nextNonEmpty && regex.test(nextNonEmpty)) {
          j++;
          continue;
        }
        break;
      }

      const m = line.match(regex);
      if (!m) break;

      if (mode === 'bullet') {
        const rawText = m[1];
        const label = stripMarkdownFormatting(rawText);
        if (!label) break;
        const badge = String(options.length + 1);
        badges.push(badge);
        rawItems.push({ rawText, label });
        options.push({
          badge,
          label,
          sendText: label,
        });
      } else {
        const rawBadge = m[1].toUpperCase();
        const rawText = m[2];
        const label = stripMarkdownFormatting(rawText);
        if (!label) break;
        badges.push(rawBadge);
        rawItems.push({ rawText, label });
        options.push({
          badge: rawBadge,
          label,
          sendText: `${rawBadge}) ${label}`,
        });
      }
      j++;
    }

    const endIdx = j - 1;
    const validSequence =
      mode === 'letter'
        ? isSequentialLabels(badges, LATIN_SEQ) || isSequentialLabels(badges, CYRILLIC_SEQ)
        : mode === 'number'
          ? isNumericSequence(badges)
          : options.length >= 2 && options.length <= 6;

    if (validSequence) {
      best = { options, rawItems, startIdx, endIdx };
    }

    i = Math.max(j, i + 1);
  }

  return best;
}

/**
 * Распознаёт варианты, записанные в одну строку, например:
 * «A) apple B) orange C) pear D) grape»
 */
function parseInlineLetterOptions(text: string): AiChoiceOption[] {
  const inlineLines = text.split(/\r?\n/);
  for (let idx = inlineLines.length - 1; idx >= 0; idx--) {
    const line = inlineLines[idx].trim();
    if (!line || line.length > 320) continue;

    // Разрешаем необязательный префикс "Варианты: " перед первым маркером
    const normalized = line.replace(/^.*?(?=(?:^|[\s:;–—])(?:A|А)[.)]\s+)/i, '').trim();
    const matches = [...normalized.matchAll(/(?:^|\s)([A-Fa-fА-Еа-е])[.)]\s+([^]*?)(?=\s+[A-Fa-fА-Еа-е][.)]\s+|$)/g)];
    if (matches.length < 2 || matches.length > 6) continue;

    const badges = matches.map((m) => m[1].toUpperCase());
    if (!isSequentialLabels(badges, LATIN_SEQ) && !isSequentialLabels(badges, CYRILLIC_SEQ)) {
      continue;
    }

    const options: AiChoiceOption[] = [];
    let valid = true;
    for (const m of matches) {
      const badge = m[1].toUpperCase();
      const label = stripMarkdownFormatting(m[2]).replace(/[.;,]+$/, '').trim();
      if (!label || label.length > 80) {
        valid = false;
        break;
      }
      options.push({
        badge,
        label,
        sendText: `${badge}) ${label}`,
      });
    }

    if (valid && options.length >= 2) {
      return options;
    }
  }
  return [];
}

/**
 * Проверяет, что после блока вариантов не идёт длинное объяснение
 * (допускается только короткая подсказка вроде «Напиши букву ответа.»).
 */
function hasOnlyShortTrailingNote(lines: string[], endIdx: number): boolean {
  const trailing = lines
    .slice(endIdx + 1)
    .map((l) => l.trim())
    .filter(Boolean);

  if (trailing.length === 0) return true;
  if (trailing.length > 2) return false;
  const combinedLen = trailing.join(' ').length;
  return combinedLen <= 160;
}

/**
 * Извлекает варианты ответа из текста ответа ассистента.
 * Возвращает массив из 2–6 вариантов или пустой массив, если сообщение не является выбором ответа.
 */
export function extractAiChoiceOptions(content: string): AiChoiceOption[] {
  const text = content?.trim() ?? '';
  if (!text) return [];

  const lines = text.split(/\r?\n/);

  // 1. Сначала ищем буквенные варианты A) / B) / C) (или А) / Б) / В)) — самый надёжный формат
  const letterBlock = parseBlockOptions(lines, 'letter');
  if (
    letterBlock &&
    hasOnlyShortTrailingNote(lines, letterBlock.endIdx) &&
    !looksLikeExplanatoryList(letterBlock.rawItems)
  ) {
    return letterBlock.options;
  }

  // 2. Затем пробуем буквенные варианты в одну строку: "A) ... B) ... C) ..."
  const inlineLetters = parseInlineLetterOptions(text);
  if (inlineLetters.length >= 2 && CHOICE_CUE_RE.test(text)) {
    return inlineLetters;
  }

  // 3. Нумерованные варианты 1) / 2) / 3) или 1. / 2. / 3. — проверяем контекст вопроса
  const numberBlock = parseBlockOptions(lines, 'number');
  if (
    numberBlock &&
    hasOnlyShortTrailingNote(lines, numberBlock.endIdx) &&
    !looksLikeExplanatoryList(numberBlock.rawItems)
  ) {
    const contextBefore = lines.slice(Math.max(0, numberBlock.startIdx - 4), numberBlock.startIdx).join(' ');
    const contextAfter = lines.slice(numberBlock.endIdx + 1).join(' ');
    const hasCue = CHOICE_CUE_RE.test(contextBefore) || CHOICE_CUE_RE.test(contextAfter);
    if (hasCue) {
      return numberBlock.options;
    }
  }

  // 4. Маркированный список (- / • / *) — только при явном призыве выбрать вариант перед списком
  const bulletBlock = parseBlockOptions(lines, 'bullet');
  if (
    bulletBlock &&
    hasOnlyShortTrailingNote(lines, bulletBlock.endIdx) &&
    !looksLikeExplanatoryList(bulletBlock.rawItems) &&
    bulletBlock.rawItems.every((item) => item.label.length <= 80 && !item.label.endsWith(':'))
  ) {
    const promptLine = [...lines.slice(0, bulletBlock.startIdx)]
      .reverse()
      .find((l) => l.trim().length > 0)
      ?.trim() ?? '';

    if (STRONG_BULLET_CUE_RE.test(promptLine)) {
      return bulletBlock.options;
    }
  }

  return [];
}
