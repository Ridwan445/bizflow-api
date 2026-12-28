import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "brand" | "success" | "warning" | "danger" | "info" | "neutral";

const tones: Record<BadgeTone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  success: "bg-brand-50 text-brand-700 ring-brand-100",
  warning: "bg-accent-50 text-accent-600 ring-accent-100",
  danger: "bg-danger-50 text-danger-700 ring-danger-100",
  info: "bg-info-50 text-info-600 ring-info-500/20",
  neutral: "bg-ink-200/30 text-ink-600 ring-ink-200/60",
};

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", dot = false, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

const statusTones: Record<string, BadgeTone> = {
  completed: "success",
  "in progress": "info",
  "in trip": "info",
  scheduled: "neutral",
  cancelled: "danger",
  "on the way": "info",
  accepted: "info",
  online: "success",
  "on trip": "info",
  offline: "neutral",
  "in bay": "info",
  "in service": "info",
  "waiting parts": "warning",
  ready: "success",
  free: "neutral",
  pending: "warning",
  active: "success",
  surge: "warning",
  resolved: "success",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = statusTones[status.toLowerCase()] ?? "neutral";
  return (
    <Badge tone={tone} dot className={className}>
      {status}
    </Badge>
  );
}
