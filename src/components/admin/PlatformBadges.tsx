import { Badge } from "@/components/ui/Badge";
import type { BusinessStatus, PlanName } from "@/types";

const STATUS_TONES: Record<BusinessStatus, "success" | "info" | "danger"> = {
  ACTIVE: "success",
  TRIAL: "info",
  SUSPENDED: "danger",
};

const STATUS_LABELS: Record<BusinessStatus, string> = {
  ACTIVE: "Active",
  TRIAL: "Trial",
  SUSPENDED: "Suspended",
};

export function BusinessStatusBadge({ status }: { status: BusinessStatus }) {
  return <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>;
}

const PLAN_TONES: Record<PlanName, "neutral" | "brand" | "accent"> = {
  Starter: "neutral",
  Growth: "brand",
  Scale: "accent",
};

export function PlanBadge({ plan }: { plan: PlanName }) {
  return <Badge tone={PLAN_TONES[plan]}>{plan}</Badge>;
}
