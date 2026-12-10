"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { useAuthStore } from "../store/store";

/**
 * Auth guard for the signed-in part of the app: restores the session after a reload
 * and sends guests to /login. Returns the auth status and a logout handler.
 */
export function useSessionGuard() {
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

  return { status, handleLogout };
}
