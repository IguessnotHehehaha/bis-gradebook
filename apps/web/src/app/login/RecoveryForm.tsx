import Link from "next/link";
import SignInCard, { PasswordField, SignInButton } from "@/components/ui/gradebook-sign-in";
import { devRecoveryToTerminal } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";
import { requestPasswordRecovery, resetPassword } from "./recovery-actions";

const ERRORS: Record<string, MessageKey> = {
  invalid: "login.recovery.invalid",
  rate: "login.recovery.rate",
  password: "login.recovery.passwordRule",
  mismatch: "login.recovery.mismatch",
  code: "login.recovery.invalidCode",
  "same-password": "login.recovery.samePassword",
  "weak-password": "login.recovery.weakPassword",
  failed: "login.recovery.failed",
};

export async function RecoveryForm({ reset, errorCode, requested }: {
  reset: boolean;
  errorCode?: string;
  requested: boolean;
}) {
  const { t } = await getT();
  const error = errorCode && Object.hasOwn(ERRORS, errorCode) ? t(ERRORS[errorCode]) : undefined;
  const visibility = { show: t("login.showPassword"), hide: t("login.hidePassword") };
  const terminal = devRecoveryToTerminal();
  return (
    <SignInCard
      appName={t("app.name")}
      description={t("app.description")}
      title={t(reset ? "login.recovery.resetTitle" : "login.recovery.forgotTitle")}
      intro={t(reset ? (terminal ? "login.recovery.terminalResetIntro" : "login.recovery.resetIntro") : "login.recovery.forgotIntro")}
      error={error}
    >
      {reset && requested && <p role="status" className="mb-4 rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">{t(terminal ? "login.recovery.terminalRequested" : "login.recovery.requested")}</p>}
      <form action={reset ? resetPassword : requestPasswordRecovery} className="grid gap-4">
        <label>
          {t("login.email")}
          <input name="email" type="email" autoComplete="username" maxLength={254} spellCheck={false} required />
        </label>
        {reset && (
          <>
            <label>
              {t("login.recovery.code")}
              <input name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
            </label>
            <PasswordField {...visibility} label={t("login.recovery.newPassword")} newPassword />
            <PasswordField {...visibility} label={t("login.recovery.confirmPassword")} name="confirmation" newPassword />
          </>
        )}
        <SignInButton pendingLabel={t(reset ? "login.recovery.saving" : "login.recovery.sending")}>
          {t(reset ? "login.recovery.save" : "login.recovery.send")}
        </SignInButton>
      </form>
      <div className="row flex-wrap">
        <Link className="auth-switch" href="/login">{t("login.register.back")}</Link>
        <Link className="auth-switch" href={reset ? "/login?mode=forgot" : "/login?mode=reset"}>
          {t(reset ? "login.recovery.resend" : "login.recovery.haveCode")}
        </Link>
      </div>
    </SignInCard>
  );
}
