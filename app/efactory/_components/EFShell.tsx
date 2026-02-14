"use client";

import React from "react";
import { EFProvider, useEF } from "./EFContext";
import { EFTopBar } from "./EFTopBar";
import { EFFooter } from "./EFFooter";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { theme, lang } = useEF();

  const vars =
    theme === "dark"
      ? {
          ["--ef-bg" as any]: "var(--ef-dark-bg)",
          ["--ef-panel" as any]: "var(--ef-dark-panel)",
          ["--ef-border" as any]: "var(--ef-dark-border)",
          ["--ef-fg" as any]: "var(--ef-dark-fg)",
          ["--ef-muted" as any]: "var(--ef-dark-muted)",
          ["--ef-field" as any]: "var(--ef-dark-field)",
        }
      : {
          ["--ef-bg" as any]: "var(--ef-light-bg)",
          ["--ef-panel" as any]: "var(--ef-light-panel)",
          ["--ef-border" as any]: "var(--ef-light-border)",
          ["--ef-fg" as any]: "var(--ef-light-fg)",
          ["--ef-muted" as any]: "var(--ef-light-muted)",
          ["--ef-field" as any]: "var(--ef-light-field)",
        };

  return (
    <div
      className="ef-shell min-h-screen w-full"
      data-ef-theme={theme}
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        background: "radial-gradient(1200px 600px at 10% 10%, rgba(16,185,129,0.20), transparent 60%), radial-gradient(900px 500px at 70% 20%, rgba(56,189,248,0.16), transparent 60%), var(--ef-bg)",
        color: "var(--ef-fg)",
        ...vars,
      }}
    >
      <EFTopBar />
      {/* Main: flex-1 scroll only when needed; E-Factory home will be sized to avoid scroll */}
      <main className="flex-1">
        {children}
      </main>
      <EFFooter />
    </div>
  );
}

export default function EFShell({ children }: { children: React.ReactNode }) {
  return (
    <EFProvider>
      <ShellInner>{children}</ShellInner>
    </EFProvider>
  );
}
