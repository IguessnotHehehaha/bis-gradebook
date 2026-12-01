import Link from "next/link";

// Adapted from React Components “Navs (Tabs With Underline)” (MIT).
export function UnderlineNav({ label, items }: {
  label: string;
  items: { href: string; label: string; current: boolean }[];
}) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} prefetch={false} aria-current={item.current ? "page" : undefined}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
