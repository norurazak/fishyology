import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadLewsFactsheet } from "@/lib/lewsFactsheet";
import { rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import { LEWS_CAPACITY, LEWS_FAQ, LEWS_MAINTENANCE, LEWS_NOTES } from "@/lib/lewsGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Lew's factsheet lists Lew's USA models in imperial units; the adapter turns it into the shared
// series shape.
const series = loadLewsFactsheet("lews-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const newSeries = series.filter((s) => s.newYear != null).length;
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "Magnesium & Carbon Frames",
    feel: "Built light",
    description:
      "Lew’s lightest reels skip aluminium for the frame: magnesium on the HyperMag, Tanso Tech carbon on the Custom Lite and C40 carbon on the KVD Elite.",
    uses: (s) => /Magnesium|Tanso|C40 carbon frame/.test(s.body),
  },
  {
    name: "AccuGear Machined Gear",
    feel: "Built smooth",
    description:
      "A precision-machined aluminium drive gear, cut to tight tolerances rather than cast, for a smoother feel and a longer life.",
    uses: (s) => s.tech.some((t) => /AccuGear/.test(t)),
  },
  {
    name: "Hybrid Carbon Drag",
    feel: "Built to stop fish",
    description:
      "Lew’s carbon drag, on the mid and top bass reels except the MACH 1 and MACH 2, with up to 10.9kg on the Custom Pro 400 and Custom 400.",
    uses: (s) => s.tech.some((t) => /hybrid carbon/i.test(t)),
  },
  {
    name: "Shallow Spool",
    feel: "Built for braid",
    description:
      "A spool that light braid fills to the lip with no backing, for even line lay, longer casts and no wasted line.",
    uses: (s) => s.tech.some((t) => /Shallow spool/.test(t)),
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

// Search wording: "Lew's spinning reel guide" and "Lew's spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Lew's Spinning Reel Guide & Lineup 2026/2027";
const description = `Lew's spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the Lew's logo in Cloudinary: the full-colour oval badge (yellow
// on black with a red rim) on Lew's black, where the red rim stays visible.
const LOGO_PATH = "v1797598041/Lews-transparent_qdfbis.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const LEWS_BLACK = "#121212";
const logo = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the badge centred on Lew's black. */
const HERO_IMAGE = `${CLD}/c_scale,w_820/c_lpad,w_1200,h_630,b_rgb:${LEWS_BLACK.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/lews";

/** Map dots in Lew's red, about 7:1 on white. */
const BRAND: BrandMeta = {
  name: "Lew’s",
  dot: "#B5121B",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "300",
  // Lew's lists no Malaysian or Japanese models: every series is a US-market code.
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

// Lew's sizes by job, matched to Japanese sizes by line capacity.
const LEWS_SIZES = ["50 / 75 / 100", "200", "300", "400", "– (not offered)", "– (not offered)"];

// Tiers named with series in the 2026 factsheet.
const LEWS_TIERS = [
  { tier: "Magnesium Flagship", names: "HyperMag · HyperMag Shallow Spool" },
  { tier: "Tanso Tech Carbon", names: "Custom Lite · Custom Lite Shallow Spool" },
  { tier: "Aluminium", names: "Custom Pro · Custom · MACH 2" },
  { tier: "Carbon & Graphite", names: "KVD Elite (and Shallow Spool) · MACH 1 · Speed Spin CRX" },
  { tier: "Value & Entry", names: "Speed Spin · American Hero · Laser SG · Laser Lite · Accel" },
  { tier: "Crappie", names: "Wally Marshall Pro Target, Signature, Speed Shooter · Crappie Thunder" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Lew's Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Lew's" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Lew's spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Lew's ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LEWS_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  {
    code: "50 · 75 · 100 · 200 · 300 · 400",
    meaning: "Lew’s sizes, smallest to largest. By line capacity a 100 is close to a Japanese 1000 and a 400 to a 3000–4000.",
  },
  {
    code: "5.0–5.6 · 6.0–6.2 · 7.0",
    meaning:
      "The gear ratio mostly follows size: 5.0–5.6:1 on the 50–100, 6.0–6.2:1 on the 200–400. The Laser SG and Accel stay at 5.2:1 at every size; the HyperMag Shallow Spool runs 7.0:1.",
  },
  {
    code: "HM · CL · CP · CS · KVD",
    meaning:
      "The letters before the size in a Lew’s SKU name the series: HyperMag, Custom Lite, Custom Pro, Custom, KVD Elite; MH is the MACH, AH the American Hero, LSG the Laser SG.",
  },
  {
    code: "SS · G2 · G3",
    meaning: "SS next to the size (HM300SS, KVDSS300, CLSS200) marks a shallow spool. G2 and G3 at the end of the SKU are the reel’s generation.",
  },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "Every series is a Lew’s USA model; none is listed for Malaysia or Japan. Here you buy them as imports." },
      { label: "Parts", text: "Gears, drag washers and spools come from the US." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag", text: "The most the drag can lock up to, converted from lb. Lew’s doesn’t list a practical setting; fish at roughly a third of max." },
      { label: "Weight & retrieve", text: "Converted from ounces to grams and from inches to cm per handle turn." },
      { label: "Line capacity", text: "Lew’s rates braid and mono by pound test, not PE size: 10lb-274m is 274 metres of 10lb line." },
    ],
  },
  {
    title: "Prices",
    tagline: "US list prices",
    points: [
      { label: "List price", text: "Per model, from Lew’s own site, checked 18 December 2026; every price matches our factsheet." },
      { label: "Malaysia", text: "There’s no Malaysian price to compare: add shipping and import costs to the US price." },
    ],
    foot: "Always confirm with the dealer you buy from.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Not sealed", text: "Lew’s spinning reels are built for fresh water and none is sealed. After brackish water, rinse with the drag done up and let it dry before storing." },
      { label: "Graphite & carbon", text: "Graphite and carbon bodies don’t corrode, but the bearings, line roller and bail spring still do." },
      { label: "Grease", text: "Re-grease more often in 30°C+ heat, when light oils and grease thin out." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "AccuGear and brass Speed Gears, drag washers and spools are ordered from the US." },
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

export default function LewsSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Lew's black, white type, the full-colour badge centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#262626_0%,#121212_45%,#050505_100%)] lg:bg-[linear-gradient(110deg,#050505_0%,#121212_50%,#2A2A2A_100%)]">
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
              src={logo(1200)}
              srcSet={[480, 800, 1200].map((w) => `${logo(w)} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 34vw, 60vw"
              alt="Lew’s"
              width={1710}
              height={1024}
              fetchPriority="high"
              className="relative w-[60%] sm:w-[45%] lg:w-full max-w-[26rem] h-auto"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Lew’s <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `Sizes 50–400`,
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
          How Lew’s builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Lew’s 2026/2027 spinning range is built for fresh water: {series.length} series and {models.length}{" "}
            models in sizes 50 to 400, from the US${cheapest.toFixed(2)} Crappie Thunder to the US$
            {dearest.toFixed(2)} HyperMag. Most of the range is for bass; four series are made for crappie and
            panfish. What changes as the price goes up is the frame, from graphite to aluminium, carbon and
            magnesium, along with the gear, the drag and the weight.
          </p>
          <p>
            Unlike most brands, Lew’s doesn’t build every series on one platform: two 300s from different series can
            differ by 68g in weight and 20lb in rated braid. Lew’s lists no Malaysian models, so every reel here is a
            US import. The rest of this guide puts the series side by side so you can see the trade-offs in the
            numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(`${CLD}/${LOGO_PATH}`, { sizes: "(min-width: 768px) 134px, 107px", widths: [107, 134, 214, 268] })}
          alt="Lew’s"
          width={1710}
          height={1024}
          loading="lazy"
          className="block h-16 md:h-20 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Lew’s size is for, which series sits at each tier, and how to read the letters in a model
            code.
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
                    {LEWS_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job, matched to Japanese sizes by line capacity; Lew’s makes nothing bigger than a 400.
              Check each model’s exact spool capacity in section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {LEWS_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={LEWS_NOTES} index="02" title="Lew’s Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={LEWS_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Rated braid and mono capacity for each Lew’s size, with the rigging each one suits. Ratings vary by
            series at the same size, so each row gives the range.
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {["Size", "Braid (lb – metres)", "Mono (lb – metres)", "Rigging strategy"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {LEWS_CAPACITY.map((c, i) => (
                    <tr key={c.sz} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                      <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{c.sz}</td>
                      <td className="px-4 py-3 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">{c.br}</td>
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
                  {LEWS_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={LEWS_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Lew’s USA product pages for the 2026 season, with imperial figures converted to
                    metric. Line capacity reads as pound test–metres. Series notes, tiers and service guidance are ours,
                    written from those figures and Lew’s own descriptions. Compare them with every other brand in our{" "}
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
                    Prices are Lew’s US list prices, checked on 18 December 2026 on Lew’s own site for every model,
                    and each links to its page. Sale prices and sold-out sizes are noted. None of these reels is listed
                    for Malaysia, so expect shipping and import costs on top. Check with the dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Lew’s and all product and technology names (such as HyperMag, Custom Lite, Tanso Tech, AccuGear,
                    MACH, Speed Spin and Zero Reverse) are trademarks of Lew’s or its affiliates, and the product
                    information belongs to Lew’s. Fishyology is independent and is not affiliated with, sponsored or
                    endorsed by Lew’s. Specs can change without notice; Lew’s official product pages are the final
                    word.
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
