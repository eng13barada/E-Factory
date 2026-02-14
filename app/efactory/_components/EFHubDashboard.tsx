"use client";





import React, { useMemo, useState } from "react";


import Link from "next/link";





import { EF_DEPARTMENTS, type EFDepartmentId } from "../_lib/registry";


import { loadDb, createRequest, decideRequest, setTaskStatus } from "../_lib/mockdb";


import type { EFRequest } from "../_lib/shared";





import EFDeptQuickLinks from "./EFDeptQuickLinks";


import styles from "./EFHubDashboard.module.css";





function fmt(ts: number) {


  const d = new Date(ts);


  return d.toLocaleString();


}





function pct(value: number, target: number) {


  if (!target || target <= 0) return 0;


  return Math.max(0, Math.min(120, Math.round((value / target) * 100)));


}





function Pill({ children }: { children: React.ReactNode }) {


  return <span className={styles.pill}>{children}</span>;


}





function SeverityDot({ p }: { p: "P1" | "P2" | "P3" }) {


  return <span className={`${styles.dot} ${styles["dot_" + p]}`} aria-hidden="true" />;


}





function DeptName({ id }: { id: string }) {


  const d = EF_DEPARTMENTS.find(x => x.id === id);


  return <>{d ? d.name : id}</>;


}





