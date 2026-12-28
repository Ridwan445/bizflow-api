import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Car, ShieldCheck, TrendingUp, Users, Wrench, Zap } from "lucide-react";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Progress } from "@/components/ui/Progress";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { TrendChart } from "@/components/charts/TrendChart";
import { adminAlerts, adminRides, adminWeek, fleet } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn, number } from "@/lib/format";

const alertTones = {
  warning: { tile: "bg-accent-50 text-accent-600", icon: AlertTriangle },
  danger: { tile: "bg-danger-50 text-danger-600", icon: AlertTriangle },
  brand: { tile: "bg-brand-50 text-brand-700", icon: Zap },
};

export default function AdminOverview() {
  const totalCaptains = fleet.reduce((sum, item) => sum + item.value, 0);
  const activeCaptains = fleet[0].value + fleet[1].value;

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Platform overview"
        description="Marketplace health across rides, captains and AutoCare."
        actions={<Badge tone="brand" dot>Live · Lagos</Badge>}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="GMV today" value={ngn(18400000, { compact: true })} delta={{ value: "12.8%", direction: "up" }} icon={<TrendingUp className="h-4 w-4" />} />
        <Stat label="Rides today" value={number(2846)} hint="168 in progress" icon={<Car className="h-4 w-4" />} tone="blue" />
        <Stat label="Active captains" value={number(412)} hint="81% of fleet" icon={<Users className="h-4 w-4" />} tone="amber" />
        <Stat label="AutoCare revenue" value={ngn(1900000, { compact: true })} hint="26 jobs today" icon={<Wrench className="h-4 w-4" />} tone="ink" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Marketplace GMV"
            subtitle="Rides and AutoCare, last 7 days"
            action={<Badge tone="success" dot>+12.8% vs last week</Badge>}
          />
          <CardBody>
            <TrendChart data={adminWeek} id="admin-week" height={240} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Captain fleet" subtitle="Live supply" action={<ShieldCheck className="h-4 w-4 text-ink-300" />} />
          <CardBody className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">Total captains</p>
                <p className="font-display text-2xl font-extrabold text-ink">{number(totalCaptains)}</p>
              </div>
              <Badge tone="success" dot>
                {Math.round((activeCaptains / totalCaptains) * 100)}% active
              </Badge>
            </div>
            {fleet.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="font-medium text-ink-500">{item.label}</span>
                  <span className="font-semibold text-ink">{number(item.value)}</span>
                </div>
                <Progress value={(item.value / totalCaptains) * 100} tone={item.tone} />
              </div>
            ))}
            <div className="rounded-xl bg-canvas px-4 py-3 text-[12px] font-medium text-ink-500">
              Surge pricing is active in Lekki and Victoria Island.
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader
            title="Live operations"
            subtitle="Most recent rides across the city"
            action={
              <Link to="/admin/operations" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 hover:text-brand-800">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <Table>
            <thead>
              <tr>
                <Th>Trip</Th>
                <Th>Passenger</Th>
                <Th>Captain</Th>
                <Th>Route</Th>
                <Th className="text-right">Fare</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {adminRides.map((ride) => (
                <Tr key={ride.id}>
                  <Td>
                    <span className="font-semibold text-ink">{ride.id}</span>
                    <span className="block text-[11px] text-ink-400">{ride.time}</span>
                  </Td>
                  <Td>{ride.passenger}</Td>
                  <Td>{ride.captain}</Td>
                  <Td className="text-[12px]">{ride.route}</Td>
                  <Td className="text-right font-semibold text-ink">{ngn(ride.fare)}</Td>
                  <Td>
                    <StatusBadge status={ride.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Needs attention" subtitle="Open alerts across HUBER" action={<Badge tone="warning" dot>3 open</Badge>} />
          <CardBody className="space-y-3">
            {adminAlerts.map((alert) => {
              const tone = alertTones[alert.tone];
              return (
                <div key={alert.title} className="flex gap-3 rounded-xl border border-line px-3.5 py-3">
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", tone.tile)}>
                    <tone.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400">{alert.detail}</p>
                  </div>
                </div>
              );
            })}
            <Link to="/admin/operations" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700">
              Open operations <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
