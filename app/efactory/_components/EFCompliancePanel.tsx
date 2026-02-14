"use client";
import React, { useEffect, useMemo, useState } from "react";
import { CURRENT_ALIGNMENT, EXPANDABLE_ALIGNMENT, EFInputLevel, computeGapHints } from "../_lib/standards";

type ViewMode = "collapsed" | "expanded";

function readLs<T>(k: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLs<T>(k: string, v: T) {
  localStorage.setItem(k, JSON.stringify(v));
}

export default function EFCompliancePanel(){
  const allCurrent = useMemo(()=> CURRENT_ALIGNMENT, []);
  const allFuture = useMemo(()=> EXPANDABLE_ALIGNMENT, []);

  const [mode, setMode] = useState<ViewMode>("collapsed");
  const [level, setLevel] = useState<EFInputLevel>("essential");
  const [picked, setPicked] = useState<string[]>(["ISO9001","ISO45001"]);

  useEffect(()=>{
    const savedLevel = (localStorage.getItem("ef:inputLevel") as EFInputLevel) || "essential";
    const savedPicked = readLs<string[]>("ef:standards", ["ISO9001","ISO45001"]);
    setLevel(savedLevel);
    setPicked(savedPicked);
  },[]);

  const gaps = useMemo(()=> computeGapHints(level, picked), [level, picked]);

  function toggleStd(id: string){
    setPicked(prev => {
      const next = prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id];
      writeLs("ef:standards", next);
      return next;
    });
  }

  function setLvl(l: EFInputLevel){
    setLevel(l);
    localStorage.setItem("ef:inputLevel", l);
  }

  return (
    <div className="ef-glass ef-pad ef-compliance">
      <div className="ef-row ef-between ef-center">
        <div>
          <div className="ef-title-sm">Global Standards Compatibility</div>
          <div className="ef-muted">
            Prototype: the UI is designed to <b>align</b> with widely used frameworks via evidence chains, approvals, and logs.
            Certification is external  we provide the structure and evidence pack readiness.
          </div>
        </div>
        <div className="ef-row ef-gap">
          <span className="ef-badge ef-badge-green">{allCurrent.length} current</span>
          <span className="ef-badge ef-badge-neutral">{allFuture.length} expandable</span>
          <button className="ef-btn ef-btn-primary" onClick={()=>setMode(m=>m==="collapsed"?"expanded":"collapsed")}>
            {mode === "collapsed" ? "Expand" : "Collapse"}
          </button>
        </div>
      </div>

      <div className="ef-divider" />

      <div className="ef-row ef-between ef-center">
        <div className="ef-muted">
          Choose input level (affects how rich outputs become).
        </div>
        <div className="ef-row ef-gap">
          <button className={"ef-btn " + (level==="essential"?"is-on":"")} onClick={()=>setLvl("essential")}>Essential</button>
          <button className={"ef-btn " + (level==="enhanced"?"is-on":"")} onClick={()=>setLvl("enhanced")}>Enhanced</button>
          <button className={"ef-btn " + (level==="elite"?"is-on":"")} onClick={()=>setLvl("elite")}>Elite</button>
        </div>
      </div>

      {mode === "expanded" && (
        <>
          <div className="ef-divider" />

          <div className="ef-title-sm">Current alignment</div>
          <div className="ef-standards-grid ef-mt">
            {allCurrent.map(s => {
              const on = picked.includes(s.id);
              return (
                <button key={s.id} className={"ef-std " + (on ? "is-on":"")} onClick={()=>toggleStd(s.id)} title={s.short}>
                  <div className="ef-std-top">
                    <div className="ef-std-id">{s.id}</div>
                    <div className={"ef-dot " + (on ? "dot-green":"dot-neutral")} />
                  </div>
                  <div className="ef-std-title">{s.title}</div>
                  <div className="ef-muted">{s.short}</div>
                  <div className="ef-muted ef-mt-sm"><b>Departments:</b> {s.mappedDepartments.join(", ")}</div>
                </button>
              );
            })}
          </div>

          <div className="ef-title-sm ef-mt">Expandable</div>
          <div className="ef-standards-grid ef-mt">
            {allFuture.map(s => {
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

          <div className="ef-title-sm">Gap report (motivational)</div>
          <div className="ef-glass ef-pad">
            <div className="ef-muted">
              If you changed standards or raised the level, the system would guide you to close gaps (prototype).
              Owner approval will be enforced later.
            </div>
            <ul className="ef-list ef-mt">
              {gaps.slice(0,10).map((g,i)=> <li key={i}>{g}</li>)}
            </ul>
            <div className="ef-riskline">
              <b>Two-line reminder:</b> Closing gaps early reduces rework, protects schedule, and strengthens trust.
            </div>
          </div>
        </>
      )}
    </div>
  );
}