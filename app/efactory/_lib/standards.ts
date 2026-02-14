/**
 * EF Standards & Alignment registry (Prototype)
 * -------------------------------------------------------------
 * This file is intentionally "export-complete" to avoid runtime
 * build breaks when components import specific symbols.
 */

export type EFInputLevel = "essential" | "enhanced" | "pro";

export const INPUT_LEVELS: Array<{
  id: EFInputLevel;
  label: string;
  tagline: string;
  whatYouGet: string[];
  minHumanCore: { smallOps: number; midOps: number; largeOps: number };
}> = [
  {
    id: "essential",
    label: "Essential",
    tagline: "Minimum viable control  reliable basics",
    whatYouGet: [
      "Core requests + approvals + tasks",
      "Traceable logs + basic docs",
      "Baseline dashboards (KPI starter set)",
    ],
    minHumanCore: { smallOps: 2, midOps: 4, largeOps: 6 },
  },
  {
    id: "enhanced",
    label: "Enhanced",
    tagline: "Stronger governance ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â higher precision outputs",
    whatYouGet: [
      "Structured records + richer evidence trails",
      "Better KPI coverage & trend visibility",
      "Faster audit-readiness with fewer gaps",
    ],
    minHumanCore: { smallOps: 3, midOps: 6, largeOps: 10 },
  },
  {
    id: "pro",
    label: "Pro",
    tagline: "Audit-grade operations  premium clarity & credibility",
    whatYouGet: [
      "Policy-driven workflows (Rule Engine ready)",
      "Standards-aligned evidence packs",
      "Higher data density + insight quality",
    ],
    minHumanCore: { smallOps: 4, midOps: 8, largeOps: 14 },
  },
];

export type EFStandardCategory =
  | "Quality"
  | "HSE"
  | "Environment"
  | "Security"
  | "Continuity"
  | "Energy"
  | "Governance"
  | "Project"
  | "ITSM"
  | "Audit"
  | "Privacy";

export type EFStandard = {
  id: string;
  name: string;
  category: EFStandardCategory;
  summary: string;
  keyArtifacts: string[];
  departments: string[]; // reference dept ids loosely
  typicalEvidence: string[];
};

export const EF_STANDARDS: EFStandard[] = [
  {
    id: "iso-9001",
    name: "ISO 9001 (Quality Management)",
    category: "Quality",
    summary: "Quality policy, process control, and continuous improvement with auditable records.",
    keyArtifacts: ["QMS Policy", "ITP/QCP", "NCR/CAR", "Inspection Records", "Calibration Register"],
    departments: ["quality", "production", "engineering", "procurement"],
    typicalEvidence: ["Approvals trail", "Inspection logs", "Document control", "Corrective actions"],
  },
  {
    id: "iso-45001",
    name: "ISO 45001 (Occupational H&S)",
    category: "HSE",
    summary: "H&S governance, hazards, risk controls, and incident management evidence.",
    keyArtifacts: ["Risk Register", "Toolbox Talks", "Incident Reports", "Permits", "Training Matrix"],
    departments: ["hse", "production", "maintenance", "warehouse", "logistics"],
    typicalEvidence: ["Near-miss log", "Permit approvals", "PPE compliance checks", "Training records"],
  },
  {
    id: "iso-14001",
    name: "ISO 14001 (Environmental Management)",
    category: "Environment",
    summary: "Environmental aspects/impacts, controls, and sustainability documentation.",
    keyArtifacts: ["EMS Policy", "Waste Logs", "Environmental Risk Register", "Compliance Checklist"],
    departments: ["hse", "warehouse", "logistics", "maintenance"],
    typicalEvidence: ["Waste transfer notes", "Spill logs", "Compliance audits", "Supplier declarations"],
  },
  {
    id: "iso-27001",
    name: "ISO/IEC 27001 (Information Security)",
    category: "Security",
    summary: "Security controls and governance for systems, data, and access.",
    keyArtifacts: ["Access Control Policy", "Asset Register", "Change Log", "Incident Response Plan"],
    departments: ["it", "hr", "finance", "engineering"],
    typicalEvidence: ["Role-based access approvals", "Audit logs", "Backup evidence", "Security reviews"],
  },
  {
    id: "iso-22301",
    name: "ISO 22301 (Business Continuity)",
    category: "Continuity",
    summary: "BCP governance and continuity readiness for critical operations.",
    keyArtifacts: ["BCP", "BIA", "Recovery Procedures", "Test Reports"],
    departments: ["planning", "it", "production", "warehouse", "logistics"],
    typicalEvidence: ["Drill logs", "Recovery tasks", "Backup tests", "Continuity approvals"],
  },
  {
    id: "iso-19011",
    name: "ISO 19011 (Auditing Guidelines)",
    category: "Audit",
    summary: "Audit programs, evidence collection, and reporting structures.",
    keyArtifacts: ["Audit Plan", "Audit Checklist", "Audit Findings", "Corrective Actions"],
    departments: ["quality", "hse", "it", "finance"],
    typicalEvidence: ["Audit trail completeness", "Findings records", "CAPA closure proof"],
  },
  {
    id: "itil-4",
    name: "ITIL 4 (IT Service Management)",
    category: "ITSM",
    summary: "Service operations, incident/problem/change, and service governance.",
    keyArtifacts: ["Incident Log", "Change Requests", "Service Catalog", "SLA/KPI"],
    departments: ["it"],
    typicalEvidence: ["Ticket lifecycle", "Change approvals", "Release notes", "Service dashboards"],
  },
  {
    id: "cobit-2019",
    name: "COBIT 2019 (IT Governance)",
    category: "Governance",
    summary: "Governance objectives for IT control, risk, and value delivery.",
    keyArtifacts: ["Governance Matrix", "Risk Controls", "KPIs", "Decision Records"],
    departments: ["it", "finance", "management"],
    typicalEvidence: ["Decision logs", "Risk acceptance approvals", "Control evidence"],
  },
  {
    id: "pmbok",
    name: "PMI PMBOK / Project Governance",
    category: "Project",
    summary: "Project controls, baselines, change management, and stakeholder reporting.",
    keyArtifacts: ["WBS", "Schedule Baseline", "Risk Register", "Change Log", "Stakeholder Log"],
    departments: ["planning", "engineering", "procurement", "finance"],
    typicalEvidence: ["Baseline approvals", "Change impacts", "Milestone dashboards"],
  },
  {
    id: "gdpr",
    name: "GDPR (Privacy, where applicable)",
    category: "Privacy",
    summary: "Personal data governance: lawful processing, retention, and access control.",
    keyArtifacts: ["Data Map", "Retention Policy", "Access Requests", "Processor Agreements"],
    departments: ["it", "hr", "finance"],
    typicalEvidence: ["Access logs", "Retention rules", "DPA records", "Request workflows"],
  },
];

