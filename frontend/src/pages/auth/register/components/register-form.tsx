"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";
import { AFTER_AUTH_ROUTE, ROUTES } from "@/lib/routes";
import { registerSchema } from "@/pages/auth/utils/schemas";
import { useAuthStore } from "@/entities/user/store/store";
import { describedBy, FormField } from "@/components/form/form-field";
import { FormAlert } from "@/components/form/form-alert";
import { PasswordInput } from "@/pages/auth/components/password-input";
import { useAuthForm } from "@/pages/auth/hooks/use-auth-form";

export function RegisterForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const register = useAuthStore((s) => s.register);

  const { values, onChange, onSubmit, fieldError, formError, isSubmitting } = useAuthForm(
    registerSchema,
    { name: "", email: "", password: "" },
    register,
    () => router.replace(AFTER_AUTH_ROUTE),
  );

  const nameError = fieldError("name");
  const emailError = fieldError("email");
  const passwordError = fieldError("password");
  const passwordHint = t("passwordHint");

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">{t("registerTitle")}</h1>
        </CardTitle>
        <CardDescription>{t("registerSubtitle")}</CardDescription>
      </CardHeader>

      <form onSubmit={onSubmit} noValidate>
        <CardContent className="grid gap-4">
          {formError && <FormAlert message={formError} />}

          <FormField id="name" label={t("name")} error={nameError}>
            <Input
              id="name"
              autoComplete="name"
              autoFocus
              value={values.name}
              onChange={onChange("name")}
              aria-invalid={Boolean(nameError)}
              aria-describedby={describedBy("name", nameError)}
            />
          </FormField>

          <FormField id="email" label={t("email")} error={emailError}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={onChange("email")}
              aria-invalid={Boolean(emailError)}
              aria-describedby={describedBy("email", emailError)}
            />
          </FormField>

          <FormField id="password" label={t("password")} error={passwordError} hint={passwordHint}>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              value={values.password}
              onChange={onChange("password")}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={describedBy("password", passwordError, passwordHint)}
            />
          </FormField>
        </CardContent>

        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t("submitting") : t("submitRegister")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t("haveAccount")}{" "}
            <Link href={ROUTES.login} className="font-medium text-foreground underline-offset-4 hover:underline">
              {t("toLogin")}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
