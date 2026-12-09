"use client";
// Map-first "Free legal help near you" page for the Quezon City pilot (D29, repurposed in D43): law
// school clinics, the Public Attorney's Office, IBP legal aid and barangay desks. No lawyers are on this
// map (D42: there is no public directory). Built on the gis-ui-kit
// map page: full-bleed map, a 380 px card column (answer card → sections → office list → legend),
// a status island over the map, a More options drawer, and on phones the column becomes a bottom
// sheet whose peek is exactly the answer card. Location rules (D21): GPS only on tap, kept in page
// memory, never stored or put in the URL; a chosen barangay may go in the URL.
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { partners, pilotArea, places } from "@/lib/data";
import { distanceKm, fmtKm, inBounds } from "@/lib/geo";
import { withBase } from "@/lib/demo";
import { useT } from "@/lib/i18n";
import { resetDemo, useDemo } from "@/lib/store";
import type { LatLng, Partner } from "@/lib/types";
import Icon from "@/components/Icon";
import LangToggle from "@/components/LangToggle";
import type { MapRow } from "@/components/OfficeMap";
import SnapSheet, { type Snap } from "@/components/SnapSheet";
import s from "./map.module.css";

const OfficeMap = dynamic(() => import("@/components/OfficeMap"), { ssr: false });

type From = LatLng & { source: "gps" | "place"; label: string; accuracy?: number };
const KINDS: Partner["kind"][] = ["clinic", "PAO", "IBP", "barangay"];

