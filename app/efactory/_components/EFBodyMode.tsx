"use client";

import { useEffect } from "react";
import { useEFUI } from "./EFUIProvider";

export default function EFBodyMode(){
  const { theme, lang } = useEFUI();

  useEffect(() => {
    document.body.classList.add("efactory-mode");
    document.body.classList.add(theme === "light" ? "ef-light" : "ef-dark");

    // RTL/LTR for E-Factory only
    const prevDir = document.documentElement.dir;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    return () => {
      document.body.classList.remove("efactory-mode");
      document.body.classList.remove("ef-light");
      document.body.classList.remove("ef-dark");
      document.documentElement.dir = prevDir || "ltr";
    };
  }, [theme, lang]);

  return null;
}
