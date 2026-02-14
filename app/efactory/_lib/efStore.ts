"use client";

import { EF_DEPARTMENTS } from "./departments";

export type EFReqStatus = "open" | "approved" | "rejected";
export type EFPriority = "low" | "med" | "high";

export type EFRequest = {
  id: string;
  fromDept: string;
  toDept: string;
  title: string;
  priority: EFPriority;
  status: EFReqStatus;
  createdAt: number;
};

export type EFApproval = {
  id: string;
  requestId: string;
  deptId: string; // approver dept
  decision: "approved" | "rejected";
  decidedAt: number;
  decidedBy: string;
  note?: string;
};

export type EFDoc = {
  id: string;
  requestId: string;
  deptId: string;
  title: string;
  kind: "Evidence" | "Report" | "Checklist" | "AutoDoc";
  createdAt: number;
};

export type EFTask = {
  id: string;
  requestId: string;
  assignedDept: string;
  title: string;
  status: "open" | "closed";
  createdAt: number;
  closedAt?: number;
};

export type EFKPI = {
  id: string;
  deptId: string;
  key: string;
  value: number;
  period: string; // e.g. 2026-W06
  updatedAt: number;
};

export type EFReading = {
  id: string;
  deptId: string;
  metric: string;
  value: number;
  unit: string;
  at: number;
};

export type EFLog = {
  id: string;
  deptId: string;
  level: "info"|"warn"|"risk";
  message: string;
  requestId?: string;
  at: number;
};

const K = {
  requests: "ef:store:requests",
  approvals: "ef:store:approvals",
  docs: "ef:store:docs",
  tasks: "ef:store:tasks",
  kpis: "ef:store:kpis",
  readings: "ef:store:readings",
  logs: "ef:store:logs",
  seeded: "ef:store:seeded:v1"
};

function uid(prefix="id"){
  return prefix + "_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, v: T){
  localStorage.setItem(key, JSON.stringify(v));
}

export function seedIfEmpty(){
  if (localStorage.getItem(K.seeded) === "1") return;

  const now = Date.now();
  const week = "2026-W06";

  const requests: EFRequest[] = [
    { id: uid("req"), fromDept:"production", toDept:"quality", title:"Approve ITP for RiyadhStone Facades batch A", priority:"high", status:"open", createdAt: now - 1000*60*60*4 },
    { id: uid("req"), fromDept:"procurement", toDept:"finance", title:"Approve PO for consumables (month plan)", priority:"med", status:"approved", createdAt: now - 1000*60*60*26 },
    { id: uid("req"), fromDept:"hse", toDept:"production", title:"Close permit gaps for cutting station (HSE)", priority:"high", status:"rejected", createdAt: now - 1000*60*60*40 },
  ];

  const approvals: EFApproval[] = [
    { id: uid("apr"), requestId: requests[1].id, deptId:"finance", decision:"approved", decidedAt: now - 1000*60*60*20, decidedBy:"Finance Approver", note:"Budget OK." },
    { id: uid("apr"), requestId: requests[2].id, deptId:"production", decision:"rejected", decidedAt: now - 1000*60*60*30, decidedBy:"Prod Lead", note:"Need revised permit checklist." },
  ];

  const docs: EFDoc[] = [
    { id: uid("doc"), requestId: requests[1].id, deptId:"finance", title:"AutoDoc  Approval Evidence Pack", kind:"AutoDoc", createdAt: now - 1000*60*60*20 },
  ];

  const tasks: EFTask[] = [
    { id: uid("tsk"), requestId: requests[0].id, assignedDept:"quality", title:"Review ITP + sign approval", status:"open", createdAt: now - 1000*60*60*4 },
    { id: uid("tsk"), requestId: requests[1].id, assignedDept:"finance", title:"Finalize PO approval", status:"closed", createdAt: now - 1000*60*60*26, closedAt: now - 1000*60*60*20 },
    { id: uid("tsk"), requestId: requests[2].id, assignedDept:"production", title:"Re-run permit checklist & resubmit", status:"open", createdAt: now - 1000*60*60*40 },
  ];

  const kpis: EFKPI[] = [
    { id: uid("kpi"), deptId:"quality", key:"Approvals (week)", value: 3, period: week, updatedAt: now - 1000*60*45 },
    { id: uid("kpi"), deptId:"production", key:"Open blockers", value: 2, period: week, updatedAt: now - 1000*60*50 },
    { id: uid("kpi"), deptId:"finance", key:"PO approvals", value: 5, period: week, updatedAt: now - 1000*60*55 },
  ];

  const readings: EFReading[] = [];
  const logs: EFLog[] = [];

  // seed readings per dept
  for (const d of EF_DEPARTMENTS){
    readings.push({
      id: uid("rdg"),
      deptId: d.id,
      metric: d.id === "production" ? "Output (m/day)" :
              d.id === "quality" ? "Inspections (daily)" :
              d.id === "hse" ? "Risk items open" :
              d.id === "maintenance" ? "Downtime (hrs)" :
              d.id === "warehouse" ? "Stock accuracy (%)" :
              d.id === "logistics" ? "On-time deliveries (%)" :
              d.id === "planning" ? "Schedule adherence (%)" :
              d.id === "procurement" ? "Lead time (days)" :
              d.id === "finance" ? "Approvals pending" :
              d.id === "hr" ? "Attendance (%)" :
              d.id === "engineering" ? "Open RFIs" :
              "IT tickets",
      value: Math.round( (Math.random()*80 + 10) * 10 ) / 10,
      unit: "",
      at: now - 1000*60*(10 + Math.floor(Math.random()*60))
    });

    logs.push({
      id: uid("log"),
      deptId: d.id,
      level: "info",
      message: `Seeded: ${d.name} is connected to shared entities (Requests/Approvals/Docs/Tasks/KPI).`,
      at: now - 1000*60*(5 + Math.floor(Math.random()*40))
    });
  }

  write(K.requests, requests);
  write(K.approvals, approvals);
  write(K.docs, docs);
  write(K.tasks, tasks);
  write(K.kpis, kpis);
  write(K.readings, readings);
  write(K.logs, logs);

  localStorage.setItem(K.seeded, "1");
}

