"use client";

import React from "react";

export default function EFDataTable<T extends Record<string, any>>({
  columns,
  rows,
  empty = "No data",
}:{
  columns:{ key:string; label:string; render?:(row:T)=>React.ReactNode }[];
  rows:T[];
  empty?:string;
}){
  if(!rows.length){
    return <div className="text-sm opacity-70">{empty}</div>;
  }

  return (
    <div className="overflow-auto rounded-2xl border border-white/10">
      <table className="w-full text-sm">
        <thead className="bg-black/15">
          <tr>
            {columns.map(c=>(
              <th key={c.key} className="text-left px-4 py-3 text-xs opacity-70 font-semibold whitespace-nowrap">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r,idx)=>(
            <tr key={idx} className="border-t border-white/10 hover:bg-white/5">
              {columns.map(c=>(
                <td key={c.key} className="px-4 py-3 align-top">
                  {c.render ? c.render(r as any) : String((r as any)[c.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
