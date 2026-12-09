"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ApiError } from "@/lib/api/client";
import { useErrorText } from "@/i18n/use-error-text";

interface ErrorStateProps {
  /** Translated via the Errors namespace; without it a generic "could not load" text is shown */
  error?: ApiError | null;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

/** Loading failed: what happened and a retry button. */
export function ErrorState({ error, onRetry, isRetrying, className }: ErrorStateProps) {
  const t = useTranslations("Common");
  const errorText = useErrorText();
  // A network problem says more than "could not load"; other codes keep the generic text
  const message = error?.code === "NETWORK_ERROR" ? errorText.error(error.code) : t("error");

  return (
    <Card role="alert" className={`items-start gap-3 px-4 ${className ?? ""}`}>
      <h2 className="text-base font-semibold">{t("errorTitle")}</h2>
      <p className="text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} disabled={isRetrying}>
          {t("retry")}
        </Button>
      )}
    </Card>
  );
}
