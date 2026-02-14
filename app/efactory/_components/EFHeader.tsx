"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import EFIcon from "./EFIcons";
import EFModal from "./EFModal";
import EFHelpPanel from "./EFHelpPanel";
import EFSettingsPanel from "./EFSettingsPanel";

function getCrumbs(path: string){
  const parts = path.split("?")[0].split("#")[0].split("/").filter(Boolean);
  const idx = parts.indexOf("efactory");
  const tail = idx >= 0 ? parts.slice(idx) : parts;
  const crumbs: {label:string; href:string}[] = [];
  let acc = "";
  for (let i=0;i<tail.length;i++){
    acc += "/" + tail[i];
    const label = tail[i]
      .replace(/-/g," ")
      .replace(/\b\w/g, c=>c.toUpperCase());
    crumbs.push({ label, href: acc });
  }
  // Ensure at least /efactory
  if (crumbs.length === 0) crumbs.push({label:"Efactory", href:"/efactory"});
  return crumbs;
}

function applyDensity(compact: boolean){
  const root = document.documentElement;
  root.setAttribute("data-ef-compact", compact ? "1" : "0");
  localStorage.setItem("ef:compact", compact ? "1" : "0");
}

export default function EFHeader(){
  const pathname = usePathname() || "/efactory";
  const crumbs = useMemo(()=>getCrumbs(pathname), [pathname]);

  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const [compact, setCompact] = useState(false);

  useEffect(()=>{
    const c = localStorage.getItem("ef:compact") === "1";
    setCompact(c);
    applyDensity(c);
  },[]);

  function toggleCompact(){
    setCompact(v=>{
      const next = !v;
      applyDensity(next);
      return next;
    });
  }

  // Prototype status (later from backend)
  const tenantName = "riyadhstone";
  const sGreen = { label: "Active", reason: "System running normally. No pending blockers." };
  const sBlue  = { label: "Tenant", reason: "Current tenant context selected." };
  const sGray  = { label: "Neutral", reason: "No alerts. No special mode enabled." };

  return (
    <>
      <header className="ef-header">
        <div className="ef-header-row">
          <div className="ef-brand">
            <div className="ef-brand-title">E-Factory</div>
            <div className="ef-brand-sub">Digital Fabrication & Operations Core</div>
          </div>

          <nav className="ef-nav">
            <Link className={"ef-navlink " + (pathname==="/efactory"?"is-on":"")} href="/efactory">Home</Link>
            <Link className={"ef-navlink " + (pathname.startsWith("/efactory/admin")?"is-on":"")} href="/efactory/admin">Admin</Link>
            <Link className={"ef-navlink " + (pathname.startsWith("/efactory/client")?"is-on":"")} href="/efactory/client">Client</Link>
          </nav>

          <div className="ef-top-right">
            <button className={"ef-density " + (compact ? "is-on":"")} onClick={toggleCompact} title={compact ? "Advanced (dense UI)" : "Guided (hints on)"}>
              <span className="ef-density-dot" />
              <span className="ef-density-label">{compact ? "ADV" : "GUIDE"}</span>
            </button>

            <button className="ef-status" onClick={()=>setStatusOpen(true)} title="Click to see status reasons">
              <span className="ef-dot dot-green" title={sGreen.label}></span>
              <span className="ef-tenant">
                <span className="ef-tenant-k">Tenant</span>
                <span className="ef-tenant-v">{tenantName}</span>
              </span>
              <span className="ef-dot dot-blue" title={sBlue.label}></span>
              <span className="ef-dot dot-neutral" title={sGray.label}></span>
            </button>

            <button className="ef-iconbtn" onClick={()=>setHelpOpen(true)} title="Help">
              <EFIcon name="help" size={18} />
            </button>
            <button className="ef-iconbtn" onClick={()=>setSettingsOpen(true)} title="Settings">
              <EFIcon name="settings" size={18} />
            </button>
          </div>
        </div>

        <div className="ef-breadcrumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i)=>(
            <span key={c.href} className="ef-crumb">
              <Link className="ef-crumb-link" href={c.href}>{c.label}</Link>
              {i < crumbs.length-1 && <span className="ef-crumb-sep"></span>}
            </span>
          ))}
        </div>
      </header>

      <EFModal open={helpOpen} title="Help" onClose={()=>setHelpOpen(false)} wide>
        <EFHelpPanel />
      </EFModal>

      <EFModal open={settingsOpen} title="Settings" onClose={()=>setSettingsOpen(false)} wide>
        <EFSettingsPanel />
      </EFModal>

      <EFModal open={statusOpen} title="Status (prototype)" onClose={()=>setStatusOpen(false)}>
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Why these lights?</div>
          <ul className="ef-list ef-mt">
            <li><b>Green</b>  {sGreen.reason}</li>
            <li><b>Blue</b>  {sBlue.reason}</li>
            <li><b>Gray</b>  {sGray.reason}</li>
          </ul>
          <div className="ef-riskline">
            Later: each light becomes clickable per factory/project with a full explanation, next actions, and owner approval gates.
          </div>
        </div>
      </EFModal>
    </>
  );
}