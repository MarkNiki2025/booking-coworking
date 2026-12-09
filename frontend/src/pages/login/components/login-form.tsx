"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";
import { AFTER_AUTH_ROUTE, ROUTES } from "@/lib/routes";
import { loginSchema } from "@/lib/validation/auth";
import { useAuthStore } from "@/stores/auth-store";
import { describedBy, FormField } from "@/components/auth/form-field";
import { FormAlert } from "@/components/auth/form-alert";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuthForm } from "@/components/auth/use-auth-form";

export function LoginForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const { values, onChange, onSubmit, fieldError, formError, isSubmitting } = useAuthForm(
    loginSchema,
    { email: "", password: "" },
    login,
    () => router.replace(AFTER_AUTH_ROUTE),
  );

  const emailError = fieldError("email");
  const passwordError = fieldError("password");

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">{t("loginTitle")}</h1>
        </CardTitle>
        <CardDescription>{t("loginSubtitle")}</CardDescription>
      </CardHeader>

      {/* noValidate: we validate with Zod and show translated messages ourselves */}
      <form onSubmit={onSubmit} noValidate>
        <CardContent className="grid gap-4">
          {formError && <FormAlert message={formError} />}

          <FormField id="email" label={t("email")} error={emailError}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              value={values.email}
              onChange={onChange("email")}
              aria-invalid={Boolean(emailError)}
              aria-describedby={describedBy("email", emailError)}
            />
          </FormField>

          <FormField id="password" label={t("password")} error={passwordError}>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              value={values.password}
              onChange={onChange("password")}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={describedBy("password", passwordError)}
            />
          </FormField>
        </CardContent>

        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t("submitting") : t("submitLogin")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link href={ROUTES.register} className="font-medium text-foreground underline-offset-4 hover:underline">
              {t("toRegister")}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
