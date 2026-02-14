"use client";

export type EFStatus = "draft"|"submitted"|"in_review"|"approved"|"rejected"|"closed";
export type EFTaskStatus = "open"|"in_progress"|"blocked"|"done";
export type EFPriority = "P1"|"P2"|"P3";

export type EFRequest = {
  id:string;
  tenantId:string;
  factoryId:string;
  fromDept:string;
  toDept:string;
  category:string;
  title:string;
  description:string;
  requiredInputs:string[];
  expectedOutputs:string[];
  status:EFStatus;
  createdAt:number;
  dueAt?:number;
  relatedTaskId?:string;
};

export type EFApproval = {
  id:string;
  tenantId:string;
  factoryId:string;
  requestId:string;
  step:number;
  approverDept:string;
  status:"pending"|"approved"|"rejected";
  note?:string;
  createdAt:number;
};

export type EFDoc = {
  id:string;
  tenantId:string;
  factoryId:string;
  ownerDept:string;
  docType:string;
  title:string;
  version:string;
  status:"draft"|"issued"|"superseded";
  createdAt:number;
  relatedRequestId?:string;
};

export type EFTask = {
  id:string;
  tenantId:string;
  factoryId:string;
  deptId:string;
  title:string;
  summary:string;
  outputs:string[];
  status:EFTaskStatus;
  priority:EFPriority;
  durationH:number;
  closeInDays:number;
  reminderH:number;
  postpones:number;
  postponeLimit:number;
  createdAt:number;
  dueAt?:number;
  linkedRequestId?:string;
};

export type EFKPI = {
  id:string;
  tenantId:string;
  factoryId:string;
  deptId:string;
  name:string;
  value:number;
  target:number;
  unit:string;
  trend:"up"|"down"|"flat";
  updatedAt:number;
};

export type EFReading = {
  id:string;
  tenantId:string;
  factoryId:string;
  deptId:string;
  name:string;
  value:number;
  unit:string;
  at:number;
};

export type EFLog = {
  id:string;
  tenantId:string;
  factoryId:string;
  deptId:string;
  level:"info"|"warn"|"risk";
  message:string;
  at:number;
  relatedRequestId?:string;
};

export type EFEntitiesDB = {
  requests: EFRequest[];
  approvals: EFApproval[];
  docs: EFDoc[];
  tasks: EFTask[];
  kpis: EFKPI[];
  readings: EFReading[];
  logs: EFLog[];
  seededAt?: number;
};

const KEY = (tenantId:string, factoryId:string) => `efactory:entities:v1:${tenantId}:${factoryId}`;

function uid(){
  // browser safe UUID
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c:any = globalThis.crypto;
  if(c?.randomUUID) return c.randomUUID();
  return "id_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
}

function safeParse<T>(s:string|null, fallback:T):T{
  try{ return s ? JSON.parse(s) as T : fallback; }catch{ return fallback; }
}

function emptyDB():EFEntitiesDB{
  return { requests:[], approvals:[], docs:[], tasks:[], kpis:[], readings:[], logs:[] };
}

export function loadEntities(tenantId:string, factoryId:string):EFEntitiesDB{
  if(typeof window === "undefined") return emptyDB();
  const db = safeParse<EFEntitiesDB>(localStorage.getItem(KEY(tenantId,factoryId)), emptyDB());

  // harden arrays
  db.requests = Array.isArray(db.requests) ? db.requests : [];
  db.approvals = Array.isArray(db.approvals) ? db.approvals : [];
  db.docs = Array.isArray(db.docs) ? db.docs : [];
  db.tasks = Array.isArray(db.tasks) ? db.tasks : [];
  db.kpis = Array.isArray(db.kpis) ? db.kpis : [];
  db.readings = Array.isArray(db.readings) ? db.readings : [];
  db.logs = Array.isArray(db.logs) ? db.logs : [];

  saveEntities(tenantId,factoryId,db);
  return db;
}

export function saveEntities(tenantId:string, factoryId:string, db:EFEntitiesDB){
  if(typeof window === "undefined") return;
  localStorage.setItem(KEY(tenantId,factoryId), JSON.stringify(db));
}

/**
 * Seed a realistic cross-department graph:
 * planning -> procurement -> warehouse -> production -> quality -> logistics -> finance
 * plus: hse/maintenance/engineering/it/hr supporting production
 */
