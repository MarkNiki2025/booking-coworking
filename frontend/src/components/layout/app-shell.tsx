"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Toaster } from "@/components/toaster";
import { useSessionGuard } from "@/entities/user/hooks/use-session-guard";
import { AppSidebar } from "./navigation/components/app-sidebar";
import { MobileTabBar } from "./navigation/components/mobile-tab-bar";
import { MobileTopBar } from "./navigation/components/mobile-top-bar";

/** Frame of every signed-in page: navigation + content. Guests are redirected by useSessionGuard. */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");
  const { status, handleLogout } = useSessionGuard();

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
        <span className="text-sm text-muted-foreground">{t("loading")}…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar onLogout={handleLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar onLogout={handleLogout} />
        {/* Bottom padding on mobile keeps content above the tab bar */}
        <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">{children}</main>
      </div>
      <MobileTabBar />
      <Toaster />
    </div>
  );
}
