"use client";
import React, { useEffect } from "react";

export default function EFModal({
  open,
  title,
  onClose,
  children,
  wide
}:{
  open: boolean;
  title: string;
  onClose: ()=>void;
  children: React.ReactNode;
  wide?: boolean;
}){
  useEffect(()=>{
    function onKey(e: KeyboardEvent){
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return ()=> window.removeEventListener("keydown", onKey);
  },[open,onClose]);

  if (!open) return null;

  return (
    <div className="ef-modal-overlay" onMouseDown={onClose} role="dialog" aria-modal="true">
      <div className={"ef-modal " + (wide ? "is-wide":"")} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="ef-modal-head">
          <div className="ef-modal-title">{title}</div>
          <button className="ef-x" onClick={onClose} aria-label="Close"></button>
        </div>
        <div className="ef-modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}