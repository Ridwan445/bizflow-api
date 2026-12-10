import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, Clock3, Gauge, Plus, Wrench } from "lucide-react";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Progress } from "@/components/ui/Progress";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { autocareJobs, bays, vehicleHealth } from "@/data/mock";
import { ngn } from "@/lib/format";

export default function AutoCareOverview() {
  const openJobs = autocareJobs.filter((job) => job.status !== "Completed");
  const inBay = autocareJobs.filter((job) => job.status === "In bay");
  const revenueToday = autocareJobs
    .filter((job) => job.due.startsWith("Today"))
    .reduce((sum, job) => sum + job.amount, 0);

  return (
    <div>
      <PageHeader
        eyebrow="AutoCare"
        title="Workshop overview"
        description="Bay activity, the job queue and vehicle health for today's workshop."
        actions={
          <Link to="/autocare/jobs" className={buttonStyles("primary", "md")}>
            <Plus className="h-4 w-4" />
            New job
          </Link>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open jobs" value={openJobs.length} hint="Across 4 bays" icon={<ClipboardList className="h-4 w-4" />} />
        <Stat label="Vehicles in bay" value={inBay.length} hint="1 waiting for parts" icon={<Wrench className="h-4 w-4" />} tone="amber" />
        <Stat label="Revenue today" value={ngn(revenueToday)} delta={{ value: "8.1%", direction: "up" }} icon={<Gauge className="h-4 w-4" />} tone="blue" />
        <Stat label="Avg turnaround" value="3.2h" hint="Target 4h" icon={<Clock3 className="h-4 w-4" />} tone="ink" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {bays.map((bay) => (
          <Card key={bay.name} className="p-5">
            <div className="flex items-center justify-between">
              <p className="font-display text-[13px] font-bold text-ink">{bay.name}</p>
              <StatusBadge status={bay.status} />
            </div>
            <p className="mt-3 text-[13px] font-medium text-ink-600">{bay.job}</p>
            <p className="mt-1 text-[11px] text-ink-400">Technician · {bay.tech}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader
            title="Job queue"
            subtitle="Work in progress across the workshop"
            action={
              <Link to="/autocare/jobs" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 hover:text-brand-800">
                Job board <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <Table>
            <thead>
              <tr>
                <Th>Vehicle</Th>
                <Th>Service</Th>
                <Th>Bay</Th>
                <Th>Status</Th>
                <Th className="text-right">Amount</Th>
              </tr>
            </thead>
            <tbody>
              {autocareJobs.slice(0, 5).map((job) => (
                <Tr key={job.id}>
                  <Td>
                    <span className="font-semibold text-ink">{job.vehicle}</span>
                    <span className="block text-[11px] text-ink-400">{job.plate}</span>
                  </Td>
                  <Td>{job.service}</Td>
                  <Td className="whitespace-nowrap">{job.bay}</Td>
                  <Td>
                    <StatusBadge status={job.status} />
                  </Td>
                  <Td className="text-right font-semibold text-ink">{ngn(job.amount)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader
            title="Vehicle health"
            subtitle="Cars due for attention"
            action={<Badge tone="brand">3 tracked</Badge>}
          />
          <CardBody className="space-y-5">
            {vehicleHealth.map((vehicle) => (
              <div key={vehicle.plate}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{vehicle.name}</p>
                    <p className="text-[11px] text-ink-400">
                      {vehicle.plate} · {vehicle.mileage}
                    </p>
                  </div>
                  <span className="text-[12px] font-bold text-ink">{vehicle.health}%</span>
                </div>
                <Progress
                  value={vehicle.health}
                  tone={vehicle.health >= 80 ? "brand" : vehicle.health >= 65 ? "amber" : "danger"}
                  className="mt-2"
                />
                <p className="mt-1.5 text-[11px] text-ink-400">{vehicle.next}</p>
              </div>
            ))}
            <div className="rounded-xl bg-brand-50 px-4 py-3 text-[12px] font-medium text-brand-700 ring-1 ring-brand-100">
              AutoCare reminders are sent to passengers 500 km before each service.
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
