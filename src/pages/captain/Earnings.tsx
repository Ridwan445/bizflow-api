import { BadgeCheck, Banknote, TrendingUp, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { TrendChart } from "@/components/charts/TrendChart";
import { captainWeek, earningsDays } from "@/data/mock";
import { ngn } from "@/lib/format";

export default function Earnings() {
  const gross = earningsDays.reduce((sum, day) => sum + day.gross, 0);
  const fees = earningsDays.reduce((sum, day) => sum + day.fees, 0);
  const net = earningsDays.reduce((sum, day) => sum + day.net, 0);
  const trips = earningsDays.reduce((sum, day) => sum + day.trips, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Captain"
        title="Earnings"
        description="Your gross fares, HUBER fees and what lands in your account."
        actions={
          <Badge tone="success" dot>
            Payout Friday
          </Badge>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Net this week" value={ngn(net)} delta={{ value: "9.4%", direction: "up" }} icon={<Wallet className="h-4 w-4" />} />
        <Stat label="Gross fares" value={ngn(gross)} hint={`${trips} trips`} icon={<Banknote className="h-4 w-4" />} tone="amber" />
        <Stat label="HUBER fee" value={ngn(fees)} hint="15% of gross" icon={<TrendingUp className="h-4 w-4" />} tone="ink" />
        <Stat label="Avg per trip" value={ngn(Math.round(gross / trips))} hint="This week" icon={<BadgeCheck className="h-4 w-4" />} tone="blue" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Weekly trend" subtitle="Net earnings, Monday to Sunday" action={<Badge tone="brand">This week</Badge>} />
          <CardBody>
            <TrendChart data={captainWeek} id="earnings-week" height={240} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Next payout" subtitle="Friday, 12 December" />
          <CardBody>
            <p className="font-display text-[32px] font-extrabold tracking-tight text-ink">{ngn(86400)}</p>
            <p className="mt-1 text-[12px] text-ink-400">Covers Monday to Wednesday</p>

            <div className="mt-5 space-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-400">Bank account</span>
                <span className="font-semibold text-ink">GTBank ···· 4821</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-400">Payout method</span>
                <span className="font-semibold text-ink">Weekly transfer</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-400">Status</span>
                <Badge tone="success" dot>
                  On schedule
                </Badge>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-[12px] font-medium text-brand-700 ring-1 ring-brand-100">
              Payouts are processed every Friday at 18:00 WAT.
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Daily breakdown" subtitle="Monday to Sunday" />
        <Table>
          <thead>
            <tr>
              <Th>Day</Th>
              <Th className="text-right">Trips</Th>
              <Th className="text-right">Online</Th>
              <Th className="text-right">Gross</Th>
              <Th className="text-right">HUBER fee</Th>
              <Th className="text-right">Net</Th>
            </tr>
          </thead>
          <tbody>
            {earningsDays.map((day) => (
              <Tr key={day.day}>
                <Td className="font-semibold text-ink">{day.day}</Td>
                <Td className="text-right">{day.trips}</Td>
                <Td className="text-right">{day.online}</Td>
                <Td className="text-right">{ngn(day.gross)}</Td>
                <Td className="text-right text-ink-400">−{ngn(day.fees)}</Td>
                <Td className="text-right font-semibold text-ink">{ngn(day.net)}</Td>
              </Tr>
            ))}
            <Tr className="bg-canvas">
              <Td className="font-semibold text-ink">Week total</Td>
              <Td className="text-right font-semibold text-ink">{trips}</Td>
              <Td className="text-right">53h 55m</Td>
              <Td className="text-right font-semibold text-ink">{ngn(gross)}</Td>
              <Td className="text-right text-ink-400">−{ngn(fees)}</Td>
              <Td className="text-right font-semibold text-brand-700">{ngn(net)}</Td>
            </Tr>
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
