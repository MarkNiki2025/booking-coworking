"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

// A fixed string, so the server HTML and the client render always match during hydration.
// Adds "dark" when it was saved, or when nothing was saved and the system prefers dark.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

function applySavedTheme() {
  // Same code as the inline script, run on the client after <html> was re-rendered
  new Function(THEME_SCRIPT)();
}

const subscribe = () => () => {};

/**
 * Inline theme script for the first page load.
 *
 * When the locale changes, Next re-renders <html> on the client: the server class list
 * (without "dark") comes back, and a <script> created by React on the client never runs
 * (React warns about it). So the script is rendered only for the server HTML, and on a
 * client-side mount the theme is applied from a layout effect, before the browser paints.
 */
export function ThemeScript() {
  // true while hydrating the server HTML, false when React mounts this on the client
  const isServerHtml = useSyncExternalStore(subscribe, () => false, () => true);

  useLayoutEffect(() => {
    applySavedTheme();
  }, []);

  return isServerHtml ? <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /> : null;
}
