"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

function applySavedTheme() {
  new Function(THEME_SCRIPT)();
}

const subscribe = () => () => {};

export function ThemeScript() {
  const isServerHtml = useSyncExternalStore(subscribe, () => false, () => true);

  useLayoutEffect(() => {
    applySavedTheme();
  }, []);

  return isServerHtml ? <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /> : null;
}
