import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, LogOut } from "lucide-react";
import { signOut } from "./login/actions";
import { NavLinks } from "@/components/NavLinks";
import { PreferenceControls } from "@/components/PreferenceControls";
import { StatusToast, ToastProvider } from "@/components/Toaster";
import { I18nProvider } from "@/lib/i18n/client";
import { getT } from "@/lib/i18n/server";
import { navItemsFor } from "@/lib/nav";
import { getPreferences } from "@/lib/preferences";
import { getSessionUser } from "@/lib/session";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#161c23" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("app.name"), description: t("app.description") };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  const { theme, locale } = await getPreferences();
  const { t } = await getT();
  const links = user
    ? [{ href: "/", label: t("nav.home") }, ...navItemsFor(user.role).map((i) => ({ href: i.href, label: t(i.label) }))]
    : [];

  return (
    <html lang={locale} data-theme={theme} className={theme === "dark" ? "dark" : undefined}>
      <body>
        <I18nProvider locale={locale}>
          <ToastProvider>
            <Suspense fallback={null}><StatusToast /></Suspense>
            <div className={user ? "app-frame" : "guest-frame"}>
              <Link href={user ? "/" : "/login"} className="brand">
                <BookOpen size={23} strokeWidth={2} aria-hidden="true" />
                <span>{t("app.name")}</span>
              </Link>
              {user && <NavLinks links={links} label={t("nav.label")} />}
              <header className="topbar">
                <PreferenceControls />
                {user && (
                  <>
                    <div className="account">
                      <span className="account-initial" aria-hidden="true">
                        {(user.displayName ?? t("role.administrator")).slice(0, 1).toUpperCase()}
                      </span>
                      <span className="who-name">
                        <strong>{user.displayName ?? t("role.administrator")}</strong>
                        <small>{t(`role.${user.role}`)}</small>
                      </span>
                    </div>
                    <form action={signOut} className="signout">
                      <button className="icon-btn" aria-label={t("nav.signOut")} title={t("nav.signOut")}>
                        <LogOut size={17} aria-hidden="true" />
                      </button>
                    </form>
                  </>
                )}
              </header>
              <div className={user ? "app-sheet" : "guest-content"}>{children}</div>
            </div>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
