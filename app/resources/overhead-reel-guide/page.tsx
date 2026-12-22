import { overheadBrandPage } from "@/lib/overheadBrandPages";
import CompareLogoRow from "@/components/CompareLogoRow";
import { cloudinaryImage, HERO_WIDTHS } from "@/lib/cloudinary";
import AutoScrollRow from "@/components/AutoScrollRow";
import Link from "next/link";
import GuideMethodNote from "@/components/GuideMethodNote";
import { Metadata } from "next";
import {
  SITE_URL,
  breadcrumbJsonLd,
  jsonLdString,
  socialMetadata,
} from "@/lib/seo";
import { ArrowLeft } from "lucide-react";
import {
  loadOverheadMasterData,
  overheadBrandSummaries,
  overheadInsights,
  overheadTranslator,
} from "@/lib/overheadMasterGuide";
import {
  OVERHEAD_LINE_BANDS,
  OVERHEAD_PRICE_BANDS,
  OVERHEAD_USES,
  money,
} from "@/lib/masterGuideTypes";
import { FX } from "@/lib/reelFactsheetTypes";
import MasterGuideExplorer from "@/components/MasterGuideExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import type { ChecklistItem } from "@/lib/reelGuideData";

// The cross-brand overhead guide: everything here is computed from the brand factsheets that the overhead brand
// pages use, so it changes when they do. Brand pages go model by model; this page answers what no single brand
// page can. Overhead reels are shopped by job, so the explorer bands by use; line capacity drives the translator.

const data = loadOverheadMasterData();
const translator = overheadTranslator(data);
const brands = overheadBrandSummaries(data);
const ins = overheadInsights(data);
const seriesCount = data.series.length;
const modelCount = data.points.length;

const TITLE = "Overhead Reel Master Guide 2026/2027";
const PATH = "/resources/overhead-reel-guide";
const description = `Overhead reels from ${data.brands.length} brands compared on one scale: which reel for which job, a size translator, what each price band buys, all ${modelCount} models mapped, and the leaders for every use.`;
const HERO_IMAGE =
  "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140405/Overhead_Reel_Schematics_ptnb1w.jpg";

export const metadata: Metadata = {
  title: TITLE,
  description,
  alternates: { canonical: PATH },
  ...socialMetadata({
    title: TITLE,
    description,
    path: PATH,
    image: HERO_IMAGE,
  }),
};

