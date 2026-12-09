"use client";

import { useTranslations } from "next-intl";
import type { ErrorKey, ValidationKey } from "./keys";

/** Turns backend error codes and validation rule names into translated text. */
export function useErrorText() {
  const tErrors = useTranslations("Errors");
  const tValidation = useTranslations("Validation");

  return {
    error: (code: string) =>
      tErrors.has(code as ErrorKey) ? tErrors(code as ErrorKey) : tErrors("UNKNOWN"),
    rule: (rule: string) =>
      tValidation.has(rule as ValidationKey)
        ? tValidation(rule as ValidationKey)
        : tErrors("VALIDATION_FAILED"),
  };
}
