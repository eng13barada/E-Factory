"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import EFModal from "./EFModal";
import EFIcon from "./EFIcon";

type Theme = "dark"|"light";
type Lang = "en"|"ar";

type Overlay = null | "help" | "settings" | "status";

type EFUI = {
  tenantId: string;
  setTenantId:(v:string)=>void;
  theme: Theme;
  setTheme:(v:Theme)=>void;
  lang: Lang;
  setLang:(v:Lang)=>void;

  overlay: Overlay;
  open:(o:Overlay)=>void;
  close:()=>void;

  // status lights
  statusGreen: boolean; // stable/active
  statusBlue: boolean;  // tenant bound
  statusSlate: boolean; // neutral
};

const Ctx = createContext<EFUI|null>(null);

function lsGet<T>(k:string, fallback:T):T{
  try{
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  }catch{ return fallback; }
}

function lsSet(k:string, v:any){
  try{ localStorage.setItem(k, JSON.stringify(v)); }catch{}
}

export default function EFUIProvider({ children }:{ children:React.ReactNode }){
  const [tenantId,setTenantId] = useState("riyadhstone");
  const [theme,setTheme] = useState<Theme>("dark");
  const [lang,setLang] = useState<Lang>("en");
  const [overlay,setOverlay] = useState<Overlay>(null);

  // status lights (prototype logic)
  const statusGreen = true;
  const statusBlue  = true;
  const statusSlate = true;

  useEffect(()=>{
    if(typeof window==="undefined") return;
    setTenantId(lsGet("efactory:tenantId","riyadhstone"));
    setTheme(lsGet("efactory:theme","dark"));
    setLang(lsGet("efactory:lang","en"));
  },[]);

  useEffect(()=>{ if(typeof window!=="undefined"){ lsSet("efactory:tenantId", tenantId); } },[tenantId]);
  useEffect(()=>{ 
    if(typeof window==="undefined") return;
    lsSet("efactory:theme", theme);
    document.documentElement.setAttribute("data-ef-theme", theme);
  },[theme]);

  useEffect(()=>{
    if(typeof window==="undefined") return;
    lsSet("efactory:lang", lang);
    document.documentElement.setAttribute("dir", lang==="ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
  },[lang]);

  const api:EFUI = useMemo(()=>({
    tenantId, setTenantId,
    theme, setTheme,
    lang, setLang,
    overlay,
    open:(o)=>setOverlay(o),
    close:()=>setOverlay(null),
    statusGreen, statusBlue, statusSlate,
  }),[tenantId,theme,lang,overlay,statusGreen,statusBlue,statusSlate]);

  return (
    <Ctx.Provider value={api}>
      <div className="ef-bg min-h-screen">
        {children}
      </div>

      {/* Overlays */}
      <EFModal open={overlay==="help"} title="Help (prototype)" onClose={()=>setOverlay(null)} widthClass="max-w-4xl">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="ef-subtle p-4">
            <div className="text-sm font-semibold">Correct usage</div>
            <ul className="mt-3 text-sm opacity-85 space-y-2 list-disc pl-5">
              <li>Close each step with an output, not a promise.</li>
              <li>Keep handoffs structured (Inputs  Outputs).</li>
              <li>Use Requests/Approvals to avoid ambiguity.</li>
            </ul>
          </div>
          <div className="ef-subtle p-4">
            <div className="text-sm font-semibold">Wrong practices</div>
            <ul className="mt-3 text-sm opacity-85 space-y-2 list-disc pl-5">
              <li>Shared accounts & undefined ownership.</li>
              <li>Skipping approvals before dispatch.</li>
              <li>Untracked postponement cycles.</li>
            </ul>
          </div>
          <div className="ef-subtle p-4">
            <div className="text-sm font-semibold">Responsibilities</div>
            <ul className="mt-3 text-sm opacity-85 space-y-2 list-disc pl-5">
              <li>Admin defines structure & access.</li>
              <li>Ops closes outputs and audits.</li>
              <li>Client submits clear requests.</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 ef-subtle p-4">
          <div className="text-sm font-semibold">Quick shortcuts</div>
          <div className="mt-3 grid gap-2 md:grid-cols-3 text-sm opacity-85">
            <div className="ef-pill"><EFIcon name="hub" /> Ops Hub shows unified entities.</div>
            <div className="ef-pill"><EFIcon name="dept" /> Departments consoles are contracts.</div>
            <div className="ef-pill"><EFIcon name="settings" /> Settings controls theme/lang.</div>
          </div>
        </div>
      </EFModal>

      <EFModal open={overlay==="settings"} title="Settings (prototype)" onClose={()=>setOverlay(null)} widthClass="max-w-3xl">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="ef-subtle p-4">
            <div className="text-sm font-semibold">Appearance</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="ef-clickable ef-pill" onClick={()=>setTheme("dark")} title="Dark">
                <span className="ef-dot slate" /><span className="text-sm font-semibold">Dark</span>
              </button>
              <button className="ef-clickable ef-pill" onClick={()=>setTheme("light")} title="Light">
                <span className="ef-dot blue" /><span className="text-sm font-semibold">Light</span>
              </button>
            </div>
            <div className="mt-2 text-xs opacity-75">Theme affects E-Factory only (isolated).</div>
          </div>

          <div className="ef-subtle p-4">
            <div className="text-sm font-semibold">Language</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="ef-clickable ef-pill" onClick={()=>setLang("en")}>
                <span className="ef-dot blue" /><span className="text-sm font-semibold">English</span>
              </button>
              <button className="ef-clickable ef-pill" onClick={()=>setLang("ar")}>
                <span className="ef-dot green" /><span className="text-sm font-semibold">العربية</span>
              </button>
            </div>
            <div className="mt-2 text-xs opacity-75">Text can be AI-generated & later locked manually.</div>
          </div>

          <div className="ef-subtle p-4 md:col-span-2">
            <div className="text-sm font-semibold">Tenant context</div>
            <div className="mt-3">
              <div className="text-xs opacity-70">Tenant ID</div>
              <input className="ef-input ef-required" style={{ animationDelay:"0.2s" }} value={tenantId} onChange={(e)=>setTenantId(e.target.value)} />
              <div className="mt-1 text-xs opacity-70">Required: English text</div>
            </div>
          </div>
        </div>

        <div className="mt-4 ef-subtle p-4">
          <div className="text-sm font-semibold">Roadmap toggles (embedded)</div>
          <div className="mt-2 text-sm opacity-80">
            - PDF export is prototype (print-based).<br/>
            - Real enforcement & audit will be wired later.
          </div>
        </div>
      </EFModal>

      <EFModal open={overlay==="status"} title="Status lights (prototype)" onClose={()=>setOverlay(null)} widthClass="max-w-4xl">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="ef-subtle p-4">
            <div className="flex items-center gap-2">
              <span className="ef-dot green" />
              <div className="text-sm font-semibold">Green</div>
            </div>
            <div className="mt-2 text-sm opacity-85">
              Stable / Active path. Appears when baseline entities are present and no blocking risks detected.
            </div>
          </div>
          <div className="ef-subtle p-4">
            <div className="flex items-center gap-2">
              <span className="ef-dot blue" />
              <div className="text-sm font-semibold">Blue</div>
            </div>
            <div className="mt-2 text-sm opacity-85">
              Tenant context attached. Appears when user actions are scoped to Tenant/Factory.
            </div>
          </div>
          <div className="ef-subtle p-4">
            <div className="flex items-center gap-2">
              <span className="ef-dot slate" />
              <div className="text-sm font-semibold">Neutral</div>
            </div>
            <div className="mt-2 text-sm opacity-85">
              Informational state. Appears when no strict decision is required.
            </div>
          </div>
        </div>

        <div className="mt-4 ef-subtle p-4">
          <div className="text-sm font-semibold">When other lights appear (examples)</div>
          <div className="mt-2 text-sm opacity-80">
            Amber = attention window (deadline soon / queue rising). Red = blocking risk (approval missing / QC bottleneck).
          </div>
        </div>
      </EFModal>
    </Ctx.Provider>
  );
}

export function useEFUI(){
  const v = useContext(Ctx);
  if(!v) throw new Error("useEFUI must be used within EFUIProvider");
  return v;
}
