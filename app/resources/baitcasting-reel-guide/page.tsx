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
  baitcastBrandSummaries,
  baitcastInsights,
  baitcastTranslator,
  loadBaitcastMasterData,
} from "@/lib/baitcastMasterGuide";
import {
  BAITCAST_FRAMES,
  BAITCAST_PRICE_BANDS,
  BAITCAST_USES,
  money,
} from "@/lib/masterGuideTypes";
import { FX } from "@/lib/reelFactsheetTypes";
import MasterGuideExplorer from "@/components/MasterGuideExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import type { ChecklistItem } from "@/lib/reelGuideData";

// The cross-brand baitcasting guide: everything here is computed from the brand factsheets that the baitcasting
// brand pages use, so it changes when they do. Brand pages go model by model; this page answers what no single
// brand page can. Baitcasters are shopped by job, so the explorer bands by use; the frame size drives the translator.

const data = loadBaitcastMasterData();
const translator = baitcastTranslator(data);
const brands = baitcastBrandSummaries(data);
const ins = baitcastInsights(data);
const seriesCount = data.series.length;
const modelCount = data.points.length;

const TITLE = "Baitcasting Reel Master Guide 2026/2027";
const PATH = "/resources/baitcasting-reel-guide";
const description = `Baitcasting reels from ${data.brands.length} brands compared on one scale: which reel for which job, a size translator, what each price band buys, all ${modelCount} models mapped, and the leaders for every use.`;
const HERO_IMAGE =
  "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140407/Baitcaster_Schematics_bdrfhi.jpg";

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
    { name: "Baitcasting Reel Master Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: "2026-12-22",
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
    name: "Baitcasting reel guides by brand",
    numberOfItems: brands.length,
    itemListElement: brands.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${b.name} Baitcasting Reel Guide`,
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
const ratio = (n: number | null) => `${n0(n).toFixed(1)}:1`;
const listAnd = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const USE = (key: string) => BAITCAST_USES.findIndex((u) => u.key === key);
const LP = USE("low-profile");

const fin = ins.finesse;
const bfsDearer = n0(fin.price) > n0(fin.lpPrice);
const dg = ins.digital;
const dgGap = n0(dg.price) - n0(dg.mechPrice);
const dgClose = Math.abs(dgGap) <= 0.15 * n0(dg.mechPrice);
const lb = ins.lpBands;
const lpLighter = n0(lb[3].weight) < n0(lb[0].weight);
const lpDragFlat = n0(lb[3].drag) <= n0(lb[0].drag) + 0.5;
const rv = ins.roundVs;
const roundStronger = n0(rv.drag) > n0(rv.lpDrag);
const strong = ins.lightestStrong;
const bb = ins.bearingsByBand;
const bearingsRise = bb.every((v, i) => i === 0 || v == null || bb[i - 1] == null || v >= bb[i - 1]!);
const digitalUse = ins.digitalByUse.map(pct);

const INSIGHTS: { title: string; body: React.ReactNode }[] = [
  {
    title: bfsDearer
      ? "BFS costs more than a full-size reel"
      : "BFS doesn’t cost extra",
    body: (
      <>
        A typical BFS reel costs {money(n0(fin.price))} against{" "}
        {money(n0(fin.lpPrice))} for an all-round low-profile, and weighs{" "}
        {g(fin.weight)} against {g(fin.lpWeight)}, with about {kg(fin.drag)} of
        drag. {bfsDearer ? "You pay for a light spool that starts with a 3g lure. " : ""}
        Buy one if you fish lures that light; for anything from about 7g up, a
        full-size reel casts as well.
      </>
    ),
  },
  {
    title: dgClose
      ? "A digital brake costs little extra"
      : dgGap > 0
        ? "A digital brake costs extra"
        : "A digital brake costs less than you’d think",
    body: (
      <>
        Among all-round reels of the same 100–150 size, a typical one with a
        digital (DC) brake costs {money(n0(dg.price))} against{" "}
        {money(n0(dg.mechPrice))} for magnetic or centrifugal, and weighs{" "}
        {g(dg.weight)} against {g(dg.mechWeight)}.
        {dg.cheapest
          ? ` The cheapest here is the ${dg.cheapest.brand} ${dg.cheapest.name} ${dg.cheapest.model} at ${money(dg.cheapest.p)}.`
          : ""}{" "}
        Only {listAnd(dg.brands)} make one, and it is the easiest way to cast
        into the wind without backlash.
      </>
    ),
  },
  {
    title:
      lpLighter && lpDragFlat
        ? "Money buys lightness, not drag"
        : lpLighter
          ? "Money buys a lighter reel"
          : "Money buys refinement",
    body: (
      <>
        In all-round low-profiles, typical weight goes from {g(lb[0].weight)} in
        the {BAITCAST_PRICE_BANDS[0].name.toLowerCase()} band to{" "}
        {g(lb[3].weight)} in the {BAITCAST_PRICE_BANDS[3].name.toLowerCase()}{" "}
        band, while max drag goes from {kg(lb[0].drag)} to {kg(lb[3].drag)}.
        {lpDragFlat
          ? " Dearer reels don’t pull harder: you pay for a lighter frame and spool that cast further and tire you less."
          : " Dearer reels also pull a little harder."}
      </>
    ),
  },
  ...(strong
    ? [
        {
          title: "Strong doesn’t have to mean heavy",
          body: (
            <>
              The typical reel with {kg(8)} of drag or more weighs{" "}
              {g(ins.strongWeight)}, but the {strong.brand} {strong.name}
              {strong.model ? ` ${strong.model}` : ""} manages {kg(strong.d)} in{" "}
              {g(strong.w)}. If you cast all day, set the map in section 05 to
              weight against drag and look at the upper-left corner.
            </>
          ),
        },
      ]
    : []),
  {
    title: roundStronger
      ? "Round reels pull harder"
      : "Round reels buy toughness, not drag",
    body: (
      <>
        A typical round reel costs {money(n0(rv.price))} and weighs{" "}
        {g(rv.weight)}, with {kg(rv.drag)} of drag, against{" "}
        {money(n0(ins.priceByUse[LP]))}, {g(ins.weightByUse[LP])} and{" "}
        {kg(rv.lpDrag)} for an all-round low-profile.{" "}
        {roundStronger
          ? "Choose one for big fish and a deep spool."
          : "Choose one for cranking power, a deep spool for bait and a frame that lasts, not for more drag."}
      </>
    ),
  },
  {
    title: bearingsRise ? "Bearing counts follow price" : "Bearing counts don’t follow price",
    body: (
      <>
        A typical {BAITCAST_PRICE_BANDS[0].name.toLowerCase()} reel has{" "}
        {n0(bb[0])} bearings, a {BAITCAST_PRICE_BANDS[2].name.toLowerCase()} one{" "}
        {n0(bb[2])} and a flagship {n0(bb[4])}. Past about seven, more bearings
        add little: a stiff frame, a good spool and a smooth drag matter more,
        so don’t buy on the number on the box.
      </>
    ),
  },
];

// ---------------------------------------------------------------------------------------------------------------
// 08 FAQ: the questions buyers ask most, answered from the same figures where the data has one. Plain strings, so
// the same text feeds the accordion and the FAQPage structured data.

const byModels = [...brands].sort((a, b) => b.models - a.models);

const FAQ: ChecklistItem[] = [
  {
    h: "What kind of baitcasting reel do I need?",
    pts: [
      ...BAITCAST_USES.map(
        (u, i) =>
          `${u.name}: ${u.jobs} Typical weight ${g(ins.weightByUse[i])}, max drag ${kg(ins.dragByUse[i])}.`,
      ),
      "Not sure? An all-round low-profile in a 100–150 size covers most freshwater and light inshore fishing.",
    ],
  },
  {
    h: "What size baitcaster should I buy?",
    pts: [
      ...BAITCAST_FRAMES.map(
        (f) => `${f.name} (≈ Shimano ${f.shimano}): ${f.line}. ${f.jobs}`,
      ),
      "Brands number their sizes differently; section 02 lines them up.",
    ],
  },
  {
    h: "Centrifugal, magnetic or digital brake?",
    pts: [
      "A centrifugal brake works harder the faster the spool turns, so it is gentle at the end of a cast: good with heavier lures and once you can thumb the spool.",
      "A magnetic brake works all through the cast and is easy to set from outside: the forgiving choice for beginners and light lures.",
      `A digital (DC) brake adjusts itself through the cast and copes best with wind and changing lures. Only ${listAnd(dg.brands)} make one; ${dgClose ? "at the same size it costs little more than a mechanical brake" : dgGap > 0 ? "it costs more than a mechanical brake at the same size" : "at the same size it costs no more than a mechanical brake"}.`,
    ],
  },
  {
    h: "Which gear ratio should I choose?",
    pts: [
      "Low (5.x–6.x:1): crankbaits, spinnerbaits and swimbaits, where the reel’s power and a steady pace matter.",
      "Medium (7.x:1): the all-rounder for most lures.",
      "High (8:1 and up): worms, jigs, frogs and topwater, where you pick up slack and get a fish out of cover fast.",
      `Typical top gear by use: ${BAITCAST_USES.map((u, i) => `${u.name.toLowerCase()} ${ratio(ins.gearByUse[i])}`).join(", ")}.`,
    ],
  },
  {
    h: "Do I need a BFS reel?",
    pts: [
      `Only for very light lures. A typical BFS reel here weighs ${g(fin.weight)} and costs ${money(n0(fin.price))}, against ${g(fin.lpWeight)} and ${money(n0(fin.lpPrice))} for an all-round reel, with about ${kg(fin.drag)} of drag.`,
      "It casts 2–7g lures a full-size reel can’t; above that, buy a normal reel.",
    ],
  },
  {
    h: "How much should I spend on a baitcaster?",
    pts: [
      `Typical prices by use: ${BAITCAST_USES.map((u, i) => `${u.name.toLowerCase()} ${money(n0(ins.priceByUse[i]))}`).join(", ")}.`,
      `Under ${money(BAITCAST_PRICE_BANDS[0].max)} buys a working reel; most of the choice sits between ${money(BAITCAST_PRICE_BANDS[0].max)} and ${money(BAITCAST_PRICE_BANDS[2].max)}. Above that you mostly pay for a lighter reel, not more drag.`,
      "Section 04 shows what each price band buys for the kind of fishing you do.",
    ],
  },
  {
    h: "How much drag do I need?",
    pts: [
      "Max drag is the most the reel can lock to. You fish at roughly a quarter to a third of your line’s breaking strength.",
      `Typical max drag by use: ${BAITCAST_USES.map((u, i) => `${u.name.toLowerCase()} ${kg(ins.dragByUse[i])}`).join(", ")}. Around 5kg is plenty for bass and snakehead; heavy cover and salt need more.`,
    ],
  },
  {
    h: "Low-profile or round?",
    pts: [
      `A low-profile sits low on the rod and is lighter to palm all day. A round reel holds more line, cranks with more power and its frame lasts: a typical one here weighs ${g(rv.weight)} against ${g(ins.weightByUse[LP])} for an all-round low-profile.`,
      "Lure casting: low-profile. Deep cranking, live bait and light trolling: round.",
    ],
  },
  {
    h: "Can I use a baitcaster in saltwater?",
    pts: [
      `Yes, if it’s built for it: the saltwater reels here have a typical ${kg(ins.dragByUse[USE("heavy-salt")])} of drag and corrosion-resistant bearings and frames.`,
      "Any reel in salt needs a rinse in fresh water after every trip and fresh grease at least once a season.",
    ],
  },
  {
    h: "Which brand makes the best baitcasters?",
    pts: [
      "No brand wins every list: the leaders for each use (section 06) are spread across brands.",
      `${byModels[0].name} (${byModels[0].models} models), ${byModels[1].name} (${byModels[1].models}) and ${byModels[2].name} (${byModels[2].models}) have the deepest lineups.${ins.jdm ? ` ${ins.jdm} models, from ${listAnd(ins.jdmBrands)}, are sold in Japan only.` : ""}`,
      "Pick the use and budget first, then compare what each brand offers there; local service and spare parts are worth weighing too.",
    ],
  },
];

/** Translator cells longer than this fold the rest behind a "more" toggle. */
const CELL_MAX = 6;
const translatorRows = translator.filter((t) => t.cells.some((c) => c.length));
const translatorMissing = translator
  .filter((t) => !t.cells.some((c) => c.length))
  .map((t) => t.brand.name);

export default function BaitcastingReelGuidePage() {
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
          alt="Baitcasting Reel Master Guide"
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
            Baitcasting Reel <br /> Master Guide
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
            Every series is sorted into one of five uses, from BFS to saltwater,
            and each size of it counts as one model: the gear ratios and left-
            and right-hand versions of a size are shown together. Prices are in
            US dollars; where a figure is a Japanese list price, a Malaysian
            estimate or an approximate series price rather than a shop’s, the
            map and leaders say so.
          </p>
        </div>
      </section>

      {/* Compared in this guide: the brands' logos, for show only (the directory in 07 links to each guide). */}
      <CompareLogoRow
        logos={brands.map((b) => ({
          key: b.slug,
          name: b.name,
          path: b.logo,
          color: b.color,
        }))}
      />

      {/* 01 USES */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="uses">
        <SectionHead index="01" title="Which reel for which job">
          Five kinds of baitcaster, light to heavy, with the typical (median)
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
                  Top gear
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Typical price
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  Digital brake
                </th>
              </tr>
            </thead>
            <tbody>
              {BAITCAST_USES.map((u, i) => (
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
                    {ins.gearByUse[i] != null ? ratio(ins.gearByUse[i]) : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {ins.priceByUse[i] != null
                      ? money(ins.priceByUse[i]!)
                      : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {digitalUse[i]}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-abyss/50 max-w-4xl">
          Each series is placed in one use from its factsheet category. Medians
          are of the models that publish the figure; top gear is the fastest
          ratio each model comes in. Prices come from the same sources as the
          rest of the page (see About this guide).
        </p>
      </section>

      {/* 02 SIZE TRANSLATOR */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="sizes">
        <SectionHead index="02" title="Size translator">
          Baitcaster sizes are each brand’s own numbers: a Daiwa 1000, a
          Lew’s 150 and a Shimano 150 sit in the same class. Find one you know
          and read across to the others. Each series is placed by the frame
          size in its model codes.
        </SectionHead>
        <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className={`${TH} sticky left-0 z-10`}>
                  Brand
                </th>
                {BAITCAST_FRAMES.map((b) => (
                  <th
                    key={b.key}
                    scope="col"
                    className={`${TH} min-w-[11rem] align-top`}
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
                {BAITCAST_FRAMES.map((b) => (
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
                {BAITCAST_FRAMES.map((b) => (
                  <td
                    key={b.key}
                    className="px-4 py-3 text-xs text-abyss/70 leading-relaxed"
                  >
                    {b.jobs}
                  </td>
                ))}
              </tr>
              {translatorRows.map(({ brand, cells }) => (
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
          Sizes are read from the model codes and set on Shimano’s scale
          (Daiwa’s 100 and 1000 are its 100 size; Abu’s round 4600, 5500 and
          6500 each step up one). A BFS series without a size code is placed in
          Micro. {ins.noFrame} of the {modelCount} models have no size in their
          code (several brands number reels by gear ratio) and are left out
          here
          {translatorMissing.length
            ? `, so ${listAnd(translatorMissing)} ${translatorMissing.length === 1 ? "has" : "have"} no row`
            : ""}
          ; they are in every other section.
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
      <MasterGuideExplorer data={data} firstIndex={4} kind="baitcast" />

      {/* 07 BRAND DIRECTORY */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="brands">
        <AutoScrollRow
          label="Brand baitcasting reel guides"
          heading={
            <div>
              <SectionHead
                index="07"
                title="Every brand, model by model"
                tight
              >
                Each brand guide has the full lineup with series notes, braking,
                servicing and prices for every model.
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
                          ? BAITCAST_USES[b.useFrom].name
                          : `${BAITCAST_USES[b.useFrom].name} – ${BAITCAST_USES[b.useTo].name}`}
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">Lightest</span>
                    <span className="font-bold text-abyss tabular-nums">
                      {b.lightest != null ? g(b.lightest) : "–"}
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
            US figures converted to metric. Each size of a series counts as one
            model ({data.variants} gear-ratio and hand versions in all): weight
            is its lightest version, max drag, gear ratio and retrieve its
            highest, and price its cheapest. Models that publish neither weight
            nor drag are left out.
          </>
        }
        prices={
          <>
            In order of preference: a checked shop price, from the brand’s own
            US online shop where it sells the model, otherwise from a dealer
            listing; the Japanese list price; the factsheet’s Malaysian estimate
            for the series; or an approximate price range for the series from
            dealer listings (its low end). All are shown in US dollars, with yen
            and ringgit converted at ¥{FX.jpyPerUsd} and RM{FX.myrPerUsd} to the
            dollar ({FX.asOf}). Treat every price as a guide and confirm with
            the seller. {ins.unpriced} of the {modelCount} models have no price
            yet and are left out of price comparisons.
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
