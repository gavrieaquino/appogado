import Shell from "@/components/Shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell audience="admin" items={[{ href: "/admin/verification/", label: "Verification", icon: "shield" }, { href: "/admin/qa/", label: "Q&A moderation", short: "Q&A", icon: "chat" }, { href: "/admin/test/", label: "Test sessions", short: "Tests", icon: "clock" }, { href: "/evidence/", label: "Evidence", icon: "clipboard" }]}>{children}</Shell>;
}
