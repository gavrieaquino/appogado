import { Suspense } from "react";
import MapPage from "./MapPage";
export const metadata = { title: "Free legal help near you · APPogado prototype" };
export default function Page() {
  return <Suspense fallback={<p aria-busy="true" style={{ padding: 24 }}>Loading the map…</p>}><MapPage /></Suspense>;
}
