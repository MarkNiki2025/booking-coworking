import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";

// Shared frame for login and register: logo, language switch, centered card
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="font-semibold">◆ CoWork</span>
        <LocaleSwitcher />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
