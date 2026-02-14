"use client";
import React, { useMemo, useState } from "react";
import EFEntityTable, { Badge, DeptLink } from "../../_components/EFEntityTable";
import EFDeptQuickLinks from "../../_components/EFDeptQuickLinks";
import { getApprovals } from "../../_lib/mockdb";
import Link from "next/link";

export default function HubApprovals(){
  const [onlyPending, setOnlyPending] = useState(true);
  const rows = useMemo(()=>{
    const all = getApprovals();
    return onlyPending ? all.filter(a=>a.finalState==="pending") : all;
  },[onlyPending]);

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Approvals</div>
      <div className="ef-sub">Approval chains  each approval is tied to a request.</div>

      <div className="ef-row" style={{marginTop:14, justifyContent:"space-between"}}>
        <div className="ef-row">
          <label className="ef-pill" style={{cursor:"pointer"}}>
            <span className="k">Filter</span>
            <span className="v">
              <input type="checkbox" checked={onlyPending} onChange={()=>setOnlyPending(!onlyPending)} /> Pending only
            </span>
          </label>
        </div>
        <Link className="ef-btn blue" href="/efactory/hub">Back to Hub</Link>
      </div>

      <div style={{marginTop:14}}>
        <EFEntityTable
          title="Approvals stream"
          columns={["Approval","Request","Chain (dept/role/state)","Final","Updated"]}
          rows={
            <>
              {rows.map(a=>(
                <tr key={a.id}>
                  <td><b>{a.id}</b></td>
                  <td className="muted">{a.requestId}</td>
                  <td>
                    <div className="ef-row" style={{flexWrap:"wrap"}}>
                      {a.chain.map(s=>(
                        <span key={s.step} className="ef-pill" style={{cursor:"default", padding:"6px 10px"}}>
                          <span className="k">{s.step}</span>
                          <span className="v">
                            {s.state==="approved" ? "" : s.state==="rejected" ? "" : ""} {s.role}  <DeptLink id={s.dept} />
                          </span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    {a.finalState==="approved" ? <Badge kind="ok">Approved</Badge>
                    : a.finalState==="rejected" ? <Badge kind="bad">Rejected</Badge>
                    : <Badge kind="warn">Pending</Badge>}
                  </td>
                  <td className="muted">{new Date(a.updatedAt).toLocaleString()}</td>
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