export default function EFHubDashboard(props: { tenantId?: string; factoryId?: string }) {


  const tenantId = props.tenantId ?? "riyadhstone";


  const factoryId = props.factoryId ?? "riyadhstone-hq";





  const [tick, setTick] = useState(0);


  const [deptFilter, setDeptFilter] = useState<EFDepartmentId | "all">("all");





  // Request creator


  const [title, setTitle] = useState("");


  const [fromDept, setFromDept] = useState<EFDepartmentId>("production");


  const [toDept, setToDept] = useState<EFDepartmentId>("quality");


  const [type, setType] = useState<EFRequest["type"]>("approval");


  const [priority, setPriority] = useState<EFRequest["priority"]>("P2");


  const [dueDays, setDueDays] = useState(2);





  const refresh = () => setTick(x => x + 1);





  const db = useMemo(() => loadDb(tenantId, factoryId), [tenantId, factoryId, tick]);





  const scoped = useMemo(() => {


    const matchDept = (r: { fromDept: string; toDept: string }) => {


      if (deptFilter === "all") return true;


      return r.fromDept === deptFilter || r.toDept === deptFilter;


    };





    const reqs = db.requests.filter(matchDept);


    const pendingApprovals = reqs.filter(r => r.status === "submitted");


    const tasks = db.tasks.filter(t => deptFilter === "all" ? true : t.dept === deptFilter);


    const docs = db.docs.filter(d => deptFilter === "all" ? true : d.dept === deptFilter);


    const logs = db.logs.filter(l => deptFilter === "all" ? true : l.dept === deptFilter);


    const kpis = db.kpis.filter(k => deptFilter === "all" ? true : k.dept === deptFilter);


    const readings = db.readings.filter(r => deptFilter === "all" ? true : r.dept === deptFilter);





    return { reqs, pendingApprovals, tasks, docs, logs, kpis, readings };


  }, [db, deptFilter]);





  const counters = useMemo(() => {


    const allReqs = db.requests;


    const submitted = allReqs.filter(r => r.status === "submitted").length;


    const approved = allReqs.filter(r => r.status === "approved").length;


    const rejected = allReqs.filter(r => r.status === "rejected").length;


    const openTasks = db.tasks.filter(t => t.status !== "done").length;


    const docs = db.docs.length;





    return { submitted, approved, rejected, openTasks, docs };


  }, [db]);





  const deptLoad = useMemo(() => {


    // mini queue depth per dept using pending approvals + open tasks


    const rows = EF_DEPARTMENTS.map(d => {


      const pending = db.requests.filter(r => r.toDept === d.id && r.status === "submitted").length;


      const open = db.tasks.filter(t => t.dept === d.id && t.status !== "done").length;


      const score = pending * 2 + open;


      return { id: d.id, name: d.name, pending, open, score };


    }).sort((a,b)=>b.score - a.score);





    const max = Math.max(1, ...rows.map(r => r.score));


    return { rows, max };


  }, [db]);





  return (


    <div className={styles.shell}>


      <div className={styles.topBar}>


        <div>


          <div className={styles.h1}>Operations Hub</div>


          <div className={styles.muted}>


            Unified inbox across departments  Requests / Approvals / Docs / Tasks / KPI (Mock DB).


          </div>


        </div>





        <div className={styles.actions}>


          <div className={styles.filter}>


            <span className={styles.muted}>Scope:</span>


            <select


              className={styles.select}


              value={deptFilter}


              onChange={(e)=>setDeptFilter(e.target.value as any)}


            >


              <option value="all">All departments</option>


              {EF_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}


            </select>


          </div>





          <button className={styles.smallBtn} onClick={refresh}>Refresh</button>


        </div>


      </div>





      <div className={styles.kpiStrip}>


        <Pill>Pending approvals: <b>{counters.submitted}</b></Pill>


        <Pill>Approved: <b>{counters.approved}</b></Pill>


        <Pill>Rejected: <b>{counters.rejected}</b></Pill>


        <Pill>Open tasks: <b>{counters.openTasks}</b></Pill>


        <Pill>Docs: <b>{counters.docs}</b></Pill>





        <Link className={styles.linkPill} href="/efactory/departments">Departments Explorer</Link>
      <Link className={styles.linkPill} href="/efactory/standards">Standards</Link>


      </div>





      <div className={styles.grid}>


        {/* LEFT COLUMN */}


        <div className={styles.col}>


          <div className={styles.card}>


            <div className={styles.cardTitle}>Approvals Queue</div>


            <div className={styles.muted}>


              Approve triggers auto: <b>Doc</b> + <b>Task</b> + <b>Logs</b> (prototype rule).


            </div>





            <div className={styles.hr} />





            <div className={styles.list}>


              {scoped.pendingApprovals.slice(0, 10).map(r => (


                <div key={r.id} className={styles.item}>


                  <div className={styles.itemMain}>


                    <div className={styles.itemTitle}>


                      <SeverityDot p={r.priority} /> {r.title}


                    </div>


                    <div className={styles.meta}>


                      <span>From <b><DeptName id={r.fromDept}/></b></span>


                      <span> To <b><DeptName id={r.toDept}/></b></span>


                      <span className={styles.muted}>Due {fmt(r.dueAt)}</span>


                    </div>


                    <div className={styles.meta}>


                      <span className={styles.tag}>{r.type}</span>


                      <span className={styles.tag}>{r.priority}</span>


                      <span className={styles.tag}>{r.status}</span>


                      <Link className={styles.softLink} href={`/efactory/departments/${r.toDept}`}>


                        Open {r.toDept} console


                      </Link>


                    </div>


                  </div>





                  <div className={styles.itemActions}>


                    <button


                      className={styles.btnPrimary}


                      onClick={() => { decideRequest({ tenantId, factoryId, requestId: r.id, dept: r.toDept as any, decision: "approved" }); refresh(); }}


                      title="Approve (creates Doc + Task + Log)"


                    >


                      Approve


                    </button>


                    <button


                      className={styles.btnGhost}


                      onClick={() => { decideRequest({ tenantId, factoryId, requestId: r.id, dept: r.toDept as any, decision: "rejected", comment: "Needs revision" }); refresh(); }}


                    >


                      Reject


                    </button>


                  </div>


                </div>


              ))}





              {scoped.pendingApprovals.length === 0 && (


                <div className={styles.empty}>No pending approvals in this scope.</div>


              )}


            </div>


          </div>





          <div className={styles.card}>


            <div className={styles.cardTitle}>Tasks (latest)</div>


            <div className={styles.hr} />


            <div className={styles.list}>


              {scoped.tasks.slice(0, 10).map(t => (


                <div key={t.id} className={styles.item}>


                  <div className={styles.itemMain}>


                    <div className={styles.itemTitle}>{t.title}</div>


                    <div className={styles.meta}>


                      <span className={styles.tag}>Dept: {t.dept}</span>


                      <span className={styles.tag}>Status: {t.status}</span>


                      <span className={styles.muted}>Due {fmt(t.dueAt)}</span>


                      {t.requestId ? (


                        <span className={styles.muted}>Req {t.requestId}</span>


                      ) : null}


                    </div>


                  </div>





                  <div className={styles.itemActions}>


                    <button className={styles.btnGhost} onClick={() => { setTaskStatus({ tenantId, factoryId, taskId: t.id, status: "in_progress" }); refresh(); }}>


                      In progress


                    </button>


                    <button className={styles.btnPrimary} onClick={() => { setTaskStatus({ tenantId, factoryId, taskId: t.id, status: "done" }); refresh(); }}>


                      Done


                    </button>


                  </div>


                </div>


              ))}





              {scoped.tasks.length === 0 && <div className={styles.empty}>No tasks yet.</div>}


            </div>


          </div>


        </div>





        {/* RIGHT COLUMN */}


        <div className={styles.col}>


          <div className={styles.card}>


            <div className={styles.cardTitle}>Create Request (Hub)</div>





            <div className={styles.formRow}>


              <label className={styles.label}>Title</label>


              <input className={styles.input} value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="e.g., Approve batch release / Request material / Review method statement" />


            </div>





            <div className={styles.formGrid}>


              <div>


                <label className={styles.label}>From</label>


                <select className={styles.select} value={fromDept} onChange={(e)=>setFromDept(e.target.value as any)}>


                  {EF_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}


                </select>


              </div>


              <div>


                <label className={styles.label}>To</label>


                <select className={styles.select} value={toDept} onChange={(e)=>setToDept(e.target.value as any)}>


                  {EF_DEPARTMENTS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}


                </select>


              </div>


              <div>


                <label className={styles.label}>Type</label>


                <select className={styles.select} value={type} onChange={(e)=>setType(e.target.value as any)}>


                  <option value="approval">Approval</option>


                  <option value="review">Review</option>


                  <option value="action">Action</option>


                  <option value="info">Info</option>


                </select>


              </div>


              <div>


                <label className={styles.label}>Priority</label>


                <select className={styles.select} value={priority} onChange={(e)=>setPriority(e.target.value as any)}>


                  <option value="P1">P1</option>


                  <option value="P2">P2</option>


                  <option value="P3">P3</option>


                </select>


              </div>


              <div>


                <label className={styles.label}>Due (days)</label>


                <input className={styles.input} type="number" min={1} max={30} value={dueDays} onChange={(e)=>setDueDays(parseInt(e.target.value || "2",10))} />


              </div>


            </div>





            <div className={styles.formActions}>


              <button


                className={styles.btnPrimary}


                onClick={() => {


                  createRequest({


                    tenantId, factoryId,


                    title,


                    type,


                    fromDept,


                    toDept,


                    priority,


                    dueDays,


                    notes: ""


                  });


                  setTitle("");


                  refresh();


                }}


              >


                Send Request


              </button>





              <Link className={styles.smallBtn} href={`/efactory/departments/${fromDept}`}>


                Open sender console


              </Link>


              <Link className={styles.smallBtn} href={`/efactory/departments/${toDept}`}>


                Open receiver console


              </Link>


            </div>


          </div>





          <div className={styles.card}>


            <div className={styles.cardTitle}>KPI Pulse</div>


            <div className={styles.hr} />





            {scoped.kpis.length === 0 ? (


              <div className={styles.empty}>No KPIs seeded in this scope.</div>


            ) : (


              <div className={styles.kpiList}>


                {scoped.kpis.slice(0, 8).map(k => {


                  const p = pct(k.value, k.target);


                  return (


                    <div key={k.id} className={styles.kpiRow}>


                      <div className={styles.kpiLeft}>


                        <div className={styles.kpiName}>{k.name}</div>


                        <div className={styles.muted}>Dept {k.dept}  {k.period}</div>


                      </div>


                      <div className={styles.kpiRight}>


                        <div className={styles.bar}>


                          <div className={styles.barFill} style={{ width: `${Math.min(100, p)}%` }} />


                        </div>


                        <div className={styles.muted}><b>{k.value}</b> / {k.target}{k.unit ? ` ${k.unit}` : ""}  {p}%</div>


                      </div>


                    </div>


                  );


                })}


              </div>


            )}





            <div className={styles.hr} />


            <div className={styles.cardTitle}>Dept Load (queue depth)</div>


            <div className={styles.muted}>Score = pending approvals 2 + open tasks</div>





            <div className={styles.loadList}>


              {deptLoad.rows.slice(0, 7).map(r => {


                const w = Math.round((r.score / deptLoad.max) * 100);


                return (


                  <div key={r.id} className={styles.loadRow}>


                    <div className={styles.loadMeta}>


                      <div className={styles.loadName}>{r.name}</div>


                      <div className={styles.muted}>Pending {r.pending}  Open {r.open}</div>


                    </div>


                    <div className={styles.loadBar}>


                      <div className={styles.loadFill} style={{ width: `${w}%` }} />


                    </div>


                  </div>


                );


              })}


            </div>


          </div>





          <div className={styles.card}>


            <EFDeptQuickLinks title="Departments  Quick Links" baseHref="/efactory/departments" />


          </div>





          <div className={styles.card}>


            <div className={styles.cardTitle}>Recent Docs</div>


            <div className={styles.hr} />


            <div className={styles.list}>


              {scoped.docs.slice(0, 6).map(d => (


                <div key={d.id} className={styles.itemCompact}>


                  <div>


                    <div className={styles.itemTitle}>{d.title}</div>


                    <div className={styles.muted}>{d.type}  Dept {d.dept}  {fmt(d.createdAt)}</div>


                    <div className={styles.muted}>{d.summary}</div>


                  </div>


                </div>


              ))}


              {scoped.docs.length === 0 && <div className={styles.empty}>No docs yet.</div>}


            </div>


          </div>


        </div>


      </div>





      <div className={styles.footerNote}>


        <span className={styles.muted}>


          Note: This is a prototype hub. Next steps: policy-aware approvals, role gates, audit trail signatures, and standards alignment overlays.


        </span>


      </div>


    </div>


  );


}