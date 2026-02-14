"use client";

import React from "react";

type IconProps = {
  size?: number;
  className?: string;
  title?: string;
};

function baseProps(p: IconProps) {
  const size = p.size ?? 18;
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: p.className,
    "aria-label": p.title,
  } as any;
}

/** Named icons (flat) */
export function IconHelp(p: IconProps) {
  return (
    <svg {...baseProps(p)}>
      <path d="M12 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M9.1 9a3 3 0 1 1 4.2 2.7c-.9.4-1.3 1-1.3 2.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" stroke="currentColor" strokeWidth="1.6" opacity=".7"/>
    </svg>
  );
}

export function IconSettings(p: IconProps) {
  return (
    <svg {...baseProps(p)}>
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" stroke="currentColor" strokeWidth="2"/>
      <path
        d="M19.4 15a8 8 0 0 0 .1-2l2-1.2-2-3.4-2.3.6a7.8 7.8 0 0 0-1.7-1l-.3-2.3H10.8L10.5 7a7.8 7.8 0 0 0-1.7 1L6.5 7.4l-2 3.4 2 1.2a8 8 0 0 0 0 2l-2 1.2 2 3.4 2.3-.6a7.8 7.8 0 0 0 1.7 1l.3 2.3h4.4l.3-2.3a7.8 7.8 0 0 0 1.7-1l2.3.6 2-3.4-2-1.2Z"
        stroke="currentColor" strokeWidth="1.6" opacity=".75"
      />
    </svg>
  );
}

export function IconWand(p: IconProps) {
  return (
    <svg {...baseProps(p)}>
      <path d="M3 21 13 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M14 10 20 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M15 3l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".75"/>
      <path d="M6 18l-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".6"/>
      <path d="M8 8l1-3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor" opacity=".7"/>
    </svg>
  );
}

export function IconShield(p: IconProps) {
  return (
    <svg {...baseProps(p)}>
      <path d="M12 2 20 6v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4Z" stroke="currentColor" strokeWidth="1.8"/>
      <path d="M9 12l2 2 4-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function IconChart(p: IconProps) {
  return (
    <svg {...baseProps(p)}>
      <path d="M4 19V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M4 19h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M7 16v-4M11 16V8M15 16v-6M19 16v-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".8"/>
    </svg>
  );
}

/**
 * DEFAULT export  compatibility layer.
 * Some files import:  import EFIcon from "./EFIcons"
 * So we provide a default component that renders the most common icons by name.
 */
export default function EFIcon(props: { name: "help"|"settings"|"wand"|"shield"|"chart"; size?: number; className?: string; title?: string }) {
  const p = { size: props.size, className: props.className, title: props.title };
  switch (props.name) {
    case "help": return <IconHelp {...p} />;
    case "settings": return <IconSettings {...p} />;
    case "wand": return <IconWand {...p} />;
    case "shield": return <IconShield {...p} />;
    case "chart": return <IconChart {...p} />;
    default: return <IconWand {...p} />;
  }
}