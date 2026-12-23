import React from 'react';
import { Keyboard } from 'lucide-react';
import type { AiChoiceOption } from '../shared/aiChoiceParser';

interface AiChoiceTilesProps {
  options: AiChoiceOption[];
  disabled?: boolean;
  onSelect: (option: AiChoiceOption) => void;
  onSwitchToTyping: () => void;
}

const TILE_PALETTE = [
  'bg-[#2B5B84] border-[#1A3A54] hover:bg-[#224A6C] focus-visible:ring-[#2B5B84]/45',
  'bg-[#2F7A57] border-[#1D4F38] hover:bg-[#266548] focus-visible:ring-[#2F7A57]/45',
  'bg-[#C4533D] border-[#8C3322] hover:bg-[#AC4430] focus-visible:ring-[#C4533D]/45',
  'bg-[#B87D1E] border-[#7E540F] hover:bg-[#9E6A17] focus-visible:ring-[#B87D1E]/45',
  'bg-[#6E4B7E] border-[#472E53] hover:bg-[#5B3D69] focus-visible:ring-[#6E4B7E]/45',
  'bg-[#1E7A82] border-[#114B50] hover:bg-[#17646A] focus-visible:ring-[#1E7A82]/45',
] as const;

export const AiChoiceTiles: React.FC<AiChoiceTilesProps> = ({
  options,
  disabled = false,
  onSelect,
  onSwitchToTyping,
}) => {
  const hasOddTail = options.length % 2 === 1 && options.length >= 3;
  const compactTwoColMobile = options.every((opt) => opt.label.length <= 18);

  return (
    <div
      data-testid="ai-choice-tiles"
      className="border-t border-[#D8CFC0] bg-[#EEE8DC]/85 px-3 py-2.5 sm:px-3.5 sm:py-3 space-y-2 sm:space-y-2.5 shrink-0"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-semibold text-[#4D5259]">
          Выберите вариант ответа
        </span>
        <button
          type="button"
          onClick={onSwitchToTyping}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[#686258] hover:bg-[#E4DCCE] hover:text-[#1E2023] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Keyboard className="h-3.5 w-3.5" />
          Написать свой ответ
        </button>
      </div>

      <div
        className={`grid gap-2 ${
          compactTwoColMobile ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {options.map((opt, idx) => {
          const paletteClass = TILE_PALETTE[idx % TILE_PALETTE.length];
          const spanFull = hasOddTail && idx === options.length - 1;
          const spanClass = spanFull
            ? compactTwoColMobile
              ? 'col-span-2'
              : 'sm:col-span-2'
            : '';

          return (
            <button
              key={`${opt.badge}-${idx}-${opt.label}`}
              type="button"
              data-testid="ai-choice-tile"
              disabled={disabled}
              onClick={() => onSelect(opt)}
              aria-label={`Выбрать вариант ${opt.badge}: ${opt.label}`}
              className={`group flex min-h-[44px] sm:min-h-[48px] items-center gap-2.5 sm:gap-3 rounded-xl border-b-[3px] px-3 py-2 sm:px-3.5 sm:py-2.5 text-left text-sm font-semibold text-[#FAF7F0] shadow-sm transition-all duration-150 cursor-pointer active:translate-y-[1px] active:border-b-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EEE8DC] disabled:opacity-50 disabled:cursor-not-allowed ${paletteClass} ${spanClass}`}
            >
              <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg bg-white/20 text-xs font-bold text-white ring-1 ring-white/25 transition-transform duration-150 group-hover:scale-105">
                {opt.badge}
              </span>
              <span className="leading-snug break-words">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
