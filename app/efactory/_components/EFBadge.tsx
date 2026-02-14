"use client";

export function EFPill({
  dot = "gray",
  glow = "gray",
  children
}: {
  dot?: "green" | "blue" | "amber" | "red" | "gray";
  glow?: "green" | "blue" | "amber" | "red" | "gray";
  children: React.ReactNode;
}) {
  return (
    <span className={"ef-pill ef-glow-" + glow}>
      <span className={"ef-dot ef-dot-" + dot}></span>
      {children}
    </span>
  );
}
