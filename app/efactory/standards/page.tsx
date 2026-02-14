"use client";

import EFStandardsConsole from "../_components/EFStandardsConsole";

export default function EFStandardsPage() {
  return (
    <div className="ef-page">
      <div className="ef-shell">
        <div className="ef-card ef-glass">
          <EFStandardsConsole />
        </div>
      </div>
    </div>
  );
}