export function ensureSeed(tenantId:string, factoryId:string){
  const db = loadEntities(tenantId,factoryId);
  if(db.requests.length || db.tasks.length || db.docs.length || db.kpis.length){
    return db;
  }

  const now = Date.now();
  const day = 24*3600*1000;

  const mkReq = (fromDept:string,toDept:string,category:string,title:string,desc:string,inputs:string[],outputs:string[],status:EFStatus,offsetDays:number) => {
    const id = uid();
    const dueAt = now + offsetDays*day;
    db.requests.push({
      id, tenantId, factoryId,
      fromDept, toDept, category, title,
      description: desc,
      requiredInputs: inputs,
      expectedOutputs: outputs,
      status,
      createdAt: now - 2*day,
      dueAt
    });
    return id;
  };

  const mkTask = (deptId:string,title:string,summary:string,outputs:string[],priority:EFPriority,hrs:number,closeInDays:number,remH:number,linkedRequestId?:string) => {
    const id = uid();
    db.tasks.push({
      id, tenantId, factoryId,
      deptId, title, summary, outputs,
      status:"open",
      priority,
      durationH: hrs,
      closeInDays,
      reminderH: remH,
      postpones: 0,
      postponeLimit: 3,
      createdAt: now - day,
      dueAt: now + closeInDays*day,
      linkedRequestId
    });
    return id;
  };

  const mkApproval = (requestId:string, step:number, approverDept:string) => {
    db.approvals.push({
      id: uid(),
      tenantId, factoryId,
      requestId, step,
      approverDept,
      status: "pending",
      createdAt: now - day
    });
  };

  const mkDoc = (ownerDept:string, docType:string, title:string, version:string, status:"draft"|"issued"|"superseded", relatedRequestId?:string) => {
    db.docs.push({
      id: uid(),
      tenantId, factoryId,
      ownerDept, docType, title,
      version, status,
      createdAt: now - day,
      relatedRequestId
    });
  };

  const mkKPI = (deptId:string,name:string,value:number,target:number,unit:string,trend:"up"|"down"|"flat") => {
    db.kpis.push({
      id: uid(),
      tenantId, factoryId,
      deptId, name, value, target, unit, trend,
      updatedAt: now
    });
  };

  const mkReading = (deptId:string,name:string,value:number,unit:string,offsetH:number) => {
    db.readings.push({
      id: uid(),
      tenantId, factoryId,
      deptId, name, value, unit,
      at: now - offsetH*3600*1000
    });
  };

  const mkLog = (deptId:string, level:"info"|"warn"|"risk", message:string, offsetH:number, relatedRequestId?:string) => {
    db.logs.push({
      id: uid(),
      tenantId, factoryId,
      deptId, level, message,
      at: now - offsetH*3600*1000,
      relatedRequestId
    });
  };

  // Core chain
  const r1 = mkReq("planning","procurement","RFQ","RFQ package for approved plan",
    "Please issue RFQs based on the weekly plan and confirm lead times.",
    ["Weekly plan","Specs shortlist","Target budget ranges"],
    ["RFQs","Lead time summary","Preferred vendor short list"],
    "submitted", 2);

  mkApproval(r1,1,"procurement");
  mkTask("procurement","Issue RFQs","Send RFQs + collect offers (minimum 3).",["RFQ set","Offers table","Lead time matrix"],"P1",2.0,2,6,r1);
  mkDoc("procurement","RFQ","RFQ Package  Week 01","v0.1","issued",r1);

  const r2 = mkReq("procurement","warehouse","Inbound planning","Prepare inbound slots",
    "Warehouse: reserve inbound slots based on expected deliveries and storage rules.",
    ["Lead time summary","Expected delivery list"],
    ["Inbound schedule","Storage allocation"],
    "submitted", 3);
  mkApproval(r2,1,"warehouse");
  mkTask("warehouse","Prepare inbound schedule","Reserve inbound windows and allocate zones.",["Inbound schedule","Zone allocation"],"P1",1.5,3,8,r2);

  const r3 = mkReq("warehouse","production","Material release","Release materials to production",
    "Issue material slips to production according to plan and stock rules.",
    ["Stock levels","Inbound schedule","Work orders"],
    ["Issue slips","Material release log"],
    "submitted", 2);
  mkApproval(r3,1,"production");
  mkTask("production","Open work orders","Start production batch and record daily logs.",["Daily production log","Batch IDs"],"P1",3.0,2,8,r3);

  const r4 = mkReq("production","quality","Inspection request","QC inspection for batch",
    "Request QC inspection for produced batch before dispatch.",
    ["Batch IDs","Production log","ITP checkpoints"],
    ["Inspection report","Approval / NCR"],
    "in_review", 1);
  mkApproval(r4,1,"quality");
  mkTask("quality","Perform inspection","Inspect batch vs ITP, issue approval or NCR.",["Inspection report","Approval/NCR"],"P1",2.0,1,4,r4);
  mkDoc("quality","ITP","ITP Summary  Batch Inspection","v1.0","issued");

  const r5 = mkReq("quality","logistics","Dispatch authorization","Authorize dispatch",
    "Authorize dispatch after QC approval and verify packing/labels.",
    ["QC approval","Dispatch plan"],
    ["Dispatch note","Delivery proof template"],
    "submitted", 2);
  mkApproval(r5,1,"logistics");
  mkTask("logistics","Prepare dispatch","Prepare dispatch note and schedule delivery.",["Dispatch note","Delivery schedule"],"P2",1.5,2,6,r5);
  mkDoc("logistics","DispatchNote","Dispatch Note  Template","v0.1","issued",r5);

  const r6 = mkReq("logistics","finance","Invoice trigger","Generate invoice",
    "Finance: generate invoice based on delivery proof and dispatch note.",
    ["Delivery proof","Dispatch note","Client PO/contract terms"],
    ["Invoice","Statement entry"],
    "draft", 3);
  mkApproval(r6,1,"finance");
  mkTask("finance","Prepare invoice","Draft invoice with references and attach documents.",["Invoice draft","Statement entry"],"P2",2.0,3,12,r6);
  mkDoc("finance","Invoice","Invoice Draft  Delivery 01","v0.1","draft",r6);

  // Support departments
  const r7 = mkReq("hse","production","Permit","Hot work / site permit",
    "Issue permit and safety checklist before execution.",
    ["Site conditions","Risk assessment"],
    ["Permit","Checklist signed"],
    "submitted", 1);
  mkApproval(r7,1,"hse");
  mkTask("hse","Issue permit","Issue permit + record checklist.",["Permit","Checklist"],"P1",1.0,1,4,r7);

  const r8 = mkReq("maintenance","production","PM window","Preventive maintenance window",
    "Schedule PM window to avoid downtime during peak plan.",
    ["Machine hours","Downtime history"],
    ["PM schedule","Maintenance log"],
    "submitted", 4);
  mkApproval(r8,1,"maintenance");
  mkTask("maintenance","Plan PM","Create PM schedule for critical machines.",["PM schedule","Log"],"P2",1.5,4,24,r8);

  const r9 = mkReq("engineering","production","Method","Method statement / setup",
    "Provide setup method statement and checks for quality critical steps.",
    ["Drawings","Specs"],
    ["Method statement","Setup checklist"],
    "submitted", 2);
  mkApproval(r9,1,"engineering");
  mkTask("engineering","Prepare method","Issue method statement and checklist.",["Method statement","Checklist"],"P2",2.0,2,8,r9);
  mkDoc("engineering","MethodStatement","Method Statement  Setup","v0.1","issued",r9);

  const r10 = mkReq("it","all","Automation","Dashboard wiring (prototype)",
    "Wire the prototype dashboards and ensure all logs/requests are traceable.",
    ["Events","User actions"],
    ["Dashboards","Audit events"],
    "submitted", 5);
  mkTask("it","Wire dashboards","Connect mock KPIs and request lists to hub.",["Hub dashboards","Events"],"P3",3.0,5,24);

  const r11 = mkReq("hr","all","Compliance","Basic onboarding compliance",
    "Define basic onboarding compliance and accountability rules.",
    ["User roles","Attendance rules"],
    ["Roster template","Compliance checklist"],
    "submitted", 7);
  mkTask("hr","Prepare compliance pack","Create roster + compliance checklist templates.",["Roster template","Checklist"],"P3",2.0,7,48);

  // KPIs (per dept)
  mkKPI("production","Daily output", 62, 80, "%", "up");
  mkKPI("quality","First-pass yield", 94, 97, "%", "flat");
  mkKPI("warehouse","Stock accuracy", 91, 98, "%", "up");
  mkKPI("logistics","On-time delivery", 87, 95, "%", "down");
  mkKPI("procurement","Lead time reliability", 78, 90, "%", "up");
  mkKPI("finance","Collections health", 72, 85, "%", "flat");
  mkKPI("hse","Incident-free days", 12, 30, "days", "up");
  mkKPI("maintenance","Planned downtime", 3.5, 4.0, "hrs/week", "flat");
  mkKPI("engineering","Submittal cycle", 6, 4, "days", "down");
  mkKPI("it","System stability", 98, 99, "%", "flat");
  mkKPI("hr","Staff readiness", 65, 85, "%", "up");
  mkKPI("planning","Plan adherence", 74, 90, "%", "up");

  // Readings + logs (lightweight but real-looking)
  ["production","quality","warehouse","logistics","procurement","finance","hse","maintenance","engineering","it","hr","planning"].forEach((d,i)=>{
    mkReading(d,"Load", 55 + (i%7)*4, "%", 2 + i);
    mkReading(d,"Queue", 10 + (i%5)*3, "items", 6 + i);
    mkReading(d,"Risk", 2 + (i%4), "score", 12 + i);

    mkLog(d,"info", "Routine check completed.", 3 + i);
    mkLog(d,"warn", "Pending handoff detected (follow upstream).", 8 + i);
  });

  mkLog("quality","risk","QC bottleneck risk: inspection queue rising.", 5, r4);
  mkLog("logistics","warn","Dispatch waiting for approval completion.", 7, r5);

  db.seededAt = now;
  saveEntities(tenantId,factoryId,db);
  return db;
}

