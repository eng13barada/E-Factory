"use client";
import React from "react";

export default function EFMedals(){
  const medals = [
    {
      k: "first",
      title: "World-first by design",
      sub: "Offline-first + multi-tenant factory OS.",
    },
    {
      k: "evidence",
      title: "Evidence-grade operations",
      sub: "Requests  Approvals  Docs  Tasks  KPI chain.",
    },
    {
      k: "ai",
      title: "AI-assisted governance",
      sub: "Guided onboarding + standards profiles + gap hints.",
    }
  ];

  const five = [
    "Offline-first factory operations UI (fast, field-ready).",
    "Standards profile engine that reshapes outputs (prototype).",
    "Cross-department evidence chain (Docs/Approvals/Tasks/KPIs).",
    "Guided onboarding that generates a living client master profile.",
    "One UI system that stays consistent across factories & projects."
  ];

  return (
    <div className="ef-glass ef-pad ef-medals">
      <div className="ef-row ef-between ef-center">
        <div>
          <div className="ef-title-sm">Medals</div>
          <div className="ef-muted">Motivation layer (prototype). These are positioning statements we will keep backing with features.</div>
        </div>
        <div className="ef-badge ef-badge-blue">v0.1 draft</div>
      </div>

      <div className="ef-grid-3 ef-mt">
        {medals.map(m => (
          <div key={m.k} className="ef-card-mini ef-hover">
            <div className="ef-medal-dot" />
            <div className="ef-medal-title">{m.title}</div>
            <div className="ef-muted">{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="ef-divider" />

      <div className="ef-title-sm">First in the world  5 angles well keep validating</div>
      <ul className="ef-list">
        {five.map((x,i)=> <li key={i}>{x}</li>)}
      </ul>
    </div>
  );
}