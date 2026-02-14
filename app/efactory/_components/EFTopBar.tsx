"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import EFBreadcrumbs from "./EFBreadcrumbs";
import { IconGear, IconHelp } from "./EFIcons";
import { applyPrefsToDom, DEFAULT_PREFS, loadPrefs, savePrefs, snapshot, UIPrefs } from "../_lib/ui.prefs";

function Modal({
  open, title, onClose, children
}:{ open:boolean; title:string; onClose:()=>void; children:React.ReactNode }){
  if(!open) return null;
  return (
    <div className="ef-modal-wrap" role="dialog" aria-modal="true">
      <div className="ef-modal-backdrop" onClick={onClose} />
      <div className="ef-modal">
        <div className="ef-modal-head">
          <b>{title}</b>
          <button className="ef-x" onClick={onClose} aria-label="Close"></button>
        </div>
        <div className="ef-modal-body">{children}</div>
      </div>
    </div>
  );
}

export default function EFTopBar({
  tenantName="RiyadhStone",
  tenantId="riyadhstone",
}:{
  tenantName?: string;
  tenantId?: string;
}){
  const [prefs, setPrefs] = useState<UIPrefs>(DEFAULT_PREFS);
  const [openSettings, setOpenSettings] = useState(false);
  const [openHelp, setOpenHelp] = useState(false);

  // init
  useEffect(()=>{
    const p = loadPrefs();
    setPrefs(p);
    applyPrefsToDom(p);
  },[]);

  // apply on change
  useEffect(()=>{
    applyPrefsToDom(prefs);
    savePrefs(prefs);
  },[prefs]);

  const info = useMemo(()=>({
    tenantName, tenantId,
  }),[tenantName, tenantId]);

  function update(partial: Partial<UIPrefs>){
    setPrefs(prev=>{
      const next = { ...prev, ...partial };
      next.prev = snapshot(prev);
      return next;
    });
  }

  function savePreset(slot:number){
    setPrefs(prev=>{
      const base = snapshot(prev);
      const presets = prev.presets.slice(0,3);
      const name = `Preset ${slot}`;
      const idx = Math.max(0, Math.min(2, slot-1));
      presets[idx] = { name, prefs: base };
      const next = { ...prev, presets, prev: snapshot(prev) };
      return next;
    });
  }

  function loadPreset(slot:number){
    setPrefs(prev=>{
      const idx = Math.max(0, Math.min(2, slot-1));
      const item = prev.presets[idx];
      if(!item) return prev;
      const next: UIPrefs = { ...prev, ...item.prefs, prev: snapshot(prev) };
      return next;
    });
  }

  function rollbackPrev(){
    setPrefs(prev=>{
      if(!prev.prev) return prev;
      const next: UIPrefs = { ...prev, ...prev.prev, prev: undefined };
      return next;
    });
  }

  return (
    <header className="ef-topbar">
      <div className="ef-top-left">
        <Link className="ef-brand" href="/efactory">
          <span className="ef-dotlamp" title="System online" />
          <span className="ef-brand-name">E-Factory</span>
        </Link>
      </div>

      <div className="ef-top-mid">
        <div className="ef-tenantline">
          <span className="ef-tenant">{info.tenantName}</span>
          <span className="ef-tenantid muted">({info.tenantId})</span>
        </div>
        <EFBreadcrumbs />
      </div>

      <div className="ef-top-right">
        <button className="ef-iconbtn" onClick={()=>setOpenHelp(true)} aria-label="Help" title="Help">
          <IconHelp />
        </button>
        <button className="ef-iconbtn" onClick={()=>setOpenSettings(true)} aria-label="Settings" title="Settings">
          <IconGear />
        </button>
      </div>

      <Modal open={openSettings} title="Settings" onClose={()=>setOpenSettings(false)}>
        <div className="ef-grid2">
          <div className="ef-card2 ef-pad">
            <b>Theme</b>
            <div className="ef-miniNote">Dark/Light (E-Factory only).</div>
            <div className="ef-row" style={{marginTop:10}}>
              <button className={`ef-btn ${prefs.theme==="dark"?"primary":""}`} onClick={()=>update({theme:"dark"})}>Dark</button>
              <button className={`ef-btn ${prefs.theme==="light"?"primary":""}`} onClick={()=>update({theme:"light"})}>Light</button>
            </div>
          </div>

          <div className="ef-card2 ef-pad">
            <b>Language</b>
            <div className="ef-miniNote">UI language + direction.</div>
            <div className="ef-row" style={{marginTop:10}}>
              <button className={`ef-btn ${prefs.lang==="en"?"primary":""}`} onClick={()=>update({lang:"en"})}>English</button>
              <button className={`ef-btn ${prefs.lang==="ar"?"primary":""}`} onClick={()=>update({lang:"ar"})}>العربية</button>
            </div>
          </div>

          <div className="ef-card2 ef-pad">
            <b>Fonts</b>
            <div className="ef-miniNote">3 Arabic + 3 English (prototype).</div>
            <div className="ef-row" style={{marginTop:10, flexWrap:"wrap"}}>
              <select className="ef-select" value={prefs.arFont} onChange={e=>update({arFont: e.target.value as any})}>
                <option value="Cairo">Cairo (AR)</option>
                <option value="Tajawal">Tajawal (AR)</option>
                <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic (AR)</option>
              </select>
              <select className="ef-select" value={prefs.enFont} onChange={e=>update({enFont: e.target.value as any})}>
                <option value="Inter">Inter (EN)</option>
                <option value="Manrope">Manrope (EN)</option>
                <option value="Roboto">Roboto (EN)</option>
              </select>
            </div>
          </div>

          <div className="ef-card2 ef-pad">
            <b>Density</b>
            <div className="ef-miniNote">How busy the UI is (charts/blocks).</div>
            <div className="ef-row" style={{marginTop:10}}>
              <button className={`ef-btn ${prefs.graphics==="rich"?"primary":""}`} onClick={()=>update({graphics:"rich"})}>Rich</button>
              <button className={`ef-btn ${prefs.graphics==="balanced"?"primary":""}`} onClick={()=>update({graphics:"balanced"})}>Balanced</button>
              <button className={`ef-btn ${prefs.graphics==="minimal"?"primary":""}`} onClick={()=>update({graphics:"minimal"})}>Minimal</button>
            </div>
          </div>

          <div className="ef-card2 ef-pad">
            <b>Scale</b>
            <div className="ef-miniNote">Typography and icon sizes.</div>
            <div style={{marginTop:10}}>
              <label className="ef-miniNote">Font scale: {prefs.fontScale.toFixed(2)}</label>
              <input className="ef-range" type="range" min="0.9" max="1.15" step="0.01"
                value={prefs.fontScale} onChange={e=>update({fontScale: parseFloat(e.target.value)})}/>
              <div style={{height:10}} />
              <label className="ef-miniNote">Icon scale: {prefs.iconScale.toFixed(2)}</label>
              <input className="ef-range" type="range" min="0.9" max="1.2" step="0.01"
                value={prefs.iconScale} onChange={e=>update({iconScale: parseFloat(e.target.value)})}/>
            </div>
          </div>

          <div className="ef-card2 ef-pad">
            <b>Presets (3)</b>
            <div className="ef-miniNote">Save/load quick UI setups.</div>
            <div className="ef-row" style={{marginTop:10, flexWrap:"wrap"}}>
              <button className="ef-btn" onClick={()=>savePreset(1)}>Save #1</button>
              <button className="ef-btn" onClick={()=>loadPreset(1)}>Load #1</button>
              <button className="ef-btn" onClick={()=>savePreset(2)}>Save #2</button>
              <button className="ef-btn" onClick={()=>loadPreset(2)}>Load #2</button>
              <button className="ef-btn" onClick={()=>savePreset(3)}>Save #3</button>
              <button className="ef-btn" onClick={()=>loadPreset(3)}>Load #3</button>
              <button className="ef-btn blue" onClick={rollbackPrev}>Undo last</button>
            </div>
            <div className="ef-miniNote" style={{marginTop:10}}>
              Presets are saved locally per device (prototype).
            </div>
          </div>
        </div>
      </Modal>

      <Modal open={openHelp} title="Help" onClose={()=>setOpenHelp(false)}>
        <div className="ef-card2 ef-pad">
          <b>3 Operating Levels (based on input quality)</b>
          <div className="ef-miniNote">This is guidance UI only (logic engine later).</div>
          <div className="ef-sep"></div>
          <table className="ef-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Inputs</th>
                <th>Outputs</th>
                <th>Best for</th>
                <th>Minimum staffing (guideline)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>Foundation Mode</b></td>
                <td>Essential only</td>
                <td>Stable baseline KPIs + traceability</td>
                <td>Small operations / quick start</td>
                <td>1 admin + 1 supervisor per shift</td>
              </tr>
              <tr>
                <td><b>Control Mode</b></td>
                <td>Essential + Complementary</td>
                <td>Better planning + fewer gaps + faster approvals</td>
                <td>Growing operations</td>
                <td>+ QC/HSE shared (part-time)</td>
              </tr>
              <tr>
                <td><b>Elite Mode</b></td>
                <td>Essential + Complementary + Pro/Creative</td>
                <td>Highest accuracy + audits + advanced reports</td>
                <td>Large factories / compliance-heavy</td>
                <td>Dedicated dept leads + doc controller</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ef-card2 ef-pad" style={{marginTop:12}}>
          <b>What is clickable?</b>
          <div className="ef-miniNote">
            Breadcrumb path under the tenant name is clickable  click any segment to jump directly to that level.
          </div>
        </div>
      </Modal>
    </header>
  );
}