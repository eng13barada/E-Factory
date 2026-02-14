"use client";
import React, { useEffect, useMemo, useState } from "react";
import EFIcon from "./EFIcons";
import EFModal from "./EFModal";
import { deptById, EF_DEPARTMENTS } from "../_lib/departments";
import { seedIfEmpty, getAll, createRequest, decideRequest, addReading, addLog } from "../_lib/efStore";
import EFChartsMini from "./EFChartsMini";

type Tab = "readings" | "logs" | "requests" | "approvals" | "docs" | "tasks" | "kpi";

export default function EFDepartmentConsole({deptId}:{deptId:string}){
  const dept = deptById(deptId);

  const [tab, setTab] = useState<Tab>("readings");
  const [tick, setTick] = useState(0);

  const [reqOpen, setReqOpen] = useState(false);
  const [newTo, setNewTo] = useState("quality");
  const [newTitle, setNewTitle] = useState("");
  const [newPrio, setNewPrio] = useState<"low"|"med"|"high">("med");

  const [decideOpen, setDecideOpen] = useState(false);
  const [decideId, setDecideId] = useState<string | null>(null);
  const [decideNote, setDecideNote] = useState("");

  useEffect(()=>{
    seedIfEmpty();
    setTick(x=>x+1);
  },[]);

  const S = useMemo(()=> getAll(), [tick]);

  const myReadings = useMemo(()=> S.readings.filter(r=>r.deptId===deptId).slice(0,12), [S, deptId]);
  const myLogs = useMemo(()=> S.logs.filter(l=>l.deptId===deptId).slice(0,18), [S, deptId]);
  const myReqOut = useMemo(()=> S.requests.filter(r=>r.fromDept===deptId).slice(0,18), [S, deptId]);
  const myReqIn = useMemo(()=> S.requests.filter(r=>r.toDept===deptId).slice(0,18), [S, deptId]);
  const myApprovals = useMemo(()=> S.requests.filter(r=>r.toDept===deptId && r.status==="open").slice(0,18), [S, deptId]);
  const myDocs = useMemo(()=> S.docs.filter(d=>d.deptId===deptId).slice(0,18), [S, deptId]);
  const myTasks = useMemo(()=> S.tasks.filter(t=>t.assignedDept===deptId).slice(0,18), [S, deptId]);
  const myKpi = useMemo(()=> S.kpis.filter(k=>k.deptId===deptId).slice(0,18), [S, deptId]);

  if (!dept) {
    return (
      <div className="ef-glass ef-pad">
        <div className="ef-title-lg">Department not found</div>
        <div className="ef-muted">Unknown department id: {deptId}</div>
      </div>
    );
  }

  function refresh(){
    setTick(x=>x+1);
  }

  function onCreateReq(){
    if (!newTitle.trim()) return;
    createRequest({ fromDept: deptId, toDept: newTo, title: newTitle.trim(), priority: newPrio });
    setNewTitle("");
    setReqOpen(false);
    refresh();
  }

  function openDecision(rid: string){
    setDecideId(rid);
    setDecideNote("");
    setDecideOpen(true);
  }

  function approve(decision:"approved"|"rejected"){
    if (!decideId) return;
    decideRequest({
      requestId: decideId,
      deptId,
      decision,
      decidedBy: dept.name + " Approver",
      note: decideNote.trim() || undefined
    });
    setDecideOpen(false);
    setDecideId(null);
    refresh();
  }

  function addQuickReading(){
    addReading(deptId, "Manual reading", Math.round((Math.random()*100)*10)/10, "");
    refresh();
  }

  function addQuickLog(){
    addLog(deptId, "info", "Manual note added (prototype).");
    refresh();
  }

  const tabs: {k:Tab; label:string; ico:any}[] = [
    {k:"readings", label:"Readings", ico:"chart"},
    {k:"logs", label:"Logs", ico:"link"},
    {k:"requests", label:"Requests", ico:"request"},
    {k:"approvals", label:"Approvals", ico:"approve"},
    {k:"docs", label:"Docs", ico:"doc"},
    {k:"tasks", label:"Tasks", ico:"task"},
    {k:"kpi", label:"KPI", ico:"chart"},
  ];

  return (
    <div className="ef-dept">
      <div className="ef-glass ef-pad">
        <div className="ef-row ef-between ef-center">
          <div>
            <div className="ef-title-lg">{dept.name}</div>
            <div className="ef-muted">{dept.short}</div>
          </div>
          <div className="ef-row ef-gap">
            <button className="ef-btn" onClick={()=>setReqOpen(true)} title="Create cross-department request">
              <span className="ef-btn-ico"><EFIcon name="request" size={16} /></span>
              New Request
            </button>
            <button className="ef-btn" onClick={addQuickReading} title="Add a mock reading">
              <span className="ef-btn-ico"><EFIcon name="chart" size={16} /></span>
              Add Reading
            </button>
            <button className="ef-btn" onClick={addQuickLog} title="Add a manual log note">
              <span className="ef-btn-ico"><EFIcon name="link" size={16} /></span>
              Add Log
            </button>
          </div>
        </div>

        <div className="ef-divider" />

        <div className="ef-tabs">
          {tabs.map(t => (
            <button key={t.k} className={"ef-tab " + (tab===t.k ? "is-on":"")} onClick={()=>setTab(t.k)}>
              <EFIcon name={t.ico} size={15} />
              <span>{t.label}</span>
              {t.k==="approvals" && myApprovals.length>0 && <span className="ef-tab-badge">{myApprovals.length}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="ef-dept-grid">
        <EFChartsMini kpis={S.kpis} deptId={deptId} />

        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Cross-Department Link</div>
          <div className="ef-muted ef-mt-sm">
            This console reads/writes shared entities (Requests/Approvals/Docs/Tasks/KPI) so every action becomes traceable across departments.
          </div>
          <div className="ef-divider" />
          <div className="ef-mini">
            <div><b>Incoming requests:</b> {myReqIn.length}</div>
            <div><b>Outgoing requests:</b> {myReqOut.length}</div>
            <div><b>Open approvals:</b> {myApprovals.length}</div>
            <div><b>Open tasks:</b> {myTasks.filter(t=>t.status==="open").length}</div>
          </div>
        </div>
      </div>

      <div className="ef-glass ef-pad">
        {tab==="readings" && (
          <>
            <div className="ef-title-sm">Readings (latest)</div>
            <div className="ef-muted">Mock readings + manual additions. Later bound to real sensors/forms.</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>Metric</div><div>Value</div><div>Time</div>
              </div>
              {myReadings.map(r=>(
                <div key={r.id} className="ef-tr">
                  <div>{r.metric}</div>
                  <div><b>{r.value}{r.unit}</b></div>
                  <div className="ef-muted">{new Date(r.at).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="logs" && (
          <>
            <div className="ef-title-sm">Logs</div>
            <div className="ef-muted">Operational traceability inside the department.</div>
            <div className="ef-loglist ef-mt">
              {myLogs.map(l=>(
                <div key={l.id} className={"ef-log ef-" + l.level}>
                  <div className="ef-logmsg">{l.message}</div>
                  <div className="ef-muted">{new Date(l.at).toLocaleString()} {l.requestId ? ` req:${l.requestId.slice(0,8)}` : ""}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="requests" && (
          <>
            <div className="ef-row ef-between ef-center">
              <div>
                <div className="ef-title-sm">Requests</div>
                <div className="ef-muted">Outgoing + Incoming (shared entity).</div>
              </div>
              <button className="ef-btn ef-btn-primary" onClick={()=>setReqOpen(true)}>
                <span className="ef-btn-ico"><EFIcon name="request" size={16} /></span>
                New Request
              </button>
            </div>

            <div className="ef-divider" />

            <div className="ef-title-sm">Incoming</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>From</div><div>Title</div><div>Status</div><div>Priority</div>
              </div>
              {myReqIn.map(r=>(
                <div key={r.id} className="ef-tr">
                  <div>{r.fromDept}</div>
                  <div>{r.title}</div>
                  <div><span className={"ef-pill ef-pill-" + r.status}>{r.status}</span></div>
                  <div>{r.priority}</div>
                </div>
              ))}
            </div>

            <div className="ef-title-sm ef-mt">Outgoing</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>To</div><div>Title</div><div>Status</div><div>Priority</div>
              </div>
              {myReqOut.map(r=>(
                <div key={r.id} className="ef-tr">
                  <div>{r.toDept}</div>
                  <div>{r.title}</div>
                  <div><span className={"ef-pill ef-pill-" + r.status}>{r.status}</span></div>
                  <div>{r.priority}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="approvals" && (
          <>
            <div className="ef-title-sm">Approvals (open)</div>
            <div className="ef-muted">Prototype rule: the target department decides. Approve triggers AutoDoc + closes related task + logs + KPI bump.</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>From</div><div>Title</div><div>Priority</div><div>Action</div>
              </div>
              {myApprovals.map(r=>(
                <div key={r.id} className="ef-tr">
                  <div>{r.fromDept}</div>
                  <div>{r.title}</div>
                  <div>{r.priority}</div>
                  <div>
                    <button className="ef-btn" onClick={()=>openDecision(r.id)}>Decide</button>
                  </div>
                </div>
              ))}
              {!myApprovals.length && <div className="ef-muted ef-mt-sm">No pending approvals.</div>}
            </div>
          </>
        )}

        {tab==="docs" && (
          <>
            <div className="ef-title-sm">Docs</div>
            <div className="ef-muted">Mock document registry (AutoDoc appears after approvals).</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>Title</div><div>Kind</div><div>Time</div>
              </div>
              {myDocs.map(d=>(
                <div key={d.id} className="ef-tr">
                  <div>{d.title}</div>
                  <div>{d.kind}</div>
                  <div className="ef-muted">{new Date(d.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="tasks" && (
          <>
            <div className="ef-title-sm">Tasks</div>
            <div className="ef-muted">Tasks are spawned from requests. Approving can auto-close task (prototype).</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>Title</div><div>Status</div><div>Created</div>
              </div>
              {myTasks.map(t=>(
                <div key={t.id} className="ef-tr">
                  <div>{t.title}</div>
                  <div><span className={"ef-pill ef-pill-" + t.status}>{t.status}</span></div>
                  <div className="ef-muted">{new Date(t.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="kpi" && (
          <>
            <div className="ef-title-sm">KPI</div>
            <div className="ef-muted">Mock KPIs (weekly). Approvals can bump counters.</div>
            <div className="ef-table ef-mt">
              <div className="ef-tr ef-th">
                <div>Key</div><div>Value</div><div>Period</div><div>Updated</div>
              </div>
              {myKpi.map(k=>(
                <div key={k.id} className="ef-tr">
                  <div>{k.key}</div>
                  <div><b>{k.value}</b></div>
                  <div>{k.period}</div>
                  <div className="ef-muted">{new Date(k.updatedAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <EFModal open={reqOpen} title="Create Request" onClose={()=>setReqOpen(false)} wide>
        <div className="ef-glass ef-pad">
          <div className="ef-muted">Create a cross-department request. It will spawn a task + logs automatically.</div>

          <div className="ef-form ef-mt">
            <label className="ef-label">To Department</label>
            <select className="ef-input" value={newTo} onChange={(e)=>setNewTo(e.target.value)}>
              {EF_DEPARTMENTS.filter(x=>x.id!==deptId).map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <label className="ef-label ef-mt">Title</label>
            <input className="ef-input" value={newTitle} onChange={(e)=>setNewTitle(e.target.value)} placeholder="e.g. Approve ITP for batch A" />

            <label className="ef-label ef-mt">Priority</label>
            <select className="ef-input" value={newPrio} onChange={(e)=>setNewPrio(e.target.value as any)}>
              <option value="low">low</option>
              <option value="med">med</option>
              <option value="high">high</option>
            </select>

            <div className="ef-row ef-between ef-center ef-mt">
              <div className="ef-muted">From: <b>{deptId}</b></div>
              <button className="ef-btn ef-btn-primary" onClick={onCreateReq}>Create</button>
            </div>
          </div>
        </div>
      </EFModal>

      <EFModal open={decideOpen} title="Decide Approval" onClose={()=>setDecideOpen(false)} wide>
        <div className="ef-glass ef-pad">
          <div className="ef-muted">Approve will auto-issue AutoDoc + close a related task + write logs + bump KPI (prototype).</div>

          <label className="ef-label ef-mt">Note (optional)</label>
          <input className="ef-input" value={decideNote} onChange={(e)=>setDecideNote(e.target.value)} placeholder="Short reason..." />

          <div className="ef-row ef-gap ef-mt">
            <button className="ef-btn ef-btn-primary" onClick={()=>approve("approved")}>Approve</button>
            <button className="ef-btn" onClick={()=>approve("rejected")}>Reject</button>
          </div>
        </div>
      </EFModal>
    </div>
  );
}