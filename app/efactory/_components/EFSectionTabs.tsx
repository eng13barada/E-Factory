"use client";

import React from "react";

export type EFTab = { key:string; label:string; badge?:number };

export default function EFSectionTabs({
  tabs,
  active,
  onChange,
}:{
  tabs:EFTab[];
  active:string;
  onChange:(k:string)=>void;
}){
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tabs.map(t=>{
        const is = t.key===active;
        return (
          <button
            key={t.key}
            className={[
              "ef-clickable rounded-xl px-3 py-2 text-xs whitespace-nowrap",
              "border border-white/10",
              is ? "bg-white/12 border-white/20 opacity-100" : "bg-black/10 dark:bg-white/5 opacity-80 hover:opacity-100",
            ].join(" ")}
            onClick={()=>onChange(t.key)}
            title={t.label}
          >
            <span className="font-semibold">{t.label}</span>
            {typeof t.badge==="number" ? (
              <span className="ml-2 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] border border-white/10 bg-black/10">
                {t.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