const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Overhead Reel Master Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: "2026-12-19",
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Fishyology",
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Fishyology",
    },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Overhead reel guides by brand",
    numberOfItems: brands.length,
    itemListElement: brands.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${b.name} Overhead Reel Guide`,
      url: `${SITE_URL}${PATH}/${b.slug}`,
    })),
  },
];

function SectionHead({
  index,
  title,
  children,
  tight,
}: {
  index: string;
  title: string;
  children?: React.ReactNode;
  tight?: boolean;
}) {
  return (
    <>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-tuna-on-light text-sm font-bold">
          {index}
        </span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">
          {title}
        </h2>
      </div>
      {children && (
        <p
          className={`text-abyss/60 text-base md:text-lg font-medium max-w-3xl mt-2 ${tight ? "" : "mb-8"}`}
        >
          {children}
        </p>
      )}
    </>
  );
}

const TH =
  "text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap";

// ---------------------------------------------------------------------------------------------------------------
// Buying insights, worded from the computed figures. Each one checks the direction of its numbers, so the wording
// stays true if the factsheets change.

const n0 = (n: number | null) => n ?? 0;
const pct = (share: number) => Math.round(share * 100);
const g = (n: number | null) => `${Math.round(n0(n)).toLocaleString("en-US")}g`;
const kg = (n: number | null) =>
  `${n0(n) < 10 ? n0(n).toFixed(1).replace(/\.0$/, "") : Math.round(n0(n))}kg`;
const listAnd = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const sl = ins.starLever;
const leverCheaper = n0(sl.leverPrice) <= n0(sl.starPrice);
const twoSpeed = ins.twoSpeedShare.map((b) => pct(b.share));
const twoSpeedUse = ins.twoSpeedByUse.map(pct);
const counterCheaper =
  n0(ins.counter.withPrice) <= n0(ins.counter.withoutPrice);
const jb = ins.jigBands;
const jigDragFlat = Math.abs(n0(jb[1].drag) - n0(jb[3].drag)) <= 1;
const strong = ins.lightestStrong;
const USE = (key: string) => OVERHEAD_USES.findIndex((u) => u.key === key);

const INSIGHTS: { title: string; body: React.ReactNode }[] = [
  {
    title: leverCheaper
      ? "Lever drag doesn’t cost more"
      : "Lever drag costs a little more",
    body: (
      <>
        Among reels that hold the same line (the Medium and Medium-heavy classes
        in section 02), a typical lever drag costs {money(n0(sl.leverPrice))}{" "}
        against {money(n0(sl.starPrice))} for a star drag, and locks up to{" "}
        {kg(sl.leverDrag)} against {kg(sl.starDrag)}. The catch is weight:{" "}
        {g(sl.leverWeight)} against {g(sl.starWeight)}. Pick lever for a preset
        strike drag and big fish; star for a lighter reel to jig all day.
      </>
    ),
  },
  {
    title: "Two speeds come with big drags",
    body: (
      <>
        {twoSpeed[3]}% of {OVERHEAD_PRICE_BANDS[3].name.toLowerCase()} reels (
        {money(OVERHEAD_PRICE_BANDS[2].max)} –{" "}
        {money(OVERHEAD_PRICE_BANDS[3].max)}) and {twoSpeed[4]}% of flagships
        have a low gear, against {twoSpeed[2]}% at mid-range. Nearly all are
        lever drag or big game reels ({twoSpeedUse[USE("lever-drag")]}% and{" "}
        {twoSpeedUse[USE("big-game")]}% of those). If you jig or cast, don’t pay
        extra hunting for one.
      </>
    ),
  },
  {
    title: counterCheaper ? "Line counters come cheap" : "Line counters cost extra",
    body: (
      <>
        {pct(ins.counter.share)}% of light boat reels have a line counter, and a
        typical one costs {money(n0(ins.counter.withPrice))} against{" "}
        {money(n0(ins.counter.withoutPrice))} for one without
        {counterCheaper
          ? ": many of the dearest light boat reels skip it"
          : ""}
        . For tai-rubber and slow pitch, knowing exactly how deep your lure is
        catches more fish than a lighter frame.
      </>
    ),
  },
  ...(strong
    ? [
        {
          title: "Strong doesn’t have to mean heavy",
          body: (
            <>
              The typical reel with {kg(15)} of drag or more weighs{" "}
              {g(ins.strongWeight)}, but the {strong.brand} {strong.name}{" "}
              {strong.model} manages {kg(strong.d)} in {g(strong.w)}. If you
              jig or cast all day, set the map in section 05 to weight against
              drag and look at the upper-left corner.
            </>
          ),
        },
      ]
    : []),
  {
    title: jigDragFlat
      ? "In jigging, money buys refinement"
      : "In jigging, money buys drag",
    body: (
      <>
        Typical max drag in jigging reels goes from {kg(jb[1].drag)} in the{" "}
        {OVERHEAD_PRICE_BANDS[1].name.toLowerCase()} band to {kg(jb[3].drag)} in
        the {OVERHEAD_PRICE_BANDS[3].name.toLowerCase()} band, while weight goes
        from {g(jb[1].weight)} to {g(jb[3].weight)}.
        {jigDragFlat
          ? " Dearer jigging reels don’t pull harder; you pay for smoother gears, a stiffer frame and a reel that stays that way after a season of salt."
          : " Buy the drag you need for the fish, and accept the weight."}
      </>
    ),
  },
  {
    title: `${ins.jdm} models are Japan-only`,
    body: (
      <>
        {ins.jdm} of {ins.total} models, all from {listAnd(ins.jdmBrands)}, are
        sold in Japan only. Outside Japan you buy them as imports: shipping and
        duty on top, a warranty that usually only applies in Japan, and spare
        parts from Japan too.
      </>
    ),
  },
];

// ---------------------------------------------------------------------------------------------------------------
// 08 FAQ: the questions buyers ask most, answered from the same figures where the data has one. Plain strings, so
// the same text feeds the accordion and the FAQPage structured data.

const byModels = [...brands].sort((a, b) => b.models - a.models);
const lineExamples = (i: number) => OVERHEAD_LINE_BANDS[i].shimano;

const FAQ: ChecklistItem[] = [
  {
    h: "What kind of overhead reel do I need?",
    pts: [
      ...OVERHEAD_USES.map(
        (u, i) =>
          `${u.name}: ${u.jobs} Typical max drag ${kg(ins.dragByUse[i])}, weight ${g(ins.weightByUse[i])}.`,
      ),
      "Not sure? For Southeast Asian boat fishing, a light boat or jigging reel covers most days.",
    ],
  },
  {
    h: "Star drag or lever drag?",
    pts: [
      "A star drag is set by turning a star wheel; it is lighter, simpler and cheaper to service. A lever drag has a preset “strike” position, so you can go from free spool to a known drag in one move, and it stays smoother in a long fight.",
      `Across this guide, at the same line class a typical lever reel costs ${money(n0(sl.leverPrice))} against ${money(n0(sl.starPrice))} for a star, with ${kg(sl.leverDrag)} of drag against ${kg(sl.starDrag)}, but weighs ${g(sl.leverWeight)} against ${g(sl.starWeight)}.`,
      "Jigging and casting all day: star. Trolling, live baiting and heavy fish: lever.",
    ],
  },
  {
    h: "Do I need a 2-speed reel?",
    pts: [
      `Only for heavy work. ${twoSpeedUse[USE("big-game")]}% of big game reels and ${twoSpeedUse[USE("lever-drag")]}% of lever drags here have a low gear; in jigging it’s ${twoSpeedUse[USE("jigging")]}%, and ${twoSpeedUse[USE("inshore")] + twoSpeedUse[USE("light-boat")] === 0 ? "no inshore or light boat reel has one" : "inshore and light boat reels rarely do"}.`,
      "The low gear winches a big fish up when it won’t come. For jigging, a single fast gear with a long retrieve does more work.",
    ],
  },
  {
    h: "What size overhead reel for slow pitch jigging?",
    pts: [
      `For 150–250g jigs in 60–120m, a reel in the Medium line class (section 02), holding PE1.5–3: about Shimano ${lineExamples(1)}.`,
      `Past 150m, or for bigger fish, go up to Medium-heavy (PE3–5): about Shimano ${lineExamples(2)}.`,
      "Slow pitch needs a smooth drag at low settings and a good feel for the jig more than a big drag figure.",
    ],
  },
  {
    h: "How much should I spend on an overhead reel?",
    pts: [
      `Typical prices by use: ${OVERHEAD_USES.map((u, i) => `${u.name.toLowerCase()} ${money(n0(ins.priceByUse[i]))}`).join(", ")}.`,
      `Under ${money(OVERHEAD_PRICE_BANDS[0].max)} buys a working star-drag reel; most of the choice sits between ${money(OVERHEAD_PRICE_BANDS[0].max)} and ${money(OVERHEAD_PRICE_BANDS[2].max)}. Above ${money(OVERHEAD_PRICE_BANDS[2].max)}, most reels add a second gear or a lever drag.`,
      "Section 04 shows what each price band buys for the kind of fishing you do.",
    ],
  },
  {
    h: "How much drag do I really need?",
    pts: [
      "Max drag is the most the reel can lock to. You fish at roughly a quarter to a third of your line’s breaking strength, set with a scale.",
      `Typical max drag by use: ${OVERHEAD_USES.map((u, i) => `${u.name.toLowerCase()} ${kg(ins.dragByUse[i])}`).join(", ")}. A reel rated two to three times your working drag has headroom and stays smooth in a long fight.`,
    ],
  },
  {
    h: "Is a line counter worth it?",
    pts: [
      `For boat fishing, yes: it tells you how much line is out, so you can put a tai-rubber or jig at the depth the sounder shows fish. ${pct(ins.counter.share)}% of light boat reels here have one${counterCheaper ? ", and they cost no more than reels without" : ""}.`,
      "Mechanical counters need no battery; digital ones also show speed and depth alarms but need charging.",
    ],
  },
  {
    h: "Braid or mono, and how much line?",
    pts: [
      "Braid (PE) is thinner for its strength, so the same spool holds far more of it and you feel the jig. Most jigging and boat reels carry braid with a fluorocarbon leader; big game trolling still uses mono for its stretch.",
      `Typical lines by class: ${OVERHEAD_LINE_BANDS.map((b) => `${b.name} ${b.line}`).join("; ")}.`,
    ],
  },
  {
    h: "Which brand makes the best overhead reels?",
    pts: [
      "No brand wins every list: the leaders for each use (section 06) are spread across brands.",
      `${byModels[0].name} (${byModels[0].models} models), ${byModels[1].name} (${byModels[1].models}) and ${byModels[2].name} (${byModels[2].models}) have the deepest lineups. Specialists such as Accurate, Avet and Alutecnos build machined-aluminium offshore reels, and Studio Ocean Mark and Ocean’s Legacy focus on slow pitch.`,
      "Pick the use and budget first, then compare what each brand offers there; local service and spare parts are worth weighing too.",
    ],
  },
  {
    h: "Should I buy a Japanese (JDM) model?",
    pts: [
      `${ins.jdm} models in this guide, from ${listAnd(ins.jdmBrands)}, are sold in Japan only, often in sizes and gear ratios not sold elsewhere.`,
      "But they are imports: expect shipping and duty, a warranty that usually only applies in Japan, and waits for spare parts. A JDM model can also differ from the international reel of the same name.",
    ],
  },
];

/** Translator cells longer than this fold the rest behind a "more" toggle. */
const CELL_MAX = 6;

export default function OverheadReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 selection:bg-[#0077C0] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString([
            ...jsonLd,
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: FAQ.map((q) => ({
                "@type": "Question",
                name: q.h,
                acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
              })),
            },
          ]),
        }}
      />
      {/* HERO */}
      <section className="relative h-[100dvh] min-h-[640px] w-full bg-abyss overflow-hidden">
        <img
          {...cloudinaryImage(HERO_IMAGE, {
            sizes: "100vw",
            widths: HERO_WIDTHS,
            quality: "auto:best",
          })}
          alt="Overhead Reel Master Guide"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-abyss/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.03] mix-blend-overlay">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="4"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>

        <div className="absolute bottom-24 md:bottom-32 left-0 w-full px-6 md:px-16 max-w-7xl mx-auto flex flex-col items-start">
          <Link
            href="/resources"
            className="flex items-center gap-2 text-[#FFFFFF]/80 hover:text-white text-sm font-bold uppercase tracking-widest mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Resources
          </Link>

          <span className="text-[#C7EEFF] font-bold tracking-widest uppercase mb-4 text-sm md:text-base drop-shadow-md">
            Gear &amp; Tackle Guide
          </span>

          <h1 className="text-5xl md:text-8xl lg:text-[7rem] leading-[0.85] font-black text-[#FFFFFF] tracking-tighter uppercase mb-6 drop-shadow-2xl max-w-5xl">
            Overhead Reel <br /> Master Guide
          </h1>

          <p className="text-lg md:text-2xl text-[#FFFFFF]/90 max-w-3xl font-medium mb-10 leading-relaxed drop-shadow-md">
            {description}
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              `${data.brands.length} Brands`,
              `${seriesCount} Series`,
              `${modelCount} Models`,
              "2026/2027",
              "Prices in US$",
            ].map((tag) => (
              <span
                key={tag}
                className="font-mono text-xs px-3 py-1.5 rounded-full border border-white/20 text-white/80 drop-shadow-md"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="max-w-3xl mx-auto px-6 md:px-0 mt-20">
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss text-center">
          One scale for every brand
        </h2>
        <div className="mt-6 space-y-5 font-serif text-lg md:text-xl text-abyss/70 leading-relaxed">
          <p>
            Each brand guide goes through one lineup model by model. This page
            puts all {data.brands.length} lineups side by side, so you can shop
            by the fishing you do rather than by brand: start with the job, see
            what each price band buys for it, then look for the reels that stand
            out.
          </p>
          <p>
            Overhead reels are bought for a job more than a size, so the
            sections below sort every model into six uses, from inshore casting
            to big game. Where a model publishes its line capacity, the size
            translator also places it by how much line its spool holds. Prices
            are in US dollars; where a figure is a Malaysian estimate or an
            approximate series price rather than a shop’s, the map and leaders
            say so.
          </p>
        </div>
      </section>

      {/* Compared in this guide: the brands' logos, for show only (the directory in 07 links to each guide). */}
      <CompareLogoRow
        logos={brands.map((b) => ({
          key: b.slug,
          name: b.name,
          path: overheadBrandPage(b.slug)?.logo?.path,
          color: b.color,
        }))}
      />

      {/* 01 USES */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="uses">
        <SectionHead index="01" title="Which reel for which job">
          Six kinds of overhead reel, light to heavy, with the typical (median)
          model of each across all {data.brands.length} brands.
        </SectionHead>
        <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  Use
                </th>
                <th scope="col" className={TH}>
                  Usual jobs
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Models
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Typical weight
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Typical max drag
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Typical price
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  2-speed
                </th>
              </tr>
            </thead>
            <tbody>
              {OVERHEAD_USES.map((u, i) => (
                <tr
                  key={u.key}
                  className="border-t border-abyss/10 align-top even:bg-abyss/[0.02]"
                >
                  <th
                    scope="row"
                    className="px-4 py-4 text-left whitespace-nowrap"
                  >
                    <span className="block font-black text-abyss">
                      {u.name}
                    </span>
                    <span className="block text-xs text-abyss/60 font-medium">
                      {u.sub}
                    </span>
                  </th>
                  <td className="px-4 py-4 text-xs text-abyss/70 leading-relaxed min-w-[18rem]">
                    {u.jobs}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {data.points.filter((p) => p.z === i).length}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {ins.weightByUse[i] != null ? g(ins.weightByUse[i]) : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {ins.dragByUse[i] != null ? kg(ins.dragByUse[i]) : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {ins.priceByUse[i] != null
                      ? money(ins.priceByUse[i]!)
                      : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {twoSpeedUse[i]}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-abyss/50 max-w-4xl">
          Each series is placed in one use from its factsheet category and drag
          type. Medians are of the models that publish the figure; prices come
          from the same sources as the rest of the page (see About this guide).
        </p>
      </section>

      {/* 02 SIZE TRANSLATOR */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="sizes">
        <SectionHead index="02" title="Size translator">
          Overhead sizes are each brand’s own numbers: a 300, a 15 and a 600N
          can hold the same line. Find a reel you know and read across to the
          others. Each series’ sizes are placed by how much line the spool
          holds.
        </SectionHead>
        <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className={`${TH} sticky left-0 z-10`}>
                  Brand
                </th>
                {OVERHEAD_LINE_BANDS.map((b) => (
                  <th
                    key={b.key}
                    scope="col"
                    className={`${TH} min-w-[12rem] align-top`}
                  >
                    <span className="block">{b.name}</span>
                    <span className="block font-medium normal-case tracking-normal text-white/60 whitespace-normal">
                      ≈ Shimano {b.shimano}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-[#F3F6F9] align-top">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-[#F3F6F9] px-4 py-3 text-left text-xs font-black uppercase tracking-widest text-abyss/60"
                >
                  Typical line
                </th>
                {OVERHEAD_LINE_BANDS.map((b) => (
                  <td key={b.key} className="px-4 py-3 text-xs text-abyss/70">
                    {b.line}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F3F6F9] align-top border-b border-abyss/10">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-[#F3F6F9] px-4 py-3 text-left text-xs font-black uppercase tracking-widest text-abyss/60"
                >
                  Usual jobs
                </th>
                {OVERHEAD_LINE_BANDS.map((b) => (
                  <td
                    key={b.key}
                    className="px-4 py-3 text-xs text-abyss/70 leading-relaxed"
                  >
                    {b.jobs}
                  </td>
                ))}
              </tr>
              {translator.map(({ brand, cells }) => (
                <tr
                  key={brand.slug}
                  className="border-t border-abyss/10 align-top even:bg-abyss/[0.02]"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white px-4 py-3 text-left whitespace-nowrap"
                  >
                    <Link
                      href={`${PATH}/${brand.slug}`}
                      className="inline-flex items-center gap-2 font-bold text-abyss hover:underline underline-offset-2"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: brand.color }}
                      />
                      {brand.name}
                    </Link>
                  </th>
                  {cells.map((c, i) => (
                    <td key={i} className="px-4 py-3 text-xs text-abyss">
                      {c.length === 0 ? (
                        <span className="text-abyss/25">–</span>
                      ) : (
                        <>
                          <ul className="space-y-1">
                            {c.slice(0, CELL_MAX).map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                          {c.length > CELL_MAX && (
                            <details className="group mt-1">
                              <summary className="cursor-pointer list-none text-[11px] font-bold text-tuna-on-light hover:underline [&::-webkit-details-marker]:hidden">
                                <span className="group-open:hidden">
                                  +{c.length - CELL_MAX} more
                                </span>
                                <span className="hidden group-open:inline">
                                  Show fewer
                                </span>
                              </summary>
                              <ul className="mt-1 space-y-1">
                                {c.slice(CELL_MAX).map((x) => (
                                  <li key={x}>{x}</li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-abyss/50 max-w-4xl">
          Spool capacity is worked out from each model’s published line figures
          (PE number, braid or mono pound test, or diameter), converted to a
          common volume. A series whose sizes span two classes shows in both.{" "}
          {ins.noCapacity} of the {modelCount} models publish no line capacity
          and are left out here, but they are in every other section.
        </p>
      </section>

      {/* 03 INSIGHTS */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="insights">
        <SectionHead index="03" title="Before you buy">
          {INSIGHTS.length === 6 ? "Six" : INSIGHTS.length} things the numbers
          across all {modelCount} models say, worked out from the same data as
          the rest of the page.
        </SectionHead>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INSIGHTS.map((it, i) => (
            <div
              key={it.title}
              className="rounded-2xl border border-abyss/10 bg-white p-6 shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1"
            >
              <span className="font-mono text-xs font-bold text-tuna-on-light">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1 text-xl font-black uppercase tracking-tight text-abyss">
                {it.title}
              </h3>
              <p className="mt-3 text-sm text-abyss/70 leading-relaxed">
                {it.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 04–06 Explorer: money ladder, map, leaders */}
      <MasterGuideExplorer data={data} firstIndex={4} kind="overhead" />

      {/* 07 BRAND DIRECTORY */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="brands">
        <AutoScrollRow
          label="Brand overhead reel guides"
          heading={
            <div>
              <SectionHead
                index="07"
                title="Every brand, model by model"
                tight
              >
                Each brand guide has the full lineup with series notes, line
                capacity, servicing and prices for every model.
              </SectionHead>
            </div>
          }
          items={brands.map((b) => (
            <Link
              key={b.slug}
              href={`${PATH}/${b.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-abyss/10 bg-white shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-4"
            >
              {/* Logo tile: the same image as the brand's card on the Resources page, at 2:1. */}
              <span
                className="relative block aspect-[2/1] overflow-hidden"
                style={{ background: b.color }}
              >
                <img
                  src={b.tile}
                  alt={`${b.name} logo`}
                  width={1200}
                  height={600}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </span>
              <span className="flex flex-1 flex-col p-4">
                <span className="text-base font-black uppercase tracking-tight text-abyss group-hover:underline underline-offset-4">
                  {b.name}
                </span>
                <span className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px] leading-snug">
                  <span>
                    <span className="block text-abyss/50">Lineup</span>
                    <span className="font-bold text-abyss">
                      {b.series} series · {b.models} models
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">Price</span>
                    <span className="font-bold text-abyss tabular-nums">
                      {b.priceMin != null && b.priceMax != null
                        ? b.priceMin === b.priceMax
                          ? money(b.priceMin)
                          : `${money(b.priceMin)} – ${money(b.priceMax).replace("US$", "")}`
                        : "Not listed"}
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">Uses</span>
                    <span className="font-bold text-abyss">
                      {b.useFrom < 0
                        ? "–"
                        : b.useFrom === b.useTo
                          ? OVERHEAD_USES[b.useFrom].name
                          : `${OVERHEAD_USES[b.useFrom].name} – ${OVERHEAD_USES[b.useTo].name}`}
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">Most drag</span>
                    <span className="font-bold text-abyss tabular-nums">
                      {b.maxDrag != null ? kg(b.maxDrag) : "–"}
                    </span>
                  </span>
                </span>
                {/* Looks like a button; the whole card is the link, so it can't be a real <button> inside it. */}
                <span className="mt-auto pt-3">
                  <span className="flex w-full items-center justify-center rounded-full bg-tuna-on-light px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-[#FFFFFF] shadow-sm transition-colors group-hover:bg-abyss">
                    Open the guide
                  </span>
                </span>
              </span>
            </Link>
          ))}
        />
      </section>

      {/* 08 FAQ */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="faq">
        <SectionHead index="08" title="Questions buyers ask">
          The ten we hear most, answered with the figures from this guide where
          the data has one.
        </SectionHead>
        <ReelGuideChecklist items={FAQ} accent="text-tuna-on-light" />
      </section>

      {/* ABOUT: dark like the site footer below it, the same panel as on the brand guides */}
      <GuideMethodNote
        sources={
          <>
            Every figure comes from the factsheets behind the brand guides:
            manufacturer spec sheets and product pages for the 2026 season, with
            US figures converted to metric. Weight, max drag, gear ratio and
            line capacity are as the brands publish them; where a brand gives
            two figures (two speeds, two drag settings) the higher one is used.
            Models that publish neither weight nor drag are left out.
          </>
        }
        prices={
          <>
            In order of preference: a checked shop price, from the brand’s own
            US online shop where it sells the model, otherwise from a
            Japan-export or other dealer listing; the Japanese list price; the
            factsheet’s Malaysian estimate for the series; or an approximate
            price range for the series from dealer listings (its low end). All
            are shown in US dollars, with yen, ringgit, pounds and euros
            converted at ¥{FX.jpyPerUsd} and RM{FX.myrPerUsd} to the dollar,
            £1 = US${FX.usdPerGbp} and €1 = US${FX.usdPerEur} ({FX.asOf}). Japan-export shops charge more than
            the Japanese list price, so treat every price as a guide and
            confirm with the seller. {ins.unpriced} of
            the {modelCount} models have no price yet and are left out of price
            comparisons.
          </>
        }
        disclaimer={
          <>
            Brand and product names are trademarks of their owners. Fishyology
            is independent and not affiliated with, sponsored or endorsed by any
            brand here. Specs can change without notice; each brand’s official
            product pages are the final word.
          </>
        }
      />
    </div>
  );
}
