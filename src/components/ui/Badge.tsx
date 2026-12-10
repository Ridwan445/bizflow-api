import type { ReactNode } from "react";
import { cn } from "@/utils/format";
import type { PaymentStatus, StaffStatus } from "@/types";

type Tone = "brand" | "accent" | "neutral" | "success" | "warning" | "danger" | "info";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  accent: "bg-accent-50 text-accent-700 ring-accent-100",
  neutral: "bg-ink-100 text-ink-600 ring-ink-200/60",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  warning: "bg-amber-50 text-amber-700 ring-amber-100",
  danger: "bg-rose-50 text-rose-700 ring-rose-100",
  info: "bg-sky-50 text-sky-700 ring-sky-100",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const PAYMENT_TONES: Record<PaymentStatus, Tone> = {
  PAID: "success",
  PARTIAL: "warning",
  UNPAID: "danger",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  PAID: "Paid",
  PARTIAL: "Part paid",
  UNPAID: "Unpaid",
};

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONES[status]}>{PAYMENT_LABELS[status]}</Badge>;
}

const STAFF_TONES: Record<StaffStatus, Tone> = {
  ACTIVE: "success",
  INVITED: "info",
  SUSPENDED: "danger",
};

const STAFF_LABELS: Record<StaffStatus, string> = {
  ACTIVE: "Active",
  INVITED: "Invited",
  SUSPENDED: "Suspended",
};

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  return <Badge tone={STAFF_TONES[status]}>{STAFF_LABELS[status]}</Badge>;
}

export function StockBadge({ quantity, reorderLevel }: { quantity: number; reorderLevel: number }) {
  if (quantity <= 0) return <Badge tone="danger">Out of stock</Badge>;
  if (quantity <= reorderLevel) return <Badge tone="warning">Low stock</Badge>;
  return <Badge tone="success">In stock</Badge>;
}
