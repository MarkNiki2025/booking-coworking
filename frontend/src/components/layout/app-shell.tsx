"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { useAuthStore } from "@/entities/user/auth-store";
import { AppSidebar } from "./app-sidebar";
import { MobileTabBar, MobileTopBar } from "./mobile-nav";
import { Toaster } from "./toaster";

/**
 * Frame of every signed-in page: navigation + content.
 * Also the auth guard: restores the session and sends guests to /login.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const loadSession = useAuthStore((s) => s.loadSession);
  const logout = useAuthStore((s) => s.logout);

  // After a page reload the store is empty: ask the API who is signed in (cookie)
  useEffect(() => {
    if (status === "idle") void loadSession();
  }, [status, loadSession]);

  useEffect(() => {
    if (status === "guest") router.replace(ROUTES.login);
  }, [status, router]);

  async function handleLogout() {
    await logout();
    router.replace(ROUTES.login);
  }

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
