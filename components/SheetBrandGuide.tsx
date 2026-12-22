// Shared layout for brand spinning-reel guides built from a "US layout" factsheet (lib/sheetFactsheet.ts):
// hero, intro with design cards, sizes/tiers/codes, lineup map, series explorer, line capacity, care and
// the buyer's checklist. Each brand page passes its own content; class strings (hero gradient, logo sizing,
// tier grid) are written out in full in the page files so Tailwind picks them up there.

import Link from "next/link";
import { SITE_URL, breadcrumbJsonLd, jsonLdString } from "@/lib/seo";
import { rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries, type SeriesNote } from "@/lib/reelFactsheetTypes";
import { RULER_COLS, type ChecklistItem } from "@/lib/reelGuideData";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

export interface CapacityRow {
  sz: string;
  /** Braid capacity; leave out on every row to drop the column. */
  br?: string;
  /** Mono capacity; leave out on every row to drop the column. */
  mf?: string;
  st: string;
}

export interface SheetBrandGuideProps {
  series: FactsheetSeries[];
  notes: Record<string, SeriesNote>;
  faq: ChecklistItem[];
  maintenance: { sv: string; c: string; n: string }[];
  capacity: CapacityRow[];
  capacityIntro: React.ReactNode;
  brand: BrandMeta;
  /** Brand name as set in the H1, e.g. "Toadfish". */
  h1Brand: string;
  description: string;
  jsonLd: object[];
  hero: {
    /** Full Tailwind background classes for the hero section. */
    background: string;
    logo: React.ReactNode;
  };
  chips: string[];
  intro: { heading: string; paragraphs: React.ReactNode[]; logo: React.ReactNode };
  designs: DesignCard[];
  sizes: string[];
  sizesNote: React.ReactNode;
  tiers: { tier: string; names: string }[];
  /** Full Tailwind grid classes for the tier cards. */
  tierGrid: string;
  codeKey: { code: string; meaning: string }[];
  specCards: InfoCard[];
  careCards: InfoCard[];
  mapTitle: string;
  about: { sources: React.ReactNode; prices: React.ReactNode; disclaimer: React.ReactNode };
  /** Reel type in the H1; "Spinning" by default. */
  reelType?: "Spinning" | "Overhead" | "Baitcasting";
  /** Column heads for the size table; the spinning size ruler by default. */
  rulerCols?: string[];
  /** Line under the checklist heading; defaults to the ten-questions line. */
  faqIntro?: string;
}

function SectionHead({ index, title, children }: { index: string; title: string; children?: React.ReactNode }) {
  return (
    <>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-tuna-on-light text-sm font-bold">{index}</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">{title}</h2>
      </div>
      {children && <p className="text-abyss/60 text-base md:text-lg font-medium max-w-2xl mt-2 mb-8">{children}</p>}
    </>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-abyss flex items-center gap-2">
      <span className="w-2 h-2 rounded-full bg-tuna" /> {children}
    </h3>
  );
}

const TH = "text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap";

/** The overhead master-guide link used in the overhead brand pages' Sources text. */
export function OverheadMasterGuideLink() {
  return (
    <Link href="/resources/overhead-reel-guide" className="text-white underline underline-offset-2 decoration-white/30 hover:decoration-white">
      Overhead Reel Master Guide
    </Link>
  );
}

/** The baitcasting master-guide link used in the baitcasting brand pages' Sources text. */
export function BaitcastMasterGuideLink() {
  return (
    <Link href="/resources/baitcasting-reel-guide" className="text-white underline underline-offset-2 decoration-white/30 hover:decoration-white">
      Baitcasting Reel Master Guide
    </Link>
  );
}

/** The master-guide link used in each page's Sources text. */
export function MasterGuideLink() {
  return (
    <Link href="/resources/spinning-reel-guide" className="text-white underline underline-offset-2 decoration-white/30 hover:decoration-white">
      Spinning Reel Master Guide
    </Link>
  );
}

