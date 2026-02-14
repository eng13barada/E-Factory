"use client";

import Link from "next/link";
import { EF_DEPARTMENTS } from "../_lib/registry";
import styles from "./EFDeptQuickLinks.module.css";

function Icon({ name }: { name: string }) {
  // simple flat inline icon (consistent across pills)
  return (
    <span className={styles.icon} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </span>
  );
}

export default function EFDeptQuickLinks(props: {
  title?: string;
  baseHref?: string; // default /efactory/departments
  compact?: boolean;
}) {
  const base = props.baseHref ?? "/efactory/departments";
  const title = props.title ?? "Departments — Quick Links";
  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <div className={styles.title}>{title}</div>
        <div className={styles.sub}>12 connected consoles (Readings / Logs / Requests / Approvals / Docs / Tasks / KPI)</div>
      </div>

      <div className={styles.grid}>
        {EF_DEPARTMENTS.map((d) => (
          <Link
            key={d.id}
            href={`${base}/${d.id}`}
            className={`${styles.pill} ${styles["t_" + d.theme]}`}
            title={d.hint}
          >
            <Icon name={d.id} />
            <span className={styles.pillText}>{d.name}</span>
            <span className={styles.pillHint}>{d.short}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}