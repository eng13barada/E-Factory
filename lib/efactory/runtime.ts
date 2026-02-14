export type ActiveContext = {
  tenantId: string | null;
  factoryId: string | null;
};

const KEY = "efactory.active.v1";

export function loadActive(): ActiveContext {
  if (typeof window === "undefined") return { tenantId: null, factoryId: null };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { tenantId: null, factoryId: null };
    const parsed = JSON.parse(raw) as Partial<ActiveContext>;
    return {
      tenantId: typeof parsed.tenantId === "string" ? parsed.tenantId : null,
      factoryId: typeof parsed.factoryId === "string" ? parsed.factoryId : null,
    };
  } catch {
    return { tenantId: null, factoryId: null };
  }
}

export function saveActive(next: ActiveContext) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearActive() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
