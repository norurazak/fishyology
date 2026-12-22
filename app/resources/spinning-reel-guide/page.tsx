import { logoPathFromTile } from "@/lib/brandLogos";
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
  brandSummaries,
  loadMasterData,
  masterInsights,
  sizeTranslator,
} from "@/lib/masterGuide";
import { PRICE_BANDS, SIZE_BANDS, money } from "@/lib/masterGuideTypes";
import { FX } from "@/lib/reelFactsheetTypes";
import MasterGuideExplorer from "@/components/MasterGuideExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import type { ChecklistItem } from "@/lib/reelGuideData";

// The cross-brand guide: everything here is computed from the brand factsheets that the brand pages use, so it
// changes when they do. Brand pages go model by model; this page answers what no single brand page can.

const data = loadMasterData();
const translator = sizeTranslator(data);
const brands = brandSummaries(data);
const ins = masterInsights(data);
const seriesCount = data.series.length;
const modelCount = data.points.length;

const TITLE = "Spinning Reel Master Guide 2026/2027";
const PATH = "/resources/spinning-reel-guide";
const description = `Spinning reels from ${data.brands.length} brands compared on one scale: a size translator, what each price band buys, all ${modelCount.toLocaleString("en-US")} models mapped, and the leaders at every size.`;
const HERO_IMAGE =
  "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140406/Spinning_Reel_Schematics_whda3i.jpg";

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
    { name: "Spinning Reel Master Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: "2026-12-18",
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
    name: "Spinning reel guides by brand",
    numberOfItems: brands.length,
    itemListElement: brands.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${b.name} Spinning Reel Guide`,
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
// Buying insights, worded from the computed figures.

const usd = (n: number | null) => n ?? 0;
const ratio2500 = (() => {
  const small = ins.size2500.filter((b) => b.volume < 5);
  const big = ins.size2500.filter((b) => b.volume > 7);
  const avg = (a: typeof small) =>
    a.reduce((t, b) => t + b.volume, 0) / (a.length || 1);
  return { small, big, x: avg(big) / avg(small) };
})();
const list = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
const listAnd = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const sealedPct = ins.sealedShare.map((s) => Math.round(s * 100));
const gramsSaved = usd(ins.smallWeight[0]) - usd(ins.smallWeight[3]);
const usdPerGram = Math.round(
  (usd(ins.smallPrice[3]) - usd(ins.smallPrice[0])) / (gramsSaved || 1),
);
const importShare = Math.round(100 - (100 * ins.soldHere) / ins.total);
// The mid-range band against the upper band, for small reels: how much of the weight saving it already gets, and at
// what share of the price.
const midSaving = Math.round(
  (100 * (usd(ins.smallWeight[0]) - usd(ins.smallWeight[2]))) /
    (gramsSaved || 1),
);
const midPriceShare = Math.round(
  (100 * usd(ins.smallPrice[2])) / (usd(ins.smallPrice[3]) || 1),
);

const INSIGHTS: { title: string; body: React.ReactNode }[] = [
  {
    title: "A 2500 isn’t a 2500",
    body: (
      <>
        Sizes are each brand’s own numbers. A 2500 from{" "}
        {list(ratio2500.big.map((b) => b.brand))} holds about{" "}
        {ratio2500.x.toFixed(1)} times the line of a{" "}
        {list(ratio2500.small.map((b) => b.brand))} 2500. Match reels by the
        size translator above, or by line capacity, never by the number on the
        side.
      </>
    ),
  },
  {
    title: "The first step up buys sealing",
    body: (
      <>
        Only {sealedPct[0]}% of {PRICE_BANDS[0].name.toLowerCase()} reels (under{" "}
        {money(PRICE_BANDS[0].max)}) have sealing or a water-resistance rating;
        in the next band up it’s {sealedPct[1]}%, and{" "}
        {Math.min(sealedPct[3], sealedPct[4])}–
        {Math.max(sealedPct[3], sealedPct[4])}% above{" "}
        {money(PRICE_BANDS[2].max)}. In Malaysian heat, rain and salt that is
        the upgrade most worth paying for.
      </>
    ),
  },
  {
    title: "In small reels, you pay for grams",
    body: (
      <>
        From Micro to Medium, a typical {PRICE_BANDS[0].name.toLowerCase()} reel
        weighs {ins.smallWeight[0]}g and a typical{" "}
        {PRICE_BANDS[3].name.toLowerCase()} one {ins.smallWeight[3]}g:{" "}
        {gramsSaved}g saved for about{" "}
        {money(usd(ins.smallPrice[3]) - usd(ins.smallPrice[0]))} more, roughly
        US${usdPerGram} a gram.
        {usd(ins.smallWeight[4]) > usd(ins.smallWeight[3]) && (
          <>
            {" "}
            Flagships are heavier again ({ins.smallWeight[4]}g), because many
            are built for salt water rather than to be light.
          </>
        )}
      </>
    ),
  },
  {
    title: "In big reels, you pay for drag",
    body: (
      <>
        From Medium-heavy up, typical max drag climbs from {ins.bigDrag[0]}kg in
        the cheapest band to {ins.bigDrag[4]}kg in the dearest, and the reels
        get heavier, not lighter ({Math.round(usd(ins.bigWeight[0]))}g to{" "}
        {Math.round(usd(ins.bigWeight[4]))}g). For jigging and popping, buy the
        drag and gearing you need and accept the weight.
      </>
    ),
  },
  {
    title: "Mid-range is the sweet spot",
    body: (
      <>
        In small reels, the {PRICE_BANDS[2].name.toLowerCase()} band (
        {money(PRICE_BANDS[1].max)} – {money(PRICE_BANDS[2].max)}) already gets
        you {midSaving}% of the weight saving the{" "}
        {PRICE_BANDS[3].name.toLowerCase()} band does ({ins.smallWeight[2]}g
        against {ins.smallWeight[3]}g), and {sealedPct[2]}% of its reels are
        sealed, at about {midPriceShare}% of the price. Past that, each gram
        costs more; spend the difference on line, a better rod or a second
        spool.
      </>
    ),
  },
  {
    title: `${importShare}% of models are imports`,
    body: (
      <>
        Only {ins.soldHere.toLocaleString("en-US")} of{" "}
        {ins.total.toLocaleString("en-US")} models are sold through Malaysian
        shops, and nothing from {listAnd(ins.importOnly)} is. An import costs
        shipping and duty, and a broken part can mean weeks of waiting for
        spares.
      </>
    ),
  },
];

// ---------------------------------------------------------------------------------------------------------------
// 07 FAQ: the questions buyers ask most, answered from the same figures where the data has one. Plain strings, so
// the same text feeds the accordion and the FAQPage structured data.

const byModels = [...brands].sort((a, b) => b.models - a.models);
const vanStaal = brands.find((b) => b.slug === "van-staal");
const thirteen = brands.find((b) => b.slug === "13-fishing");

const FAQ: ChecklistItem[] = [
  {
    h: "What size spinning reel do I need?",
    pts: [
      ...SIZE_BANDS.map(
        (b) => `${b.name} (about Shimano ${b.shimano}, ${b.line}): ${b.jobs}`,
      ),
      "Not sure? A Light or Medium reel covers most lure fishing from the bank, the beach or a small boat.",
    ],
  },
  {
    h: "Is a 2500 the same size in every brand?",
    pts: [
      `No. Size numbers are each brand’s own: a 2500 from ${list(ratio2500.big.map((b) => b.brand))} holds about ${ratio2500.x.toFixed(1)} times the line of a ${list(ratio2500.small.map((b) => b.brand))} 2500.`,
      "Compare reels by line capacity, or use the size translator (section 01), which places every brand’s sizes by how much line the spool holds.",
    ],
  },
  {
    h: "How much should I spend on a spinning reel?",
    pts: [
      `Under ${money(PRICE_BANDS[0].max)} buys a working reel, but only ${sealedPct[0]}% of them have sealing or a water-resistance rating.`,
      `${money(PRICE_BANDS[1].max)} – ${money(PRICE_BANDS[2].max)} is the sweet spot: in small reels it gets ${midSaving}% of the weight saving of the ${money(PRICE_BANDS[2].max)} – ${money(PRICE_BANDS[3].max)} band at about ${midPriceShare}% of the price, and ${sealedPct[2]}% of its reels are sealed.`,
      `Above that you pay more for less: about US$${usdPerGram} for each gram saved in small reels, or for extra drag in big ones.`,
    ],
  },
  {
    h: "Is a flagship reel worth the money?",
    pts: [
      "You pay for smoother gears, tighter tolerances, better sealing and a reel that stays that way after years of hard use, more than for any single number on the spec sheet.",
      ...(usd(ins.smallWeight[4]) > usd(ins.smallWeight[3])
        ? [
            `They aren’t always the lightest: a typical small flagship weighs ${ins.smallWeight[4]}g against ${ins.smallWeight[3]}g a step below, because many are built for salt water first.`,
          ]
        : []),
      "Worth it if you fish often, fish salt water or chase big fish; for a few trips a year, a mid-range reel does the job.",
    ],
  },
  {
    h: "Do I need a sealed reel for saltwater?",
    pts: [
      "Not strictly, but it helps: salt and sand that reach the bearings, line roller and drag are what kill reels.",
      `Sealing gets common quickly as price rises: ${sealedPct[0]}% of budget reels, ${sealedPct[1]}% of the next band and ${sealedPct[2]}% of mid-range reels have it.`,
      "Sealed or not, rinse the reel with a gentle spray of fresh water after every saltwater trip and dry it with the drag backed off.",
    ],
  },
  {
    h: "What gear ratio should I choose?",
    pts: [
      "Look at retrieve per turn as well as the ratio: it is the ratio times the spool’s circumference, so a big spool at 5:1 can bring in more line per turn than a small one at 6:1.",
      "High gear (about 6:1 and up, often HG or XG) for topwater, fast lures and picking up slack line; standard or power gear (about 4.5–5.5:1, PG) for slow-rolled lures, deep jigging and winching.",
      "The map’s “Gear vs retrieve” view (section 04) shows every model.",
    ],
  },
  {
    h: "How much drag do I really need?",
    pts: [
      "Max drag is the most the reel can lock to. You fish at roughly a quarter to a third of your line’s breaking strength, set with a scale.",
      "A reel rated at two to three times your working drag has headroom and stays smooth in a long fight. Light lure fishing needs only a few kilos; PE3–5 popping and jigging wants a reel rated at 10kg or more.",
    ],
  },
  {
    h: "Braid or mono, and how much line?",
    pts: [
      "Braid (PE) is thinner for its strength, casts further and doesn’t stretch, so most lure anglers spool braid with a fluorocarbon or nylon leader.",
      "Mono is cheaper, stretchier and more forgiving: good for beginners, bait fishing and treble-hooked lures.",
      `Typical lines by size: ${SIZE_BANDS.map((b) => `${b.name} ${b.line.split(" · ")[0]}`).join("; ")}. 150–200m is plenty for most casting; offshore popping and jigging needs 300m or more.`,
    ],
  },
  {
    h: "Which brand makes the best spinning reels?",
    pts: [
      "No brand wins every list: the leaders at each size (section 05) are spread across brands.",
      `${byModels[0].name} (${byModels[0].models} models) and ${byModels[1].name} (${byModels[1].models}) have the deepest lineups, covering every size and price band.${vanStaal && thirteen ? ` Smaller brands pick a niche, from ${vanStaal.name}’s sealed saltwater reels at ${money(vanStaal.priceMin ?? 0)} and up to ${thirteen.name}’s light reels at ${money(thirteen.priceMax ?? 0)} and under.` : ""}`,
      "Pick the size and budget first, then compare what each brand offers there; local service and spare parts are worth weighing too.",
    ],
  },
  {
    h: "Should I buy a Japanese (JDM) model?",
    pts: [
      "JDM models often come in sizes, spools and gear ratios not sold elsewhere, and can be lighter or cheaper once converted.",
      "But they are imports: expect shipping and duty, a warranty that usually only applies in Japan, and waits for spare parts. A JDM model can also differ from the international reel of the same name.",
    ],
  },
];

export default function SpinningReelGuidePage() {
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
          alt="Spinning Reel Master Guide"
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
            Spinning Reel <br /> Master Guide
          </h1>

          <p className="text-lg md:text-2xl text-[#FFFFFF]/90 max-w-3xl font-medium mb-10 leading-relaxed drop-shadow-md">
            {description}
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              `${data.brands.length} Brands`,
              `${seriesCount} Series`,
              `${modelCount.toLocaleString("en-US")} Models`,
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
            by what you need rather than by brand: start with the size you fish,
            see what each price band buys at that size, then look for the reels
            that stand out.
          </p>
          <p>
            Brands number their sizes differently, so every model here is sized
            by how much line its spool holds, measured against Shimano’s sizes.
            Prices are in US dollars, from the price we have for each model;
            where that is a Japanese list price or a factsheet figure rather
            than a shop’s, the map and leaders say so.
          </p>
        </div>
      </section>

      {/* Compared in this guide: the brands' logos, for show only (the directory in 06 links to each guide). */}
      <CompareLogoRow
        logos={brands.map((b) => ({ key: b.slug, name: b.name, path: logoPathFromTile(b.tile), color: b.color }))}
      />

      {/* 01 SIZE TRANSLATOR */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="sizes">
        <SectionHead index="01" title="Size translator">
          Find your size in one brand, read across to the others. Each brand’s
          sizes are placed by spool capacity, so a size sits with the sizes that
          hold about the same line.
        </SectionHead>
        <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col" className={`${TH} sticky left-0 z-10`}>
                  Brand
                </th>
                {SIZE_BANDS.map((b) => (
                  <th key={b.key} scope="col" className={`${TH} min-w-[9rem]`}>
                    <span className="block">{b.name}</span>
                    <span className="block font-medium normal-case tracking-normal text-white/60">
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
                {SIZE_BANDS.map((b) => (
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
                {SIZE_BANDS.map((b) => (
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
                    <td
                      key={i}
                      className="px-4 py-3 font-mono text-xs text-abyss"
                    >
                      {c.length ? (
                        c.join(" · ")
                      ) : (
                        <span className="text-abyss/25">–</span>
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
          common volume. Spool variants of one size can land in different bands;
          each size is shown where most of its models fall. Lever-brake and ice
          reels are left out.
        </p>
      </section>

      {/* 02 INSIGHTS */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="insights">
        <SectionHead index="02" title="Before you buy">
          Six things the numbers across all {modelCount.toLocaleString("en-US")}{" "}
          models say, worked out from the same data as the rest of the page.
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

      {/* 03–05 Explorer: money ladder, map, leaders */}
      <MasterGuideExplorer data={data} firstIndex={3} />

      {/* 06 BRAND DIRECTORY */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="brands">
        <AutoScrollRow
          label="Brand spinning reel guides"
          heading={
            <div>
              <SectionHead index="06" title="Every brand, model by model" tight>
                Each brand guide has the full lineup with series notes, line
                capacity, maintenance and prices for every model.
              </SectionHead>
            </div>
          }
          items={brands.map((b) => (
            <Link
              key={b.slug}
              href={`${PATH}/${b.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-abyss/10 bg-white shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-4"
            >
              {/* Logo tile: the same image as the brand's Resources card, cropped to 2:1 around the centred logo. */}
              <span
                className="relative block aspect-[2/1] overflow-hidden"
                style={{ background: b.color }}
              >
                <img
                  {...cloudinaryImage(b.tile, {
                    sizes:
                      "(max-width: 640px) 65vw, (max-width: 1024px) 33vw, 20vw",
                    quality: "auto:best",
                  })}
                  alt={`${b.name} logo`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </span>
              <span className="flex flex-1 flex-col p-4">
                <span className="text-[9px] font-black uppercase tracking-widest text-abyss/50">
                  {b.origin}
                </span>
                <span className="mt-0.5 text-base font-black uppercase tracking-tight text-abyss group-hover:underline underline-offset-4">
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
                        ? `${money(b.priceMin)} – ${money(b.priceMax).replace("US$", "")}`
                        : "–"}
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">Sizes</span>
                    <span className="font-bold text-abyss">
                      {b.bandFrom < 0
                        ? "–"
                        : b.bandFrom === b.bandTo
                          ? SIZE_BANDS[b.bandFrom].name
                          : `${SIZE_BANDS[b.bandFrom].name} – ${SIZE_BANDS[b.bandTo].name}`}
                    </span>
                  </span>
                  <span>
                    <span className="block text-abyss/50">In Malaysia</span>
                    <span className="font-bold text-abyss">
                      {b.soldInMalaysia
                        ? `${b.soldInMalaysia} of ${b.models} models`
                        : "Import only"}
                    </span>
                  </span>
                </span>
                {!b.pricesChecked && (
                  <span className="mt-2 text-[10px] leading-snug text-abyss/50">
                    Prices from the factsheet, not yet shop-checked.
                  </span>
                )}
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

      {/* 07 FAQ */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="faq">
        <SectionHead index="07" title="Questions buyers ask">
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
            manufacturer spec sheets and shop listings for the 2026 season.
            Weight, max drag and line capacity are as the brands publish them;
            Penn, Pflueger and Van Staal publish few or no weights, so they are
            missing from weight comparisons.
          </>
        }
        prices={
          <>
            In order of preference: a checked shop price; the brand’s list price
            from our factsheet (13 Fishing, Toadfish, Seviin, IRT and some Okuma
            Europe models, not yet checked against a shop); the Japanese list
            price; or the factsheet’s Malaysian estimate. All are shown in US
            dollars, with yen, ringgit, pounds and euros converted at ¥
            {FX.jpyPerUsd}, RM{FX.myrPerUsd}, £1 = US${FX.usdPerGbp} and €1 =
            US${FX.usdPerEur} ({FX.asOf}), so treat them as a guide and confirm
            with the seller.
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
