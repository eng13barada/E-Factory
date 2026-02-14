"use client";

import React, { useMemo } from "react";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return Math.abs(h);
}

export function EFField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  required = false,
  validator,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  validator?: (v: string) => boolean;
  type?: string;
  className?: string;
}) {
  const isValid = useMemo(() => {
    if (!required && !value) return true;
    if (validator) return validator(value);
    return required ? value.trim().length > 0 : true;
  }, [value, required, validator]);

  const delay = useMemo(() => ((hashStr(label) % 9) * 0.09).toFixed(2) + "s", [label]);

  const pulseClass = required && !isValid ? "ef-required-pulse" : "";
  const borderClass = required && !isValid ? "border-red-500/40" : "border-[var(--ef-border)]";

  return (
    <div className={["space-y-1.5", className].join(" ")}>
      <div className="text-sm font-medium opacity-90">{label}</div>
      <div
        className={[
          "rounded-xl border px-3 py-2",
          "bg-[var(--ef-field)] text-[var(--ef-fg)]",
          "transition",
          "ef-caret-current",
          "focus-within:border-white/25",
          pulseClass,
          borderClass,
        ].join(" ")}
        style={{ ["--ef-delay" as any]: delay }}
      >
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          type={type}
          className="w-full bg-transparent outline-none text-sm placeholder:opacity-50"
        />
      </div>
      <div className="text-xs opacity-70">
        {hint ? <span>{hint}</span> : null}
        {required && !isValid ? <span className="ml-2 text-red-500/90">Invalid format</span> : null}
      </div>
    </div>
  );
}
