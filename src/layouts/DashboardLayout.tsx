import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { useBusiness } from "@/contexts/BusinessContext";
import { Button } from "@/components/ui/Button";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentBusiness, isLoading } = useBusiness();

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[236px]">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          {!isLoading && !currentBusiness ? (
            <div className="rounded-lg border border-line bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-ink-900">No business on this account yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-ink-500">
                A workspace is created when you sign up. If you were invited to a team, ask the owner
                to add you to their business.
              </p>
              <Link to="/settings" className="mt-4 inline-block">
                <Button variant="secondary" size="sm">
                  Account settings
                </Button>
              </Link>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
