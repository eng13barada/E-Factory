"use client";
import React, { useMemo } from "react";
import { EFKPI } from "../_lib/efStore";

export default function EFChartsMini({kpis, deptId}:{kpis: EFKPI[]; deptId: string}){
  const rows = useMemo(()=>{
    const mine = kpis.filter(k => k.deptId === deptId).slice(0,6);
    const max = Math.max(1, ...mine.map(m => m.value));
    return mine.map(m => ({
      ...m,
      pct: Math.round((m.value / max) * 100)
    }));
  },[kpis, deptId]);

  if (!rows.length) return (
    <div className="ef-glass ef-pad">
      <div className="ef-title-sm">KPI Snapshot</div>
      <div className="ef-muted ef-mt-sm">No KPI entries yet (mock store is empty).</div>
    </div>
  );

  return (
    <div className="ef-glass ef-pad">
      <div className="ef-row ef-between ef-center">
        <div className="ef-title-sm">KPI Snapshot</div>
        <div className="ef-muted">Prototype</div>
      </div>
      <div className="ef-mt">
        {rows.map(r => (
          <div key={r.id} className="ef-barrow">
            <div className="ef-barlabel">{r.key}</div>
            <div className="ef-bartrack">
              <div className="ef-barfill" style={{width: r.pct + "%"}} />
            </div>
            <div className="ef-barval">{r.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}