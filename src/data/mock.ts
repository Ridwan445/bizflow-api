export type TripStatus = "Completed" | "In progress" | "Scheduled" | "Cancelled";

export interface Trip {
  id: string;
  from: string;
  to: string;
  when: string;
  fare: number;
  status: TripStatus;
  captain: string;
  vehicle: string;
}

export const passengerTrips: Trip[] = [
  {
    id: "HB-84213",
    from: "Lekki Phase 1",
    to: "Victoria Island",
    when: "Today · 08:42",
    fare: 4200,
    status: "Completed",
    captain: "Emeka O.",
    vehicle: "Toyota Corolla",
  },
  {
    id: "HB-84190",
    from: "Ikoyi",
    to: "Lekki Phase 1",
    when: "Yesterday · 19:05",
    fare: 3600,
    status: "Completed",
    captain: "Sadiq A.",
    vehicle: "Kia Rio",
  },
  {
    id: "HB-84102",
    from: "Yaba",
    to: "Ikeja GRA",
    when: "Mon · 07:30",
    fare: 5100,
    status: "Completed",
    captain: "Chinedu E.",
    vehicle: "Honda Civic",
  },
  {
    id: "HB-84055",
    from: "Victoria Island",
    to: "Ikoyi",
    when: "Sun · 21:12",
    fare: 2400,
    status: "Cancelled",
    captain: "—",
    vehicle: "—",
  },
  {
    id: "HB-83981",
    from: "Lekki Phase 1",
    to: "Ajah",
    when: "Sat · 14:20",
    fare: 3300,
    status: "Completed",
    captain: "Bola T.",
    vehicle: "Toyota Camry",
  },
  {
    id: "HB-83944",
    from: "Ikeja GRA",
    to: "Oshodi",
    when: "Fri · 06:55",
    fare: 2800,
    status: "Completed",
    captain: "Emeka O.",
    vehicle: "Toyota Corolla",
  },
];

export const savedPlaces = [
  { label: "Home", address: "12 Admiralty Way, Lekki Phase 1", tone: "brand" as const },
  { label: "Work", address: "Adeola Odeku St, Victoria Island", tone: "blue" as const },
  { label: "Gym", address: "Freedom Way, Lekki Phase 1", tone: "amber" as const },
];

export interface RideRequest {
  id: string;
  passenger: string;
  rating: number;
  from: string;
  to: string;
  distanceKm: number;
  etaMin: number;
  fare: number;
}

export const rideRequests: RideRequest[] = [
  {
    id: "HB-84220",
    passenger: "Amaka O.",
    rating: 4.9,
    from: "Admiralty Way, Lekki",
    to: "Landmark Centre, VI",
    distanceKm: 8.4,
    etaMin: 4,
    fare: 4600,
  },
  {
    id: "HB-84221",
    passenger: "Femi A.",
    rating: 4.8,
    from: "Ikate Roundabout",
    to: "Lekki Conservation Centre",
    distanceKm: 6.1,
    etaMin: 7,
    fare: 3800,
  },
];

export const captainTrips: Trip[] = [
  { id: "HB-84198", from: "Lekki Phase 1", to: "Ikoyi", when: "08:12", fare: 4100, status: "Completed", captain: "Emeka O.", vehicle: "Toyota Corolla" },
  { id: "HB-84186", from: "Victoria Island", to: "Yaba", when: "07:35", fare: 5600, status: "Completed", captain: "Emeka O.", vehicle: "Toyota Corolla" },
  { id: "HB-84171", from: "Ikoyi", to: "Lekki Phase 1", when: "06:58", fare: 3600, status: "Completed", captain: "Emeka O.", vehicle: "Toyota Corolla" },
  { id: "HB-84152", from: "Lekki Phase 1", to: "Ajah", when: "06:20", fare: 3300, status: "Completed", captain: "Emeka O.", vehicle: "Toyota Corolla" },
  { id: "HB-84140", from: "Ajah", to: "Lekki Phase 1", when: "05:47", fare: 3100, status: "Completed", captain: "Emeka O.", vehicle: "Toyota Corolla" },
];

export const captainWeek = [
  { label: "Mon", value: 18400 },
  { label: "Tue", value: 22600 },
  { label: "Wed", value: 19800 },
  { label: "Thu", value: 27400 },
  { label: "Fri", value: 31200 },
  { label: "Sat", value: 34800 },
  { label: "Sun", value: 24800 },
];

export interface EarningDay {
  day: string;
  trips: number;
  online: string;
  gross: number;
  fees: number;
  net: number;
}

export const earningsDays: EarningDay[] = [
  { day: "Monday", trips: 11, online: "6h 10m", gross: 18400, fees: 2760, net: 15640 },
  { day: "Tuesday", trips: 13, online: "7h 05m", gross: 22600, fees: 3390, net: 19210 },
  { day: "Wednesday", trips: 12, online: "6h 40m", gross: 19800, fees: 2970, net: 16830 },
  { day: "Thursday", trips: 15, online: "8h 15m", gross: 27400, fees: 4110, net: 23290 },
  { day: "Friday", trips: 17, online: "9h 20m", gross: 31200, fees: 4680, net: 26520 },
  { day: "Saturday", trips: 18, online: "9h 45m", gross: 34800, fees: 5220, net: 29580 },
  { day: "Sunday", trips: 12, online: "6h 40m", gross: 24800, fees: 3720, net: 21080 },
];

export type JobStatus = "In bay" | "Waiting parts" | "Ready" | "Completed";

export interface AutocareJob {
  id: string;
  vehicle: string;
  plate: string;
  service: string;
  technician: string;
  bay: string;
  status: JobStatus;
  amount: number;
  due: string;
}

