"use client";
import React, { useEffect } from "react";
import EFQuickLinks12 from "../_components/EFQuickLinks12";
import { seedIfEmpty } from "../_lib/efStore";

export default function ClientHome(){
  useEffect(()=>{ seedIfEmpty(); },[]);
  return (
    <div className="ef-home">
      <div className="ef-glass ef-pad">
        <div className="ef-title-lg">Client Console</div>
        <div className="ef-muted">
          Client scope: track operations, approvals, docs, KPI snapshots — across departments (prototype). You can also start a new tenant tour.
        </div>
        <div className="ef-row ef-gap ef-mt">
          <a className="ef-btn" href="/efactory">Home</a>
          <a className="ef-btn" href="/efactory/hub">Hub</a>
          <a className="ef-btn" href="/efactory/departments">Departments</a>
          <a className="ef-btn ef-btn-primary" href="/efactory/onboarding">New Client Tour</a>
        </div>
      </div>

      <EFQuickLinks12 title="Departments  Quick Access (Client)" />
    </div>
  );
}