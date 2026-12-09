"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { z } from "zod";
import { useErrorText } from "@/lib/i18n/use-error-text";
import { fieldErrorsOf } from "@/lib/validation/auth";
import { useAuthStore } from "@/stores/auth-store";

/**
 * Shared state for the login and register forms:
 * values, client-side Zod validation, and errors coming from the API.
 */
export function useAuthForm<T extends Record<string, string>>(
  schema: z.ZodType<T>,
  initialValues: T,
  submit: (values: T) => Promise<boolean>,
  onSuccess: () => void,
) {
  const errorText = useErrorText();
  const apiError = useAuthStore((s) => s.error);
  const isSubmitting = useAuthStore((s) => s.status === "loading");
  const clearError = useAuthStore((s) => s.clearError);

  const [values, setValues] = useState<T>(initialValues);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  // Don't carry an error from this form to another page
  useEffect(() => clearError, [clearError]);

  // Field errors from the backend (VALIDATION_FAILED) are shown like client ones
  const serverErrors = Object.fromEntries(
    (apiError?.fieldErrors ?? []).map((e) => [e.field, e.rules[0] ?? ""]),
  );

  function fieldError(field: keyof T & string): string | undefined {
    const rule = clientErrors[field] ?? serverErrors[field];
    return rule ? errorText.rule(rule) : undefined;
  }

  function onChange(field: keyof T & string) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      setClientErrors(({ [field]: _removed, ...rest }) => rest);
      if (apiError) clearError();
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setClientErrors(fieldErrorsOf(parsed.error));
      return;
    }
    setClientErrors({});
    if (await submit(parsed.data)) onSuccess();
  }

  // Form-level message for everything that isn't tied to a single field
  const formError =
    apiError && apiError.code !== "VALIDATION_FAILED" ? errorText.error(apiError.code) : undefined;

  return { values, onChange, onSubmit, fieldError, formError, isSubmitting };
}
