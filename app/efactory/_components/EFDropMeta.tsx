"use client";
import React, { useRef } from "react";

export default function EFDropMeta({
  label,
  onAddFileMeta
}:{
  label: string;
  onAddFileMeta: (meta:{fileName:string; fileType:string})=>void;
}){
  const ref = useRef<HTMLInputElement|null>(null);

  function pick(){ ref.current?.click(); }
  function onChange(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0];
    if (!f) return;
    onAddFileMeta({ fileName: f.name, fileType: f.type || "unknown" });
    e.target.value = "";
  }

  return (
    <div className="ef-drop">
      <div className="ef-drop-title">{label}</div>
      <div className="ef-drop-sub">Upload metadata only (prototype). Files are not stored server-side yet.</div>
      <div className="ef-row ef-gap ef-mt-sm">
        <button className="ef-btn ef-btn-primary" onClick={pick}>Choose File</button>
        <button className="ef-btn" onClick={pick}>Capture / Scan (later)</button>
      </div>
      <input ref={ref} type="file" className="ef-hidden" onChange={onChange} accept=".pdf,image/*" />
    </div>
  );
}