"use client";

import React from "react";

export function EFStackBar({
  items,
}:{ items:{ label:string; value:number; color:"blue"|"green"|"amber"|"slate"|"red" }[] }){
  const sum = Math.max(1, items.reduce((a,b)=>a+b.value,0));
  const colorMap:any = {
    blue: "rgba(var(--ef-blue)/.85)",
    green:"rgba(var(--ef-green)/.85)",
    amber:"rgba(var(--ef-amber)/.85)",
    slate:"rgba(var(--ef-slate)/.85)",
    red:"rgba(var(--ef-red)/.85)",
  };

  return (
    <div className="ef-subtle p-4">
      <div className="text-sm font-semibold">Workload mix</div>
      <div className="mt-3 h-3 rounded-full overflow-hidden border border-white/10 bg-black/15 flex">
        {items.map((x,i)=>(
          <div key={i} style={{ width:`${(x.value/sum)*100}%`, background: colorMap[x.color] }} />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {items.map((x,i)=>(
          <div key={i} className="ef-pill" style={{ padding:"6px 10px" }}>
            <span className="ef-dot" style={{ background: colorMap[x.color], boxShadow:"none", border:"1px solid rgba(255,255,255,.18)" }} />
            <span className="opacity-80">{x.label}</span>
            <span className="font-semibold ml-1">{Math.round((x.value/sum)*100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EFSparkBars({ values }:{ values:number[] }){
  const max = Math.max(...values, 1);
  return (
    <div className="ef-subtle p-4">
      <div className="text-sm font-semibold">Queue trend</div>
      <div className="mt-3 flex items-end gap-1 h-16">
        {values.map((v,i)=>(
          <div key={i}
            className="rounded-md"
            style={{
              width: "10px",
              height: `${(v/max)*100}%`,
              background: "linear-gradient(180deg, rgba(var(--ef-blue)/.85), rgba(var(--ef-green)/.65))",
              boxShadow: "0 10px 30px rgba(0,0,0,.25)"
            }}
            title={String(v)}
          />
        ))}
      </div>
      <div className="mt-2 text-xs opacity-75">Prototype spark bars (visual cue only)</div>
    </div>
  );
}
