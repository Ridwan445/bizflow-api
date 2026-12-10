import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  Star,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, TextInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { passengerTrips, savedPlaces } from "@/data/mock";
import { cn } from "@/lib/cn";
import { ngn } from "@/lib/format";

const RIDE_TYPES = [
  { id: "economy", name: "Economy", note: "Everyday rides", price: 3800, eta: "3 min" },
  { id: "comfort", name: "Comfort", note: "Newer cars, more room", price: 5200, eta: "5 min" },
  { id: "xl", name: "HUBER XL", note: "Up to 6 passengers", price: 7400, eta: "8 min" },
];

const placeTones: Record<string, string> = {
  brand: "bg-brand-50 text-brand-700",
  blue: "bg-info-50 text-info-600",
  amber: "bg-accent-50 text-accent-600",
};

export default function PassengerOverview() {
  const [rideType, setRideType] = useState("comfort");
  const [pickup, setPickup] = useState("12 Admiralty Way, Lekki Phase 1");
  const [dropoff, setDropoff] = useState("Landmark Centre, Victoria Island");
  const [requested, setRequested] = useState(false);

  const selected = RIDE_TYPES.find((type) => type.id === rideType) ?? RIDE_TYPES[0];

  return (
    <div>
      <PageHeader
        eyebrow="Passenger"
        title="Good afternoon, Amaka"
        description="Your ride activity, saved places and an active trip — all in one place."
        actions={
          <a href="#book" className={buttonStyles("primary", "md")}>
            <Plus className="h-4 w-4" />
            Book a ride
          </a>
        }
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card id="book" className="scroll-mt-24">
          <CardHeader
            title="Book a ride"
            subtitle="Instant pickup around Lekki Phase 1"
            action={<Badge tone="success" dot>3 min away</Badge>}
          />
          <CardBody className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Pickup">
                <TextInput value={pickup} onChange={(event) => setPickup(event.target.value)} />
              </Field>
              <Field label="Destination">
                <TextInput value={dropoff} onChange={(event) => setDropoff(event.target.value)} />
              </Field>
            </div>

            <div>
              <p className="mb-2 text-[12px] font-semibold text-ink-600">Choose a ride</p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {RIDE_TYPES.map((type) => {
                  const active = type.id === rideType;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setRideType(type.id)}
                      className={cn(
                        "rounded-xl border px-3.5 py-3 text-left transition",
                        active
                          ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/15"
                          : "border-line bg-white hover:border-brand-300",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className={cn("text-[13px] font-semibold", active ? "text-brand-700" : "text-ink")}>
                          {type.name}
                        </span>
                        {active ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-ink-400">{type.note}</p>
                      <p className="mt-2 text-[13px] font-bold text-ink">{ngn(type.price)}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-canvas px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">Estimated fare</p>
                <p className="font-display text-xl font-extrabold text-ink">
                  {ngn(selected.price)} <span className="text-[12px] font-medium text-ink-400">· 18 min · 8.4 km</span>
                </p>
              </div>
              <Button onClick={() => setRequested(true)}>Request HUBER</Button>
            </div>

            {requested ? (
              <div className="flex items-start gap-2.5 rounded-xl bg-brand-50 px-4 py-3 text-[13px] font-medium text-brand-700 ring-1 ring-brand-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                Request sent — matching you with a nearby captain.
              </div>
            ) : null}
          </CardBody>
        </Card>

        <Card className="overflow-hidden border-ink-800 bg-ink text-white shadow-lift">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">Active ride</p>
              <p className="mt-0.5 font-display text-lg font-bold">Victoria Island</p>
            </div>
            <StatusBadge status="On the way" className="bg-brand-500/15 text-brand-200 ring-brand-400/30" />
          </div>

          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <Avatar name="Emeka Okafor" className="ring-white/15" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Emeka Okafor</p>
                <p className="flex items-center gap-1 text-[12px] text-white/60">
                  <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" /> 4.92 · Toyota Corolla
                </p>
              </div>
              <span className="rounded-lg border border-white/15 px-2 py-1 text-[11px] font-semibold text-white/80">
                LAG-482-KJ
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex gap-3">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-400 ring-4 ring-brand-400/15" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/40">Pickup</p>
                  <p className="text-[13px] font-medium text-white/85">{pickup}</p>
                </div>
              </div>
              <div className="ml-[4px] h-5 w-px bg-white/15" />
              <div className="flex gap-3">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-400 ring-4 ring-accent-400/15" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/40">Destination</p>
                  <p className="text-[13px] font-medium text-white/85">{dropoff}</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between rounded-xl bg-white/5 px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/40">Arriving in</p>
                <p className="font-display text-2xl font-extrabold text-brand-300">4 min</p>
              </div>
              <p className="text-[12px] text-white/60">Fare {ngn(selected.price)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-white/10 p-4">
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white/10 text-[13px] font-semibold text-white transition hover:bg-white/15"
            >
              <Phone className="h-4 w-4" /> Call
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white/10 text-[13px] font-semibold text-white transition hover:bg-white/15"
            >
              <MessageSquare className="h-4 w-4" /> Message
            </button>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Trips this month" value="24" hint="3 this week" icon={<Navigation className="h-4 w-4" />} />
        <Stat label="Spent this month" value={ngn(86400)} delta={{ value: "6.2%", direction: "down", positive: true }} icon={<Wallet className="h-4 w-4" />} tone="amber" />
        <Stat label="Saved places" value="3" hint="Home, work, gym" icon={<MapPin className="h-4 w-4" />} tone="blue" />
        <Stat label="Your rating" value="4.9" hint="Based on 24 trips" icon={<Star className="h-4 w-4" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader
            title="Recent trips"
            subtitle="Your last few journeys"
            action={
              <Link to="/passenger/trips" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 hover:text-brand-800">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <Table>
            <thead>
              <tr>
                <Th>Trip</Th>
                <Th>Route</Th>
                <Th>Date</Th>
                <Th className="text-right">Fare</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {passengerTrips.slice(0, 4).map((trip) => (
                <Tr key={trip.id}>
                  <Td className="font-semibold text-ink">{trip.id}</Td>
                  <Td>
                    {trip.from} <span className="text-ink-300">→</span> {trip.to}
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
        </Card>

        <Card>
          <CardHeader
            title="Saved places"
            subtitle="Tap a place to prefill your next ride"
            action={<CreditCard className="h-4 w-4 text-ink-300" />}
          />
          <CardBody className="space-y-3">
            {savedPlaces.map((place) => (
              <div key={place.label} className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3">
                <span className={cn("grid h-9 w-9 place-items-center rounded-lg", placeTones[place.tone])}>
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">{place.label}</p>
                  <p className="truncate text-[11px] text-ink-400">{place.address}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-300" />
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
