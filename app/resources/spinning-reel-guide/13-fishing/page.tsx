import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadThirteenFishingFactsheet } from "@/lib/thirteenFishingFactsheet";
import { rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import {
  THIRTEEN_FISHING_CAPACITY,
  THIRTEEN_FISHING_FAQ,
  THIRTEEN_FISHING_MAINTENANCE,
  THIRTEEN_FISHING_NOTES,
} from "@/lib/thirteenFishingGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The 13 Fishing factsheet lists the US models sold on Rapala's site, in imperial units; the adapter turns
// it into the shared series shape. Prices are the factsheet's own US list prices (see the prices sidecar).
const series = loadThirteenFishingFactsheet("13-fishing-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const newSeries = series.filter((s) => s.newYear != null).length;
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "Cast Iron Carbon",
    feel: "Built light",
    description:
      "13 Fishing’s carbon material for the frame, rotor and handle on all three 2026 open-water reels. The Slate pairs it with HTS (high tensile strength) material.",
    uses: (s) => /Cast Iron Carbon/.test(s.body),
  },
  {
    name: "CNC Z-Cast Gearing",
    feel: "Built smooth",
    description:
      "CNC-cut gearing on the open-water reels. The SHYFT and STRYD add a hardened brass pinion and a hardened aluminium main shaft.",
    uses: (s) => s.tech.some((t) => /Z-Cast/.test(t)),
  },
  {
    name: "Aluminium Spool",
    feel: "Built for line",
    description: "An aluminium spool, ported on most models to save weight, on every reel except the Heatwave, which has a graphite spool.",
    uses: (s) => s.tech.some((t) => /aluminium spool/i.test(t)),
  },
  {
    name: "Evolve Folding Handle",
    feel: "Built for the ice",
    description: "A folding aluminium handle on the Clout, Wicked, Wicked Long Stem and BaitStriker ice reels, so an ice combo packs flat.",
    uses: (s) => s.tech.some((t) => /Evolve/.test(t)),
  },
];

const designs: DesignCard[] = DESIGN_META.map((meta) => {
  const members = series.filter(meta.uses);
  const weights = members.map((s) => s.weightMin).filter((n): n is number => n != null);
  const drags = members.map((s) => s.dragMax).filter((n): n is number => n != null);
  return {
    name: meta.name,
    feel: meta.feel,
    description: meta.description,
    members: members.map((s) => ({ key: s.key, name: s.name })),
    lightest: weights.length ? Math.min(...weights) : null,
    strongest: drags.length ? Math.max(...drags) : null,
  };
});

