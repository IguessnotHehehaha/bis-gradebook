"use client";

import { UnderlineNav } from "./ui/underline-nav";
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
  return <UnderlineNav label={t("course.tab.label")} items={tabs.map((tab) => ({
    ...tab,
    current: pathname === tab.href,
  }))} />;
}
