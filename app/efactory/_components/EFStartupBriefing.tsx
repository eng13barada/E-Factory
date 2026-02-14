"use client";
import React, { useMemo, useState } from "react";
import EFModal from "./EFModal";

type Task = {
  id: string;
  title: string;
  desc: string;
  durationH: number;
  priority: "P1"|"P2"|"P3";
  closeInDays: number;
  reminderH: number;
};

const DEFAULT_TASKS: Task[] = [
  { id:"t1", title:"Confirm tenant + factory data", desc:"Lock the tenant and create your main factory ID.", durationH:1.0, priority:"P1", closeInDays:1, reminderH:3 },
  { id:"t2", title:"Create core departments", desc:"Create the 12 departments to unlock the workflows.", durationH:1.5, priority:"P1", closeInDays:2, reminderH:6 },
  { id:"t3", title:"Define roles & permissions", desc:"Set admin/client boundaries + department permissions.", durationH:2.0, priority:"P1", closeInDays:2, reminderH:8 },
  { id:"t4", title:"Create admin user + assign roles", desc:"Create the first accountable user (no shared accounts).", durationH:1.0, priority:"P2", closeInDays:3, reminderH:8 },
  { id:"t5", title:"Client onboarding (first request)", desc:"Create the first request and verify approvals routing.", durationH:1.0, priority:"P2", closeInDays:3, reminderH:12 },
  { id:"t6", title:"Site visit scheduling (if needed)", desc:"If the workflow needs a site visit, schedule and log it.", durationH:2.0, priority:"P3", closeInDays:5, reminderH:24 },
];

