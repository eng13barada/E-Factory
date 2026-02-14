"use client";

import EFDeptQuickLinks from "../_components/EFDeptQuickLinks";

export default function DepartmentsExplorer() {
  return (
    <div className="ef-page">
      <div className="ef-shell">
        <div className="ef-card ef-glass">
          <div className="ef-h1">Departments Explorer</div>
          <div className="ef-muted">
            Navigate to any department console. Each console contains Readings + Logs + Requests + Approvals + Docs + Tasks + KPI (prototype).
          </div>
          <div style={{ marginTop: 12 }}>
            <EFDeptQuickLinks />
          </div>
        </div>
      </div>
    </div>
  );
}