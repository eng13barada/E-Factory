export type EFPriority = "low" | "med" | "high";
export type EFRequestStatus = "submitted" | "approved" | "rejected" | "in_review";
export type EFApprovalStatus = "pending" | "approved" | "rejected";
export type EFTaskStatus = "open" | "closed";

export const DEFAULT_TENANT = "riyadhstone";
export const DEFAULT_FACTORY = "main";

export type EFWorkflowKPI = {
  deptId?: string;
  totalRequests: number;
  openRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  pendingApprovals: number;
  docsIssued: number;
  tasksOpen: number;
  tasksClosed: number;
};

export type EFRequest = {
  id: string;
  tenantId: string;
  factoryId: string;
  deptId: string;

  title: string;
  body: string;
  priority: EFPriority;

  status: EFRequestStatus;

  approvalId: string;
  taskId: string;
  docId?: string;

  createdAt: string;
  updatedAt: string;
};

export type EFApproval = {
  id: string;
  tenantId: string;
  requestId: string;

  status: EFApprovalStatus;

  decidedBy?: string;
  reason?: string;
  decidedAt?: string;

  createdAt: string;
  updatedAt: string;
};

export type EFDoc = {
  id: string;
  tenantId: string;
  requestId: string;

  title: string;
  docType: "auto-brief" | "approval-doc" | "other";
  url: string;

  createdAt: string;
};

export type EFTask = {
  id: string;
  tenantId: string;
  requestId: string;

  title: string;
  assignee: string;
  status: EFTaskStatus;

  createdAt: string;
  closedAt?: string;
};

export type EFLog = {
  id: string;
  tenantId: string;
  at: string;
  level: "info" | "warn";
  message: string;
  meta?: Record<string, any>;
};

type TenantBucket = {
  requests: EFRequest[];
  approvals: EFApproval[];
  docs: EFDoc[];
  tasks: EFTask[];
  logs: EFLog[];
};

type RootStore = {
  tenants: Record<string, TenantBucket>;
};

function nowISO() {
  return new Date().toISOString();
}

