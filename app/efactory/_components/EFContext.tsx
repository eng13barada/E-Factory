"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type EFTheme = "dark" | "light";
export type EFLang = "en" | "ar";

type EFState = {
  theme: EFTheme;
  lang: EFLang;
  tenantId: string;

  setTheme: (t: EFTheme) => void;
  toggleTheme: () => void;

  setLang: (l: EFLang) => void;

  setTenantId: (id: string) => void;

  t: (k: keyof typeof STRINGS.en) => string;
};

const STRINGS = {
  en: {
    home: "Home",
    admin: "Admin",
    client: "Client",
    help: "Help",
    settings: "Settings",
    systemActive: "System active",
    neutral: "Neutral",
    tenant: "Tenant",
    why: "Why this status?",
    close: "Close",
    theme: "Theme",
    language: "Language",
    dark: "Dark",
    light: "Light",
    english: "English",
    arabic: "Arabic",
    support: "Support",
    privacy: "Privacy",
    plan: "Plan",
    prototype: "Prototype mode",
    statusStable: "Status: stable",
  },
  ar: {
    home: "الرئيسية",
    admin: "الإدارة",
    client: "العميل",
    help: "مساعدة",
    settings: "الإعدادات",
    systemActive: "النظام نشط",
    neutral: "محايد",
    tenant: "العميل",
    why: "سبب هذه الحالة؟",
    close: "إغلاق",
    theme: "المظهر",
    language: "اللغة",
    dark: "داكن",
    light: "فاتح",
    english: "English",
    arabic: "العربية",
    support: "الدعم",
    privacy: "الخصوصية",
    plan: "الخطة",
    prototype: "وضع تجريبي",
    statusStable: "الحالة: مستقرة",
  },
};

const Ctx = createContext<EFState | null>(null);

export function EFProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<EFTheme>("dark");
  const [lang, setLangState] = useState<EFLang>("en");
  const [tenantId, setTenantIdState] = useState("riyadhstone");

  useEffect(() => {
    const t = (localStorage.getItem("ef_theme") as EFTheme) || "dark";
    const l = (localStorage.getItem("ef_lang") as EFLang) || "en";
    const tenant = localStorage.getItem("ef_tenant") || "riyadhstone";
    setThemeState(t);
    setLangState(l);
    setTenantIdState(tenant);
  }, []);

  const setTheme = (t: EFTheme) => {
    setThemeState(t);
    localStorage.setItem("ef_theme", t);
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const setLang = (l: EFLang) => {
    setLangState(l);
    localStorage.setItem("ef_lang", l);
  };

  const setTenantId = (id: string) => {
    setTenantIdState(id);
    localStorage.setItem("ef_tenant", id);
  };

  const t = (k: keyof typeof STRINGS.en) => (STRINGS[lang] as any)[k] ?? (STRINGS.en as any)[k] ?? String(k);

  const value = useMemo(() => ({ theme, lang, tenantId, setTheme, toggleTheme, setLang, setTenantId, t }), [theme, lang, tenantId]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEF() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEF must be used within EFProvider");
  return v;
}
