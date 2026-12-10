"use client";

import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/data-states/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { useAuthStore } from "@/entities/user/store/store";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { AdminTabs } from "./components/admin-tabs";

/** Admin area: rooms management and everyone's bookings. */
export function AdminPage() {
  const t = useTranslations("Admin");
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");

  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-semibold">{t("heading")}</h1>
      {isAdmin ? (
        // Rendered only for admins, so no admin API request is sent for other users
        <AdminTabs />
      ) : (
        <EmptyState
          title={t("noAccess")}
          description={t("noAccessHint")}
          action={
            <Link href={ROUTES.dashboard} className={buttonVariants({ variant: "outline" })}>
              {t("toDashboard")}
            </Link>
          }
        />
      )}
    </div>
  );
}
