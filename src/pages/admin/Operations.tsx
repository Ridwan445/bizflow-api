import { useState } from "react";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { adminCaptains, adminRides, autocareJobs } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn, number } from "@/lib/format";

const TABS = ["Rides", "Captains", "AutoCare"] as const;
type Tab = (typeof TABS)[number];

export default function Operations() {
  const [tab, setTab] = useState<Tab>("Rides");

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Operations"
        description="Rides, captain supply and AutoCare jobs in one live view."
        actions={<Badge tone="brand" dot>Updated just now</Badge>}
      />

      <Card className="mt-6">
        <CardHeader
          title="Live tables"
          subtitle="Sample data for the HUBER demo"
          action={
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTab(option)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                    tab === option
                      ? "bg-brand-600 text-white"
                      : "bg-canvas text-ink-500 hover:bg-brand-50 hover:text-brand-700",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          }
        />

        {tab === "Rides" ? (
          <Table>
            <thead>
              <tr>
                <Th>Trip</Th>
                <Th>Passenger</Th>
                <Th>Captain</Th>
                <Th>Route</Th>
                <Th>Time</Th>
                <Th className="text-right">Fare</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {adminRides.map((ride) => (
                <Tr key={ride.id}>
                  <Td className="font-semibold text-ink">{ride.id}</Td>
                  <Td>{ride.passenger}</Td>
                  <Td>{ride.captain}</Td>
                  <Td className="text-[12px]">{ride.route}</Td>
                  <Td className="whitespace-nowrap">{ride.time}</Td>
                  <Td className="text-right font-semibold text-ink">{ngn(ride.fare)}</Td>
                  <Td>
                    <StatusBadge status={ride.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : null}

        {tab === "Captains" ? (
          <Table>
            <thead>
              <tr>
                <Th>Captain</Th>
                <Th>City</Th>
                <Th className="text-right">Trips</Th>
                <Th className="text-right">Rating</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {adminCaptains.map((captain) => (
                <Tr key={captain.name}>
                  <Td className="font-semibold text-ink">{captain.name}</Td>
                  <Td>{captain.city}</Td>
                  <Td className="text-right">{number(captain.trips)}</Td>
                  <Td className="text-right">{captain.rating.toFixed(2)}</Td>
                  <Td>
                    <StatusBadge status={captain.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : null}

        {tab === "AutoCare" ? (
          <Table>
            <thead>
              <tr>
                <Th>Job</Th>
                <Th>Vehicle</Th>
                <Th>Service</Th>
                <Th>Technician</Th>
                <Th>Bay</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {autocareJobs.map((job) => (
                <Tr key={job.id}>
                  <Td className="font-semibold text-ink">{job.id}</Td>
                  <Td>
                    <span className="font-medium text-ink-600">{job.vehicle}</span>
                    <span className="block text-[11px] text-ink-400">{job.plate}</span>
                  </Td>
                  <Td>{job.service}</Td>
                  <Td>{job.technician}</Td>
                  <Td className="whitespace-nowrap">{job.bay}</Td>
                  <Td className="text-right font-semibold text-ink">{ngn(job.amount)}</Td>
                  <Td>
                    <StatusBadge status={job.status} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : null}

        <div className="border-t border-line px-5 py-3.5 text-[12px] text-ink-400">
          {tab === "Rides" ? `${adminRides.length} recent rides` : null}
          {tab === "Captains" ? `${adminCaptains.length} captains shown` : null}
          {tab === "AutoCare" ? `${autocareJobs.length} jobs in the workshop` : null}
        </div>
      </Card>
    </div>
  );
}
