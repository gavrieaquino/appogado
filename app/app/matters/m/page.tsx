import { Suspense } from "react";
import Matter from "./Matter";
export const metadata = { title: "Matter · APPogado for lawyers (prototype)" };
export default function Page() {
  return <Suspense fallback={<p aria-busy="true">Loading matter…</p>}><Matter /></Suspense>;
}
