"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/client";

/** Sub-navigation for one course: overview, grades, attestations. */
export function CourseTabs({ courseId }: { courseId: number }) {
  const { t } = useT();
  const pathname = usePathname();
  const base = `/teacher/${courseId}`;
  const tabs = [
    { href: base, label: t("course.tab.overview") },
    { href: `${base}/grades`, label: t("course.tab.grades") },
    { href: `${base}/attestations`, label: t("course.tab.attestations") },
  ];
  return (
    <nav className="tabs" aria-label={t("course.tab.label")}>
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={pathname === tab.href ? "page" : undefined}>{tab.label}</Link>
      ))}
    </nav>
  );
}