export default function SheetBrandGuide(p: SheetBrandGuideProps) {
  const hasBraid = p.capacity.some((c) => c.br);
  const hasMono = p.capacity.some((c) => c.mf);
  const capHeads = ["Size", ...(hasBraid ? ["Braid (lb – metres)"] : []), ...(hasMono ? ["Mono (lb – metres)"] : []), "Rigging strategy"];

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(p.jsonLd) }} />
      {/* HERO: brand colour, white type, logo centre-right (above the text on phones). */}
      <section className={`relative h-[100dvh] min-h-[640px] w-full overflow-hidden ${p.hero.background}`}>
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.04] mix-blend-overlay">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>

        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-16 pt-28 pb-16 md:pb-24 grid grid-rows-[1fr_auto] lg:grid-rows-1 lg:grid-cols-12 lg:items-center gap-8">
          <div className="relative flex items-center justify-center lg:order-2 lg:col-span-5">
            {/* Spool-like rings and a soft glow, centred on the logo itself so they stay aligned at every width */}
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] lg:w-[40rem] lg:h-[40rem] rounded-full bg-white/10 blur-[100px]" />
              {[22, 34, 46, 58].map((rem) => (
                <div
                  key={rem}
                  style={{ width: `${rem}rem`, height: `${rem}rem` }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
                />
              ))}
            </div>
            {p.hero.logo}
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              {p.h1Brand} <br className="hidden lg:inline" /> {p.reelType ?? "Spinning"} Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{p.description}</p>

            <div className="flex flex-wrap gap-2">
              {p.chips.map((tag) => (
                <span key={tag} className="font-mono text-xs px-3 py-1.5 rounded-full border border-white/40 text-white">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section id="intro" className="scroll-mt-24 py-16 md:py-24 px-6 md:px-16 max-w-7xl mx-auto border-b border-abyss/10">
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss text-center mb-8">{p.intro.heading}</h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          {p.intro.paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        {p.intro.logo}
        <BrandDesignCards designs={p.designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each {p.brand.name} size is for, which series sits at each tier, and how to read a model code.
          </SectionHead>

          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {(p.rulerCols ?? RULER_COLS).map((c) => (
                      <th key={c} className={TH}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {p.sizes.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">{p.sizesNote}</p>
          </div>

          <div className={p.tierGrid}>
            {p.tiers.map((r) => (
              <div key={r.tier} className="bg-white border border-abyss/10 rounded-xl p-4">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-abyss/40 mb-1">{r.tier}</span>
                <span className="font-serif font-bold text-abyss">{r.names}</span>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <SubHead>Model code key</SubHead>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {p.codeKey.map((c) => (
                <div key={c.code} className="bg-white border border-abyss/10 rounded-xl p-5">
                  <dt className="font-mono text-[13px] font-bold uppercase tracking-widest text-tuna-on-light mb-1.5">{c.code}</dt>
                  <dd className="text-sm text-abyss/70 leading-relaxed">{c.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-12">
            <SubHead>Reading the specs</SubHead>
            <div className="mt-4">
              <BrandInfoCards cards={p.specCards} />
            </div>
          </div>
        </section>

        <BrandReelPositioningMap series={p.series} notes={p.notes} index="02" title={p.mapTitle} brand={p.brand} />
        <BrandReelSeriesExplorer series={p.series} notes={p.notes} index="03" brand={p.brand} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            {p.capacityIntro}
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {capHeads.map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.capacity.map((c, i) => (
                    <tr key={c.sz} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                      <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{c.sz}</td>
                      {hasBraid && <td className="px-4 py-3 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">{c.br ?? "–"}</td>}
                      {hasMono && <td className="px-4 py-3 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">{c.mf ?? "–"}</td>}
                      <td className="px-4 py-3 text-sm text-abyss/70 border-t border-abyss/5">{c.st}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 05 MAINTENANCE */}
        <section id="care" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="05" title="Care & parts">
            Heat, humidity and brackish water wear reels out faster. What to service, roughly what it costs, and
            how long parts take to arrive.
          </SectionHead>
          <BrandInfoCards cards={p.careCards} columns={2} />
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden mt-4">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[560px]">
                <thead>
                  <tr>
                    {["Service / repair", "Est. cost", "Notes"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.maintenance.map((m, i) => (
                    <tr key={m.sv} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                      <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{m.sv}</td>
                      <td className="px-4 py-3 whitespace-nowrap border-t border-abyss/5">
                        <span className="block text-sm font-mono font-bold text-tuna-on-light">{rmRangeToUsd(m.c)}</span>
                        <span className="block font-mono text-[10px] text-abyss/40">{m.c}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-abyss/70 border-t border-abyss/5">{m.n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Service costs are Malaysian workshop rates, shown in US$ with the ringgit figure underneath. They vary
              by technician.
            </p>
          </div>
        </section>

        {/* 06 CHECKLIST */}
        <section id="checklist" className="scroll-mt-24 pt-16 md:pt-24 pb-8 md:pb-10 border-t border-abyss/10">
          <SectionHead index="06" title="Buyer's checklist">
            {p.faqIntro ?? "The ten questions buyers ask most, answered for the 2026/2027 lineup."}
          </SectionHead>
          <ReelGuideChecklist items={p.faq} accent="text-tuna-on-light" />
        </section>
      </div>

      {/* SOURCES & DISCLAIMER: dark like the site footer below it, so the two read as one closing block */}
      <aside aria-labelledby="about-this-guide" className="max-w-7xl mx-auto px-6 md:px-16">
        <div className="bg-abyss text-[#E5E5E5] rounded-[1.5rem] border border-white/5 p-6 md:p-8">
          <h2 id="about-this-guide" className="font-serif italic text-xl md:text-2xl font-bold tracking-tight text-[#D4D4D4]">
            About this guide
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-0 mt-5 md:divide-x md:divide-white/10">
            {[
              { label: "Sources", text: p.about.sources },
              { label: "Prices", text: p.about.prices },
              { label: "Disclaimer", text: p.about.disclaimer },
            ].map((item, i) => (
              <div key={item.label} className={i === 0 ? "md:pr-6" : i === 1 ? "md:px-6" : "md:pl-6"}>
                <dt className="text-[10px] font-black uppercase tracking-widest text-tuna-on-dark">{item.label}</dt>
                <dd className="mt-2 text-xs text-[#A3A3A3] leading-relaxed">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  );
}

/** Structured data for a brand guide: breadcrumb, article, the series as an item list, and the FAQ. */
export function brandGuideJsonLd(o: {
  /** Brand as written in text, e.g. "Toadfish". */
  brand: string;
  title: string;
  description: string;
  path: string;
  image: string;
  updated: string;
  series: FactsheetSeries[];
  faq: ChecklistItem[];
  /** Prefix for each series name in the item list ("" when the series names already carry the brand). */
  itemPrefix: string;
  /** Reel type for the breadcrumb and item list; spinning by default. */
  reelType?: "Spinning" | "Overhead" | "Baitcasting";
}): object[] {
  const type = o.reelType ?? "Spinning";
  return [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Resources", path: "/resources" },
      { name: `${type} Reel Master Guide`, path: `/resources/${type.toLowerCase()}-reel-guide` },
      { name: `${o.brand} ${type} Reel Guide`, path: o.path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: o.title,
      description: o.description,
      image: o.image,
      dateModified: o.updated,
      about: { "@type": "Brand", name: o.brand },
      author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
      publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
      mainEntityOfPage: `${SITE_URL}${o.path}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${o.brand} ${type.toLowerCase()} reel lineup 2026/2027`,
      numberOfItems: o.series.length,
      itemListElement: o.series.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${o.itemPrefix}${s.name}`,
        url: `${SITE_URL}${o.path}#${seriesAnchor(s.key)}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: o.faq.map((q) => ({
        "@type": "Question",
        name: q.h,
        acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
      })),
    },
  ];
}

/** Market labels for a brand with no Malaysian or Japanese listing, bought in Malaysia as an import. */
export const IMPORT_MARKETS: BrandMeta["markets"] = {
  both: "Malaysia & US",
  intl: "Sold in Malaysia",
  other: "Import to Malaysia",
  chips: { "MY & JDM": "MY", MY: "MY", JDM: "Import" },
  filterIntl: "Sold in Malaysia",
  filterOther: "Import",
  otherNoPrice: "Import to Malaysia",
};

/** The "Prices" spec card for a guide whose prices are still the factsheet's own. */
export function sheetPriceCard(brand: string, rm: string): InfoCard {
  return {
    title: "Prices",
    tagline: "US list prices",
    points: [
      { label: "List price", text: `From our factsheet, not yet checked against ${brand}’s own shop.` },
      { label: "Malaysia", text: `${brand} isn’t sold through Malaysian shops. The factsheet’s import estimate is ${rm} with shipping and duty.` },
    ],
    foot: "Always confirm with the seller before you buy.",
  };
}

/** Design cards from a list of designs and the series each one applies to, with real figures. */
export function buildDesigns(
  series: FactsheetSeries[],
  meta: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[],
): DesignCard[] {
  return meta.map((m) => {
    const members = series.filter(m.uses);
    const weights = members.map((s) => s.weightMin).filter((n): n is number => n != null);
    const drags = members.map((s) => s.dragMax).filter((n): n is number => n != null);
    return {
      name: m.name,
      feel: m.feel,
      description: m.description,
      members: members.map((s) => ({ key: s.key, name: s.name })),
      lightest: weights.length ? Math.min(...weights) : null,
      strongest: drags.length ? Math.max(...drags) : null,
    };
  });
}
