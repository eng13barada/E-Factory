"use client";
import React from "react";
import Link from "next/link";
import { deptName } from "../_lib/departments.catalog";

export function Badge({ kind, children }:{ kind:"ok"|"warn"|"muted"|"bad"; children: React.ReactNode }){
  const cls = kind==="ok" ? "ef-badge ok" : kind==="warn" ? "ef-badge warn" : "ef-badge";
  return <span className={cls} style={kind==="bad" ? {borderColor:"rgba(239,68,68,.45)", boxShadow:"0 0 0 6px rgba(239,68,68,.10)"}:{} }>{children}</span>;
}

export function DeptLink({ id }:{ id:string }){
  return (
    <Link className="ef-pill" href={`/efactory/departments/${id}`} style={{padding:"6px 10px"}}>
      <span className="k">Dept</span><span className="v">{deptName(id)}</span>
    </Link>
  );
}

export default function EFEntityTable({
  title, note, columns, rows,
}:{ title:string; note?:string; columns: string[]; rows: React.ReactNode }){
  return (
    <div className="ef-card ef-pad">
      <b>{title}</b>
      {note && <div className="ef-miniNote">{note}</div>}
      <table className="ef-table" style={{marginTop:12}}>
        <thead>
          <tr>{columns.map(c=><th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}