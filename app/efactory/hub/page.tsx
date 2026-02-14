"use client";

import EFHubDashboard from "../_components/EFHubDashboard";

export default function EFHubPage() {
  return (
    <div className="ef-page">
      <div className="ef-shell">
        <div className="ef-card ef-glass">
          <EFHubDashboard />
        </div>
      </div>
    </div>
  );
}