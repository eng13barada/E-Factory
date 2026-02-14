"use client";
import React from "react";

export function EFChip({on, label, note, onClick}:{on:boolean; label:string; note?:string; onClick:()=>void}){
  return (
    <button className={"ef-chip " + (on ? "is-on":"")} onClick={onClick} title={note || label}>
      <span className={"ef-chip-dot " + (on ? "dot-green":"dot-neutral")} />
      <span className="ef-chip-label">{label}</span>
    </button>
  );
}