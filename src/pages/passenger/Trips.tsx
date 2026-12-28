import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { passengerTrips } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn } from "@/lib/format";
import { Car, CheckCircle2, XCircle } from "lucide-react";

const FILTERS = ["All", "Completed", "Cancelled"] as const;
type Filter = (typeof FILTERS)[number];

export default function Trips() {
  const [filter, setFilter] = useState<Filter>("All");

  const completed = passengerTrips.filter((trip) => trip.status === "Completed");
  const cancelled = passengerTrips.filter((trip) => trip.status === "Cancelled");
  const totalSpent = completed.reduce((sum, trip) => sum + trip.fare, 0);
  const trips = passengerTrips.filter((trip) => filter === "All" || trip.status === filter);

  return (
    <div>
      <PageHeader
        eyebrow="Passenger"
        title="My trips"
        description="Every ride you have taken with HUBER, with fares and receipts."
        actions={
          <Link to="/passenger" className={buttonStyles("primary", "md")}>
            <Plus className="h-4 w-4" />
            Book a ride
          </Link>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total trips" value={passengerTrips.length} hint="Last 7 days" icon={<Car className="h-4 w-4" />} />
        <Stat label="Total spent" value={ngn(totalSpent)} hint="Completed trips" icon={<CheckCircle2 className="h-4 w-4" />} tone="amber" />
        <Stat label="Cancelled" value={cancelled.length} hint="No charge applied" icon={<XCircle className="h-4 w-4" />} tone="ink" />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Trip history"
          subtitle="Filter by trip status"
          action={
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                    filter === option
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
        <Table>
          <thead>
            <tr>
              <Th>Trip</Th>
              <Th>Route</Th>
              <Th>Captain</Th>
              <Th>Date</Th>
              <Th className="text-right">Fare</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {trips.map((trip) => (
              <Tr key={trip.id}>
                <Td className="font-semibold text-ink">{trip.id}</Td>
                <Td>
                  {trip.from} <span className="text-ink-300">→</span> {trip.to}
                </Td>
                <Td>
                  <span className="font-medium text-ink-600">{trip.captain}</span>
                  {trip.vehicle !== "—" ? <span className="block text-[11px] text-ink-400">{trip.vehicle}</span> : null}
                </Td>
                <Td className="whitespace-nowrap">{trip.when}</Td>
                <Td className="text-right font-semibold text-ink">{ngn(trip.fare)}</Td>
                <Td>
                  <StatusBadge status={trip.status} />
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 text-[12px] text-ink-400">
          <span>
            Showing {trips.length} of {passengerTrips.length} trips
          </span>
          <Link to="/passenger" className="inline-flex items-center gap-1 font-semibold text-brand-700">
            Back to overview <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
