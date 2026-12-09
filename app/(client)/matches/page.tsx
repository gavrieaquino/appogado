import { Suspense } from "react";
import Matches from "./Matches";
export const metadata = { title: "Lawyers who offered · APPogado prototype" };
export default function Page() {
  return <Suspense fallback={<p aria-busy="true">Loading…</p>}><Matches /></Suspense>;
}
