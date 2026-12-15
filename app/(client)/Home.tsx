"use client";
import Link from "next/link";
import { useT } from "@/lib/i18n";
import { lawyers, offices, sampleBriefs } from "@/lib/data";
import { PRACTICE_KEYS } from "@/lib/practice";
import BriefCard from "@/components/BriefCard";
import Notice from "@/components/Notice";
import Term from "@/components/Term";
import Icon from "@/components/Icon";
import RollNumber from "@/components/RollNumber";
import s from "./home.module.css";

const sample = sampleBriefs.find((b) => b.id === "b01")!;

// Client front door, built on LAMBAT's home (gis-ui-kit): the headline is the answer in numbers,
// then one action, a stats strip, a preview of the product (the brief), numbered steps and a story.
// Every number comes from the sample data; none is invented.
export default function Home() {
  const { t, lang } = useT();
  return (
    <div className={s.home}>
      <div className={s.inner}>
        <div className={s.head}>
          <h1 className={s.h1}>
            {t("h.answer1", { n: lawyers.length, o: offices.length })}
            <span className={s.h1b}>{t("h.answer2")}</span>
          </h1>
          <p className={s.def}>{t("h.def")}</p>
          <div className={s.cta}>
            <Link className="btn btn-primary" href="/describe/">{t("home.cta")}<Icon name="arrow" size={18} /></Link>
            <Link className={s.nearLink} href="/find/">{t("h.near")}</Link>
            <Link className={s.nearLink} href="/ask/">{t("home.chat")}</Link>
          </div>
        </div>

        {/* Product proof beside the headline (D38, after the Notion reference): the real brief card. */}
        <Link className={s.preview} href="/describe/">
          <div className={s.pvCard}><BriefCard brief={sample} lang={lang} headingLevel={2} /></div>
          <span className={s.pvCap}>{t("h.pvCap")}<Icon name="arrow" size={18} /></span>
          <span className={s.pvLegend}>{t("h.pvLegend")}</span>
        </Link>

        <div className={`${s.stats} reveal`}>
          <dl className={s.strip}>
            <div><dt>{t("h.stLawyers")}</dt><dd><RollNumber value={lawyers.length} /></dd></div>
            <div><dt>{t("h.stOffices")}</dt><dd><RollNumber value={offices.length} /></dd></div>
            <div><dt>{t("h.stAreas")}</dt><dd><RollNumber value={PRACTICE_KEYS.length} /></dd></div>
          </dl>
          <p className={s.lede}>{t("h.lede")}</p>
        </div>

        <section className={`${s.steps} reveal`} aria-labelledby="how">
          <h2 id="how">{t("home.how")}</h2>
          <ol>
            {([1, 2, 3] as const).map((n) => (
              <li key={n}>
                <span className={s.n} aria-hidden>{n}</span>
                <div>
                  <b>{t(`home.s${n}t`)}</b>
                  {n === 2 ? <>{t("home.s2d")} <Term def={t("t.brief")}>{lang === "en" ? "What is a brief?" : "Ano ang buod?"}</Term></> : t(`home.s${n}d`)}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <blockquote className={`${s.quote} reveal`}>
          <p>{t("h.quote")}</p>
          <cite>{t("h.cite")}</cite>
        </blockquote>
        <div className={s.notice}><Notice /></div>
      </div>
    </div>
  );
}
