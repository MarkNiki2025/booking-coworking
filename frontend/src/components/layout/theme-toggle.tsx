"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type Theme = "light" | "dark";

/** Switches the `dark` class on <html> and remembers the choice. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("Common");
  // Unknown on the server; read from <html> after mount to avoid a hydration mismatch
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode or storage disabled: the theme still switches for this visit
    }
    setTheme(next);
  }

  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("toggleTheme")}
      className={`inline-flex items-center gap-1.5 text-sm transition-opacity hover:opacity-100 ${className ?? ""}`}
    >
      <Icon className="size-4" aria-hidden />
      {t("theme")}
    </button>
  );
}
