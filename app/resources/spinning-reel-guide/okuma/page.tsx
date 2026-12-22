import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadOkumaFactsheet } from "@/lib/okumaFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import { OKUMA_CAPACITY, OKUMA_FAQ, OKUMA_MAINTENANCE, OKUMA_NOTES } from "@/lib/okumaGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Okuma factsheet mixes Okuma USA, Okuma Europe and Okuma's global site in its own layout; the
// adapter turns it into the shared series shape.
const series = loadOkumaFactsheet("okuma-spinning-2026.csv");
const models = series.flatMap((s) => s.models).filter((m) => m.model !== "Specs not published");
const international = series.filter((s) => s.soldInMalaysia).length;
const usEuOnly = series.filter((s) => s.jdmOnly).length;
const newSeries = series.filter((s) => s.newYear != null).length;
const unpublished = series.filter((s) => s.models.every((m) => m.model === "Specs not published")).length;

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "C-40X Carbon",
    feel: "Built light",
    description:
      "Okuma’s long-strand carbon-fibre composite for bodies, sideplates and rotors: lighter and stiffer than plain graphite, and it doesn’t corrode.",
    uses: (s) => /C-40X/.test(`${s.body} ${s.rotor}`),
  },
  {
    name: "Aluminium Body",
    feel: "Built for big fish",
    description:
      "Diecast, LITECAST, Alumilite or forged aluminium frames that stay rigid when the drag is locked, from the Cedros up to the Makaira.",
    uses: (s) => /alumin|Alumilite/i.test(s.body),
  },
  {
    name: "Hydro Block & IPX-7",
    feel: "Built for salt",
    description:
      "Hydro Block seals the drag against water; the Tesoro goes further with an IPX-7 waterproof body. Neither replaces a rinse after a salt trip.",
    uses: (s) => /Hydro|IPX/i.test(s.water),
  },
  {
    name: "Cyclonic Flow Rotor",
    feel: "Built balanced",
    description: "The CFR rotor is shaped to cut weight and wobble, and to let water drain off as it spins. Most of the graphite range uses it.",
    uses: (s) => /CFR|Cyclonic/i.test(s.rotor),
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

// Search wording: "Okuma spinning reel guide" and "Okuma spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Okuma Spinning Reel Guide & Lineup 2026/2027";
const description = `Okuma spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the Okuma logo in Cloudinary: tinted white, on the logo's own navy.
const LOGO_PATH = "v1797134393/Okuma_transparent_gl089b.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const OKUMA_NAVY = "#0D2A5C";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on Okuma navy. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_700/c_lpad,w_1200,h_630,b_rgb:${OKUMA_NAVY.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/okuma";

/** Map dots in the blue of Okuma's logo mark, deep enough to hold over 6:1 on white. */
const BRAND: BrandMeta = {
  name: "Okuma",
  dot: "#1A5DB8",
  monoLabel: "Mono capacity",
  searchExample: "C3000",
  markets: {
    both: "Malaysia, US & Europe",
    intl: "Sold in Malaysia & SEA",
    other: "US / Europe only",
    chips: { "MY & JDM": "SEA", MY: "SEA", JDM: "US/EU" },
    filterIntl: "Sold in Malaysia & SEA",
    filterOther: "US / Europe only",
    otherNoPrice: "US / Europe only",
  },
};

/** Okuma logo, navy and blue on transparent. */
const OKUMA_LOGO = `${CLD}/${LOGO_PATH}`;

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

// Okuma sizes by job. Older and Europe-only series keep two-digit sizes, shown after the dot.
const OKUMA_SIZES = ["1000 / C2000 · 20", "2500 · 30", "3000 / 4000 · 40", "C5000 / 6000 · 55", "8000–10000 · 65", "14000–30000"];

// Tiers named with series in the 2026 factsheet.
const OKUMA_TIERS = [
  { tier: "Offshore Flagship", names: "Makaira · Tesoro" },
  { tier: "Offshore Value", names: "Salina · Cedros · Azores XP" },
  { tier: "Light Lure", names: "Zyros · ITX CB · Inspira ISX" },
  { tier: "Graphite Mid", names: "Safyre · Ceymar HD · Ceymar A" },
  { tier: "Budget Entry", names: "Avenger B · Azaki · Aria A" },
  { tier: "Surf, Carp & Bait", names: "Surf 8K · Obsidian · Coronado CDX" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Okuma Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Okuma" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Okuma spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Okuma ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: OKUMA_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "ICB · ISX · ZRS", meaning: "The letters before the size name the series: ICB is the ITX CB, ISX the Inspira, ZRS the Zyros, AV the Avenger." },
  { code: "1000–30000", meaning: "Four-digit sizes on newer series, comparable with Shimano and Daiwa: 1000–2500 light, 3000–4000 all-round, 8000 and up offshore." },
  { code: "20 · 30 · 40 · 55", meaning: "Older and Europe-only series keep two-digit sizes: 20 is about a 1000–2000, 40 a 4000, 55 a 5000–6000." },
  { code: "H · X · P", meaning: "H is a high gear (5.8–6.0:1), X a faster one on small reels (6.2:1 on the C5000XA), P a power gear for jigging (3.8–4.8:1)." },
  { code: "S", meaning: "A shallow spool for thin PE without backing, e.g. ISX-2500SA (PE0.8-150m)." },
  { code: "A · B", meaning: "The last letter marks the version of a series, e.g. the 25 Avenger B (AV-2500B) or the 24 Inspira ISX (ISX-2500A)." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "SEA", text: "Listed for Malaysia and South East Asia, through local Okuma dealers." },
      { label: "US/EU", text: "Listed only by Okuma USA or Okuma Europe. Outside those markets you buy it as an import." },
    ],
  },
  {
    title: "Specs",
    tagline: "Metric, from three sites",
    points: [
      { label: "Max drag", text: "The most the drag can lock up to. Okuma doesn't list a practical setting; fish at roughly a third of max. Figures in lb are converted to kg." },
      { label: "Retrieve", text: "Line picked up per handle turn, converted from inches to cm." },
      { label: "Gaps", text: `Okuma USA leaves out weight and drag for many US models, and ${unpublished} series have no published spec table at all.` },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Okuma USA's online shop, checked 18 December 2026; for Europe-only models, Okuma Europe's euro price." },
      { label: "Malaysian estimate", text: "A per-series estimate of Malaysian retail from the factsheet, converted from ringgit, for reels with no shop price." },
      {
        label: "Conversion",
        text: `RM${FX.myrPerUsd.toFixed(2)} and €1 = US$${FX.usdPerEur.toFixed(2)} (${FX.asOf}), so treat converted prices as a guide.`,
      },
    ],
    foot: "Always confirm with an authorised dealer.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Home servicing", text: "No magnetic oil and no special tools: Okuma reels strip, clean and re-grease at home with standard tools." },
      { label: "Sealing", text: "Hydro Block keeps water out of the drag, not the gearbox. Only the Tesoro is rated waterproof (IPX-7)." },
      { label: "Graphite reels", text: "Graphite bodies don't corrode, but their bearings and bail springs do: rinse after every salt trip." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "SEA models", text: "Parts come through local Okuma dealers." },
      { label: "US/EU models", text: "Parts for reels sold only in the US or Europe are ordered from abroad." },
      { label: "Downtime", text: "Expect a 2–4 week wait for imported parts." },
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

export default function OkumaSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Okuma navy, white type, white logo centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#143A78_0%,#0D2A5C_45%,#081C40_100%)] lg:bg-[linear-gradient(110deg,#071A3D_0%,#0D2A5C_50%,#174287_100%)]">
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
              alt="Okuma"
              width={2008}
              height={440}
              fetchPriority="high"
              className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Okuma <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `${international} Sold in Malaysia & SEA`,
                `${usEuOnly} US / Europe Only`,
                `${newSeries} New or Upcoming`,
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
          How Okuma builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Okuma’s 2026/2027 spinning range is the widest in this series of guides: {series.length} series and{" "}
            {models.length} published models, from a US$19.99 Aria to the forged-aluminium Makaira. Most of it is
            graphite and C-40X carbon at budget and mid prices, with a run of aluminium saltwater reels above.
          </p>
          <p>
            The range is sold differently by region. {international} series are listed for Malaysia and South East
            Asia; the rest are sold only through Okuma USA or Okuma Europe, including most of the carp, feeder and
            baitfeeder reels. The rest of this guide puts every series side by side so you can see the trade-offs in
            the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(OKUMA_LOGO, { sizes: "(min-width: 768px) 240px, 176px", widths: [176, 240, 352, 480] })}
          alt="Okuma"
          width={2008}
          height={440}
          loading="lazy"
          className="block h-9 md:h-12 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Okuma size is for, which series sits at each tier, and how to read the letters in a model
            name.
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
                    {OKUMA_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job; two-digit sizes are the older Okuma codes. Check each model’s exact spool capacity in
              section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {OKUMA_TIERS.map((r) => (
              <div key={r.tier} className="bg-white border border-abyss/10 rounded-xl p-4">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-abyss/40 mb-1">{r.tier}</span>
                <span className="font-serif font-bold text-abyss">{r.names}</span>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <SubHead>Model code key</SubHead>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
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

        <BrandReelPositioningMap series={series} notes={OKUMA_NOTES} index="02" title="Okuma Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={OKUMA_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Typical mono capacity for each Okuma size, from the factsheet, with the rigging each one suits. Okuma
            rarely publishes braid capacity; the per-model table in section 03 has every figure it does.
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {["Size", "Mono (diameter – metres)", "Rigging strategy"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {OKUMA_CAPACITY.map((c, i) => (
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
                  {OKUMA_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={OKUMA_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Okuma USA, Okuma Europe and Okuma’s global site for the 2026 season, with imperial
                    figures converted to metric. Line capacity reads as line diameter–metres. Series notes, tiers and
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
                    US prices were checked on 18 December 2026 at Okuma USA’s online shop, at the regular price where a
                    reel was on sale, and each links to its page. Europe-only models show Okuma Europe’s euro price as
                    given in our factsheet. Other series show an estimate of Malaysian retail, converted to US$ at fixed
                    rates. Prices move with sales and stock, so check with an authorised Okuma dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Okuma, the Okuma logo and all product and technology names (such as Makaira, C-40X, Hydro Block and
                    Cyclonic Flow Rotor) are trademarks of Okuma Fishing Tackle Co., Ltd. or its affiliates, and the
                    product information belongs to Okuma. Fishyology is independent and is not affiliated with,
                    sponsored or endorsed by Okuma. Specs can change without notice; Okuma’s official product pages are
                    the final word.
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
