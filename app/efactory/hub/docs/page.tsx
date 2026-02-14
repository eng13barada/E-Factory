"use client";
import React, { useMemo, useState } from "react";
import EFEntityTable, { Badge, DeptLink } from "../../_components/EFEntityTable";
import EFDeptQuickLinks from "../../_components/EFDeptQuickLinks";
import { getDocs } from "../../_lib/mockdb";
import Link from "next/link";

export default function HubDocs(){
  const [state, setState] = useState<"all"|"draft"|"issued">("all");
  const rows = useMemo(()=>{
    const all = getDocs();
    return state==="all" ? all : all.filter(d=>d.state===state);
  },[state]);

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Docs</div>
      <div className="ef-sub">Documents across departments  linked to requests where available.</div>

      <div className="ef-row" style={{marginTop:14, justifyContent:"space-between"}}>
        <div className="ef-row">
          <select className="ef-select" value={state} onChange={e=>setState(e.target.value as any)}>
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="issued">Issued</option>
          </select>
        </div>
        <Link className="ef-btn blue" href="/efactory/hub">Back to Hub</Link>
      </div>

      <div style={{marginTop:14}}>
        <EFEntityTable
          title="Docs library"
          columns={["Doc","Title","Dept","Type","State","Request","Updated"]}
          rows={
            <>
              {rows.map(d=>(
                <tr key={d.id}>
                  <td><b>{d.id}</b></td>
                  <td>{d.title}</td>
                  <td><DeptLink id={d.dept} /></td>
                  <td className="muted">{d.type}</td>
                  <td>{d.state==="issued" ? <Badge kind="ok">Issued</Badge> : <Badge kind="warn">Draft</Badge>}</td>
                  <td className="muted">{d.relatedRequestId || "-"}</td>
                  <td className="muted">{new Date(d.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </>
          }
        />
      </div>

      <div style={{marginTop:14}}>
        <EFDeptQuickLinks />
      </div>
    </div>
  );
}