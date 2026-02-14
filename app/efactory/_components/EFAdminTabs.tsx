"use client";
import React from "react";
import Link from "next/link";

export default function EFAdminTabs(){
  const tabs = [
    { href:"/efactory/admin/tenants-factories", label:"Tenants & Factories" },
    { href:"/efactory/admin/departments", label:"Departments" },
    { href:"/efactory/admin/roles", label:"Roles" },
    { href:"/efactory/admin/users", label:"Users" },
  ];
  return (
    <div className="ef-row" style={{gap:10, flexWrap:"wrap", marginTop:12}}>
      {tabs.map(t=>(
        <Link key={t.href} href={t.href} className="ef-pill" title={t.label}>
          <span className="k">Open</span>
          <span className="v">{t.label}</span>
        </Link>
      ))}
    </div>
  );
}