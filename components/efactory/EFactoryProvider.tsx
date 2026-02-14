"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearActive, loadActive, saveActive } from "@/lib/efactory/runtime";

type Ctx = {
  activeTenantId: string | null;
  activeFactoryId: string | null;
  setActive: (tenantId: string, factoryId: string) => void;
  clear: () => void;
};

const EFactoryCtx = createContext<Ctx | null>(null);

export function useEFactory() {
  const ctx = useContext(EFactoryCtx);
  if (!ctx) throw new Error("useEFactory must be used within EFactoryProvider");
  return ctx;
}

export default function EFactoryProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);
  const [activeFactoryId, setActiveFactoryId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // hydrate from localStorage
  useEffect(() => {
    const v = loadActive();
    setActiveTenantId(v.tenantId);
    setActiveFactoryId(v.factoryId);
    setHydrated(true);
  }, []);

  const api = useMemo<Ctx>(() => ({
    activeTenantId,
    activeFactoryId,
    setActive: (tenantId: string, factoryId: string) => {
      setActiveTenantId(tenantId);
      setActiveFactoryId(factoryId);
      saveActive({ tenantId, factoryId });
    },
    clear: () => {
      setActiveTenantId(null);
      setActiveFactoryId(null);
      clearActive();
    }
  }), [activeTenantId, activeFactoryId]);

  // Guard: any /efactory/* except /efactory/admin requires selection
  useEffect(() => {
    if (!hydrated) return;

    const inEFactory = pathname?.startsWith("/efactory");
    const isAdmin = pathname === "/efactory/admin";

    if (inEFactory && !isAdmin) {
      if (!activeTenantId || !activeFactoryId) {
        router.replace("/efactory/admin");
      }
    }
  }, [pathname, hydrated, activeTenantId, activeFactoryId, router]);

  return <EFactoryCtx.Provider value={api}>{children}</EFactoryCtx.Provider>;
}
