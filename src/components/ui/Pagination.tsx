import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/format";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  className,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const pages: ReactNode[] = [];
  for (let index = 1; index <= pageCount; index += 1) {
    if (pageCount > 6 && index > 2 && index < pageCount - 1 && Math.abs(index - page) > 1) {
      if (pages[pages.length - 1] !== "ellipsis") {
        pages.push("ellipsis");
      }
      continue;
    }
    pages.push(
      <button
        key={index}
        type="button"
        onClick={() => onPageChange(index)}
        aria-current={index === page ? "page" : undefined}
        className={cn(
          "tnum h-7 min-w-7 rounded-sm px-1.5 text-xs font-medium transition-colors",
          index === page ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
        )}
      >
        {index}
      </button>,
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-center gap-3 text-xs text-ink-500">
        <span className="tnum">
          {start}–{end} of {total}
        </span>
        {onPageSizeChange ? (
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            aria-label="Rows per page"
            className="rounded-sm border border-line bg-white px-1.5 py-1 text-xs text-ink-600 outline-none focus:border-brand-500"
          >
            {[8, 12, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="flex h-7 w-7 items-center justify-center rounded-sm border border-line text-ink-600 transition-colors hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <div className="flex items-center gap-0.5 px-1">{pages}</div>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
          className="flex h-7 w-7 items-center justify-center rounded-sm border border-line text-ink-600 transition-colors hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
