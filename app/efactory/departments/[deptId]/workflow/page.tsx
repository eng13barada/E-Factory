"use client";

import React from "react";
import EFWorkflowPanel from "@/app/efactory/_components/EFWorkflowPanel";

export default function DepartmentWorkflowPage({ params }: { params: { deptId: string } }) {
  const deptId = params?.deptId || "general";

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-sm opacity-70">Department</div>
          <div className="text-2xl font-semibold">Workflow Console</div>
          <div className="text-xs opacity-70 mt-1">
            This is the live mock integration for: Requests  Approvals  Docs  Tasks  KPI
          </div>
        </div>
        <a className="ef-pill ef-clickable" href={`/efactory/departments/${deptId}`} title="Back to Department">
          Back
        </a>
      </div>

      <EFWorkflowPanel deptId={deptId} />
    </div>
  );
}