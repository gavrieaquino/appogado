import Shell from "@/components/Shell";

// Five items (D30, D45): sub-pages sit under their parent with tabs. Account is in the rail foot and on Today.
const items = [
  { href: "/app/", label: "Today", icon: "home" as const, exact: true },
  { href: "/app/inbox/", label: "Inbox", icon: "inbox" as const, also: ["/app/pool/"] },
  { href: "/app/matters/", label: "Matters", icon: "folder" as const, also: ["/app/clients/", "/app/bookings/"] },
  { href: "/app/ulas/", label: "ULAS hours", short: "ULAS", icon: "clock" as const, also: ["/app/firm/"] },
  { href: "/app/assistant/", label: "Assistant", short: "Ask", icon: "chat" as const },
];

export default function LawyerLayout({ children }: { children: React.ReactNode }) {
  return <Shell audience="lawyer" items={items}>{children}</Shell>;
}