export function getDeptView(db:EFEntitiesDB, deptId:string){
  return {
    inboundRequests: db.requests.filter(r=>r.toDept===deptId),
    outboundRequests: db.requests.filter(r=>r.fromDept===deptId),
    approvals: db.approvals.filter(a=>{
      const req = db.requests.find(r=>r.id===a.requestId);
      return a.approverDept===deptId || req?.toDept===deptId || req?.fromDept===deptId;
    }),
    docs: db.docs.filter(d=>d.ownerDept===deptId),
    tasks: db.tasks.filter(t=>t.deptId===deptId),
    kpis: db.kpis.filter(k=>k.deptId===deptId),
    readings: db.readings.filter(x=>x.deptId===deptId).sort((a,b)=>b.at-a.at).slice(0,24),
    logs: db.logs.filter(x=>x.deptId===deptId).sort((a,b)=>b.at-a.at).slice(0,30),
  };
}

export function createRequest(db:EFEntitiesDB, tenantId:string, factoryId:string, payload:Omit<EFRequest,"id"|"tenantId"|"factoryId"|"createdAt">){
  const req:EFRequest = {
    id: uid(),
    tenantId, factoryId,
    createdAt: Date.now(),
    ...payload,
  };
  db.requests.unshift(req);
  return req;
}

