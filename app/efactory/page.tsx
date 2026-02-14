"use client";
import React, { useState } from "react";
import EFCompliancePanel from "./_components/EFCompliancePanel";
import EFMedals from "./_components/EFMedals";
import EFModal from "./_components/EFModal";

export default function EFactoryHome(){
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div className="ef-home">
      <div className="ef-hero ef-glass ef-pad">
        <div className="ef-row ef-between ef-center">
          <div>
            <div className="ef-title-lg">E-Factory</div>
            <div className="ef-muted">
              Choose your console. E-Factory UI is permanently isolated from the RiyadhStone website.
            </div>
          </div>
          <button className="ef-btn ef-btn-primary" onClick={()=>setAboutOpen(true)}>What is this?</button>
        </div>

        <div className="ef-grid-2 ef-mt">
          <a className="ef-card ef-hover" href="/efactory/admin">
            <div className="ef-card-title">ADMIN</div>
            <div className="ef-muted">Tenants, factories, departments, roles, users.</div>
            <div className="ef-row ef-gap ef-mt-sm">
              <span className="ef-pill"><span className="ef-dot dot-green" /> Active</span>
              <span className="ef-pill"><span className="ef-dot dot-neutral" /> Secure path</span>
            </div>
          </a>

          <a className="ef-card ef-hover" href="/efactory/client">
            <div className="ef-card-title">CLIENT</div>
            <div className="ef-muted">Project status, documents, requests, custom actions.</div>
            <div className="ef-row ef-gap ef-mt-sm">
              <span className="ef-pill"><span className="ef-dot dot-blue" /> Track</span>
              <span className="ef-pill"><span className="ef-dot dot-amber" /> Approvals</span>
            </div>
          </a>
        </div>
      </div>

      <div className="ef-stack">
        <EFCompliancePanel />
        <EFMedals />
      </div>

      <EFModal open={aboutOpen} title="E-Factory (short)" onClose={()=>setAboutOpen(false)} wide>
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Concept</div>
          <ul className="ef-list ef-mt">
            <li>Multi-tenant factory OS (Admin + Client + Departments).</li>
            <li>Evidence chain: Requests  Approvals  Docs  Tasks  KPIs.</li>
            <li>Standards alignment guidance (prototype)  certification is external.</li>
            <li>Offline-first UI philosophy (fast on site).</li>
          </ul>
        </div>
      </EFModal>
    </div>
  );
}