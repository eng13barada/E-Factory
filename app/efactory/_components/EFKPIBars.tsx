"use client";

import React from "react";
import { EFKPI } from "../_lib/efEntities";

function clamp(n:number,min:number,max:number){ return Math.max(min, Math.min(max,n)); }

export default function EFKPIBars({ kpis }:{ kpis:EFKPI[] }){
  if(!kpis.length) return <div className="text-sm opacity-70">No KPI data</div>;

  return (
    <div className="space-y-3">
      {kpis.map(k=>{
        const pct = k.target ? clamp((k.value/k.target)*100, 0, 160) : 0;
        return (
          <div key={k.id} className="ef-subtle p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">{k.name}</div>
              <div className="text-xs opacity-75">{k.value}{k.unit} / {k.target}{k.unit}</div>
            </div>
            <div className="mt-3 h-2 rounded-full bg-black/20 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100,pct)}%`,
                  background: "linear-gradient(90deg, rgba(var(--ef-blue)/.85), rgba(var(--ef-green)/.85))",
                }}
              />
            </div>
            <div className="mt-2 text-xs opacity-70">
              Trend: <span className="font-semibold">{k.trend}</span>  Updated: {new Date(k.updatedAt).toLocaleString()}
            </div>
          </div>
        );
      })}
    </div>
  );
}
