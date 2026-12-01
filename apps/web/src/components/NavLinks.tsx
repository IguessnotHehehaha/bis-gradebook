"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";
import { workspaceIcons } from "./workspace-icons";

export interface NavLink {
  href: string;
  label: string;
}

/** Menu structure adapted from React Components “Sidebar” (shadcn/ui, MIT). */
export function NavLinks({ links, label }: { links: NavLink[]; label: string }) {
  const pathname = usePathname();
  const matches = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  // The most specific link wins, so /student/enrollment does not also light up /student.
  const best = links.filter((l) => matches(l.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => href === best;
  return (
    <nav className="nav" aria-label={label}>
      {links.map((link) => {
        const Icon = workspaceIcons[link.href as keyof typeof workspaceIcons] ?? BookOpen;
        return (
          <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}>
            <Icon size={17} aria-hidden="true" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
