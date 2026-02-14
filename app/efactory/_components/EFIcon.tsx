"use client";

import React from "react";

export default function EFIcon({ name, className="ef-ico" }:{ name:
  "home"|"admin"|"client"|"hub"|"dept"|"help"|"settings"|"export"|"chart"
, className?:string }){
  const common = { fill:"none", stroke:"currentColor", strokeWidth:1.8, strokeLinecap:"round", strokeLinejoin:"round" } as const;

  if(name==="home") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>
    </svg>
  );

  if(name==="admin") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M12 2l8 4v6c0 5-3.5 9.4-8 10-4.5-.6-8-5-8-10V6z"/>
      <path {...common} d="M9 12h6M12 9v6"/>
    </svg>
  );

  if(name==="client") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <path {...common} d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
    </svg>
  );

  if(name==="hub") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>
    </svg>
  );

  if(name==="dept") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M4 20V6a2 2 0 0 1 2-2h6v16z"/>
      <path {...common} d="M12 4h6a2 2 0 0 1 2 2v14h-8z"/>
      <path {...common} d="M8 8h2M8 12h2M16 8h2M16 12h2"/>
    </svg>
  );

  if(name==="help") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4"/>
      <path {...common} d="M12 17h.01"/>
      <path {...common} d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
    </svg>
  );

  if(name==="settings") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/>
      <path {...common} d="M19.4 15a7.9 7.9 0 0 0 .1-2l2-1.1-2-3.5-2.2.7a8 8 0 0 0-1.7-1L15 4h-6l-.6 2.1a8 8 0 0 0-1.7 1L4.5 6.4 2.5 10l2 1.1a7.9 7.9 0 0 0 .1 2l-2 1.1 2 3.5 2.2-.7a8 8 0 0 0 1.7 1L9 20h6l.6-2.1a8 8 0 0 0 1.7-1l2.2.7 2-3.5z"/>
    </svg>
  );

  if(name==="export") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M12 3v10"/>
      <path {...common} d="M8.5 9.5 12 13l3.5-3.5"/>
      <path {...common} d="M4 17v3h16v-3"/>
    </svg>
  );

  if(name==="chart") return (
    <svg className={className} viewBox="0 0 24 24">
      <path {...common} d="M4 19V5"/>
      <path {...common} d="M4 19h16"/>
      <path {...common} d="M8 16V11"/>
      <path {...common} d="M12 16V7"/>
      <path {...common} d="M16 16v-9"/>
    </svg>
  );

  return null;
}
