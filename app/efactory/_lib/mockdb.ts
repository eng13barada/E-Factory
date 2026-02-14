"use client";

import type { EFDbState, EFRequest, EFApproval, EFDoc, EFTask, EFReading, EFLogEntry, EFKPI, EFPriority } from "./shared";
import type { EFDepartmentId } from "./registry";

function now() { return Date.now(); }

function uid(prefix = "id") {
  // safe uuid fallback
  const r = Math.random().toString(16).slice(2);
  const t = Date.now().toString(16);
  return `${prefix}_${t}_${r}`;
}

const DEFAULT_TENANT = "riyadhstone";
const DEFAULT_FACTORY = "riyadhstone-hq";

function storageKey(tenantId: string, factoryId: string) {
  return `efactory.db.v1.${tenantId}.${factoryId}`;
}

let mem: EFDbState | null = null;

export function loadDb(tenantId = DEFAULT_TENANT, factoryId = DEFAULT_FACTORY): EFDbState {
  if (typeof window === "undefined") {
    if (!mem) mem = seedDb(tenantId, factoryId);
    return mem;
  }
  const key = storageKey(tenantId, factoryId);
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    const seeded = seedDb(tenantId, factoryId);
    window.localStorage.setItem(key, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw) as EFDbState;
  } catch {
    const seeded = seedDb(tenantId, factoryId);
    window.localStorage.setItem(key, JSON.stringify(seeded));
    return seeded;
  }
}

export function saveDb(db: EFDbState) {
  if (typeof window === "undefined") { mem = db; return; }
  const key = storageKey(db.tenantId, db.factoryId);
  window.localStorage.setItem(key, JSON.stringify(db));
}

export function withDb<T>(tenantId: string, factoryId: string, fn: (db: EFDbState) => [EFDbState, T]): T {
  const db = loadDb(tenantId, factoryId);
  const [next, out] = fn(db);
  saveDb(next);
  return out;
}

export function createRequest(input: {
  tenantId: string;
  factoryId: string;
  title: string;
  type: EFRequest["type"];
  fromDept: EFDepartmentId;
  toDept: EFDepartmentId;
  priority: EFPriority;
  dueDays: number;
  notes?: string;
}) {
  return withDb(input.tenantId, input.factoryId, (db) => {
    const req: EFRequest = {
      id: uid("req"),
      title: input.title.trim() || "Untitled request",
      type: input.type,
      fromDept: input.fromDept,
      toDept: input.toDept,
      priority: input.priority,
      status: "submitted",
      createdAt: now(),
      dueAt: now() + input.dueDays * 24 * 60 * 60 * 1000,
      notes: input.notes?.trim() || "",
      approvals: [],
      docs: [],
      tasks: [],
    };

    const logFrom: EFLogEntry = {
      id: uid("log"),
      dept: input.fromDept,
      title: "Request sent",
      detail: `Sent to ${input.toDept}: ${req.title}`,
      at: now(),
      severity: "info",
      relatedRequestId: req.id,
    };
    const logTo: EFLogEntry = {
      id: uid("log"),
      dept: input.toDept,
      title: "New incoming request",
      detail: `From ${input.fromDept}: ${req.title}`,
      at: now(),
      severity: req.priority === "P1" ? "warn" : "info",
      relatedRequestId: req.id,
    };

    const next: EFDbState = {
      ...db,
      requests: [req, ...db.requests],
      logs: [logFrom, logTo, ...db.logs],
    };
    return [next, req];
  });
}

export function decideRequest(input: {
  tenantId: string;
  factoryId: string;
  requestId: string;
  dept: EFDepartmentId; // approver dept (usually request.toDept)
  decision: "approved" | "rejected";
  comment?: string;
}) {
  return withDb(input.tenantId, input.factoryId, (db) => {
    const req = db.requests.find(r => r.id === input.requestId);
    if (!req) return [db, { ok: false as const, error: "Request not found" }];

    const approval: EFApproval = {
      id: uid("apr"),
      requestId: req.id,
      dept: input.dept,
      decision: input.decision,
      decidedAt: now(),
      comment: input.comment?.trim() || "",
    };

    // On approve => auto-create doc + task + logs (prototype rule)
    let docs = db.docs;
    let tasks = db.tasks;
    let logs = db.logs;

    if (input.decision === "approved") {
      const doc: EFDoc = {
        id: uid("doc"),
        requestId: req.id,
        dept: input.dept,
        type: "approval_note",
        title: `Approval Note  ${req.title}`,
        createdAt: now(),
        summary: `Approved by ${input.dept}. ${approval.comment || "No comment."}`,
      };
      const task: EFTask = {
        id: uid("tsk"),
        requestId: req.id,
        dept: req.fromDept,
        title: `Execute approved request: ${req.title}`,
        status: "open",
        createdAt: now(),
        dueAt: req.dueAt,
      };
      docs = [doc, ...docs];
      tasks = [task, ...tasks];

      logs = [
        {
          id: uid("log"),
          dept: input.dept,
          title: "Request approved",
          detail: `Approved: ${req.title}`,
          at: now(),
          severity: "info",
          relatedRequestId: req.id,
        },
        {
          id: uid("log"),
          dept: req.fromDept,
          title: "Approval received",
          detail: `Approved by ${input.dept}. Task created.`,
          at: now(),
          severity: "info",
          relatedRequestId: req.id,
        },
        ...logs
      ];
    } else {
      logs = [
        {
          id: uid("log"),
          dept: input.dept,
          title: "Request rejected",
          detail: `Rejected: ${req.title}`,
          at: now(),
          severity: "warn",
          relatedRequestId: req.id,
        },
        {
          id: uid("log"),
          dept: req.fromDept,
          title: "Rejection received",
          detail: `Rejected by ${input.dept}. ${approval.comment || ""}`,
          at: now(),
          severity: "risk",
          relatedRequestId: req.id,
        },
        ...logs
      ];
    }

    const updatedReq: EFRequest = {
      ...req,
      status: input.decision === "approved" ? "approved" : "rejected",
      approvals: [approval.id, ...req.approvals],
      docs: input.decision === "approved" ? [docs[0].id, ...req.docs] : req.docs,
      tasks: input.decision === "approved" ? [tasks[0].id, ...req.tasks] : req.tasks,
    };

    const next: EFDbState = {
      ...db,
      requests: db.requests.map(r => r.id === req.id ? updatedReq : r),
      approvals: [approval, ...db.approvals],
      docs,
      tasks,
      logs,
    };

    return [next, { ok: true as const, approval, request: updatedReq }];
  });
}