export default function MapPage() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const { t, lang } = useT();
  const [state] = useDemo();

  const [gps, setGps] = useState<From | null>(null);
  const [status, setStatus] = useState<"idle" | "asking" | "denied" | "outside">("idle");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const kind = KINDS.find((k) => k === params.get("kind"));
  const place = places.find((p) => p.name === params.get("near"));
  const from: From | null = gps ?? (place ? { lat: place.lat, lng: place.lng, source: "place", label: place.name } : null);

  const setParams = useCallback((changes: Record<string, string>) => {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) { if (v) p.set(k, v); else p.delete(k); }
    router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false });
  }, [params, path, router]);

  const useGps = () => {
    if (!("geolocation" in navigator)) { setStatus("denied"); return; }
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (!inBounds(p, pilotArea.bounds)) { setStatus("outside"); setGps(null); return; }
        setStatus("idle");
        setGps({ ...p, source: "gps", label: "", accuracy: Math.round(pos.coords.accuracy) });
        setParams({ near: "" });
      },
      () => setStatus("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };
  const chooseArea = (name: string) => { setGps(null); setStatus("idle"); setParams({ near: name }); };
  const stopLocation = () => { setGps(null); setStatus("idle"); setParams({ near: "" }); };

  // Data: places of the chosen kind, by distance when a location is set, else by name.
  const rows = useMemo(() => {
    const list = partners.filter((p) => !kind || p.kind === kind).map((p) => ({ ...p, km: from ? distanceKm(from, p) : null }));
    list.sort((a, b) => (from ? (a.km! - b.km!) : 0) || a.name.localeCompare(b.name, "en"));
    return list.map((p, i) => ({ ...p, rank: from ? i + 1 : null }));
  }, [kind, from?.lat, from?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = rows;
  const nearest = from ? rows[0] ?? null : null;
  const hovered = rows.find((o) => o.id === hoverId) ?? null;
  const kindLabel = (k: Partner["kind"]) => t(`hn.k.${k}` as "hn.k.clinic");

  const sub = (o: (typeof rows)[number]) => [o.barangay, o.km !== null ? fmtKm(o.km) : null, kindLabel(o.kind)].filter(Boolean).join(" · ");
  const mapRows: MapRow[] = useMemo(() => shown.map((o) => ({ id: o.id, name: o.name, lat: o.lat, lng: o.lng, matches: 1, rank: o.rank, sub: sub(o) })), [shown, lang]); // eslint-disable-line react-hooks/exhaustive-deps


  // Phone sheet (SnapSheet): peek = handle + answer card height, measured; half and full above it.
  const acRef = useRef<HTMLElement>(null);
  const [snap, setSnap] = useState<Snap>("peek");
  const [peek, setPeek] = useState(300);
  const [sheetH, setSheetH] = useState(0);
  const [phone, setPhone] = useState(false);
  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setPhone(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    const ro = new ResizeObserver(() => { if (acRef.current) setPeek(48 + acRef.current.offsetHeight); });
    if (acRef.current) ro.observe(acRef.current);
    return () => { mq.removeEventListener("change", apply); ro.disconnect(); };
  }, []);

  // Selecting an office (row or marker) opens its row and, on phones, the sheet.
  const select = (id: string) => {
    setOpenId(id);
    if (phone && snap === "peek") setSnap("half");
    requestAnimationFrame(() => document.getElementById(`row-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  // Island content: loading → prompt → nearest; hover shows the hovered office.
  const island = !mapReady
    ? { key: "load", main: t("mp.iLoading"), badge: null as string | null, sub: null as string | null }
    : hovered
      ? { key: `h-${hovered.id}`, main: hovered.name, badge: hovered.rank ? String(hovered.rank) : null, sub: sub(hovered) }
      : nearest
        ? { key: `n-${nearest.id}`, main: t("mp.iNearest", { office: nearest.name }), badge: "1", sub: fmtKm(nearest.km!) }
        : from
          ? { key: "none", main: t("mp.iNone"), badge: null, sub: null }
          : { key: "set", main: t("mp.iSet"), badge: null, sub: null };
  const live = nearest ? t("mp.iNearest", { office: nearest.name }) + `, ${fmtKm(nearest.km!)}` : "";

  // Drawer: Esc closes, focus moves in and back.
  const optBtn = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!drawer) return;
    drawerRef.current?.querySelector<HTMLElement>("button, input, select, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDrawer(false); optBtn.current?.focus(); }
      if (e.key === "Tab" && drawerRef.current) {
        const els = [...drawerRef.current.querySelectorAll<HTMLElement>("button, input, select, a")].filter((x) => !x.hasAttribute("disabled"));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  return (
    <div className={s.mp}>
      <SnapSheet enabled={phone} className={s.col} peek={peek} snap={snap} onSnap={setSnap} onVisible={setSheetH} ariaLabel={t("mp.offices")}
        labels={{ peek: t("mp.sheetOpen"), half: t("mp.sheetAll"), full: t("mp.sheetClose") }}>

        <section ref={acRef} className={s.ac} aria-labelledby="mp-q">
          <div className={s.eyebrow}>
            <span className={s.place}>{from?.source === "place" ? from.label : from?.source === "gps" ? t("mp.yourLoc") : "Quezon City"}</span>
            <span className={s.pilot}>{t("near.pilot")}</span>
          </div>
          <h1 id="mp-q" className={s.q}>{kind ? t("mp.qKind", { kind: kindLabel(kind) }) : t("mp.qAny")}</h1>

          <div className={s.locRow}>
            <button type="button" className={`btn btn-sm ${from?.source === "gps" ? "" : "btn-primary"}`} onClick={useGps} aria-pressed={from?.source === "gps"}>
              <Icon name="locate" size={18} />{t("near.use")}
            </button>
            <label htmlFor="near-place" className="sr-only">{t("near.place")}</label>
            <select id="near-place" aria-label={t("near.place")} className={`select ${s.areaSel}`} value={from?.source === "place" ? from.label : ""} onChange={(e) => (e.target.value ? chooseArea(e.target.value) : stopLocation())}>
              <option value="">{t("near.pick")}</option>
              {places.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          {status !== "idle" && (
            <p className={status === "asking" ? s.note : s.warn} role="status">
              {status === "asking" ? t("near.asking") : status === "denied" ? t("near.denied") : t("near.outside")}
            </p>
          )}

          <dl className={s.stats} id="mp-answer" aria-live="polite">
            {nearest ? (
              <div className={s.st}><dt className={s.stl}>{t("mp.stKm")}</dt><dd className={s.stn}>{fmtKm(nearest.km!)}</dd><dd className={s.sts}>{nearest.name}, {nearest.barangay}</dd></div>
            ) : (
              <div className={s.st}><dt className={s.stl}>{t("mp.stOfficesAll")}</dt><dd className={s.stn}>{partners.length}</dd></div>
            )}
            {kind && <div className={s.st}><dt className={s.stl}>{t("mp.stMatch")}</dt><dd className={s.stn}>{rows.length}</dd></div>}
          </dl>
          <p className={s.honest}>{t("mp.honest")}</p>
          {state.draft && <p className={s.draft} role="status">{t("mp.draft")}</p>}
          <p className={s.act}>{from ? t("mp.actFrom") : t("mp.actNone")}</p>
          <p className={s.honest}>{t("hn.noLawyers")} <Link href="/describe/">{t("hn.describe")}</Link></p>
          {from && <button type="button" className="btn-quiet" onClick={stopLocation}>{t("near.clear")}</button>}
        </section>

        <section className={s.sec} aria-labelledby="sec-kind">
          <h2 id="sec-kind" className="sr-only">{t("hn.kind")}</h2>
          <label htmlFor="kind" className={s.secLabel}>{t("hn.kind")}</label>
          <select id="kind" className="select" value={kind ?? ""} onChange={(e) => setParams({ kind: e.target.value })}>
            <option value="">{t("hn.any")}</option>
            {KINDS.map((k) => <option key={k} value={k}>{kindLabel(k)}</option>)}
          </select>
        </section>

        <section className={s.sec} aria-labelledby="sec-off">
          <h2 id="sec-off" className={s.secH}>{from ? t("mp.officesNear") : t("mp.offices")}</h2>
          <p className={s.order}>{from ? t("mp.order") : t("mp.orderAz")}</p>
          {shown.length === 0 && <p className={s.note}>{t("mp.iNone")}</p>}
          <ul className={s.sites}>
            {shown.map((o) => {
              const open = openId === o.id;
              return (
                <li key={o.id} id={`row-${o.id}`} className={`${s.srow} ${open ? s.srowOpen : ""}`}>
                  <button type="button" className={`${s.site} ${hoverId === o.id ? s.siteOn : ""}`} aria-expanded={open} aria-controls={`det-${o.id}`}
                    onClick={() => setOpenId(open ? null : o.id)} onMouseEnter={() => setHoverId(o.id)} onMouseLeave={() => setHoverId(null)} onFocus={() => setHoverId(o.id)} onBlur={() => setHoverId(null)}>
                    {o.rank ? <span className={s.badge} aria-hidden>{o.rank}</span> : <span className={s.dot} aria-hidden />}
                    <span className={s.siteT}>
                      <span className={s.siteName}>{o.name}</span>
                      <span className={s.siteSub}>{sub(o)}</span>
                    </span>
                    <span className={s.chev} aria-hidden><Icon name="chev" size={16} /></span>
                  </button>
                  <div id={`det-${o.id}`} className={s.det} inert={!open}>
                    <div>
                      <dl className={s.pfacts}>
                        <div><dt>{t("hn.helps")}</dt><dd>{o.helpsWith}</dd></div>
                        <div><dt>{t("hn.hours")}</dt><dd>{o.hours}</dd></div>
                      </dl>
                      {o.refers && <p className={s.note}>{t("hn.refers")}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${s.sec} ${s.legend}`} aria-labelledby="sec-lg">
          <h2 id="sec-lg" className={s.secH}>{t("mp.legend")}</h2>
          <ul className={s.lg}>
            <li><span className={s.badge} aria-hidden>1</span>{t("mp.lgGold")}</li>
            <li><span className={s.dot} aria-hidden />{t("mp.lgDot")}</li>
            <li><span className={s.you} aria-hidden />{t("mp.lgYou")}</li>
          </ul>
          <p className={s.src}>{t("mp.src")} {t("near.privacy")}</p>
        </section>
      </SnapSheet>

      <div className={s.side} style={{ "--sheet-h": phone ? `${sheetH}px` : "0px" } as React.CSSProperties}>
        <OfficeMap
          from={from}
          rows={mapRows}
          nearestId={nearest?.id ?? null}
          hoverId={hoverId}
          selectedId={openId}
          bounds={pilotArea.bounds}
          padBottom={phone ? sheetH : 0}
          onHover={setHoverId}
          onSelect={select}
          onReady={() => setMapReady(true)}
          labels={{ region: t("near.mapLabel"), you: t("near.you"), tiles: t("near.tiles") }}
        />
        <Island k={island.key} main={island.main} badge={island.badge} sub={island.sub} loading={!mapReady} />
        <p className="sr-only" aria-live="polite">{live}</p>

        <button ref={optBtn} type="button" className={s.optBtn} aria-expanded={drawer} aria-controls="mp-drawer" onClick={() => setDrawer((d) => !d)}>
          <Icon name="more" size={20} />{t("mp.more")}
        </button>
        <div className={`${s.scrim} ${drawer ? s.scrimOn : ""}`} onClick={() => setDrawer(false)} aria-hidden />
        <div ref={drawerRef} id="mp-drawer" role="dialog" aria-modal="true" aria-labelledby="mp-drawer-h" className={`glass ${s.drawer} ${drawer ? s.drawerOpen : ""}`} inert={!drawer}>
          <div className={s.drawerHead}>
            <h2 id="mp-drawer-h">{t("mp.more")}</h2>
            <button type="button" className={s.x} onClick={() => { setDrawer(false); optBtn.current?.focus(); }} aria-label={t("mp.close")}><Icon name="close" size={20} /></button>
          </div>
          <div className={s.drawerBody}>
            <p className={s.optsH}>{t("lang.label")}</p>
            <LangToggle />
            <p className={s.optsH}>{t("mp.links")}</p>
            <div className={s.links}>
              <Link href="/describe/">{t("home.cta")}</Link>
              <Link href="/app/inbox/">{t("foot.lawyerSideShort")}</Link>
              <button type="button" className="btn-quiet" onClick={() => { resetDemo(); window.location.assign(withBase("/find/")); }}>{t("foot.reset")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Status island (LAMBAT .island/.isl): a navy pill over the map that springs to fit new content.
// The visual pill is aria-hidden; the page keeps a separate live region for real changes.
function Island({ k, main, badge, sub, loading }: { k: string; main: string; badge: string | null; sub: string | null; loading: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number | null>(null);
  const [avail, setAvail] = useState<number | null>(null);
  // Measure the content's natural width against the space the island may use, then spring to it.
  useLayoutEffect(() => {
    const fit = () => {
      const b = box.current, el = inner.current;
      if (!b || !el) return;
      const cs = getComputedStyle(b);
      setAvail(b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
      setW(el.offsetWidth);
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [k, main, sub]);
  return (
    <div ref={box} className={s.island} aria-hidden>
      <div className={s.isl} style={{ width: w ?? undefined, "--avail": avail ? `${avail}px` : "100%" } as React.CSSProperties}>
        <div ref={inner} key={k} className={s.islC}>
          {loading ? <span className={s.ring2} /> : badge ? <span className={s.islBadge}>{badge}</span> : <Icon name="pin" size={18} />}
          <span className={s.islT}><b>{main}</b>{sub && <span className={s.islSub}>{sub}</span>}</span>
        </div>
      </div>
    </div>
  );
}