// Search wording: "13 Fishing spinning reel guide" and "13 Fishing spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "13 Fishing Spinning Reel Guide & Lineup 2026/2027";
const description = `13 Fishing spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the 13 Fishing logo in Cloudinary: black on transparent, tinted
// white, on 13 Fishing black.
const LOGO_PATH = "v1797598039/13-Fishing-transparent_p0igjz.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const THIRTEEN_BLACK = "#111111";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on black. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_820/c_lpad,w_1200,h_630,b_rgb:${THIRTEEN_BLACK.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/13-fishing";

/** Map dots in 13 Fishing's black, over 13:1 on white. */
const BRAND: BrandMeta = {
  name: "13 Fishing",
  dot: "#2B2B2B",
  monoLabel: "Mono capacity",
  searchExample: "2500",
  // The 2026 reels aren't listed for Malaysia or Japan: every series is a US-market code.
  markets: {
    both: "Malaysia & US",
    intl: "Sold in Malaysia",
    other: "US market",
    chips: { "MY & JDM": "MY", MY: "MY", JDM: "US" },
    filterIntl: "Sold in Malaysia",
    filterOther: "US market",
    otherNoPrice: "US market",
  },
};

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

// 13 Fishing open-water sizes by job; the ice reels sit outside this scale.
const THIRTEEN_SIZES = ["1000", "2500", "3000", "– (not offered)", "– (not offered)", "– (not offered)"];

// Tiers named with series in the 2026 factsheet.
const THIRTEEN_TIERS = [
  { tier: "Open-Water Flagship", names: "SHYFT" },
  { tier: "Open-Water Mid", names: "Slate" },
  { tier: "Open-Water Value", names: "STRYD" },
  { tier: "Ice", names: "BaitStriker · Clout · Whiteout · Wicked · Wicked Long Stem · Thermo · Heatwave" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "13 Fishing Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "13 Fishing" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "13 Fishing spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `13 Fishing ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: THIRTEEN_FISHING_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  {
    code: "1000 · 2500 · 3000",
    meaning: "The open-water sizes, close to Shimano and Daiwa sizes of the same number. All three series run 5.2:1 at every size.",
  },
  {
    code: "SFTS · SLTS · STRS",
    meaning: "The SKU names the series and type, then the size and gear ratio: SFTS2500-5.2 is a SHYFT spinning reel, size 2500, 5.2:1. SLTS is the Slate, STRS the STRYD.",
  },
  {
    code: "CR · WR3 · WLR3 · BSR-1000",
    meaning:
      "Each ice reel comes in one model, shown here by its SKU: CR is the Clout, WR3 the Wicked, WLR3 the Wicked Long Stem, BSR-1000 the BaitStriker, HW4-CP the Heatwave, TI4-CP the Thermo, WO-CP the Whiteout.",
  },
  {
    code: "4.8 · 5.0 · 5.2",
    meaning: "Ice-reel gear ratios: 4.8:1 on the Clout and both Wickeds, 5.0:1 on the Whiteout, 5.2:1 on the BaitStriker, Heatwave and Thermo.",
  },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "The 2026 reels are 13 Fishing US models, sold through Rapala’s US site; none is listed for Malaysia or Japan yet." },
      { label: "Malaysia", text: "Older 13 Fishing reels, such as the Kalon and Architect, sell here for about RM180–280." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag & weight", text: "Converted from lb and ounces. 13 Fishing doesn’t list a practical drag setting; fish at roughly a third of max." },
      { label: "Line capacity", text: "Mono only, by pound test: 8lb-133m is 133 metres of 8lb line. 13 Fishing rates no braid." },
      { label: "Ice reels", text: "Most ice reels have no published weight, drag or capacity; a blank means no figure." },
    ],
  },
  {
    title: "Prices",
    tagline: "US list prices",
    points: [
      { label: "List price", text: "From our factsheet. Rapala’s US site, where 13 Fishing sells, was too slow to check them against on 18 December 2026." },
      { label: "Import", text: "Add shipping and import costs to the US price." },
    ],
    foot: "Always confirm with the dealer you buy from.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Not sealed", text: "13 Fishing lists no sealing on these reels. After brackish water, rinse with the drag done up and let the reel dry before storing." },
      { label: "Carbon bodies", text: "Carbon and composite bodies don’t corrode, but the bearings, line roller and bail spring still do." },
      { label: "Grease", text: "Re-grease more often in 30°C+ heat, when light oils and grease thin out." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "Gears, spools and handles are ordered from the US." },
      { label: "Downtime", text: "Expect a three to five week wait for parts." },
    ],
  },
];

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

