"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { deptName } from "../_lib/departments.catalog";
import { IconChevron } from "./EFIcons";

const MAP: Record<string,string> = {
  "efactory":"E-Factory",
  "admin":"Admin",
  "client":"Client",
  "hub":"Hub",
  "requests":"Requests",
  "approvals":"Approvals",
  "docs":"Docs",
  "tasks":"Tasks",
  "kpi":"KPI",
  "departments":"Departments",
  "onboarding":"Onboarding Tour",
  "roles":"Roles",
  "users":"Users",
  "factories":"Factories",
  "settings":"Settings",
};

function label(seg:string, idx:number, segs:string[]){
  if (MAP[seg]) return MAP[seg];
  // deptId under /efactory/departments/{deptId}
  const prev = segs[idx-1];
  if (prev==="departments") return deptName(seg);
  return seg.replace(/[-_]/g," ");
}

export default function EFBreadcrumbs(){
  const pathname = usePathname() || "/efactory";
  const crumbs = useMemo(()=>{
    const clean = pathname.split("?")[0].split("#")[0];
    const segs = clean.split("/").filter(Boolean);
    if (segs.length===0) return [{ href:"/efactory", text:"E-Factory" }];

    // Ensure starts at /efactory
    const startIdx = segs.indexOf("efactory");
    const normalized = startIdx>=0 ? segs.slice(startIdx) : ["efactory", ...segs];

    const out: Array<{href:string; text:string}> = [];
    let acc = "";
    normalized.forEach((s,i)=>{
      acc += "/" + s;
      out.push({ href: acc, text: label(s,i,normalized) });
    });
    return out;
  },[pathname]);

  return (
    <div className="ef-bc" aria-label="Breadcrumb">
      {crumbs.map((c,i)=>(
        <span key={c.href} className="ef-bc-item">
          {i>0 && <span className="ef-bc-sep"><IconChevron /></span>}
          <Link className={`ef-bc-link ${i===crumbs.length-1 ? "is-current":""}`} href={c.href}>
            {c.text}
          </Link>
        </span>
      ))}
    </div>
  );
}