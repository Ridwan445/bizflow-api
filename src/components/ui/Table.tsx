import type { ReactNode } from "react";
import { cn } from "@/utils/format";
import { EmptyState, ErrorState } from "./EmptyState";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyFor: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
  footer?: ReactNode;
}

function SkeletonRows({ columns }: { columns: number }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: 5 }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-4 px-4 py-3.5">
          {Array.from({ length: columns }).map((__, cellIndex) => (
            <div
              key={cellIndex}
              className={cn(
                "h-3 animate-pulse rounded-sm bg-ink-100",
                cellIndex === 0 ? "w-2/5" : "flex-1",
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function DataTable<T>({
  columns,
  rows,
  keyFor,
  loading,
  error,
  onRetry,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
  onRowClick,
  footer,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <SkeletonRows columns={Math.min(columns.length, 5)} />
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-2 text-2xs font-medium uppercase tracking-[0.07em] text-ink-500",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {rows.map((row) => (
              <tr
                key={keyFor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn("transition-colors", onRowClick && "cursor-pointer hover:bg-ink-50/70")}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3 align-middle text-sm text-ink-600",
                      column.align === "right" && "text-right",
                      column.align === "center" && "text-center",
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list — the same record, stacked */}
      <div className="divide-y divide-line border-t border-line md:hidden">
        {rows.map((row) => (
          <div
            key={keyFor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn("px-4 py-3", onRowClick && "cursor-pointer active:bg-ink-50")}
          >
            <div className="text-sm font-medium text-ink-900">{columns[0]?.render(row)}</div>
            <dl className="mt-1.5 space-y-1">
              {columns.slice(1).map((column) => (
                <div key={column.key} className="flex items-baseline justify-between gap-3">
                  <dt className="text-2xs uppercase tracking-[0.06em] text-ink-400">{column.header}</dt>
                  <dd className="text-right text-xs text-ink-600">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {footer}
    </div>
  );
}
