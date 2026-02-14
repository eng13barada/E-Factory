"use client";
import React, { useEffect, useMemo, useState } from "react";

type ThemeMode = "dark" | "light";
type LangMode = "en" | "ar";

function applyTheme(mode: ThemeMode){
  const root = document.documentElement;
  root.setAttribute("data-ef-theme", mode);
  localStorage.setItem("ef:theme", mode);
}

function applyLang(mode: LangMode){
  const root = document.documentElement;
  root.setAttribute("data-ef-lang", mode);
  localStorage.setItem("ef:lang", mode);
}

function applyDensity(compact: boolean){
  const root = document.documentElement;
  root.setAttribute("data-ef-compact", compact ? "1" : "0");
  localStorage.setItem("ef:compact", compact ? "1" : "0");
}

export default function EFSettingsPanel(){
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [lang, setLang] = useState<LangMode>("en");
  const [compact, setCompact] = useState<boolean>(false);

  const [dirty, setDirty] = useState(false);

  useEffect(()=>{
    const t = (localStorage.getItem("ef:theme") as ThemeMode) || "dark";
    const l = (localStorage.getItem("ef:lang") as LangMode) || "en";
    const c = localStorage.getItem("ef:compact") === "1";
    setTheme(t); setLang(l); setCompact(c);
    applyTheme(t); applyLang(l); applyDensity(c);
  },[]);

  const preview = useMemo(()=> ({
    theme, lang, compact
  }), [theme, lang, compact]);

  function save(){
    applyTheme(theme);
    applyLang(lang);
    applyDensity(compact);
    setDirty(false);
  }

  function revert(){
    const t = (localStorage.getItem("ef:theme") as ThemeMode) || "dark";
    const l = (localStorage.getItem("ef:lang") as LangMode) || "en";
    const c = localStorage.getItem("ef:compact") === "1";
    setTheme(t); setLang(l); setCompact(c);
    applyTheme(t); applyLang(l); applyDensity(c);
    setDirty(false);
  }

  return (
    <div className="ef-settings">
      <div className="ef-title-lg">Settings</div>
      <div className="ef-muted">Appearance controls (prototype). Changes are isolated inside E-Factory only.</div>

      <div className="ef-divider" />

      <div className="ef-grid-2 ef-mt">
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Theme</div>
          <div className="ef-row ef-gap ef-mt">
            <button className={"ef-btn " + (theme==="dark"?"is-on":"")} onClick={()=>{setTheme("dark"); setDirty(true);}}>Dark</button>
            <button className={"ef-btn " + (theme==="light"?"is-on":"")} onClick={()=>{setTheme("light"); setDirty(true);}}>Light</button>
          </div>
          <div className="ef-muted ef-mt-sm">High contrast is enforced for dropdowns and modal controls.</div>
        </div>

        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Language</div>
          <div className="ef-row ef-gap ef-mt">
            <button className={"ef-btn " + (lang==="en"?"is-on":"")} onClick={()=>{setLang("en"); setDirty(true);}}>English</button>
            <button className={"ef-btn " + (lang==="ar"?"is-on":"")} onClick={()=>{setLang("ar"); setDirty(true);}}>Arabic (prototype)</button>
          </div>
          <div className="ef-muted ef-mt-sm">We will progressively localize all UI strings.</div>
        </div>
      </div>

      <div className="ef-divider" />

      <div className="ef-glass ef-pad">
        <div className="ef-row ef-between ef-center">
          <div>
            <div className="ef-title-sm">UI Density</div>
            <div className="ef-muted">Guided vs Advanced (less hints, tighter layout).</div>
          </div>
          <button className={"ef-toggle " + (compact ? "is-on":"")} onClick={()=>{setCompact(v=>!v); setDirty(true);}}>
            <span className="ef-toggle-dot" />
            <span className="ef-toggle-text">{compact ? "Advanced" : "Guided"}</span>
          </button>
        </div>
      </div>

      <div className="ef-divider" />

      <div className="ef-row ef-between ef-center">
        <div className="ef-muted">Preview: {JSON.stringify(preview)}</div>
        <div className="ef-row ef-gap">
          <button className="ef-btn" onClick={revert} disabled={!dirty}>Discard</button>
          <button className="ef-btn ef-btn-primary" onClick={save} disabled={!dirty}>Save</button>
        </div>
      </div>
    </div>
  );
}