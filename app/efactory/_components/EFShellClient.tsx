"use client";
import React, { createContext, useEffect, useMemo, useState } from "react";
import { Store, Density } from "../_lib/store";

export type Theme = "dark"|"light";
export type Lang = "en"|"ar";

export const EFUI = createContext({
  theme: "dark" as Theme,
  setTheme: (_:Theme)=>{},
  lang: "en" as Lang,
  setLang: (_:Lang)=>{},
  density: "rich" as Density,
  setDensity: (_:Density)=>{},
});

export default function EFShellClient({ children }:{ children: React.ReactNode }){
  const [theme, setTheme] = useState<Theme>("dark");
  const [lang, setLang] = useState<Lang>("en");
  const [density, setDensity] = useState<Density>("rich");

  useEffect(()=>{
    if(typeof window === "undefined") return;
    setTheme(Store.getTheme());
    setLang(Store.getLang());
    setDensity(Store.getDensity());
  },[]);

  useEffect(()=>{
    if(typeof window === "undefined") return;
    Store.setTheme(theme);
  },[theme]);

  useEffect(()=>{
    if(typeof window === "undefined") return;
    Store.setLang(lang);
  },[lang]);

  useEffect(()=>{
    if(typeof window === "undefined") return;
    Store.setDensity(density);
  },[density]);

  const ctx = useMemo(()=>({ theme, setTheme, lang, setLang, density, setDensity }),[theme,lang,density]);

  return (
    <EFUI.Provider value={ctx}>
      <div className="ef-shell" data-theme={theme} data-density={density} dir={lang==="ar" ? "rtl":"ltr"}>
        {children}
      </div>
    </EFUI.Provider>
  );
}