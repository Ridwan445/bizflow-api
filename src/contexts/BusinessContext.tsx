import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Business } from "@/types";
import { businessService, type NewBusinessInput } from "@/services/businessService";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "bizflow.business";

interface BusinessContextValue {
  businesses: Business[];
  currentBusiness: Business | null;
  isLoading: boolean;
  switchBusiness: (id: string) => Promise<Business>;
  updateBusiness: (patch: Partial<Business>) => Promise<Business>;
  createBusiness: (input: NewBusinessInput) => Promise<Business>;
}

const BusinessContext = createContext<BusinessContextValue | undefined>(undefined);

export function BusinessProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);

  /* Reloads whenever the signed-in account changes, so a new sign-up lands in
     its own workspace and a sign-out leaves nothing behind. */
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setBusinesses([]);
      setActiveId(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    businessService
      .list()
      .then((rows) => {
        if (!active) return;
        setBusinesses(rows);
        const stored = rows.find((row) => row.id === localStorage.getItem(STORAGE_KEY));
        const initial = stored ?? rows[0] ?? null;
        setActiveId(initial?.id ?? null);
        if (initial) {
          localStorage.setItem(STORAGE_KEY, initial.id);
          void businessService.switchTo(initial.id);
        }
      })
      .catch(() => {
        if (active) setBusinesses([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const switchBusiness = useCallback(async (id: string) => {
    const business = await businessService.switchTo(id);
    localStorage.setItem(STORAGE_KEY, business.id);
    setActiveId(business.id);
    return business;
  }, []);

  const updateBusiness = useCallback(
    async (patch: Partial<Business>) => {
      const business = await businessService.update(activeId ?? "", patch);
      setBusinesses((rows) => rows.map((row) => (row.id === business.id ? business : row)));
      return business;
    },
    [activeId],
  );

  const createBusiness = useCallback(async (input: NewBusinessInput) => {
    const business = await businessService.create(input);
    localStorage.setItem(STORAGE_KEY, business.id);
    setBusinesses((rows) => [...rows, business]);
    setActiveId(business.id);
    return business;
  }, []);

  const value = useMemo<BusinessContextValue>(
    () => ({
      businesses,
      currentBusiness: businesses.find((row) => row.id === activeId) ?? businesses[0] ?? null,
      isLoading,
      switchBusiness,
      updateBusiness,
      createBusiness,
    }),
    [businesses, activeId, isLoading, switchBusiness, updateBusiness, createBusiness],
  );

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) throw new Error("useBusiness must be used inside <BusinessProvider>");
  return context;
}