export function setTaskStatus(input: {
  tenantId: string;
  factoryId: string;
  taskId: string;
  status: EFTask["status"];
}) {
  return withDb(input.tenantId, input.factoryId, (db) => {
    const t = db.tasks.find(x => x.id === input.taskId);
    if (!t) return [db, { ok: false as const }];
    const next: EFDbState = {
      ...db,
      tasks: db.tasks.map(x => x.id === input.taskId ? { ...x, status: input.status } : x),
      logs: [
        {
          id: uid("log"),
          dept: t.dept,
          title: "Task updated",
          detail: `${t.title}  ${input.status}`,
          at: now(),
          severity: "info",
          relatedRequestId: t.requestId,
        },
        ...db.logs
      ]
    };
    return [next, { ok: true as const }];
  });
}

export function addReading(input: {
  tenantId: string;
  factoryId: string;
  dept: EFDepartmentId;
  metric: string;
  value: number;
  unit: string;
}) {
  return withDb(input.tenantId, input.factoryId, (db) => {
    const reading: EFReading = {
      id: uid("rdg"),
      dept: input.dept,
      metric: input.metric,
      value: Number.isFinite(input.value) ? input.value : 0,
      unit: input.unit || "",
      at: now(),
    };
    const next: EFDbState = {
      ...db,
      readings: [reading, ...db.readings],
      logs: [
        {
          id: uid("log"),
          dept: input.dept,
          title: "Reading added",
          detail: `${input.metric}: ${reading.value}${reading.unit}`,
          at: now(),
          severity: "info",
        },
        ...db.logs
      ]
    };
    return [next, { ok: true as const, reading }];
  });
}

export function seedDb(tenantId = DEFAULT_TENANT, factoryId = DEFAULT_FACTORY): EFDbState {
  const t0 = now() - 3 * 24 * 60 * 60 * 1000;

  const kpis: EFKPI[] = [
    { id: uid("kpi"), dept: "production",  name: "Output", value: 68, target: 85, unit: "%", period: "today" },
    { id: uid("kpi"), dept: "quality",     name: "First-pass yield", value: 92, target: 96, unit: "%", period: "week" },
    { id: uid("kpi"), dept: "hse",         name: "Incidents", value: 1, target: 0, unit: "", period: "month" },
    { id: uid("kpi"), dept: "maintenance", name: "Downtime", value: 2.4, target: 1.5, unit: "h", period: "week" },
  ];

  const readings: EFReading[] = [
    { id: uid("rdg"), dept: "production", metric: "Output (m)", value: 310, unit: "m", at: t0 + 2_000_000 },
    { id: uid("rdg"), dept: "quality", metric: "Reject rate", value: 2.1, unit: "%", at: t0 + 3_000_000 },
    { id: uid("rdg"), dept: "hse", metric: "Near-miss", value: 3, unit: "", at: t0 + 4_000_000 },
    { id: uid("rdg"), dept: "maintenance", metric: "Preventive done", value: 7, unit: "", at: t0 + 5_000_000 },
  ];

  const reqId = uid("req");
  const requests: EFRequest[] = [
    {
      id: reqId,
      title: "Approve batch release  Lot #RS-2403",
      type: "approval",
      fromDept: "production",
      toDept: "quality",
      priority: "P1",
      status: "submitted",
      createdAt: t0 + 1_000_000,
      dueAt: t0 + 1_000_000 + 24*60*60*1000,
      notes: "Need QC approval to dispatch.",
      approvals: [],
      docs: [],
      tasks: [],
    },
  ];

  const logs: EFLogEntry[] = [
    { id: uid("log"), dept: "production", title: "Shift started", detail: "Line A started (08:00).", at: t0 + 100_000, severity: "info" },
    { id: uid("log"), dept: "quality", title: "Incoming request", detail: "Approval needed for Lot #RS-2403.", at: t0 + 1_100_000, severity: "warn", relatedRequestId: reqId },
    { id: uid("log"), dept: "hse", title: "Toolbox talk", detail: "Daily briefing completed.", at: t0 + 200_000, severity: "info" },
  ];

  return {
    version: 1,
    tenantId,
    factoryId,
    requests,
    approvals: [],
    docs: [],
    tasks: [],
    readings,
    logs,
    kpis,
  };
}