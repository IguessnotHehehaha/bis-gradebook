"use client";

import { ArrowRight, BookOpen, Eye, EyeOff } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export function SignInButton({ children, pendingLabel }: { children: ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="primary sign-in-submit"
    >
      {pending ? pendingLabel : children}
      <ArrowRight size={17} aria-hidden="true" />
    </button>
  );
}

const signInField = "min-h-11 w-full rounded-lg border border-solid border-input bg-background px-3 text-sm text-foreground";

export function SignInFields({ email, password, show, hide, registration = false }: {
  email: string;
  password: string;
  show: string;
  hide: string;
  registration?: boolean;
}) {
  const emailId = useId();
  return (
    <>
      <label htmlFor={emailId}>
        {email}
        <input id={emailId} name="email" type="email" maxLength={254} autoComplete="username" spellCheck={false} required className={signInField} />
      </label>
      <PasswordField label={password} show={show} hide={hide} newPassword={registration} />
    </>
  );
}

export function PasswordField({ label, show, hide, newPassword, name = "password" }: {
  label: string;
  show: string;
  hide: string;
  newPassword: boolean;
  name?: string;
}) {
  const [visible, setVisible] = useState(false);
  const passwordId = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={passwordId}>{label}</label>
      <div className="relative">
        <input
          id={passwordId}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={newPassword ? "new-password" : "current-password"}
          minLength={newPassword ? 8 : undefined}
          maxLength={newPassword ? 72 : undefined}
          required
          className={cn(signInField, "pr-12")}
        />
        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          aria-controls={passwordId}
          aria-label={visible ? hide : show}
          title={visible ? hide : show}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg border-0 bg-transparent text-muted-foreground hover:text-foreground focus-visible:-outline-offset-2"
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export default function SignInCard({ appName, description, title, intro, error, children }: {
  appName: string;
  description: string;
  title: string;
  intro: string;
  error?: string;
  children: ReactNode;
}) {

  return (
    <main className="auth-page">
      <section className="auth-layout" aria-labelledby="signin-title">
        <div className="auth-form">
          <h1 id="signin-title">{title}</h1>
          <p className="auth-intro muted">{intro}</p>
          {error && <p role="alert" className="auth-error">{error}</p>}
          {children}
        </div>
        <div className="auth-cover">
          <BookOpen size={37} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="auth-cover-title">{appName}</p>
            <p className="auth-cover-description">{description}</p>
          </div>
          <div className="cover-ledger" aria-hidden="true">
            <span /><span /><span /><span /><span />
          </div>
        </div>
      </section>
    </main>
  );
}