export function getAll(){
  return {
    requests: read<EFRequest[]>(K.requests, []),
    approvals: read<EFApproval[]>(K.approvals, []),
    docs: read<EFDoc[]>(K.docs, []),
    tasks: read<EFTask[]>(K.tasks, []),
    kpis: read<EFKPI[]>(K.kpis, []),
    readings: read<EFReading[]>(K.readings, []),
    logs: read<EFLog[]>(K.logs, []),
  };
}

export function putAll(x: ReturnType<typeof getAll>){
  write(K.requests, x.requests);
  write(K.approvals, x.approvals);
  write(K.docs, x.docs);
  write(K.tasks, x.tasks);
  write(K.kpis, x.kpis);
  write(K.readings, x.readings);
  write(K.logs, x.logs);
}

export function createRequest(input:{
  fromDept: string;
  toDept: string;
  title: string;
  priority: EFPriority;
}){
  const s = getAll();
  const now = Date.now();
  const req: EFRequest = {
    id: uid("req"),
    fromDept: input.fromDept,
    toDept: input.toDept,
    title: input.title,
    priority: input.priority,
    status: "open",
    createdAt: now
  };
  s.requests.unshift(req);

  // Task created for target dept
  const task: EFTask = {
    id: uid("tsk"),
    requestId: req.id,
    assignedDept: req.toDept,
    title: `Handle request: ${req.title}`,
    status: "open",
    createdAt: now
  };
  s.tasks.unshift(task);

  // Logs in both depts
  s.logs.unshift({ id: uid("log"), deptId: req.fromDept, level:"info", message:`Request created  ${req.toDept}: ${req.title}`, requestId:req.id, at: now });
  s.logs.unshift({ id: uid("log"), deptId: req.toDept, level:"warn", message:`Incoming request from ${req.fromDept}: ${req.title}`, requestId:req.id, at: now });

  putAll(s);
  return req.id;
}

export function decideRequest(input:{
  requestId: string;
  deptId: string;
  decision: "approved"|"rejected";
  decidedBy: string;
  note?: string;
}){
  const s = getAll();
  const now = Date.now();

  const req = s.requests.find(r => r.id === input.requestId);
  if (!req) return;

  // Only target dept can decide (prototype rule)
  if (req.toDept !== input.deptId) return;

  req.status = input.decision;

  const approval: EFApproval = {
    id: uid("apr"),
    requestId: req.id,
    deptId: input.deptId,
    decision: input.decision,
    decidedAt: now,
    decidedBy: input.decidedBy,
    note: input.note
  };
  s.approvals.unshift(approval);

  // Rule engine prototype: if approved  create AutoDoc + close related task + log + KPI bump
  if (input.decision === "approved"){
    // close first open task for this request
    const t = s.tasks.find(x => x.requestId === req.id && x.status === "open");
    if (t){
      t.status = "closed";
      t.closedAt = now;
    }
    s.docs.unshift({
      id: uid("doc"),
      requestId: req.id,
      deptId: req.toDept,
      title: "AutoDoc  Approval Evidence (Prototype PDF later)",
      kind: "AutoDoc",
      createdAt: now
    });

    const week = "2026-W06";
    const k = s.kpis.find(k => k.deptId === req.toDept && k.key === "Approvals (week)" && k.period === week);
    if (k) {
      k.value += 1;
      k.updatedAt = now;
    } else {
      s.kpis.unshift({ id: uid("kpi"), deptId:req.toDept, key:"Approvals (week)", value:1, period:week, updatedAt: now });
    }

    s.logs.unshift({ id: uid("log"), deptId: req.toDept, level:"info", message:`Approved request: ${req.title}`, requestId:req.id, at: now });
    s.logs.unshift({ id: uid("log"), deptId: req.fromDept, level:"info", message:`Your request approved by ${req.toDept}: ${req.title}`, requestId:req.id, at: now });
  } else {
    s.logs.unshift({ id: uid("log"), deptId: req.toDept, level:"risk", message:`Rejected request: ${req.title}`, requestId:req.id, at: now });
    s.logs.unshift({ id: uid("log"), deptId: req.fromDept, level:"warn", message:`Your request rejected by ${req.toDept}: ${req.title}`, requestId:req.id, at: now });
  }

  putAll(s);
}

export function bumpKpi(deptId: string, key: string, delta: number, period="2026-W06"){
  const s = getAll();
  const now = Date.now();
  const k = s.kpis.find(x => x.deptId === deptId && x.key === key && x.period === period);
  if (k){
    k.value += delta;
    k.updatedAt = now;
  } else {
    s.kpis.unshift({ id: uid("kpi"), deptId, key, value: delta, period, updatedAt: now });
  }
  putAll(s);
}

export function addReading(deptId: string, metric: string, value: number, unit=""){
  const s = getAll();
  const now = Date.now();
  s.readings.unshift({ id: uid("rdg"), deptId, metric, value, unit, at: now });
  s.logs.unshift({ id: uid("log"), deptId, level:"info", message:`Reading updated: ${metric} = ${value}${unit}`, at: now });
  putAll(s);
}

export function addLog(deptId: string, level: "info"|"warn"|"risk", message: string, requestId?: string){
  const s = getAll();
  s.logs.unshift({ id: uid("log"), deptId, level, message, requestId, at: Date.now() });
  putAll(s);
}