function rid(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function getRootStore(): RootStore {
  const g = globalThis as any;
  if (!g.__EF_WORKFLOW_STORE__) {
    g.__EF_WORKFLOW_STORE__ = { tenants: {} } as RootStore;
  }
  return g.__EF_WORKFLOW_STORE__ as RootStore;
}

function seedTenant(tenantId: string) {
  const root = getRootStore();
  if (root.tenants[tenantId]) return;

  const bucket: TenantBucket = {
    requests: [],
    approvals: [],
    docs: [],
    tasks: [],
    logs: [],
  };

  // Seed a few demo items (safe, deterministic feel)
  const demoDept = "production";
  const t = DEFAULT_FACTORY;

  const demo = [
    { title: "Approve QA sampling plan", body: "Need approval for updated sampling frequency & acceptance criteria.", priority: "med" as const },
    { title: "Request maintenance slot", body: "CNC spindle inspection - propose 2h downtime window.", priority: "high" as const },
    { title: "Issue delivery documentation", body: "Client requires packlist + QCP snapshot attached to shipment.", priority: "low" as const },
  ];

  demo.forEach((d, i) => {
    const reqId = rid("REQ");
    const apprId = rid("APR");
    const taskId = rid("TSK");

    const createdAt = nowISO();

    bucket.requests.push({
      id: reqId,
      tenantId,
      factoryId: t,
      deptId: demoDept,
      title: d.title,
      body: d.body,
      priority: d.priority,
      status: i === 2 ? "approved" : "submitted",
      approvalId: apprId,
      taskId,
      docId: i === 2 ? rid("DOC") : undefined,
      createdAt,
      updatedAt: createdAt,
    });

    bucket.approvals.push({
      id: apprId,
      tenantId,
      requestId: reqId,
      status: i === 2 ? "approved" : "pending",
      decidedBy: i === 2 ? "admin@efactory.local" : undefined,
      reason: i === 2 ? "Approved for client handover compliance." : undefined,
      decidedAt: i === 2 ? nowISO() : undefined,
      createdAt,
      updatedAt: createdAt,
    });

    bucket.tasks.push({
      id: taskId,
      tenantId,
      requestId: reqId,
      title: i === 1 ? "Schedule maintenance window" : "Prepare deliverable pack",
      assignee: i === 1 ? "Maintenance Lead" : "Ops Coordinator",
      status: i === 2 ? "closed" : "open",
      createdAt,
      closedAt: i === 2 ? nowISO() : undefined,
    });

    if (i === 2) {
      const docId = bucket.requests[bucket.requests.length - 1].docId!;
      bucket.docs.push({
        id: docId,
        tenantId,
        requestId: reqId,
        title: "Auto-issued Approval Document",
        docType: "approval-doc",
        url: "/efactory/standards",
        createdAt: nowISO(),
      });
    }
  });

  bucket.logs.push({
    id: rid("LOG"),
    tenantId,
    at: nowISO(),
    level: "info",
    message: "EF Workflow seeded (mock).",
    meta: { tenantId },
  });

  root.tenants[tenantId] = bucket;
}

function bucketOf(tenantId: string): TenantBucket {
  seedTenant(tenantId);
  const root = getRootStore();
  return root.tenants[tenantId];
}

export function listWorkflow(args: { tenantId: string; deptId?: string; status?: EFRequestStatus | "any" }) {
  const { tenantId, deptId, status } = args;
  const b = bucketOf(tenantId);

  const reqs = b.requests
    .filter(r => (deptId ? r.deptId === deptId : true))
    .filter(r => (status && status !== "any" ? r.status === status : true))
    .sort((a, c) => (a.createdAt < c.createdAt ? 1 : -1));

  const approvalById = new Map(b.approvals.map(a => [a.id, a]));
  const taskById = new Map(b.tasks.map(t => [t.id, t]));
  const docById = new Map(b.docs.map(d => [d.id, d]));

  const enriched = reqs.map(r => ({
    request: r,
    approval: approvalById.get(r.approvalId),
    task: taskById.get(r.taskId),
    doc: r.docId ? docById.get(r.docId) : undefined,
  }));

  const kpi = computeKPI({ tenantId, deptId });

  return { items: enriched, kpi, logs: b.logs.slice(-50).reverse() };
}

export function listApprovals(args: { tenantId: string; status?: EFApprovalStatus | "any" }) {
  const { tenantId, status } = args;
  const b = bucketOf(tenantId);

  const approvals = b.approvals
    .filter(a => (status && status !== "any" ? a.status === status : true))
    .sort((a, c) => (a.createdAt < c.createdAt ? 1 : -1));

  const reqById = new Map(b.requests.map(r => [r.id, r]));
  const taskById = new Map(b.tasks.map(t => [t.id, t]));
  const docById = new Map(b.docs.map(d => [d.requestId, d])); // by request

  const items = approvals.map(a => {
    const r = reqById.get(a.requestId);
    const t = r ? taskById.get(r.taskId) : undefined;
    const d = r ? docById.get(r.id) : undefined;
    return { approval: a, request: r, task: t, doc: d };
  });

  const kpi = computeKPI({ tenantId });

  return { items, kpi, logs: b.logs.slice(-50).reverse() };
}

export function createRequest(args: {
  tenantId: string;
  factoryId: string;
  deptId: string;
  title: string;
  body?: string;
  priority?: EFPriority;
}) {
  const tenantId = args.tenantId || DEFAULT_TENANT;
  const factoryId = args.factoryId || DEFAULT_FACTORY;
  const deptId = args.deptId || "general";

  const title = (args.title || "").trim();
  const body = (args.body || "").trim();
  const priority = args.priority || "med";

  if (!title) throw new Error("title is required");

  const b = bucketOf(tenantId);
  const createdAt = nowISO();

  const reqId = rid("REQ");
  const apprId = rid("APR");
  const taskId = rid("TSK");

  const req: EFRequest = {
    id: reqId,
    tenantId,
    factoryId,
    deptId,
    title,
    body,
    priority,
    status: "submitted",
    approvalId: apprId,
    taskId,
    createdAt,
    updatedAt: createdAt,
  };

  const approval: EFApproval = {
    id: apprId,
    tenantId,
    requestId: reqId,
    status: "pending",
    createdAt,
    updatedAt: createdAt,
  };

  const task: EFTask = {
    id: taskId,
    tenantId,
    requestId: reqId,
    title: `Track request: ${title}`,
    assignee: "Admin",
    status: "open",
    createdAt,
  };

  b.requests.push(req);
  b.approvals.push(approval);
  b.tasks.push(task);

  b.logs.push({
    id: rid("LOG"),
    tenantId,
    at: nowISO(),
    level: "info",
    message: "Request created  Approval pending  Task opened.",
    meta: { reqId, apprId, taskId, deptId, priority },
  });

  return { request: req, approval, task };
}

export function decideApproval(args: {
  tenantId: string;
  approvalId: string;
  decision: "approve" | "reject";
  reason?: string;
  decidedBy?: string;
}) {
  const tenantId = args.tenantId || DEFAULT_TENANT;
  const b = bucketOf(tenantId);

  const approval = b.approvals.find(a => a.id === args.approvalId);
  if (!approval) throw new Error("approval not found");

  if (approval.status !== "pending") {
    return { ok: true, message: "approval already decided", approval };
  }

  const request = b.requests.find(r => r.id === approval.requestId);
  if (!request) throw new Error("request not found");

  const now = nowISO();
  approval.status = args.decision === "approve" ? "approved" : "rejected";
  approval.decidedAt = now;
  approval.decidedBy = args.decidedBy || "admin@efactory.local";
  approval.reason = (args.reason || "").trim();
  approval.updatedAt = now;

  request.status = args.decision === "approve" ? "approved" : "rejected";
  request.updatedAt = now;

  // Auto outputs
  const task = b.tasks.find(t => t.id === request.taskId);
  if (task) {
    if (args.decision === "approve") {
      task.status = "closed";
      task.closedAt = now;
    }
  }

  let doc: EFDoc | undefined;
  if (args.decision === "approve") {
    const docId = rid("DOC");
    request.docId = docId;

    doc = {
      id: docId,
      tenantId,
      requestId: request.id,
      title: `Auto-issued Approval Doc: ${request.title}`,
      docType: "approval-doc",
      url: "/efactory/standards",
      createdAt: nowISO(),
    };
    b.docs.push(doc);
  }

  b.logs.push({
    id: rid("LOG"),
    tenantId,
    at: nowISO(),
    level: "info",
    message:
      args.decision === "approve"
        ? "Approved  Doc issued  Task closed."
        : "Rejected  Request closed (no doc).",
    meta: { approvalId: approval.id, requestId: request.id, decision: args.decision, docId: request.docId },
  });

  return { ok: true, approval, request, task, doc };
}

export function computeKPI(args: { tenantId: string; deptId?: string }): EFWorkflowKPI {
  const { tenantId, deptId } = args;
  const b = bucketOf(tenantId);

  const reqs = b.requests.filter(r => (deptId ? r.deptId === deptId : true));
  const apprs = b.approvals.filter(a => {
    const r = b.requests.find(rr => rr.id === a.requestId);
    return deptId ? r?.deptId === deptId : true;
  });

  const docs = b.docs.filter(d => {
    const r = b.requests.find(rr => rr.id === d.requestId);
    return deptId ? r?.deptId === deptId : true;
  });

  const tasks = b.tasks.filter(t => {
    const r = b.requests.find(rr => rr.id === t.requestId);
    return deptId ? r?.deptId === deptId : true;
  });

  const openRequests = reqs.filter(r => r.status === "submitted" || r.status === "in_review").length;
  const approvedRequests = reqs.filter(r => r.status === "approved").length;
  const rejectedRequests = reqs.filter(r => r.status === "rejected").length;

  const pendingApprovals = apprs.filter(a => a.status === "pending").length;
  const tasksOpen = tasks.filter(t => t.status === "open").length;
  const tasksClosed = tasks.filter(t => t.status === "closed").length;

  return {
    deptId,
    totalRequests: reqs.length,
    openRequests,
    approvedRequests,
    rejectedRequests,
    pendingApprovals,
    docsIssued: docs.length,
    tasksOpen,
    tasksClosed,
  };
}