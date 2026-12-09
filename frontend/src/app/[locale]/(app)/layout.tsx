import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

// Every page in the (app) group is behind the login and shares the navigation
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
