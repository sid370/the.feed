export type Theme = "light" | "dark";

// Storage is origin-local: this does not share a setting with the personal site.
export const THEME_STORAGE_KEY = "siddhant-color-theme";

export function validTheme(value: unknown): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

export function readThemePreference(fallback: Theme | null = null): Theme | null {
  try { return validTheme(localStorage.getItem(THEME_STORAGE_KEY)); }
  catch { return fallback; }
}

export function applyTheme(preference: Theme | null, systemDark: boolean): Theme {
  const theme = preference ?? (systemDark ? "dark" : "light");
  document.documentElement.style.colorScheme = preference ?? "light dark";
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>("meta[data-feed-theme-color]").forEach(meta => {
    meta.media = meta.dataset.feedThemeColor === theme ? "all" : "not all";
  });
  return theme;
}

// Only static code is embedded. Run before paint; React owns the switch after mount.
export const themeBootstrap = `(() => {
  if (!CSS.supports('color', 'light-dark(white, black)')) return;
  let preference = null;
  try {
    const saved = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {}
  const theme = preference || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.style.colorScheme = preference || 'light dark';
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('meta[data-feed-theme-color]').forEach(meta => {
    meta.media = meta.dataset.feedThemeColor === theme ? 'all' : 'not all';
  });
})();`;
