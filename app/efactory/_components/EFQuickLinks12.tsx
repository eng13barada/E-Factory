"use client";
import React from "react";
import Link from "next/link";
import EFIcon from "./EFIcons";
import { EF_DEPARTMENTS } from "../_lib/departments";

export default function EFQuickLinks12({title="Departments  Quick Links"}:{title?:string}){
  return (
    <div className="ef-glass ef-pad">
      <div className="ef-row ef-between ef-center">
        <div>
          <div className="ef-title-sm">{title}</div>
          <div className="ef-muted">Open any department console (Readings/Logs/Requests/Approvals/Docs/Tasks/KPI).</div>
        </div>
        <div className="ef-badge ef-badge-blue"><span style={{marginRight:8}}><EFIcon name="grid" size={16} /></span>12</div>
      </div>

      <div className="ef-ql-grid ef-mt">
        {EF_DEPARTMENTS.map(d => (
          <Link key={d.id} href={`/efactory/departments/${d.id}`} className="ef-ql ef-hover" title={d.short}>
            <div className="ef-ql-top">
              <div className={"ef-dot " + (d.colorHint==="green"?"dot-green":d.colorHint==="blue"?"dot-blue":d.colorHint==="amber"?"dot-amber":"dot-neutral")} />
              <div className="ef-ql-title">{d.name}</div>
              <div className="ef-ql-ico"><EFIcon name="chevRight" size={16} /></div>
            </div>
            <div className="ef-muted">{d.short}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}