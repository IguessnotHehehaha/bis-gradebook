import { ArrowUpRight, BookOpen } from "lucide-react";
import { workspaceIcons } from "@/components/workspace-icons";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { navItemsFor } from "@/lib/nav";
import { getSessionUser } from "@/lib/session";

/** Main page: a card for every page this person may open. */
export default async function Home() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { t } = await getT();
  const items = navItemsFor(user.role);

  return (
    <main className="page stack">
      <div className="hero">
        <h1>{t("home.welcome", { name: user.displayName ?? t("role.administrator") })}</h1>
        <p className="muted">{t("home.subtitle")}</p>
      </div>
      <ul className="workspace-list" aria-label={t("nav.label")}>
        {items.map((item) => {
          const Icon = workspaceIcons[item.href as keyof typeof workspaceIcons] ?? BookOpen;
          return (
            <li key={item.href}>
              <Link href={item.href}>
                <Icon size={22} aria-hidden="true" />
                <div>
                  <h2>{t(item.label)}</h2>
                  <p className="muted">{t(item.description)}</p>
                </div>
                <ArrowUpRight className="workspace-arrow" size={19} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
