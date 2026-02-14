"use client";
import React, { useMemo, useState } from "react";
import EFEntityTable, { Badge, DeptLink } from "../../_components/EFEntityTable";
import EFDeptQuickLinks from "../../_components/EFDeptQuickLinks";
import { getRequests, labelReqStatus } from "../../_lib/mockdb";
import Link from "next/link";

export default function HubRequests(){
  const [q, setQ] = useState("");
  const rows = useMemo(()=>{
    return getRequests().filter(r=>{
      const s = (r.id+" "+r.title+" "+r.fromDept+" "+r.toDept).toLowerCase();
      return s.includes(q.toLowerCase());
    });
  },[q]);

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Requests</div>
      <div className="ef-sub">Shared request stream across departments  mock data.</div>

      <div className="ef-row" style={{marginTop:14}}>
        <input className="ef-input" placeholder="Search by id/title/dept..." value={q} onChange={e=>setQ(e.target.value)} />
        <Link className="ef-btn blue" href="/efactory/hub">Back to Hub</Link>
      </div>

      <div style={{marginTop:14}}>
        <EFEntityTable
          title="Requests stream"
          note="Click departments to drill into their console."
          columns={["ID","Title","From","To","Priority","Status","Refs"]}
          rows={
            <>
              {rows.map(r=>(
                <tr key={r.id}>
                  <td><b>{r.id}</b></td>
                  <td>{r.title}</td>
                  <td><DeptLink id={r.fromDept} /></td>
                  <td><DeptLink id={r.toDept} /></td>
                  <td>
                    {r.priority==="high" ? <Badge kind="warn">High</Badge> : r.priority==="med" ? <Badge kind="muted">Med</Badge> : <Badge kind="muted">Low</Badge>}
                  </td>
                  <td>
                    {r.status==="approved" ? <Badge kind="ok">{labelReqStatus(r.status)}</Badge>
                    : r.status==="submitted" ? <Badge kind="warn">{labelReqStatus(r.status)}</Badge>
                    : r.status==="rejected" ? <Badge kind="bad">{labelReqStatus(r.status)}</Badge>
                    : <Badge kind="muted">{labelReqStatus(r.status)}</Badge>}
                  </td>
                  <td className="muted">
                    Docs:{r.refs?.docIds?.length||0}  Tasks:{r.refs?.taskIds?.length||0}  KPI:{r.refs?.kpiIds?.length||0}
                  </td>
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