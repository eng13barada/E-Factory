export type ThemeMode = "dark" | "light";
export type Lang = "en" | "ar";
export type GraphicsDensity = "rich" | "balanced" | "minimal";

export type UIPrefs = {
  theme: ThemeMode;
  lang: Lang;

  arFont: "Cairo" | "Tajawal" | "IBM Plex Sans Arabic";
  enFont: "Inter" | "Manrope" | "Roboto";

  fontScale: number; // 0.9 .. 1.15
  iconScale: number; // 0.9 .. 1.2
  graphics: GraphicsDensity;

  // saved presets (up to 3)
  presets: Array<{ name: string; prefs: Omit<UIPrefs,"presets"|"prev"> }>;
  // previous snapshot (single rollback)
  prev?: Omit<UIPrefs,"presets"|"prev">;
};

export const DEFAULT_PREFS: UIPrefs = {
  theme: "dark",
  lang: "en",

  arFont: "Cairo",
  enFont: "Inter",

  fontScale: 1.0,
  iconScale: 1.0,
  graphics: "balanced",

  presets: [],
  prev: undefined,
};

const KEY = "efactory.ui.prefs.v1";

export function loadPrefs(): UIPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as UIPrefs;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      presets: Array.isArray(parsed.presets) ? parsed.presets.slice(0,3) : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(p: UIPrefs) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function applyPrefsToDom(p: UIPrefs) {
  if (typeof document === "undefined") return;

  // theme class
  const root = document.documentElement;
  root.classList.toggle("ef-light", p.theme === "light");
  root.classList.toggle("ef-dark", p.theme === "dark");

  // lang direction
  root.dir = p.lang === "ar" ? "rtl" : "ltr";
  root.lang = p.lang;

  // fonts + scales via CSS variables
  root.style.setProperty("--ef-font-ar", p.arFont);
  root.style.setProperty("--ef-font-en", p.enFont);
  root.style.setProperty("--ef-font-scale", String(p.fontScale));
  root.style.setProperty("--ef-icon-scale", String(p.iconScale));

  // graphics density hint
  root.style.setProperty("--ef-graphics", p.graphics);
}

export function snapshot(p: UIPrefs): Omit<UIPrefs,"presets"|"prev"> {
  const { presets, prev, ...rest } = p;
  return rest;
}