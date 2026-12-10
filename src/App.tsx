import { Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import Landing from "@/pages/Landing";
import NotFound from "@/pages/NotFound";
import PassengerOverview from "@/pages/passenger/PassengerOverview";
import Trips from "@/pages/passenger/Trips";
import CaptainOverview from "@/pages/captain/CaptainOverview";
import Earnings from "@/pages/captain/Earnings";
import AutoCareOverview from "@/pages/autocare/AutoCareOverview";
import Jobs from "@/pages/autocare/Jobs";
import AdminOverview from "@/pages/admin/AdminOverview";
import Operations from "@/pages/admin/Operations";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route
        path="/passenger"
        element={
          <AppShell role="passenger">
            <PassengerOverview />
          </AppShell>
        }
      />
      <Route
        path="/passenger/trips"
        element={
          <AppShell role="passenger">
            <Trips />
          </AppShell>
        }
      />

      <Route
        path="/captain"
        element={
          <AppShell role="captain">
            <CaptainOverview />
          </AppShell>
        }
      />
      <Route
        path="/captain/earnings"
        element={
          <AppShell role="captain">
            <Earnings />
          </AppShell>
        }
      />

      <Route
        path="/autocare"
        element={
          <AppShell role="autocare">
            <AutoCareOverview />
          </AppShell>
        }
      />
      <Route
        path="/autocare/jobs"
        element={
          <AppShell role="autocare">
            <Jobs />
          </AppShell>
        }
      />

      <Route
        path="/admin"
        element={
          <AppShell role="admin">
            <AdminOverview />
          </AppShell>
        }
      />
      <Route
        path="/admin/operations"
        element={
          <AppShell role="admin">
            <Operations />
          </AppShell>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
