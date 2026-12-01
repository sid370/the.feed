"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { applyTheme, readThemePreference, THEME_STORAGE_KEY, validTheme, type Theme } from "../lib/theme";

export default function ThemeToggle() {
  // The server and first client render agree; no button attributes are changed
  // by the prepaint script, so a stored preference cannot break hydration.
  const [theme, setTheme] = useState<Theme | null>(null);
  const preference = useRef<Theme | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!CSS.supports("color", "light-dark(white, black)")) return;
    const system = matchMedia("(prefers-color-scheme: dark)");
    preference.current = readThemePreference(
      preference.current ?? validTheme(document.documentElement.style.colorScheme),
    );
    const sync = () => setTheme(applyTheme(preference.current, system.matches));
    const onSystemChange = () => { if (!preference.current) sync(); };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      preference.current = validTheme(event.newValue);
      sync();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      preference.current = readThemePreference(preference.current);
      sync();
    };
    sync();
    system.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      system.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    preference.current = next;
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
    setTheme(applyTheme(next, matchMedia("(prefers-color-scheme: dark)").matches));
  }

  return (
    <button className="theme-toggle" type="button" role="switch" aria-label="Dark mode"
      aria-checked={theme === "dark"} hidden={theme === null}
      title={theme ? `Switch to ${theme === "dark" ? "light" : "dark"} mode` : undefined}
      onClick={toggle}>
      <svg className="theme-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg className="theme-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z" />
      </svg>
    </button>
  );
}
