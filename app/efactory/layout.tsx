import "./efactory.css";
import React from "react";
import EFHeader from "./_components/EFHeader";
import EFFooter from "./_components/EFFooter";

export default function EFLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ef-app">
      <EFHeader />
      <main className="ef-main">{children}</main>
      <EFFooter />
    </div>
  );
}