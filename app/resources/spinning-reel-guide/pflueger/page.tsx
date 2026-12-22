import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadPfluegerFactsheet } from "@/lib/pfluegerFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import { PFLUEGER_CAPACITY, PFLUEGER_FAQ, PFLUEGER_MAINTENANCE, PFLUEGER_NOTES } from "@/lib/pfluegerGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Pflueger factsheet lists Pflueger USA models in imperial units; the adapter turns it into the
// shared series shape.
const series = loadPfluegerFactsheet("pflueger-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const newSeries = series.filter((s) => s.newYear != null).length;
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "Magnesium Body",
    feel: "Built light",
    description:
      "Magnesium is lighter than aluminium and stiffer than graphite. Pflueger uses it on its top three series, in both the 2026 and prior generations of the Supreme and Supreme XT.",
    uses: (s) => /Magnesium/i.test(s.body),
  },
  {
    name: "Sealed Drag",
    feel: "Built smooth",
    description: "A drag sealed against water and grit, in carbon on the Patriarch and Supreme XT. The gearbox isn’t sealed, and no Pflueger spinning reel carries an IPX rating.",
    uses: (s) => /Sealed/i.test(s.water),
  },
  {
    name: "Braid-Ready Spool",
    feel: "Built for braid",
    description: "An aluminium spool you can tie braid straight onto, with no mono backing to stop it slipping. Every series has one except the Monarch Ice.",
    uses: (s) => s.tech.some((t) => /braid-ready/i.test(t)),
  },
  {
    name: "Slow Oscillation & TLC",
    feel: "Built to cast",
    description: "Slow oscillation lays line in tight, flat wraps; Total Line Control is Pflueger’s name for the line management around it. Together they cut wind knots with light braid.",
    uses: (s) => s.tech.some((t) => /Slow oscillation|Total Line Control/i.test(t)),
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

// Search wording: "Pflueger spinning reel guide" and "Pflueger spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Pflueger Spinning Reel Guide & Lineup 2026/2027";
const description = `Pflueger spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by drag, gear ratio, bearings, line capacity and price.`;
const UPDATED = "2026-12-18";

// The Pflueger logo has white type inside a red bar, so it can't be tinted white: hero and share images
// show it in its own colours on a white plate, on Pflueger navy.
const LOGO_PATH = "v1797134391/Pflueger_transparent_ylzay2.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const PFLUEGER_NAVY = "#14284B";
const logo = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the logo on a rounded white plate, centred on Pflueger navy. */
const HERO_IMAGE = `${CLD}/c_scale,w_760/b_white,c_lpad,w_880,h_300/r_24/c_lpad,w_1200,h_630,b_rgb:${PFLUEGER_NAVY.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/pflueger";

/** Map dots in the navy of the Pflueger script, well over 10:1 on white. */
const BRAND: BrandMeta = {
  name: "Pflueger",
  dot: "#1B3A6B",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "30",
  // Every series is a Pflueger USA model that Pure Fishing also sells in Malaysia.
  markets: {
    both: "Malaysia & US",
    intl: "Malaysia & US",
    other: "US only",
    chips: { "MY & JDM": "MY & US", MY: "MY & US", JDM: "US" },
    filterIntl: "Sold in Malaysia",
    filterOther: "US only",
    otherNoPrice: "US only",
  },
};

/** Pflueger logo, navy script and red bar on transparent. */
const PFLUEGER_LOGO = `${CLD}/${LOGO_PATH}`;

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

// Pflueger sizes by job: two-digit sizes, 20 to 40, all light freshwater reels.
const PFLUEGER_SIZES = ["20 / 25", "30", "35 / 40", "– (not offered)", "– (not offered)", "– (not offered)"];

// Tiers named with series in the 2026 factsheet.
const PFLUEGER_TIERS = [
  { tier: "Flagship Finesse", names: "Patriarch" },
  { tier: "Magnesium", names: "Supreme XT · Supreme (2026 & prior gen)" },
  { tier: "Carbon Mid", names: "President XT" },
  { tier: "Graphite Value", names: "President · President LE" },
  { tier: "Entry", names: "Trion · Monarch" },
  { tier: "Ice", names: "Monarch Ice" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Pflueger Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Pflueger" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pflueger spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Pflueger ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PFLUEGER_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "20–40", meaning: "Two-digit sizes: 20 is close to a 1000, 25 a 2000, 30 a 2500, 35 a 3000 and 40 a 4000, with lighter drag than Japanese reels of the same size." },
  { code: "XT", meaning: "The upgraded version of a series: the Supreme XT adds a sealed carbon drag, carbon handle and a tenth bearing; the President XT a carbon body and machined gear." },
  { code: "2026 · Prior Gen", meaning: "The Supreme and Supreme XT are sold in two generations. The 2026 one has a 6.2:1 gear instead of 5.2:1, and costs US$10 less." },
  { code: "6.2 · 5.2 · 4.2", meaning: "Gear ratios: 6.2:1 on the Patriarch, the 2026 Supremes and the President XT 25–40; 5.2:1 on the rest; 4.2:1 on the Monarch Ice." },
  { code: "LE", meaning: "Ladies Edition: the President in another colourway, with identical specs." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "MY & US", text: "Every series is a Pflueger USA model; Pflueger is a Pure Fishing brand, distributed in Malaysia by Pure Fishing." },
      { label: "Left out", text: "The President 2-Pack, two President reels sold as one bundle." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag", text: "The most the drag can lock up to, converted from lb. Pflueger doesn't list a practical setting; fish at roughly a third of max." },
      { label: "Gaps", text: "Pflueger's US site lists no weights or retrieve rates, so the guide can't compare them." },
      { label: "Line capacity", text: "Rated by pound test, not PE size, at three line sizes per model: 6lb-251m is 251 metres of 6lb line." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Pflueger's US shop, checked 18 December 2026, at the regular price where a reel was on sale." },
      { label: "Malaysian estimate", text: "A per-series estimate from the factsheet, converted from ringgit. Where the factsheet's figure was far below the US price, we left it out." },
      { label: "Conversion", text: `RM${FX.myrPerUsd.toFixed(2)} to US$1 (${FX.asOf}), so treat converted prices as a guide.` },
    ],
    foot: "Always confirm with an authorised dealer.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Freshwater reels", text: "No Pflueger spinning reel is rated waterproof. Rinse after any brackish or salt trip, with the drag done up." },
      { label: "Sealed drags", text: "The Patriarch and Supreme drags are sealed against grit and water; the gearbox isn't." },
      { label: "Storage", text: "Back the drag off between trips so the washers don't compress." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Model parts", text: "Gears, spools and drag parts come through Pure Fishing's distribution." },
      { label: "Downtime", text: "Expect a wait of a few weeks for model-specific parts." },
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

export default function PfluegerSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Pflueger navy, white type, the logo in its own colours on a white plate centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#1E3866_0%,#14284B_45%,#0C1A33_100%)] lg:bg-[linear-gradient(110deg,#0B1830_0%,#14284B_50%,#223F72_100%)]">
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
            <div className="relative w-[80%] sm:w-[60%] lg:w-full max-w-[30rem] bg-white rounded-2xl px-6 py-5 md:px-8 md:py-7 shadow-[0_12px_40px_rgba(0,0,20,0.35)]">
              <img
                src={logo(1200)}
                srcSet={[480, 800, 1200].map((w) => `${logo(w)} ${w}w`).join(", ")}
                sizes="(min-width: 1024px) 30vw, 70vw"
                alt="Pflueger"
                width={2537}
                height={640}
                fetchPriority="high"
                className="block w-full h-auto"
              />
            </div>
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Pflueger <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `Sizes 20–40`,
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
          How Pflueger builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Pflueger’s 2026/2027 spinning range is all small freshwater reels: {series.length} series and{" "}
            {models.length} models in sizes 20 to 40, from the US${cheapest.toFixed(2)} Monarch Ice to the
            US${dearest.toFixed(2)} Patriarch. Four ideas run through it: magnesium bodies at the top, sealed
            drags, braid-ready aluminium spools and slow oscillation for light line.
          </p>
          <p>
            Two things set it apart. The Supreme and Supreme XT are sold in two generations side by side, and the
            new 2026 versions are faster and cheaper. And Pflueger publishes no weights, so this guide compares the
            range on drag, gearing, bearings, line capacity and price instead. The rest of this guide puts every
            series side by side so you can see the trade-offs in the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(PFLUEGER_LOGO, { sizes: "(min-width: 768px) 240px, 176px", widths: [176, 240, 352, 480] })}
          alt="Pflueger"
          width={2537}
          height={640}
          loading="lazy"
          className="block h-12 md:h-16 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Pflueger size is for, which series sits at each tier, and how to read the letters in a model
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
                    {PFLUEGER_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job; Pflueger’s spinning reels stop at size 40. Check each model’s exact spool capacity in
              section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {PFLUEGER_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={PFLUEGER_NOTES} index="02" title="Pflueger Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={PFLUEGER_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Rated braid and mono capacity for each Pflueger size, at the lightest and heaviest line it lists, with
            the rigging each one suits. The Patriarch’s spools are smaller; section 03 has every figure.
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
                  {PFLUEGER_CAPACITY.map((c, i) => (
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
                  {PFLUEGER_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={PFLUEGER_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Pflueger’s US product pages for the 2026 season, with imperial figures converted
                    to metric; Pflueger lists no weights or retrieve rates. Line capacity reads as pound test–metres.
                    Series notes, tiers and service guidance are ours, written from those figures. Compare them with every other brand in our{" "}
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
                    Shop prices were checked on 18 December 2026 at Pflueger’s US online shop, for every model it sells,
                    and each links to its page; reels on sale show their regular price. Series also show an estimate
                    of Malaysian retail where the factsheet’s figure is believable, converted to US$ at a fixed rate.
                    Prices move with sales and stock, so check with an authorised Pflueger dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Pflueger, the Pflueger logo and all product and technology names (such as Patriarch, Supreme,
                    President and Total Line Control) are trademarks of Pure Fishing, Inc. or its affiliates, and the
                    product information belongs to Pflueger. Fishyology is independent and is not affiliated with,
                    sponsored or endorsed by Pflueger. Specs can change without notice; Pflueger’s official product
                    pages are the final word.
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
