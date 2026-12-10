"use client";

import { useSyncExternalStore } from "react";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

// The theme is the "dark" class on <html> (see theme/theme-script), not next-themes,
// so the toasts follow that class directly.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

/** Toast container for the signed-in part of the app; call toast.success(...) from "sonner". */
export function Toaster() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  return <SonnerToaster theme={dark ? "dark" : "light"} position="bottom-right" richColors closeButton />;
}