export const autocareJobs: AutocareJob[] = [
  { id: "AC-2201", vehicle: "Toyota Corolla 2018", plate: "LAG-482-KJ", service: "Full service", technician: "Tunde A.", bay: "Bay 1", status: "In bay", amount: 48000, due: "Today · 16:00" },
  { id: "AC-2202", vehicle: "Honda CR-V 2020", plate: "ABJ-119-XA", service: "Brake pads", technician: "Ifeanyi N.", bay: "Bay 2", status: "In bay", amount: 62500, due: "Today · 17:30" },
  { id: "AC-2203", vehicle: "Lexus RX 350 2017", plate: "KJA-773-BC", service: "AC compressor", technician: "Kunle B.", bay: "Bay 3", status: "Waiting parts", amount: 184000, due: "Tomorrow · 11:00" },
  { id: "AC-2204", vehicle: "Toyota Camry 2019", plate: "LSD-208-GE", service: "Wheel alignment", technician: "Tunde A.", bay: "Bay 1", status: "Ready", amount: 27500, due: "Today · 14:30" },
  { id: "AC-2205", vehicle: "Kia Rio 2021", plate: "EKY-441-LA", service: "Oil & filter change", technician: "Ifeanyi N.", bay: "Bay 2", status: "Completed", amount: 32000, due: "Today · 11:15" },
  { id: "AC-2206", vehicle: "Mercedes GLE 2016", plate: "LAG-905-AA", service: "Diagnostics", technician: "Kunle B.", bay: "Bay 3", status: "In bay", amount: 45000, due: "Today · 18:00" },
  { id: "AC-2207", vehicle: "Innoson G6 2022", plate: "ENU-632-KM", service: "Tyre replacement", technician: "Tunde A.", bay: "Bay 1", status: "Completed", amount: 156000, due: "Yesterday · 16:45" },
];

export const bays = [
  { name: "Bay 1", status: "In service", job: "Full service — Toyota Corolla", tech: "Tunde A." },
  { name: "Bay 2", status: "In service", job: "Brake pads — Honda CR-V", tech: "Ifeanyi N." },
  { name: "Bay 3", status: "Waiting parts", job: "AC compressor — Lexus RX", tech: "Kunle B." },
  { name: "Bay 4", status: "Free", job: "Available for the next job", tech: "—" },
];

export const vehicleHealth = [
  { name: "Toyota Corolla", plate: "LAG-482-KJ", mileage: "84,200 km", next: "Oil change in 640 km", health: 78 },
  { name: "Honda CR-V", plate: "ABJ-119-XA", mileage: "51,800 km", next: "Brake inspection in 1,200 km", health: 62 },
  { name: "Kia Rio", plate: "EKY-441-LA", mileage: "38,450 km", next: "Tyre rotation in 2,300 km", health: 88 },
];

export const adminWeek = [
  { label: "Mon", value: 14200000 },
  { label: "Tue", value: 15800000 },
  { label: "Wed", value: 15100000 },
  { label: "Thu", value: 17600000 },
  { label: "Fri", value: 19200000 },
  { label: "Sat", value: 21400000 },
  { label: "Sun", value: 18400000 },
];

export interface AdminRide {
  id: string;
  passenger: string;
  captain: string;
  route: string;
  status: string;
  fare: number;
  time: string;
}

export const adminRides: AdminRide[] = [
  { id: "HB-84231", passenger: "Amaka O.", captain: "Emeka O.", route: "Lekki → Victoria Island", status: "In progress", fare: 4600, time: "Now" },
  { id: "HB-84230", passenger: "Femi A.", captain: "Sadiq A.", route: "Ikoyi → Lekki Phase 1", status: "In progress", fare: 3600, time: "2 min ago" },
  { id: "HB-84229", passenger: "Tola M.", captain: "Chinedu E.", route: "Yaba → Ikeja GRA", status: "Completed", fare: 5100, time: "6 min ago" },
  { id: "HB-84228", passenger: "Ngozi K.", captain: "Bola T.", route: "Ajah → Victoria Island", status: "Completed", fare: 6800, time: "11 min ago" },
  { id: "HB-84227", passenger: "Ibrahim S.", captain: "—", route: "Oshodi → Surulere", status: "Cancelled", fare: 2400, time: "14 min ago" },
  { id: "HB-84226", passenger: "Yemi F.", captain: "Kelechi U.", route: "Ikeja → Maryland", status: "Completed", fare: 3200, time: "18 min ago" },
];

export const fleet = [
  { label: "On trip", value: 168, tone: "brand" as const },
  { label: "Online", value: 244, tone: "amber" as const },
  { label: "Offline", value: 96, tone: "ink" as const },
];

export const adminAlerts = [
  { title: "3 captains pending verification", detail: "Documents submitted in the last 24 hours", tone: "warning" as const },
  { title: "AutoCare bay 2 above capacity", detail: "6 jobs queued · average wait 2h 10m", tone: "danger" as const },
  { title: "Surge active in Lekki", detail: "Demand 1.8× supply · since 14:20", tone: "brand" as const },
];

export const adminCaptains = [
  { name: "Emeka Okafor", city: "Lekki", trips: 1248, rating: 4.92, status: "Online" },
  { name: "Sadiq Adeyemi", city: "Ikoyi", trips: 986, rating: 4.87, status: "On trip" },
  { name: "Chinedu Eze", city: "Yaba", trips: 1542, rating: 4.95, status: "Online" },
  { name: "Bola Tijani", city: "Ajah", trips: 612, rating: 4.78, status: "Offline" },
  { name: "Kelechi Umeh", city: "Ikeja", trips: 834, rating: 4.9, status: "On trip" },
];