export function createTask(db:EFEntitiesDB, tenantId:string, factoryId:string, payload:Omit<EFTask,"id"|"tenantId"|"factoryId"|"createdAt"|"postpones">){
  const t:EFTask = {
    id: uid(),
    tenantId, factoryId,
    createdAt: Date.now(),
    postpones: 0,
    ...payload,
  };
  db.tasks.unshift(t);
  return t;
}

export function createDoc(db:EFEntitiesDB, tenantId:string, factoryId:string, payload:Omit<EFDoc,"id"|"tenantId"|"factoryId"|"createdAt">){
  const d:EFDoc = {
    id: uid(),
    tenantId, factoryId,
    createdAt: Date.now(),
    ...payload,
  };
  db.docs.unshift(d);
  return d;
}

export function createReading(db:EFEntitiesDB, tenantId:string, factoryId:string, payload:Omit<EFReading,"id"|"tenantId"|"factoryId">){
  const r:EFReading = { id: uid(), tenantId, factoryId, ...payload };
  db.readings.unshift(r);
  return r;
}

export function createLog(db:EFEntitiesDB, tenantId:string, factoryId:string, payload:Omit<EFLog,"id"|"tenantId"|"factoryId">){
  const l:EFLog = { id: uid(), tenantId, factoryId, ...payload };
  db.logs.unshift(l);
  return l;
}

export function transitionRequestStatus(db:EFEntitiesDB, tenantId:string, factoryId:string, requestId:string, nextStatus:EFStatus){
  const req = db.requests.find(r=>r.id===requestId);
  if(!req) return;

  req.status = nextStatus;

  // prototype rule engine:
  // approved => issue doc + close linked task + log
  if(nextStatus==="approved"){
    // issue an "Approval Output" doc in target dept
    const doc:EFDoc = {
      id: (globalThis.crypto as any)?.randomUUID?.() ?? ("id_"+Math.random().toString(16).slice(2)),
      tenantId, factoryId,
      ownerDept: req.toDept,
      docType: "ApprovalOutput",
      title: `Approval Output  ${req.title}`,
      version: "v1.0",
      status: "issued",
      createdAt: Date.now(),
      relatedRequestId: req.id,
    };
    db.docs.unshift(doc);

    // close linked task if present
    if(req.relatedTaskId){
      const t = db.tasks.find(x=>x.id===req.relatedTaskId);
      if(t) t.status = "done";
    }

    db.logs.unshift({
      id: (globalThis.crypto as any)?.randomUUID?.() ?? ("id_"+Math.random().toString(16).slice(2)),
      tenantId, factoryId,
      deptId: req.toDept,
      level: "info",
      message: `Request approved -> issued doc + closed linked task. (${req.title})`,
      at: Date.now(),
      relatedRequestId: req.id,
    });
  }

  // rejected => log + keep tasks open
  if(nextStatus==="rejected"){
    db.logs.unshift({
      id: (globalThis.crypto as any)?.randomUUID?.() ?? ("id_"+Math.random().toString(16).slice(2)),
      tenantId, factoryId,
      deptId: req.toDept,
      level: "warn",
      message: `Request rejected -> rework required. (${req.title})`,
      at: Date.now(),
      relatedRequestId: req.id,
    });
  }
}
