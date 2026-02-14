"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import EFIcon from "./EFIcon";
import { EFPill } from "./EFBadge";
import EFModal from "./EFModal";
import { getTheme, setTheme, getLang, setLang, getCurrentTenant, setCurrentTenant } from "./efStore";
import EFFooter from "./EFFooter";

type Theme = "dark" | "light";
type Lang = "en" | "ar";

const TX = {
  en: {
    help: "Help",
    settings: "Settings",
    theme: "Theme",
    lang: "Language",
    dark: "Dark",
    light: "Light",
    tenant: "Tenant",
    home: "Home",
    admin: "Admin",
    client: "Client"
  },
  ar: {
    help: "مساعدة",
    settings: "الإعدادات",
    theme: "المظهر",
    lang: "اللغة",
    dark: "داكن",
    light: "فاتح",
    tenant: "العميل",
    home: "الرئيسية",
    admin: "الإدارة",
    client: "العميل"
  }
} as const;

export default function EFRootShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/efactory";

  const [themeState, setThemeState] = useState<Theme>("dark");
  const [langState, setLangState] = useState<Lang>("en");
  const [tenant, setTenant] = useState<string>("riyadhstone");

  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setThemeState(getTheme());
    setLangState(getLang());
    setTenant(getCurrentTenant());
  }, []);

  useEffect(() => {
    if (!tenant) return;
    setCurrentTenant(tenant);
  }, [tenant]);

  const t = useMemo(() => TX[langState], [langState]);

  const nav = [
    { href: "/efactory", label: t.home, icon: "home" as const },
    { href: "/efactory/admin", label: t.admin, icon: "admin" as const },
    { href: "/efactory/client", label: t.client, icon: "client" as const }
  ];

  const helpContent = useMemo(() => {
    // page-aware help (simple mapping)
    const p = pathname || "";
    if (p.includes("/admin/tenants_factories")) {
      return {
        title: "Tenants & Factories",
        ok: [
          "Use stable IDs (no spaces), e.g. riyadhstone / riyadhstone-hq",
          "Create tenant first, then factories inside it",
          "Keep naming consistent for downstream permissions"
        ],
        bad: [
          "Creating test/temp IDs then forgetting to clean",
          "Skipping tenant registry and jumping into departments",
          "Using long descriptive IDs (breaks integrations)"
        ],
        perm: [
          "Admin defines tenant/factory registry",
          "Ops uses registry to bind departments/roles/users",
          "Client sees only their tenant scope (later enforcement)"
        ]
      };
    }
    if (p.includes("/admin/departments")) {
      return {
        title: "Departments",
        ok: [
          "Bind departments to a selected factory",
          "Start with core set: Production, QC, HSE, Logistics, Admin",
          "Define outputs to make reporting measurable"
        ],
        bad: [
          "Mixing multiple factories in one department list",
          "No outputs  unclear accountability",
          "Over-creating departments early"
        ],
        perm: [
          "Admin sets structure",
          "Supervisors operate within assigned departments",
          "QC/HSE can see cross-dept evidence (policy later)"
        ]
      };
    }
    if (p.includes("/client/plan")) {
      return {
        title: "Action Plan",
        ok: [
          "Reorder only when dependencies allow",
          "Postpone with a hard max window and a reason",
          "Export + save versions to compare performance later"
        ],
        bad: [
          "Repeated postponement without mitigation",
          "Changing order while leaving outputs undefined",
          "Skipping closure rules (creates operational debt)"
        ],
        perm: [
          "Client proposes edits",
          "E-Factory ops reviews and locks policy constraints (later)",
          "Audit trail records changes and postpones"
        ]
      };
    }
    return {
      title: "E-Factory",
      ok: [
        "Complete the registry first (tenant  factories  departments  roles  users)",
        "Keep permissions minimal, expand only when needed",
        "Close tasks daily to prevent backlog accumulation"
      ],
      bad: [
        "Using broad roles and shared accounts",
        "Skipping evidence/outputs",
        "Treating prototype fields as optional forever"
      ],
      perm: [
        "Admin shapes the system",
        "Ops runs execution",
        "Client submits clear requests and receives controlled outputs"
      ]
    };
  }, [pathname]);

  return (
    <div
      id="ef-root"
      className={"ef-wrap " + (themeState === "light" ? "ef-theme-light" : "ef-theme-dark")}
      dir={langState === "ar" ? "rtl" : "ltr"}
    >
      <header className="ef-topbar">
        <div className="ef-brand">
          <div className="t1">E-Factory</div>
          <div className="t2">Digital Fabrication & Operations Core</div>
        </div>

        <nav className="ef-nav">
          {nav.map(n => (
            <Link key={n.href} href={n.href} className={(pathname === n.href || (n.href !== "/efactory" && pathname?.startsWith(n.href))) ? "ef-active" : ""}>
              <EFIcon name={n.icon as any} />
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ef-right">
          {/* Smaller, calmer status system */}
          <EFPill dot="green" glow="green">Active</EFPill>
          <EFPill dot="blue" glow="blue">{t.tenant}: {tenant}</EFPill>
          <EFPill dot="gray" glow="gray">Neutral</EFPill>

          {/* Help / Settings: no boxes, icon+text only */}
          <button className="ef-actionlink help" onClick={() => setHelpOpen(true)} title={t.help}>
            <EFIcon name="help" />
            {t.help}
          </button>
          <button className="ef-actionlink settings" onClick={() => setSettingsOpen(true)} title={t.settings}>
            <EFIcon name="settings" />
            {t.settings}
          </button>
        </div>
      </header>

      <main className={"ef-main " + (isLanding ? "ef-center" : "")}>
        <div className="ef-container">{children}</div>
      </main>

      <EFFooter />

      {/* HELP */}
      <EFModal open={helpOpen} title={helpContent.title + "  guidance"} onClose={() => setHelpOpen(false)}>
        <div className="ef-grid-3">
          <div className="ef-card-inner" style={{padding:14}}>
            <div className="ef-h2">Correct usage</div>
            <ul style={{marginTop:8, color:"var(--ef-text-2)", fontSize:12, lineHeight:1.7}}>
              {helpContent.ok.map((x,i)=><li key={i}>{x}</li>)}
            </ul>
          </div>
          <div className="ef-card-inner" style={{padding:14}}>
            <div className="ef-h2">Wrong practices</div>
            <ul style={{marginTop:8, color:"var(--ef-text-2)", fontSize:12, lineHeight:1.7}}>
              {helpContent.bad.map((x,i)=><li key={i}>{x}</li>)}
            </ul>
          </div>
          <div className="ef-card-inner" style={{padding:14}}>
            <div className="ef-h2">Responsibilities & permissions</div>
            <ul style={{marginTop:8, color:"var(--ef-text-2)", fontSize:12, lineHeight:1.7}}>
              {helpContent.perm.map((x,i)=><li key={i}>{x}</li>)}
            </ul>
          </div>
        </div>
        <div style={{marginTop:12, fontSize:12, color:"var(--ef-text-3)"}}>
          This help is page-aware. Later we will move it into a dedicated Help screen with policy enforcement.
        </div>
      </EFModal>

      {/* SETTINGS */}
      <EFModal open={settingsOpen} title={t.settings} onClose={() => setSettingsOpen(false)}>
        <div className="ef-grid-2">
          <div className="ef-card-inner" style={{padding:14}}>
            <div className="ef-h2">{t.theme}</div>
            <div style={{display:"flex", gap:10, marginTop:10}}>
              <button
                className={"ef-btn " + (themeState === "dark" ? "ef-btn-primary" : "")}
                onClick={() => { setThemeState("dark"); setTheme("dark"); }}
              >
                {t.dark}
              </button>
              <button
                className={"ef-btn " + (themeState === "light" ? "ef-btn-primary" : "")}
                onClick={() => { setThemeState("light"); setTheme("light"); }}
              >
                {t.light}
              </button>
            </div>
            <div style={{marginTop:8}} className="ef-sub">
              Dark is the default design baseline. Light is supported with high contrast and calm tones.
            </div>
          </div>

          <div className="ef-card-inner" style={{padding:14}}>
            <div className="ef-h2">{t.lang}</div>
            <div style={{display:"flex", gap:10, marginTop:10}}>
              <button
                className={"ef-btn " + (langState === "en" ? "ef-btn-primary" : "")}
                onClick={() => { setLangState("en"); setLang("en"); }}
              >
                English
              </button>
              <button
                className={"ef-btn " + (langState === "ar" ? "ef-btn-primary" : "")}
                onClick={() => { setLangState("ar"); setLang("ar"); }}
              >
                العربية
              </button>
            </div>
            <div style={{marginTop:8}} className="ef-sub">
              Texts are currently generated and fixed as a prototype. Later: manual finalization under system policies.
            </div>
          </div>
        </div>

        <div className="ef-card-inner" style={{padding:14, marginTop:14}}>
          <div className="ef-h2">Tenant quick switch (prototype)</div>
          <div className="ef-sub">This controls the topbar display and local registries scope.</div>
          <div style={{display:"flex", gap:10, marginTop:10, alignItems:"center", flexWrap:"wrap"}}>
            <input className="ef-input" style={{maxWidth:280}} value={tenant} onChange={(e)=>setTenant(e.target.value)} />
            <button className="ef-btn ef-btn-primary" onClick={()=>setTenant(tenant.trim() || "riyadhstone")}>Apply</button>
          </div>
        </div>
      </EFModal>
    </div>
  );
}