export type EFAlignmentMode = "full" | "restricted" | "per_project";

export type EFAlignmentSelection = {
  mode: EFAlignmentMode;
  selected: string[]; // standard ids
  note?: string;
};

export const CURRENT_ALIGNMENT: EFAlignmentSelection = {
  mode: "full",
  selected: ["iso-9001", "iso-45001", "iso-14001", "iso-27001", "iso-22301"],
  note: "Default alignment pack (prototype).",
};

export const EXPANDABLE_ALIGNMENT: EFStandard[] = EF_STANDARDS.filter(
  s => !CURRENT_ALIGNMENT.selected.includes(s.id)
);

export function getStandardsByIds(ids: string[]): EFStandard[] {
  // helper for defensive use
  return ids.map(id => EF_STANDARDS.find(s => s.id === id)).filter(Boolean) as EFStandard[];
}

/**
 * Very lightweight gap model (prototype):
 * - The real version will compare standard requirements vs available evidence.
 * - Here we return hints based on selected standards + input level.
 */
export function computeGapHints(args: {
  selectedStandards: string[];
  inputLevel: EFInputLevel;
  currentEvidenceCount?: number;
}) {
  const standards = (args?.selectedStandards ?? CURRENT_ALIGNMENT?.selected ?? []);

  const level = args.inputLevel ?? "essential";
  const base = level === "essential" ? 7 : level === "enhanced" ? 4 : 2;

  const hints = standards.map((sid, i) => {
    const s = EF_STANDARDS.find(x => x.id === sid);
    const needed = base + (i % 3);
    const have = Math.max(0, (args.currentEvidenceCount ?? 3) - i);
    const gap = Math.max(0, needed - have);

    return {
      standardId: sid,
      standardName: s?.name ?? sid,
      requiredEvidence: needed,
      currentEvidence: have,
      gap,
      nextActions: gap === 0
        ? ["Keep capturing evidence consistently", "Run periodic audits"]
        : [
            "Add missing logs (inspections / approvals / records)",
            "Enable stronger document control routines",
            "Assign owners & due dates for gaps",
          ],
    };
  });

  return hints;
}

/**
 * These two are referenced by some components in your codebase screenshots.
 * We keep them as aliases so imports won't break.
 */
export const CURRENT_ALIGNMENT_IDS = CURRENT_ALIGNMENT.selected;

export const EXPANDABLE_ALIGNMENT_IDS = EXPANDABLE_ALIGNMENT.map(s => s.id);