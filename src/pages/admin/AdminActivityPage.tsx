import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { ErrorState } from "@/components/ui/EmptyState";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { useFetch } from "@/hooks/useFetch";
import { platformService } from "@/services/platformService";

type Scope = "ALL" | "BUSINESS" | "PLATFORM";

const LIMIT = 80;

const TABS = [
  { key: "ALL" as const, label: "All" },
  { key: "BUSINESS" as const, label: "Business activity" },
  { key: "PLATFORM" as const, label: "Platform actions" },
];

export default function AdminActivityPage() {
  const { data, loading, error, reload } = useFetch(() => platformService.activity(LIMIT));
  const [scope, setScope] = useState<Scope>("ALL");

  const events = useMemo(() => data ?? [], [data]);

  const isPlatform = (type: string) => type === "PLATFORM";
  const platformEvents = events.filter((event) => isPlatform(event.type));
  const businessEvents = events.filter((event) => !isPlatform(event.type));

  const counts: Record<Scope, number> = {
    ALL: events.length,
    BUSINESS: businessEvents.length,
    PLATFORM: platformEvents.length,
  };

  const visible =
    scope === "PLATFORM" ? platformEvents : scope === "BUSINESS" ? businessEvents : events;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super admin"
        title="Platform activity"
        description="Everything that happens across BizFlow — business records and platform actions, newest first."
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Activity log</CardTitle>
            <CardDescription>
              The latest {LIMIT} events, including signups, suspensions and settings changes.
            </CardDescription>
          </div>
        </CardHeader>

        <div className="px-5 pt-2">
          <Tabs
            value={scope}
            onChange={(key) => setScope(key as Scope)}
            items={TABS.map((tab) => ({ ...tab, count: counts[tab.key] }))}
          />
        </div>

        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-12 animate-pulse rounded-xl bg-ink-50" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <ActivityFeed
              events={visible}
              showBusiness
              emptyTitle={events.length ? "Nothing in this view yet" : "No platform activity yet"}
              emptyDescription={
                events.length
                  ? "Try another filter — the other tabs may have events."
                  : "Signups, sales, suspensions and settings changes appear here as they happen."
              }
            />
          )}
        </CardContent>

        {!loading && !error && events.length ? (
          <CardFooter>
            <p className="text-[11px] text-ink-400">
              Showing {visible.length} of {events.length} events
            </p>
            <p className="text-[11px] text-ink-400">Newest first</p>
          </CardFooter>
        ) : null}
      </Card>
    </div>
  );
}
