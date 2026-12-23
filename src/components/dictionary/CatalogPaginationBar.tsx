import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CatalogPaginationBarProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export const CatalogPaginationBar: React.FC<CatalogPaginationBarProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#E5DDD0] pt-4">
      <span className="font-mono text-xs text-[#686258] tabular-nums">
        Показано {from}–{to} из {totalItems}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Назад
        </button>
        <span className="font-mono text-xs font-semibold text-[#23425E] tabular-nums px-2">
          Стр. {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          Далее
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
