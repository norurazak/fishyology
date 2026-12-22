import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadPennFactsheet } from "@/lib/pennFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS, RULER_ROWS } from "@/lib/reelGuideData";
import { PENN_CAPACITY, PENN_FAQ, PENN_MAINTENANCE, PENN_NOTES } from "@/lib/pennGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Penn factsheet mixes Penn Japan and Penn USA rows in its own layout; the adapter turns it into
// the shared series shape.
const series = loadPennFactsheet("penn-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const international = series.filter((s) => s.soldInMalaysia).length;
const jdmOnly = series.filter((s) => s.jdmOnly).length;
const newSeries = series.filter((s) => s.newYear != null).length;

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "Full Metal Body",
    feel: "Built rigid",
    description:
      "An aluminium body and sideplate that don’t twist under heavy drag, so the gears stay aligned. Nine of the twelve series use one, down to the budget Fierce V.",
    uses: (s) => /Full metal/i.test(s.body),
  },
  {
    name: "CNC Gear Technology",
    feel: "Built strong",
    description: "Gears cut from solid brass, aluminium or stainless steel rather than cast. The Authority and Slammer IV DX use stainless main and pinion gears.",
    uses: (s) => s.tech.some((t) => /CNC/.test(t)),
  },
  {
    name: "IPX Sealing",
    feel: "Built for salt",
    description: "Penn rates its sealed reels on the international IPX scale: IPX5 (Spinfisher VII), IPX6 (Slammer IV) and IPX8, fully submersible (Authority).",
    uses: (s) => /IPX/.test(s.water),
  },
  {
    name: "HT-100 & Dura-Drag",
    feel: "Built to stop fish",
    description: "Carbon-fibre drag washers, greased from the factory. HT-100 runs through the range; the Authority and Slammer IV use the heavier Slammer Dura-Drag.",
    uses: (s) => s.tech.some((t) => /HT-100|Dura-Drag/.test(t)),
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

// Search wording: "Penn spinning reel guide" and "Penn spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Penn Spinning Reel Guide & Lineup 2026/2027";
const description = `Penn spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images use the Penn badge in its own colours, on the royal blue of the badge's ring.
const LOGO_PATH = "v1797134391/Penn_transparent_inu7f1.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const PENN_BLUE = "#13317F";
const badge = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the badge centred on Penn blue. */
const HERO_IMAGE = `${CLD}/c_scale,w_520/c_lpad,w_1200,h_630,b_rgb:${PENN_BLUE.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/penn";

/** Map dots in the red of the Penn badge, 5.6:1 on white. */
const BRAND: BrandMeta = {
  name: "Penn",
  dot: "#C8102E",
  codeLabel: "JAN code / JDM list",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "4500HS",
};

/** Penn badge, red, white and blue on transparent. */
const PENN_LOGO = `${CLD}/${LOGO_PATH}`;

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

const PENN_SIZES = RULER_ROWS.find((r) => r.b === "Penn")!.vals;

// Tiers named with series in the 2026 factsheet.
const PENN_TIERS = [
  { tier: "Sealed Flagship", names: "Authority (IPX8)" },
  { tier: "Heavy Saltwater", names: "Slammer IV · Slammer IV DX" },
  { tier: "Saltwater Workhorse", names: "Spinfisher VII · Live Liner · Long Cast" },
  { tier: "Inshore", names: "Clash II · Battle IV" },
  { tier: "Budget Metal", names: "Fierce V · Fierce V Live Liner" },
  { tier: "Entry Graphite", names: "Pursuit V · Wrath II" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Penn Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Penn" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Penn spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Penn ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PENN_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "1000–10500", meaning: "Penn sizes run a step larger than Japanese ones: the Battle IV 2500 holds PE1.2–300m. Compare capacity, not the number." },
  { code: "HS", meaning: "High speed: 7.0:1 on the 2500–4500 sizes, 6.2:1 on the 6000/6500 and 5.3:1 on the 8000/8500." },
  { code: "DX", meaning: "The Slammer IV DX: CNC stainless steel main and pinion gears and 9+1 bearings. Sold in Japan only." },
  { code: "LL", meaning: "Live Liner: a second, light drag so a live bait can swim and a fish can run, on the Spinfisher VII and Fierce V." },
  { code: "LC", meaning: "Long Cast: a long, shallow-taper spool for surf casting, on the Spinfisher VII 5500LC–7500LC." },
  { code: "BLS", meaning: "Bail-less: no bail arm, so nothing can snap shut mid-cast. Spinfisher VII 4500BLS and 6500BLS." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "JDM", text: "Listed by Penn Japan only: the Slammer IV DX and the Slammer IV 2500HS. Outside Japan you buy them as imports." },
      { label: "Intl & JDM", text: "Listed by both Penn Japan and Penn's global range, which Pure Fishing sells in Malaysia." },
      { label: "Intl", text: "Penn's global range only, as listed by Penn USA." },
    ],
  },
  {
    title: "Specs",
    tagline: "Two sources",
    points: [
      { label: "Penn Japan", text: "Weight, retrieve per turn, metric line capacity, JAN code and yen list price." },
      { label: "Penn USA", text: "Drag in lb and line in lb and yards, converted to kg and metres. Penn USA lists no weights, so US-only models show none." },
      { label: "Max drag", text: "The most the drag can lock up to. Penn doesn't list a practical setting; fish at roughly a third of max." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Penn USA's online shop, checked 18 December 2026, at the regular price where a reel was on sale." },
      { label: "Malaysian estimate", text: "A per-series estimate of Malaysian retail from the factsheet, converted from ringgit." },
      { label: "JDM list", text: "Penn Japan's yen list price, where Penn Japan sells the model." },
      {
        label: "Conversion",
        text: `RM${FX.myrPerUsd.toFixed(2)} and ¥${FX.jpyPerUsd} to US$1 (${FX.asOf}), so treat converted prices as a guide.`,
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
      { label: "Home servicing", text: "Penn reels strip, clean and re-grease with standard tools: popular with anglers who service their own." },
      { label: "Grease", text: "HT-100 and Dura-Drag run greased; Penn or Cal's drag grease holds up well in Malaysian heat." },
      { label: "Unrated reels", text: "The Fierce V, Pursuit V and Wrath II have no IPX rating, so rinse them after every salt trip." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Global models", text: "Pure Fishing Malaysia distributes Penn; drag washers, bails and standard bearings are easy to find locally." },
      { label: "JDM models", text: "Parts for the Slammer IV DX and other Japan-only models come from Japan." },
      { label: "Downtime", text: "Expect a 2–4 week wait for parts from Japan." },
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

export default function PennSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Penn blue, white type, the badge in its own colours centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#1A3F9E_0%,#13317F_45%,#0C2260_100%)] lg:bg-[linear-gradient(110deg,#0B1F58_0%,#13317F_50%,#1D47AE_100%)]">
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
              src={badge(1200)}
              srcSet={[480, 800, 1200].map((w) => `${badge(w)} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 25vw, 48vw"
              alt="Penn"
              width={1354}
              height={993}
              fetchPriority="high"
              className="relative w-[48%] sm:w-[36%] lg:w-[72%] max-w-[22rem] h-auto drop-shadow-[0_8px_24px_rgba(0,10,40,0.35)]"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Penn <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `${international} Sold in Malaysia`,
                `${jdmOnly} JDM Only`,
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
          How Penn builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Penn’s 2026/2027 spinning range runs to {series.length} series and {models.length} models, and almost all
            of it is built for salt water. Four ideas run through it: a full metal body, CNC-cut gears, IPX-rated
            sealing and carbon drag washers, from the US$59.99 Wrath II to the IPX8 Authority.
          </p>
          <p>
            Penn trades weight for strength: its reels are heavier size for size than Shimano’s or Daiwa’s, and its
            sizes run larger. In return they take abuse from rocks, surf and big fish, and they are easy to service
            at home. The rest of this guide puts every series side by side so you can see the trade-offs in the
            numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(PENN_LOGO, { sizes: "(min-width: 768px) 160px, 120px", widths: [120, 160, 240, 320] })}
          alt="Penn"
          width={1354}
          height={993}
          loading="lazy"
          className="block h-20 md:h-28 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Penn size is for, which series sits at each tier, and how to read the letters in a model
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
                    {PENN_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job. Check each model’s exact spool capacity in section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {PENN_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={PENN_NOTES} index="02" title="Penn Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={PENN_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Typical braid and mono capacity for each Penn size, with the rigging each one suits. The
            per-model table in section 03 has the exact figures.
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {["Size", "Braid (lb – metres)", "Mono/fluoro (lb – metres)", "Rigging strategy"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PENN_CAPACITY.map((c, i) => (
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
                  {PENN_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={PENN_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Penn Japan and Penn USA product pages for the 2026 season, with US figures
                    converted to metric. Series notes, line capacity and service guidance are ours; compare these reels with every other brand in our{" "}
                    <Link href="/resources/spinning-reel-guide" className="text-white underline underline-offset-2 decoration-white/30 hover:decoration-white">
                      Spinning Reel Master Guide
                    </Link>
                    . Line capacity reads as line size–metres; No. is the Japanese nylon size.
                  </>
                ),
              },
              {
                label: "Prices",
                text: (
                  <>
                    Shop prices were checked on 18 December 2026 at Penn USA’s online shop, for every model it sells,
                    and each links to its page; the Authority shows its regular price, as it was on sale. Japan-only
                    models show Penn Japan’s list price, and every series shows an estimate of Malaysian retail where
                    we have one, converted to US$ at fixed rates. Prices move with sales and stock, so check with an
                    authorised Penn dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Penn, the Penn logo and all product and technology names (such as Authority, Slammer, Dura-Drag,
                    HT-100 and Live Liner) are trademarks of Pure Fishing, Inc. or its affiliates, and the product
                    information belongs to Penn. Fishyology is independent and is not affiliated with, sponsored or
                    endorsed by Penn. Specs can change without notice; Penn’s official product pages are the final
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