export default function ThirteenFishingSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: 13 Fishing black, white type, white logo centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#262626_0%,#111111_45%,#050505_100%)] lg:bg-[linear-gradient(110deg,#050505_0%,#111111_50%,#2A2A2A_100%)]">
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
            <img
              src={whiteLogo(1200)}
              srcSet={[480, 800, 1200].map((w) => `${whiteLogo(w)} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 34vw, 70vw"
              alt="13 Fishing"
              width={2151}
              height={864}
              fetchPriority="high"
              className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              13 Fishing <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `Open Water & Ice`,
                `US$${Math.round(cheapest)}–${Math.round(dearest)}`,
                `${newSeries} New for 2026`,
              ].map((tag) => (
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
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss text-center mb-8">
          How 13 Fishing builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            13 Fishing’s 2026/2027 spinning range has two halves: three new open-water reels, the SHYFT, Slate and
            STRYD, in sizes 1000, 2500 and 3000, and seven ice reels. That makes {series.length} series and{" "}
            {models.length} models, from the US${cheapest.toFixed(2)} Heatwave to the US${dearest.toFixed(2)} SHYFT.
          </p>
          <p>
            The three open-water series share one gear ratio and the same line capacity size for size; what changes
            as the price goes up is the weight, the drag and the bearings. The ice reels are built for short rods
            fished through lake ice, so for Malaysian water the open-water reels are the ones to look at. None of the
            2026 reels is listed for Malaysia yet, so every reel here is a US import.
          </p>
        </div>
        <img
          {...cloudinaryImage(`${CLD}/${LOGO_PATH}`, { sizes: "(min-width: 768px) 299px, 224px", widths: [224, 299, 448, 598] })}
          alt="13 Fishing"
          width={2151}
          height={864}
          loading="lazy"
          className="block h-9 md:h-12 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each 13 Fishing size is for, which series sits at each tier, and how to read a model code.
          </SectionHead>

          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {RULER_COLS.map((c) => (
                      <th key={c} className={TH}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {THIRTEEN_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Open-water sizes by job; 13 Fishing’s 2026 spinning range stops at the 3000, and the ice reels sit
              outside this scale. Check each model’s exact spool capacity in section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {THIRTEEN_TIERS.map((r) => (
              <div key={r.tier} className="bg-white border border-abyss/10 rounded-xl p-4">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-abyss/40 mb-1">{r.tier}</span>
                <span className="font-serif font-bold text-abyss">{r.names}</span>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <SubHead>Model code key</SubHead>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {CODE_KEY.map((c) => (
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
              <BrandInfoCards cards={SPEC_CARDS} />
            </div>
          </div>
        </section>

        <BrandReelPositioningMap series={series} notes={THIRTEEN_FISHING_NOTES} index="02" title="13 Fishing Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={THIRTEEN_FISHING_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Rated mono capacity for each 13 Fishing size, with the rigging each one suits. The three open-water
            series list the same figures size for size; 13 Fishing rates no braid.
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr>
                    {["Size", "Mono (lb – metres)", "Rigging strategy"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {THIRTEEN_FISHING_CAPACITY.map((c, i) => (
                    <tr key={c.sz} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                      <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{c.sz}</td>
                      <td className="px-4 py-3 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">{c.mf}</td>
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
          <BrandInfoCards cards={CARE_CARDS} columns={2} />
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
                  {THIRTEEN_FISHING_MAINTENANCE.map((m, i) => (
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
            The ten questions buyers ask most, answered for the 2026/2027 lineup.
          </SectionHead>
          <ReelGuideChecklist items={THIRTEEN_FISHING_FAQ} accent="text-tuna-on-light" />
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
              {
                label: "Sources",
                text: (
                  <>
                    Specs come from 13 Fishing’s product pages on Rapala’s US site for the 2026 season, with imperial
                    figures converted to metric. Line capacity reads as pound test–metres. Series notes, tiers and
                    service guidance are ours, written from those figures. Compare them with every other brand in our{" "}
                    <Link href="/resources/spinning-reel-guide" className="text-white underline underline-offset-2 decoration-white/30 hover:decoration-white">
                      Spinning Reel Master Guide
                    </Link>
                    .
                  </>
                ),
              },
              {
                label: "Prices",
                text: (
                  <>
                    Prices are US list prices from our factsheet; Rapala’s US site was too slow to check them against
                    on 18 December 2026. Each links to the reel’s page there. None of these reels is listed for
                    Malaysia, so expect shipping and import costs on top. Check with the dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    13 Fishing and all product and technology names (such as SHYFT, Slate, STRYD, Cast Iron Carbon and
                    Z-Cast) are trademarks of 13 Fishing or its affiliates, and the product information belongs to 13
                    Fishing. Fishyology is independent and is not affiliated with, sponsored or endorsed by 13 Fishing
                    or Rapala. Specs can change without notice; the official product pages are the final word.
                  </>
                ),
              },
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
