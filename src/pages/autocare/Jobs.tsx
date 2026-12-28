import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { autocareJobs } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn } from "@/lib/format";

const FILTERS = ["All", "In bay", "Waiting parts", "Ready", "Completed"] as const;
type Filter = (typeof FILTERS)[number];

export default function Jobs() {
  const [filter, setFilter] = useState<Filter>("All");

  const jobs = autocareJobs.filter((job) => filter === "All" || job.status === filter);
  const total = jobs.reduce((sum, job) => sum + job.amount, 0);

  return (
    <div>
      <PageHeader
        eyebrow="AutoCare"
        title="Job board"
        description="Every job in the workshop, from check-in to collection."
        actions={
          <Link to="/autocare" className={buttonStyles("primary", "md")}>
            <Plus className="h-4 w-4" />
            New job
          </Link>
        }
      />

      <Card className="mt-6">
        <CardHeader
          title="Workshop jobs"
          subtitle={`${jobs.length} jobs · ${ngn(total)}`}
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
              <Th>Job</Th>
              <Th>Vehicle</Th>
              <Th>Service</Th>
              <Th>Technician</Th>
              <Th>Bay</Th>
              <Th>Due</Th>
              <Th className="text-right">Amount</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <Tr key={job.id}>
                <Td className="font-semibold text-ink">{job.id}</Td>
                <Td>
                  <span className="font-medium text-ink-600">{job.vehicle}</span>
                  <span className="block text-[11px] text-ink-400">{job.plate}</span>
                </Td>
                <Td>{job.service}</Td>
                <Td>{job.technician}</Td>
                <Td className="whitespace-nowrap">{job.bay}</Td>
                <Td className="whitespace-nowrap">{job.due}</Td>
                <Td className="text-right font-semibold text-ink">{ngn(job.amount)}</Td>
                <Td>
                  <StatusBadge status={job.status} />
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 text-[12px] text-ink-400">
          <span>
            Showing {jobs.length} of {autocareJobs.length} jobs
          </span>
          <Link to="/autocare" className="inline-flex items-center gap-1 font-semibold text-brand-700">
            Workshop overview <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
