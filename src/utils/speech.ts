import { getLanguageMeta } from '../shared/gamification';
import type { LanguageCode } from '../shared/types';

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakTerm(text: string, language: LanguageCode): void {
  if (!canSpeak() || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLanguageMeta(language).speechLocale;
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Игнорируем ограничения браузера на синтез речи
  }
}
