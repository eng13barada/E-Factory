"use client";
import React, { useMemo, useState } from "react";
import { INPUT_LEVELS, computeGapHints, CURRENT_ALIGNMENT, EXPANDABLE_ALIGNMENT, EFInputLevel } from "../_lib/standards";

export default function EFHelpPanel(){
  const [level, setLevel] = useState<EFInputLevel>("essential");
  const [picked, setPicked] = useState<string[]>(["ISO9001","ISO45001"]);

  const gaps = useMemo(()=> computeGapHints(level, picked), [level, picked]);

  const all = useMemo(()=> [...CURRENT_ALIGNMENT, ...EXPANDABLE_ALIGNMENT], []);

  function toggleStd(id: string){
    setPicked(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);
  }

  return (
    <div className="ef-help">
      <div className="ef-title-lg">Help</div>
      <div className="ef-muted">
        Three usage levels are directly linked to the quantity & quality of inputs you maintain.
        Higher levels unlock stronger outputs (KPIs, evidence packs, audit readiness).
      </div>

      <div className="ef-divider" />

      <div className="ef-title-sm">Usage Levels</div>
      <div className="ef-grid-3 ef-mt">
        {INPUT_LEVELS.map(l => (
          <button
            key={l.id}
            className={"ef-level-card " + (level === l.id ? "is-active" : "")}
            onClick={()=>setLevel(l.id)}
          >
            <div className="ef-level-title">{l.title}</div>
            <div className="ef-muted">{l.tagline}</div>
            <div className="ef-chip-row">
              {l.outcomes.slice(0,3).map((o,i)=> <span key={i} className="ef-chip">{o}</span>)}
            </div>
            <div className="ef-muted ef-mt-sm"><b>Minimum staffing:</b> {l.staffHint}</div>
          </button>
        ))}
      </div>

      <div className="ef-divider" />

      <div className="ef-row ef-between ef-center">
        <div>
          <div className="ef-title-sm">Standards (prototype)</div>
          <div className="ef-muted">Pick what you want to align with. The system will hint missing evidence.</div>
        </div>
        <div className="ef-badge ef-badge-green">Guidance</div>
      </div>

      <div className="ef-standards-grid ef-mt">
        {all.map(s => {
          const on = picked.includes(s.id);
          return (
            <button key={s.id} className={"ef-std " + (on ? "is-on":"")} onClick={()=>toggleStd(s.id)} title={s.short}>
              <div className="ef-std-top">
                <div className="ef-std-id">{s.id}</div>
                <div className={"ef-dot " + (on ? "dot-green":"dot-neutral")} />
              </div>
              <div className="ef-std-title">{s.title}</div>
              <div className="ef-muted">{s.short}</div>
            </button>
          );
        })}
      </div>

      <div className="ef-divider" />

      <div className="ef-title-sm">Gap hints (what to improve next)</div>
      <div className="ef-glass ef-pad">
        <div className="ef-muted">
          If you switch standards or raise your usage level, these are typical missing pieces youll need to close.
        </div>
        <ul className="ef-list ef-mt">
          {gaps.map((g,i)=> <li key={i}>{g}</li>)}
        </ul>
        <div className="ef-riskline">
          <b>Motivation:</b> Skipping closures increases rework, audit friction, and hidden costs. Close small gaps early.
        </div>
      </div>
    </div>
  );
}