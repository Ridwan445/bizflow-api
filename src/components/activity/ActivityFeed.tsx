import type { ReactNode } from "react";
import {
  AlertTriangle,
  BadgeDollarSign,
  Building2,
  FileText,
  Package,
  ShieldCheck,
  ShoppingCart,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { ActivityEvent, ActivityType } from "@/types";
import { formatDateTime } from "@/utils/format";

const ICONS: Record<ActivityType, ReactNode> = {
  SALE: <ShoppingCart className="h-4 w-4 text-brand-600" />,
  PAYMENT: <BadgeDollarSign className="h-4 w-4 text-emerald-600" />,
  PRODUCT: <Package className="h-4 w-4 text-sky-600" />,
  STOCK: <AlertTriangle className="h-4 w-4 text-amber-600" />,
  CUSTOMER: <UserPlus className="h-4 w-4 text-violet-600" />,
  EXPENSE: <Wallet className="h-4 w-4 text-rose-600" />,
  INVOICE: <FileText className="h-4 w-4 text-brand-600" />,
  STAFF: <Users className="h-4 w-4 text-ink-500" />,
  BUSINESS: <Building2 className="h-4 w-4 text-ink-500" />,
  PLATFORM: <ShieldCheck className="h-4 w-4 text-ink-500" />,
};

interface ActivityFeedProps {
  events: ActivityEvent[];
  emptyTitle?: string;
  emptyDescription?: string;
  showBusiness?: boolean;
}

export function ActivityFeed({
  events,
  emptyTitle = "No activity yet",
  emptyDescription = "Sales, stock changes and payments will appear here as you work.",
  showBusiness = false,
}: ActivityFeedProps) {
  if (!events.length) {
    return (
      <div className="py-8 text-center">
        <p className="text-[13px] font-medium text-ink-700">{emptyTitle}</p>
        <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-ink-500">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-ink-100">
      {events.map((event) => (
        <li key={event.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50">
            {ICONS[event.type]}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-ink-800">{event.title}</p>
            <p className="truncate text-[11px] text-ink-500">
              {showBusiness && event.businessName ? `${event.businessName} · ` : ""}
              {event.description ? `${event.description} · ` : ""}
              {event.actor} · {formatDateTime(event.at)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
