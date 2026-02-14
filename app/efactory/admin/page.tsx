"use client";
import React, { useEffect } from "react";
import EFQuickLinks12 from "../_components/EFQuickLinks12";
import { seedIfEmpty } from "../_lib/efStore";

export default function AdminHome(){
  useEffect(()=>{ seedIfEmpty(); },[]);
  return (
    <div className="ef-home">
      <div className="ef-glass ef-pad">
        <div className="ef-title-lg">Admin Console</div>
        <div className="ef-muted">
          Admin scope: tenants/factories/departments/roles/users (prototype UI). Start onboarding to add a new client tenant.
        </div>
        <div className="ef-row ef-gap ef-mt">
          <a className="ef-btn" href="/efactory">Home</a>
          <a className="ef-btn" href="/efactory/hub">Hub</a>
          <a className="ef-btn" href="/efactory/departments">Departments</a>
          <a className="ef-btn ef-btn-primary" href="/efactory/admin/onboarding">New Client Tour</a>
        </div>
      </div>

      <EFQuickLinks12 title="Departments  Quick Access (Admin)" />
    </div>
  );
}