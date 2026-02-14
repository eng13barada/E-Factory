"use client";
import React, { useMemo, useState } from "react";
import EFEntityTable, { Badge, DeptLink } from "../../_components/EFEntityTable";
import EFDeptQuickLinks from "../../_components/EFDeptQuickLinks";
import { getKpis } from "../../_lib/mockdb";
import Link from "next/link";

export default function HubKpi(){
  const [period, setPeriod] = useState<"WTD"|"MTD">("MTD");
  const rows = useMemo(()=>getKpis().filter(k=>k.period===period),[period]);

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">KPI</div>
      <div className="ef-sub">Snapshot metrics by department (mock).</div>

      <div className="ef-row" style={{marginTop:14, justifyContent:"space-between"}}>
        <div className="ef-row">
          <select className="ef-select" value={period} onChange={e=>setPeriod(e.target.value as any)}>
            <option value="WTD">WTD</option>
            <option value="MTD">MTD</option>
          </select>
        </div>
        <Link className="ef-btn blue" href="/efactory/hub">Back to Hub</Link>
      </div>

      <div style={{marginTop:14}}>
        <EFEntityTable
          title={`KPIs (${period})`}
          columns={["KPI","Dept","Metric","Value","Trend"]}
          rows={
            <>
              {rows.map(k=>(
                <tr key={k.id}>
                  <td><b>{k.id}</b></td>
                  <td><DeptLink id={k.dept} /></td>
                  <td>{k.metric}</td>
                  <td className="muted">{k.value} {k.unit}</td>
                  <td>
                    {k.trend==="up" ? <Badge kind="ok">Up</Badge> : k.trend==="down" ? <Badge kind="warn">Down</Badge> : <Badge kind="muted">Flat</Badge>}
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