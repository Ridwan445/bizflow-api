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
    <div className="divide-y divide-ink-100">
      {Array.from({ length: 6 }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-4 px-4 py-3.5">
          {Array.from({ length: columns }).map((__, cellIndex) => (
            <div
              key={cellIndex}
              className={cn(
                "h-3.5 animate-pulse rounded bg-ink-100",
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
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink-100">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {rows.map((row) => (
              <tr
                key={keyFor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "transition",
                  onRowClick && "cursor-pointer hover:bg-ink-50/70",
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3 align-middle text-ink-700",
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

      {/* Mobile cards */}
      <div className="divide-y divide-ink-100 md:hidden">
        {rows.map((row) => (
          <div
            key={keyFor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn("px-4 py-3.5", onRowClick && "cursor-pointer active:bg-ink-50")}
          >
            <div className="text-sm font-semibold text-ink-900">{columns[0]?.render(row)}</div>
            <dl className="mt-2 space-y-1.5">
              {columns.slice(1).map((column) => (
                <div key={column.key} className="flex items-start justify-between gap-3">
                  <dt className="text-[11px] uppercase tracking-wide text-ink-400">{column.header}</dt>
                  <dd className="text-right text-xs font-medium text-ink-700">{column.render(row)}</dd>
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
