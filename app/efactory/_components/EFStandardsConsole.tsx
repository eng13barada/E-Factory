"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

import {
  EF_STANDARDS,
  CURRENT_ALIGNMENT,
  EXPANDABLE_ALIGNMENT,
  INPUT_LEVELS,
  type EFInputLevel,
  computeGapHints,
} from "../_lib/standards";

import styles from "./EFStandardsConsole.module.css";
import EFIcon, { IconShield, IconChart } from "./EFIcons";

type Mode = "collapsed" | "expanded";

function Pill({ children }: { children: React.ReactNode }) {
  return <span className={styles.pill}>{children}</span>;
}

function Badge({ text }: { text: string }) {
  return <span className={styles.badge}>{text}</span>;
}

export default function EFStandardsConsole() {
  const [mode, setMode] = useState<Mode>("expanded");
  const [level, setLevel] = useState<EFInputLevel>("essential");
  const [restrict, setRestrict] = useState<boolean>(false);

  const selected = useMemo(() => {
    return restrict ? ["iso-9001", "iso-45001"] : CURRENT_ALIGNMENT.selected;
  }, [restrict]);

  const selectedStandards = useMemo(() => {
    return selected.map(id => EF_STANDARDS.find(s => s.id === id)).filter(Boolean) as any[];
  }, [selected]);

  const gaps = useMemo(() => {
    return computeGapHints({ selectedStandards: selected, inputLevel: level, currentEvidenceCount: level === "essential" ? 3 : 6 });
  }, [selected, level]);

  const medals = [
    {
      title: "Zero-Context Drift Onboarding",
      desc: "A single evolving client root-file prevents disconnected assumptions across the system.",
    },
    {
      title: "Evidence-First Operations",
      desc: "Requests/Approvals automatically create traceable Docs + Tasks + Logs.",
    },
    {
      title: "Standards-Ready by Design",
      desc: "Alignment overlays can reshape outputs based on chosen ISO/ITSM/Governance frameworks.",
    },
    {
      title: "Offline-first + Kiosk-ready (Roadmap)",
      desc: "Designed for shop-floor tablets and resilient field operations.",
    },
    {
      title: "Unified Factory Brain",
      desc: "One hub to connect all departments with shared entities and accountability.",
    },
  ];

  const lvlMeta = INPUT_LEVELS.find(l => l.id === level)!;

  return (
    <div className={styles.shell}>
      <div className={styles.head}>
        <div>
          <div className={styles.h1}>Standards & Compliance Console</div>
          <div className={styles.sub}>
            Prototype alignment layer  choose input level, view evidence gaps, and preview restricted compliance profiles.
          </div>
        </div>

        <div className={styles.headActions}>
          <button className={styles.btnGhost} onClick={() => setMode(m => (m === "expanded" ? "collapsed" : "expanded"))}>
            {mode === "expanded" ? "Collapse view" : "Expand view"}
          </button>

          <Link className={styles.btnGhost} href="/efactory/hub" title="Back to Operations Hub">
            Hub
          </Link>

          <Link className={styles.btnPrimary} href="/efactory/departments" title="Departments Explorer">
            Departments
          </Link>
        </div>
      </div>

      <div className={styles.kpiStrip}>
        <Pill><IconShield size={16} /> Default alignment: <b>{CURRENT_ALIGNMENT.mode}</b></Pill>
        <Pill><IconChart size={16} /> Selected standards: <b>{selected.length}</b></Pill>
        <Pill>Input level: <b>{lvlMeta.label}</b></Pill>

        <label className={styles.switchRow} title="Restrict alignment pack (prototype)">
          <input type="checkbox" checked={restrict} onChange={(e)=>setRestrict(e.target.checked)} />
          <span className={styles.switchTxt}>Restrict standards profile</span>
        </label>

        <select className={styles.select} value={level} onChange={(e)=>setLevel(e.target.value as any)} title="Input level affects evidence density">
          {INPUT_LEVELS.map(l => <option key={l.id} value={l.id}>{l.label}  {l.tagline}</option>)}
        </select>
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            Medals (prototype positioning) <Badge text="editable" />
          </div>
          <div className={styles.muted}>
            These are *positioning* medals (not factual certifications). You can rewrite them per client/tenant.
          </div>

          <div className={styles.medals}>
            {medals.map((m, idx) => (
              <div className={styles.medal} key={idx}>
                <div className={styles.medalIcon}>
                  <EFIcon name="shield" size={18} />
                </div>
                <div>
                  <div className={styles.medalTitle}>{m.title}</div>
                  <div className={styles.muted}>{m.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Input Level Impact</div>
          <div className={styles.hr} />

          <div className={styles.levelBox}>
            <div className={styles.levelHeader}>
              <div className={styles.levelName}>{lvlMeta.label}</div>
              <div className={styles.muted}>{lvlMeta.tagline}</div>
            </div>

            <div className={styles.levelGrid}>
              <div className={styles.levelCol}>
                <div className={styles.levelColTitle}>What you get</div>
                <ul className={styles.ul}>
                  {lvlMeta.whatYouGet.map((x,i)=><li key={i}>{x}</li>)}
                </ul>
              </div>

              <div className={styles.levelCol}>
                <div className={styles.levelColTitle}>Minimum human core (guide)</div>
                <div className={styles.muted}>Depends on operational complexity.</div>
                <div className={styles.staff}>
                  <div className={styles.staffRow}><span>Small ops</span><b>{lvlMeta.minHumanCore.smallOps}</b></div>
                  <div className={styles.staffRow}><span>Mid ops</span><b>{lvlMeta.minHumanCore.midOps}</b></div>
                  <div className={styles.staffRow}><span>Large ops</span><b>{lvlMeta.minHumanCore.largeOps}</b></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Selected Standards</div>
          <div className={styles.hr} />

          <div className={styles.list}>
            {selectedStandards.map((s:any) => (
              <div key={s.id} className={styles.item}>
                <div className={styles.itemTop}>
                  <div className={styles.itemTitle}>{s.name}</div>
                  <span className={styles.tag}>{s.category}</span>
                </div>
                <div className={styles.muted}>{s.summary}</div>

                {mode === "expanded" && (
                  <div className={styles.detailGrid}>
                    <div>
                      <div className={styles.detailTitle}>Key artifacts</div>
                      <div className={styles.chips}>
                        {s.keyArtifacts.slice(0,6).map((x:string,i:number)=><span className={styles.chip} key={i}>{x}</span>)}
                      </div>
                    </div>
                    <div>
                      <div className={styles.detailTitle}>Typical evidence</div>
                      <div className={styles.chips}>
                        {s.typicalEvidence.slice(0,6).map((x:string,i:number)=><span className={styles.chip} key={i}>{x}</span>)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Expandable Standards (optional)</div>
          <div className={styles.muted}>Available for future enabling per tenant / per project.</div>
          <div className={styles.hr} />
          <div className={styles.chips}>
            {EXPANDABLE_ALIGNMENT.map(s => (
              <span key={s.id} className={styles.chip}>{s.name}</span>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Gap Report (prototype)</div>
          <div className={styles.muted}>If client changes standards profile, system can generate a motivating plan of missing inputs/evidence.</div>
          <div className={styles.hr} />

          <div className={styles.list}>
            {gaps.map(g => (
              <div className={styles.item} key={g.standardId}>
                <div className={styles.itemTop}>
                  <div className={styles.itemTitle}>{g.standardName}</div>
                  <span className={styles.tag}>{g.gap === 0 ? "OK" : `Gap ${g.gap}`}</span>
                </div>

                <div className={styles.muted}>
                  Evidence: <b>{g.currentEvidence}</b> / {g.requiredEvidence}
                </div>

                {mode === "expanded" && (
                  <ul className={styles.ul}>
                    {g.nextActions.map((x:string,i:number)=> <li key={i}>{x}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.footerNote}>
        <span className={styles.muted}>
          Next iteration: bind standards profile to tenant/project (requires owner approval), auto-generate PDF evidence pack, and compute gaps from actual logs/docs/tasks.
        </span>
      </div>
    </div>
  );
}