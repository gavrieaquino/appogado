"use client";
// Second-level navigation under one rail item (D45): Inbox = Briefs | Pro bono pool;
// Matters = Matters | Clients | Appointments. Links, not ARIA tabs: each is its own page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./SubTabs.module.css";

export type SubTab = { href: string; label: string; count?: number };

export default function SubTabs({ label, tabs }: { label: string; tabs: SubTab[] }) {
  const path = usePathname() || "";
  return (
    <nav className={`${s.bar} no-print`} aria-label={label}>
      {tabs.map((t) => {
        const on = path === t.href || path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={s.tab} aria-current={on ? "page" : undefined}>
            {t.label}{typeof t.count === "number" && <span className={s.count}>{t.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export const INBOX_TABS = (briefs?: number, pool?: number): SubTab[] => [
  { href: "/app/inbox/", label: "Briefs", count: briefs },
  { href: "/app/pool/", label: "Pro bono pool", count: pool },
];
export const MATTER_TABS: SubTab[] = [
  { href: "/app/matters/", label: "Matters" },
  { href: "/app/clients/", label: "Clients" },
  { href: "/app/bookings/", label: "Appointments" },
];