export default function EFStartupBriefing(){
  const [open, setOpen] = useState(false);
  const [postpones, setPostpones] = useState<Record<string, number>>({});
  const [postponeDays, setPostponeDays] = useState<Record<string, number>>({});

  const total = useMemo(()=> DEFAULT_TASKS.reduce((a,t)=>a+t.durationH,0),[]);
  const mix = useMemo(()=> ([
    { label:"Communications", v:32, key:"blue" },
    { label:"Documents", v:28, key:"amber" },
    { label:"Site visit", v:18, key:"green" },
    { label:"Review", v:14, key:"gray" },
    { label:"Decisions", v:8, key:"red" },
  ]),[]);

  function postpone(taskId:string, days:number){
    setPostponeDays(p=>({ ...p, [taskId]: days }));
    setPostpones(p=>({ ...p, [taskId]: (p[taskId]||0) + (days>0 ? 1 : 0) }));
  }

  function openPdfPrototype(){
    const html = `
      <html><head><title>E-Factory Plan (prototype)</title>
      <style>
        body{ font-family: Arial; padding:24px; }
        h1{ margin:0 0 10px 0; }
        .muted{ color:#666; font-size:12px; }
        .card{ border:1px solid #ddd; border-radius:10px; padding:12px; margin:10px 0; }
        .row{ display:flex; justify-content:space-between; gap:12px; }
        .tag{ font-size:12px; padding:2px 8px; border-radius:999px; border:1px solid #ddd; }
      </style>
      </head><body>
        <h1>Startup Briefing  Execution Plan</h1>
        <div class="muted">Generated automatically (prototype). Includes owner + workflow details later via policies.</div>
        ${DEFAULT_TASKS.map(t=>`
          <div class="card">
            <div class="row">
              <b>${t.title}</b>
              <span class="tag">${t.priority}</span>
            </div>
            <div class="muted">${t.desc}</div>
            <div class="muted">Duration: ${t.durationH}h  Close in: ${t.closeInDays}d  Reminder: ${t.reminderH}h</div>
          </div>
        `).join("")}
        <script>window.onload=()=>window.print()</script>
      </body></html>
    `;
    const w = window.open("", "_blank");
    if(!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
  }

  return (
    <>
      <div className="ef-card ef-pad">
        <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:12}}>
          <div>
            <b style={{fontSize:16}}>Startup Briefing</b>
            <div className="ef-miniNote">Suggested plan: {DEFAULT_TASKS.length} tasks total {total.toFixed(1)} hours.</div>
          </div>
          <div className="ef-row">
            <button className="ef-btn primary" onClick={()=>setOpen(true)}>Expand</button>
          </div>
        </div>

        {/* mini workload mix bar */}
        <div className="ef-card2" style={{marginTop:12, padding:12}}>
          <div className="ef-miniNote" style={{marginBottom:8}}>Workload mix (prototype)</div>
          <div style={{display:"flex", height:10, borderRadius:999, overflow:"hidden", background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.10)"}}>
            {mix.map((m,i)=>(
              <div key={i} style={{
                width: `${m.v}%`,
                background:
                  m.key==="green" ? "rgba(34,197,94,.85)" :
                  m.key==="blue" ? "rgba(59,130,246,.85)" :
                  m.key==="amber" ? "rgba(245,158,11,.85)" :
                  m.key==="gray" ? "rgba(148,163,184,.75)" : "rgba(239,68,68,.85)"
              }} />
            ))}
          </div>
        </div>
      </div>

      <EFModal open={open} title="Startup Briefing  Interactive Plan (prototype)" onClose={()=>setOpen(false)}>
        <div className="ef-grid2">
          <div className="ef-card ef-pad">
            <b>Tasks (edit)</b>
            <div className="ef-miniNote">You can postpone a task. The system will warn about postponement risk.</div>
            <div className="ef-sep"></div>

            <div style={{display:"flex", flexDirection:"column", gap:10}}>
              {DEFAULT_TASKS.map((t,idx)=>(
                <div key={t.id} className="ef-card2" style={{padding:12}}>
                  <div style={{display:"flex", justifyContent:"space-between", gap:10}}>
                    <div>
                      <b>{idx+1}. {t.title}</b>
                      <div className="ef-miniNote">{t.desc}</div>
                      <div className="ef-miniNote">Duration: {t.durationH}h  Priority: {t.priority}  Close in: {t.closeInDays}d  Reminder: {t.reminderH}h</div>
                    </div>
                    <div style={{minWidth:240, display:"flex", flexDirection:"column", gap:8, alignItems:"flex-end"}}>
                      <select className="ef-select" value={postponeDays[t.id]||0} onChange={(e)=>postpone(t.id, Number(e.target.value))}>
                        <option value={0}>No postpone</option>
                        <option value={1}>Postpone 1 day</option>
                        <option value={2}>Postpone 2 days</option>
                        <option value={3}>Postpone 3 days</option>
                        <option value={5}>Postpone 5 days</option>
                      </select>
                      <div className="ef-pill" style={{cursor:"default"}}>
                        <span className="k">Postpones</span>
                        <span className="v">{postpones[t.id]||0}</span>
                      </div>
                    </div>
                  </div>

                  {(postponeDays[t.id]||0) > 0 && (
                    <div className="ef-miniNote" style={{marginTop:10, color:"rgba(245,158,11,.95)"}}>
                       Postponed. Risk: workflow debt accumulates. Repeated postponement increases delivery uncertainty.
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="ef-sep"></div>
            <div className="ef-row" style={{justifyContent:"flex-end"}}>
              <button className="ef-btn" onClick={openPdfPrototype}>Export PDF (prototype)</button>
              <button className="ef-btn primary" onClick={()=>setOpen(false)}>Close</button>
            </div>
          </div>

          <div className="ef-card ef-pad">
            <b>Workload nature (mental / physical)</b>
            <div className="ef-miniNote">Shows effort distribution across the suggested plan.</div>

            <div className="ef-sep"></div>

            <div className="ef-card2" style={{padding:12}}>
              {mix.map((m,i)=>(
                <div key={i} style={{display:"flex", alignItems:"center", justifyContent:"space-between", margin:"8px 0"}}>
                  <div className="ef-row">
                    <span style={{
                      width:10, height:10, borderRadius:999,
                      background:
                        m.key==="green" ? "rgba(34,197,94,.95)" :
                        m.key==="blue" ? "rgba(59,130,246,.95)" :
                        m.key==="amber" ? "rgba(245,158,11,.95)" :
                        m.key==="gray" ? "rgba(148,163,184,.85)" : "rgba(239,68,68,.95)"
                    }} />
                    <b style={{fontSize:13}}>{m.label}</b>
                  </div>
                  <div className="ef-miniNote">{m.v}%</div>
                </div>
              ))}
            </div>

            <div className="ef-sep"></div>
            <b>Notes</b>
            <div className="ef-miniNote">
              This is a prototype visualization. Later it becomes a real dashboard from Requests/Approvals/Docs/Tasks/KPI.
            </div>
          </div>
        </div>
      </EFModal>
    </>
  );
}