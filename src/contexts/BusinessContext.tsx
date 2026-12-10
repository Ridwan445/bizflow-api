import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Business } from "@/types";
import { businessService } from "@/services/businessService";

const STORAGE_KEY = "bizflow.business";

interface BusinessContextValue {
  businesses: Business[];
  currentBusiness: Business | null;
  isLoading: boolean;
  switchBusiness: (id: string) => Promise<Business>;
  updateBusiness: (patch: Partial<Business>) => Promise<Business>;
}

const BusinessContext = createContext<BusinessContextValue | undefined>(undefined);

export function BusinessProvider({ children }: { children: ReactNode }) {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    businessService
      .list()
      .then(async (rows) => {
        if (!active) return;
        setBusinesses(rows);
        const stored = rows.find((row) => row.id === localStorage.getItem(STORAGE_KEY));
        const initial = stored ?? rows[0];
        if (initial) {
          setActiveId(initial.id);
          localStorage.setItem(STORAGE_KEY, initial.id);
          if (stored) await businessService.switchTo(initial.id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  const value = useMemo<BusinessContextValue>(
    () => ({
      businesses,
      currentBusiness: businesses.find((row) => row.id === activeId) ?? businesses[0] ?? null,
      isLoading,
      switchBusiness,
      updateBusiness,
    }),
    [businesses, activeId, isLoading, switchBusiness, updateBusiness],
  );

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) throw new Error("useBusiness must be used inside <BusinessProvider>");
  return context;
}
