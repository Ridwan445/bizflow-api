import { useState } from "react";
import { CheckCircle2, Navigation, Star, Timer, TrendingUp, Wallet, XCircle } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Progress } from "@/components/ui/Progress";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { TrendChart } from "@/components/charts/TrendChart";
import { captainTrips, captainWeek, rideRequests } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn } from "@/lib/format";

type Stage = "idle" | "accepted" | "declined" | "completed";

const PERFORMANCE = [
  { label: "Acceptance rate", value: 96, tone: "brand" as const },
  { label: "Completion rate", value: 98, tone: "brand" as const },
  { label: "Cancellation rate", value: 2, tone: "danger" as const },
];

export default function CaptainOverview() {
  const [online, setOnline] = useState(true);
  const [stage, setStage] = useState<Stage>("idle");
  const request = rideRequests[0];

  return (
    <div>
      <PageHeader
        eyebrow="Captain"
        title="Emeka's dashboard"
        description="Your shift, incoming requests and earnings for the week."
        actions={
          <Button
            variant={online ? "secondary" : "primary"}
            onClick={() => setOnline((value) => !value)}
          >
            <span className={cn("h-2 w-2 rounded-full", online ? "bg-brand-500" : "bg-ink-300")} />
            {online ? "You're online" : "Go online"}
          </Button>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Today's earnings"
          value={ngn(24800)}
          delta={{ value: "12%", direction: "up" }}
          icon={<Wallet className="h-4 w-4" />}
        />
        <Stat label="Trips completed" value="12" hint="4h 20m on trip" icon={<Navigation className="h-4 w-4" />} tone="blue" />
        <Stat label="Online time" value="6h 40m" hint="Since 06:12" icon={<Timer className="h-4 w-4" />} tone="amber" />
        <Stat label="Rating" value="4.92" hint="Top 5% of captains" icon={<Star className="h-4 w-4" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Incoming request"
            subtitle="Lekki Phase 1 · 8.4 km trip"
            action={
              <Badge tone={online ? "warning" : "neutral"} dot>
                {online ? "12s to respond" : "Offline"}
              </Badge>
            }
          />
          <CardBody className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={request.passenger} />
                <div>
                  <p className="text-sm font-semibold text-ink">{request.passenger}</p>
                  <p className="flex items-center gap-1 text-[12px] text-ink-400">
                    <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" /> {request.rating} · Repeat passenger
                  </p>
                </div>
              </div>
              <StatusBadge status="Pending" />
            </div>

            <div className="rounded-xl border border-line bg-canvas px-4 py-3.5">
              <div className="flex gap-3">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500 ring-4 ring-brand-500/15" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">Pickup</p>
                  <p className="text-[13px] font-medium text-ink">{request.from}</p>
                </div>
              </div>
              <div className="ml-[4px] my-2 h-5 w-px bg-ink-200" />
              <div className="flex gap-3">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-400 ring-4 ring-accent-400/15" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">Destination</p>
                  <p className="text-[13px] font-medium text-ink">{request.to}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Distance", value: `${request.distanceKm} km` },
                { label: "Pickup", value: `${request.etaMin} min` },
                { label: "Fare", value: ngn(request.fare) },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-line px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">{item.label}</p>
                  <p className="mt-0.5 text-[14px] font-bold text-ink">{item.value}</p>
                </div>
              ))}
            </div>

            {stage === "idle" ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button className="flex-1" onClick={() => setStage("accepted")}>
                  <CheckCircle2 className="h-4 w-4" />
                  Accept trip
                </Button>
                <Button variant="secondary" onClick={() => setStage("declined")}>
                  <XCircle className="h-4 w-4" />
                  Decline
                </Button>
              </div>
            ) : null}

            {stage === "accepted" ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl bg-brand-50 px-4 py-3 text-[13px] font-medium text-brand-700 ring-1 ring-brand-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Trip accepted — head to {request.from}. Amaka is waiting at the pickup point.</span>
                </div>
                <Button className="w-full" onClick={() => setStage("completed")}>
                  Complete trip
                </Button>
              </div>
            ) : null}

            {stage === "completed" ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl bg-brand-50 px-4 py-3 text-[13px] font-medium text-brand-700 ring-1 ring-brand-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Trip completed — {ngn(request.fare)} added to today's earnings.</span>
                </div>
                <Button variant="secondary" className="w-full" onClick={() => setStage("idle")}>
                  Next request
                </Button>
              </div>
            ) : null}

            {stage === "declined" ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-line bg-canvas px-4 py-3 text-[13px] font-medium text-ink-500">
                  Request declined. You'll stay online for the next one.
                </div>
                <Button variant="secondary" className="w-full" onClick={() => setStage("idle")}>
                  Show next request
                </Button>
              </div>
            ) : null}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Performance" subtitle="Last 30 days" action={<TrendingUp className="h-4 w-4 text-ink-300" />} />
            <CardBody className="space-y-4">
              {PERFORMANCE.map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="font-medium text-ink-500">{item.label}</span>
                    <span className="font-semibold text-ink">{item.value}%</span>
                  </div>
                  <Progress value={item.value} tone={item.tone} />
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Shift details" subtitle="Today" />
            <CardBody className="space-y-3 text-[13px]">
              {[
                { label: "Vehicle", value: "Toyota Corolla" },
                { label: "Plate", value: "LAG-482-KJ" },
                { label: "Online since", value: "06:12" },
                { label: "Next payout", value: "Fri · ₦86,400" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <span className="text-ink-400">{row.label}</span>
                  <span className="font-semibold text-ink">{row.value}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader
            title="Weekly earnings"
            subtitle="Mon – Sun"
            action={<Badge tone="success" dot>+9.4% vs last week</Badge>}
          />
          <CardBody>
            <TrendChart data={captainWeek} id="captain-week" height={220} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">Week total</p>
                <p className="font-display text-lg font-extrabold text-ink">{ngn(179000)}</p>
              </div>
              <p className="text-[12px] text-ink-400">98 trips · avg {ngn(1827)} per trip</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Today's trips" subtitle="5 completed" />
          <Table className="min-w-[420px]">
            <thead>
              <tr>
                <Th>Trip</Th>
                <Th>Route</Th>
                <Th className="text-right">Fare</Th>
              </tr>
            </thead>
            <tbody>
              {captainTrips.slice(0, 4).map((trip) => (
                <Tr key={trip.id}>
                  <Td>
                    <span className="font-semibold text-ink">{trip.when}</span>
                    <span className="block text-[11px] text-ink-400">{trip.id}</span>
                  </Td>
                  <Td className="text-[12px]">
                    {trip.from} <span className="text-ink-300">→</span> {trip.to}
                  </Td>
                  <Td className="text-right font-semibold text-ink">{ngn(trip.fare)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
