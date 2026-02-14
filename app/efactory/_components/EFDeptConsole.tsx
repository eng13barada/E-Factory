"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { EFDepartmentId } from "../_lib/registry";
import { EF_DEPARTMENTS, getDept } from "../_lib/registry";
import { loadDb, createRequest, decideRequest, setTaskStatus, addReading } from "../_lib/mockdb";
import type { EFRequest } from "../_lib/shared";
import styles from "./EFDeptConsole.module.css";

type Tab = "overview" | "readings" | "logs" | "requests" | "approvals" | "docs" | "tasks" | "kpi";

function fmt(ts: number) {
  const d = new Date(ts);
  return d.toLocaleString();
}

function ProgressBar({ value, target }: { value: number; target: number }) {
  const pct = target <= 0 ? 0 : Math.min(120, Math.round((value / target) * 100));
  return (
    <div className={styles.bar}>
      <div className={styles.barFill} style={{ width: `${Math.min(100, pct)}%` }} />
      <div className={styles.barMeta}>
        <span>{value}</span>
        <span className={styles.muted}> / {target}</span>
        <span className={styles.muted}> ({pct}%)</span>
      </div>
    </div>
  );
}

export default function EFDeptConsole(props: {
  deptId: EFDepartmentId;
  tenantId?: string;
  factoryId?: string;
}) {
  const tenantId = props.tenantId ?? "riyadhstone";
  const factoryId = props.factoryId ?? "riyadhstone-hq";
  const deptId = props.deptId;

  const [tab, setTab] = useState<Tab>("overview");
  const [tick, setTick] = useState(0);

  const db = useMemo(() => loadDb(tenantId, factoryId), [tenantId, factoryId, tick]);
  const dept = getDept(deptId);

  const relatedRequests = useMemo(() => {
    return db.requests.filter(r => r.fromDept === deptId || r.toDept === deptId);
  }, [db.requests, deptId]);

  const incoming = relatedRequests.filter(r => r.toDept === deptId && r.status === "submitted");
  const outgoing = relatedRequests.filter(r => r.fromDept === deptId);

  const deptDocs = db.docs.filter(d => d.dept === deptId);
  const deptTasks = db.tasks.filter(t => t.dept === deptId);
  const deptReadings = db.readings.filter(r => r.dept === deptId).slice(0, 10);
  const deptLogs = db.logs.filter(l => l.dept === deptId).slice(0, 12);
  const deptKpis = db.kpis.filter(k => k.dept === deptId);

  // create request UI
  const [reqTitle, setReqTitle] = useState("");
  const [reqTo, setReqTo] = useState<EFDepartmentId>(() => (deptId === "quality" ? "production" : "quality"));
  const [reqType, setReqType] = useState<EFRequest["type"]>("approval");
  const [reqPriority, setReqPriority] = useState<EFRequest["priority"]>("P2");
  const [reqDue, setReqDue] = useState(2);

  // reading UI
  const [mMetric, setMMetric] = useState(deptId === "production" ? "Output (m)" : "Key metric");
  const [mValue, setMValue] = useState<number>(0);
  const [mUnit, setMUnit] = useState(deptId === "production" ? "m" : "");

  const refresh = () => setTick(x => x + 1);

  if (!dept) {
    return (
      <div className={styles.shell}>
        <div className={styles.card}>
          <div className={styles.h1}>Department not found</div>
          <div className={styles.muted}>Invalid deptId: {deptId}</div>
          <div style={{ marginTop: 10 }}>
            <Link href="/efactory/departments" className={styles.link}>Go to Departments Explorer</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.top}>
        <div>
          <div className={styles.h1}>{dept.name}</div>
          <div className={styles.muted}>
            Connected console  shared entities: Requests / Approvals / Docs / Tasks / KPI
          </div>
        </div>

        <div className={styles.topRight}>
          <Link href="/efactory/departments" className={styles.smallBtn}>All Departments</Link>
          <button className={styles.smallBtn} onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className={styles.tabs}>
        {(["overview","readings","logs","requests","approvals","docs","tasks","kpi"] as Tab[]).map(t => (
          <button
            key={t}
            className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
            onClick={() => setTab(t)}
          >
            {t.toUpperCase()}
            {t === "approvals" && incoming.length > 0 && <span className={styles.badge}>{incoming.length}</span>}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className={styles.grid2}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Flow Snapshot</div>
            <div className={styles.kv}>
              <div className={styles.k}><span className={styles.dot} /> Incoming approvals</div>
              <div className={styles.v}>{incoming.length}</div>
            </div>
            <div className={styles.kv}>
              <div className={styles.k}>Outgoing requests</div>
              <div className={styles.v}>{outgoing.length}</div>
            </div>
            <div className={styles.kv}>
              <div className={styles.k}>Docs</div>
              <div className={styles.v}>{deptDocs.length}</div>
            </div>
            <div className={styles.kv}>
              <div className={styles.k}>Open tasks</div>
              <div className={styles.v}>{deptTasks.filter(t => t.status !== "done").length}</div>
            </div>

            <div className={styles.hr} />
            <div className={styles.cardTitle}>Quick Create Request</div>

            <div className={styles.formRow}>
              <label className={styles.label}>Title</label>
              <input
                className={styles.input}
                value={reqTitle}
                onChange={(e)=>setReqTitle(e.target.value)}
                placeholder="e.g., Approve batch release / Request material / Review method statement"
              />
            </div>

            <div className={styles.formGrid}>
              <div>
                <label className={styles.label}>To</label>
                <select className={styles.select} value={reqTo} onChange={(e)=>setReqTo(e.target.value as EFDepartmentId)}>
                  {EF_DEPARTMENTS.filter(d => d.id !== deptId).map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={styles.label}>Type</label>
                <select className={styles.select} value={reqType} onChange={(e)=>setReqType(e.target.value as any)}>
                  <option value="approval">Approval</option>
                  <option value="review">Review</option>
                  <option value="action">Action</option>
                  <option value="info">Info</option>
                </select>
              </div>
              <div>
                <label className={styles.label}>Priority</label>
                <select className={styles.select} value={reqPriority} onChange={(e)=>setReqPriority(e.target.value as any)}>
                  <option value="P1">P1</option>
                  <option value="P2">P2</option>
                  <option value="P3">P3</option>
                </select>
              </div>
              <div>
                <label className={styles.label}>Due (days)</label>
                <input className={styles.input} type="number" min={1} max={30} value={reqDue} onChange={(e)=>setReqDue(parseInt(e.target.value || "2",10))}/>
              </div>
            </div>

            <div className={styles.actions}>
              <button
                className={styles.btnPrimary}
                onClick={() => {
                  createRequest({
                    tenantId, factoryId,
                    title: reqTitle,
                    type: reqType,
                    fromDept: deptId,
                    toDept: reqTo,
                    priority: reqPriority,
                    dueDays: reqDue,
                    notes: ""
                  });
                  setReqTitle("");
                  refresh();
                  setTab("requests");
                }}
              >
                Send Request
              </button>
              <div className={styles.tip}>
                On approve: system auto-creates <b>Doc</b> + <b>Task</b> + <b>Log</b> (prototype rule).
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>KPI Pulse (prototype)</div>
            {deptKpis.length === 0 ? (
              <div className={styles.muted}>No KPIs seeded for this dept yet.</div>
            ) : (
              <div className={styles.kpiList}>
                {deptKpis.map(k => (
                  <div key={k.id} className={styles.kpiRow}>
                    <div>
                      <div className={styles.kpiName}>{k.name} <span className={styles.muted}>({k.period})</span></div>
                      <div className={styles.muted}>{k.unit ? `Unit: ${k.unit}` : "Unitless"}</div>
                    </div>
                    <div style={{ width: "52%" }}>
                      <ProgressBar value={k.value} target={k.target}/>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.hr} />
            <div className={styles.cardTitle}>Latest Readings</div>
            <div className={styles.list}>
              {deptReadings.length === 0 ? (
                <div className={styles.muted}>No readings yet.</div>
              ) : deptReadings.slice(0,6).map(r => (
                <div key={r.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    <div className={styles.itemTitle}>{r.metric}</div>
                    <div className={styles.muted}>{fmt(r.at)}</div>
                  </div>
                  <div className={styles.itemMeta}>
                    {r.value}{r.unit}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.hr} />
            <div className={styles.cardTitle}>Recent Logs</div>
            <div className={styles.list}>
              {deptLogs.slice(0,6).map(l => (
                <div key={l.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    <div className={styles.itemTitle}>{l.title}</div>
                    <div className={styles.muted}>{l.detail}</div>
                  </div>
                  <div className={styles.itemMeta}>
                    <span className={`${styles.sev} ${styles["sev_" + l.severity]}`}>{l.severity}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {tab === "readings" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Readings</div>

          <div className={styles.formGrid}>
            <div>
              <label className={styles.label}>Metric</label>
              <input className={styles.input} value={mMetric} onChange={(e)=>setMMetric(e.target.value)} />
            </div>
            <div>
              <label className={styles.label}>Value</label>
              <input className={styles.input} type="number" value={mValue} onChange={(e)=>setMValue(parseFloat(e.target.value || "0"))} />
            </div>
            <div>
              <label className={styles.label}>Unit</label>
              <input className={styles.input} value={mUnit} onChange={(e)=>setMUnit(e.target.value)} />
            </div>
            <div className={styles.formActions}>
              <button className={styles.btnPrimary} onClick={() => { addReading({ tenantId, factoryId, dept: deptId, metric: mMetric, value: mValue, unit: mUnit }); refresh(); }}>
                Add Reading
              </button>
            </div>
          </div>

          <div className={styles.hr} />
          <div className={styles.list}>
            {deptReadings.map(r => (
              <div key={r.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{r.metric}</div>
                  <div className={styles.muted}>{fmt(r.at)}</div>
                </div>
                <div className={styles.itemMeta}>{r.value}{r.unit}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "logs" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Logs</div>
          <div className={styles.list}>
            {deptLogs.map(l => (
              <div key={l.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{l.title}</div>
                  <div className={styles.muted}>{l.detail}</div>
                  <div className={styles.muted}>{fmt(l.at)}{l.relatedRequestId ? `  linked: ${l.relatedRequestId}` : ""}</div>
                </div>
                <div className={styles.itemMeta}>
                  <span className={`${styles.sev} ${styles["sev_" + l.severity]}`}>{l.severity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Requests</div>
          <div className={styles.muted}>Visible when dept is sender or receiver.</div>

          <div className={styles.hr} />
          <div className={styles.list}>
            {relatedRequests.map(r => (
              <div key={r.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{r.title}</div>
                  <div className={styles.muted}>
                    {r.type.toUpperCase()}  {r.priority}  {r.status.toUpperCase()} 
                    From <b>{r.fromDept}</b>  To <b>{r.toDept}</b>
                  </div>
                  <div className={styles.muted}>Due: {fmt(r.dueAt)}</div>
                </div>
                <div className={styles.itemMeta}>
                  <span className={styles.tag}>{r.status}</span>
                </div>
              </div>
            ))}
            {relatedRequests.length === 0 && <div className={styles.muted}>No requests for this dept yet.</div>}
          </div>
        </div>
      )}

      {tab === "approvals" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Approvals (Incoming)</div>
          <div className={styles.muted}>Only requests where <b>toDept = this dept</b> and status is submitted.</div>

          <div className={styles.hr} />
          <div className={styles.list}>
            {incoming.map(r => (
              <div key={r.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{r.title}</div>
                  <div className={styles.muted}>From <b>{r.fromDept}</b>  Priority {r.priority}  Due {fmt(r.dueAt)}</div>
                </div>
                <div className={styles.itemMetaRow}>
                  <button className={styles.btnPrimary} onClick={() => { decideRequest({ tenantId, factoryId, requestId: r.id, dept: deptId, decision: "approved" }); refresh(); }}>
                    Approve
                  </button>
                  <button className={styles.btnGhost} onClick={() => { decideRequest({ tenantId, factoryId, requestId: r.id, dept: deptId, decision: "rejected", comment: "Needs revision" }); refresh(); }}>
                    Reject
                  </button>
                </div>
              </div>
            ))}
            {incoming.length === 0 && <div className={styles.muted}>No incoming approvals right now.</div>}
          </div>

          <div className={styles.hr} />
          <div className={styles.tip}>
            Approve triggers: <b>Doc</b> (Approval Note) + <b>Task</b> (execution) + <b>Log</b> entries for both depts.
          </div>
        </div>
      )}

      {tab === "docs" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Docs</div>
          <div className={styles.list}>
            {deptDocs.map(d => (
              <div key={d.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{d.title}</div>
                  <div className={styles.muted}>{d.type}  {fmt(d.createdAt)}</div>
                  <div className={styles.muted}>{d.summary}</div>
                </div>
                <div className={styles.itemMeta}><span className={styles.tag}>{d.type}</span></div>
              </div>
            ))}
            {deptDocs.length === 0 && <div className={styles.muted}>No docs yet.</div>}
          </div>
        </div>
      )}

      {tab === "tasks" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Tasks</div>
          <div className={styles.list}>
            {deptTasks.map(t => (
              <div key={t.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <div className={styles.itemTitle}>{t.title}</div>
                  <div className={styles.muted}>Due {fmt(t.dueAt)}  Status {t.status}</div>
                </div>
                <div className={styles.itemMetaRow}>
                  <button className={styles.btnGhost} onClick={() => { setTaskStatus({ tenantId, factoryId, taskId: t.id, status: "in_progress" }); refresh(); }}>
                    In progress
                  </button>
                  <button className={styles.btnPrimary} onClick={() => { setTaskStatus({ tenantId, factoryId, taskId: t.id, status: "done" }); refresh(); }}>
                    Done
                  </button>
                </div>
              </div>
            ))}
            {deptTasks.length === 0 && <div className={styles.muted}>No tasks yet.</div>}
          </div>
        </div>
      )}

      {tab === "kpi" && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>KPI</div>
          {deptKpis.length === 0 ? (
            <div className={styles.muted}>No KPIs seeded for this dept.</div>
          ) : (
            <div className={styles.kpiList}>
              {deptKpis.map(k => (
                <div key={k.id} className={styles.kpiRow}>
                  <div>
                    <div className={styles.kpiName}>{k.name}</div>
                    <div className={styles.muted}>Period: {k.period}</div>
                  </div>
                  <div style={{ width: "58%" }}>
                    <ProgressBar value={k.value} target={k.target}/>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className={styles.hr} />
          <div className={styles.tip}>
            Later: KPI thresholds will open <b>Requests</b> automatically and require <b>Approvals</b> to close gaps.
          </div>
        </div>
      )}

      <div className={styles.bottomNav}>
        <div className={styles.muted}>Switch department:</div>
        <div className={styles.switchRow}>
          {EF_DEPARTMENTS.map(d => (
            <Link
              key={d.id}
              className={`${styles.switchPill} ${d.id === deptId ? styles.switchActive : ""}`}
              href={`/efactory/departments/${d.id}`}
              title={d.hint}
            >
              {d.short}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}