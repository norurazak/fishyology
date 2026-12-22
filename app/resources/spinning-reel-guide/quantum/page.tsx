import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadQuantumFactsheet } from "@/lib/quantumFactsheet";
import { rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import { QUANTUM_CAPACITY, QUANTUM_FAQ, QUANTUM_MAINTENANCE, QUANTUM_NOTES } from "@/lib/quantumGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Quantum factsheet lists Quantum USA models in imperial units; the adapter turns it into the
// shared series shape.
const series = loadQuantumFactsheet("quantum-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const newSeries = series.filter((s) => s.newYear != null).length;
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "SEALOQ Sealing",
    feel: "Built for salt",
    description:
      "Every Quantum spinning reel is sealed and rated on the IPX scale: IPX5 on the Adapt, IPX6 on the Strive, Benchmark and Merits, and IPX8, fully submersible, on the Cabo and Exceed.",
    uses: (s) => /IPX/.test(s.water),
  },
  {
    name: "CFX200 Carbon Drag",
    feel: "Built to stop fish",
    description: "Quantum’s carbon-fibre drag, with up to 20.4kg of max drag on the 8000 sizes. Only the Adapt uses a plainer carbon composite drag.",
    uses: (s) => s.tech.some((t) => /CFX200/.test(t)),
  },
  {
    name: "GEARTEQ Machined Gearing",
    feel: "Built strong",
    description: "Gears machined to tight tolerances rather than cast, in aluminium and brass on the Benchmark: more cranking power and a longer life.",
    uses: (s) => s.tech.some((t) => /GEARTEQ/.test(t)),
  },
  {
    name: "Aluminium Body",
    feel: "Built rigid",
    description: "An aluminium frame keeps the gears, bearings and seals aligned under load. The Merits and Adapt pair a lighter frame with an aluminium sideplate.",
    uses: (s) => /^Aluminium|aluminium body/i.test(s.body),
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

// Search wording: "Quantum spinning reel guide" and "Quantum spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Quantum Spinning Reel Guide & Lineup 2026/2027";
const description = `Quantum spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the Quantum logo in Cloudinary: tinted white, on Quantum blue.
const LOGO_PATH = "v1797134392/Quantum_transparent_gifqzv.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const QUANTUM_BLUE = "#0B4F96";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on Quantum blue. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_760/c_lpad,w_1200,h_630,b_rgb:${QUANTUM_BLUE.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/quantum";

/** Map dots in the blue of the Quantum logo, over 6:1 on white. */
const BRAND: BrandMeta = {
  name: "Quantum",
  dot: "#0B5CAD",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "4000",
  // Quantum lists no Malaysian or Japanese models: every series is a US-market code.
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

/** Quantum logo, blue on transparent. */
const QUANTUM_LOGO = `${CLD}/${LOGO_PATH}`;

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

// Quantum sizes by job: one platform, 2500 to 8000, in every series.
const QUANTUM_SIZES = ["– (not offered)", "2500", "3000 / 4000", "5000", "6000 / 8000", "– (not offered)"];

// Tiers named with series in the 2026 factsheet.
const QUANTUM_TIERS = [
  { tier: "Sealed Flagship", names: "Exceed (IPX8)" },
  { tier: "Sealed Saltwater", names: "Cabo (IPX8)" },
  { tier: "Aluminium", names: "Benchmark · Strive" },
  { tier: "Live Bait", names: "Merit Free Liner" },
  { tier: "Graphite & Entry", names: "Merit · Adapt" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Quantum Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Quantum" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Quantum spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Quantum ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QUANTUM_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "2500–8000", meaning: "Six sizes in every series except the Merit Free Liner (4000–8000), close to Shimano and Daiwa sizes of the same number." },
  { code: "6.2 · 5.6 · 4.7", meaning: "The gear ratio is set by size, not series: 6.2:1 on the 2500–4000, 5.6:1 on the 5000–6000, 4.7:1 on the 8000." },
  { code: "EX · CB · BK · SV", meaning: "The letters before the size in a Quantum SKU name the series: Exceed, Cabo, Benchmark, Strive; MT is the Merit, MFL the Merit Free Liner, AD the Adapt." },
  { code: "B2 · C2", meaning: "The last part of the SKU is the pack: B2 a box, C2 a clamshell (the Adapt)." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "Every series is a Quantum USA model; none is listed for Malaysia or Japan. Here you buy them as imports." },
      { label: "Parts", text: "Seals, drag washers and gears come from the US." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag", text: "The most the drag can lock up to, converted from lb. Quantum doesn't list a practical setting; fish at roughly a third of max." },
      { label: "Weight & retrieve", text: "Converted from ounces to grams and from inches to cm per handle turn." },
      { label: "Line capacity", text: "Quantum rates braid and mono by pound test, not PE size: 20lb-274m is 274 metres of 20lb line." },
    ],
  },
  {
    title: "Prices",
    tagline: "US list prices",
    points: [
      { label: "List price", text: "Per model, from Quantum's own site, checked 18 December 2026; every price matches our factsheet." },
      { label: "Malaysia", text: "There's no Malaysian price to compare: add shipping and import costs to the US price." },
    ],
    foot: "Always confirm with the dealer you buy from.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Sealed reels", text: "Every Quantum is sealed, but only the Cabo and Exceed are rated to go under. Rinse with the drag done up; don't soak or blast them." },
      { label: "Grease", text: "Quantum's Hot Sauce grease holds up well in 30°C+ heat, unlike some greases that thin out." },
      { label: "Reopening", text: "Seals must be refitted properly after a service, or the IPX rating is gone." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "SEALOQ seals, CFX200 washers and gears are ordered from the US." },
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

export default function QuantumSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Quantum blue, white type, white logo centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#125CAB_0%,#0B4F96_45%,#073A72_100%)] lg:bg-[linear-gradient(110deg,#06336A_0%,#0B4F96_50%,#1466BA_100%)]">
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
              alt="Quantum"
              width={2576}
              height={559}
              fetchPriority="high"
              className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Quantum <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `All IPX Sealed`,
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
          How Quantum builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Quantum’s 2026/2027 spinning range is short and built for salt water: {series.length} series and{" "}
            {models.length} models, every one of them sealed, from the US${cheapest.toFixed(2)} Adapt to the
            US${dearest.toFixed(2)} Exceed 8000. Four ideas run through it: SEALOQ sealing, the CFX200 carbon drag,
            GEARTEQ machined gears and an aluminium frame.
          </p>
          <p>
            Every series is built on the same platform: a Quantum 4000 has the same gear ratio, retrieve and line
            capacity whichever series it comes from. What changes as the price goes up is the sealing, the drag, the
            gears and the weight. Quantum lists no Malaysian models, so every reel here is a US import. The rest of
            this guide puts the series side by side so you can see the trade-offs in the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(QUANTUM_LOGO, { sizes: "(min-width: 768px) 240px, 176px", widths: [176, 240, 352, 480] })}
          alt="Quantum"
          width={2576}
          height={559}
          loading="lazy"
          className="block h-9 md:h-12 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Quantum size is for, which series sits at each tier, and how to read the letters in a model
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
                    {QUANTUM_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job; Quantum makes no finesse or heavy GT sizes. Check each model’s exact spool capacity in
              section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
            {QUANTUM_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={QUANTUM_NOTES} index="02" title="Quantum Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={QUANTUM_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Rated braid and mono capacity for each Quantum size, with the rigging each one suits. Every series
            lists the same figures size for size.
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
                  {QUANTUM_CAPACITY.map((c, i) => (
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
                  {QUANTUM_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={QUANTUM_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Quantum USA’s product pages for the 2026 season, with imperial figures converted
                    to metric. Line capacity reads as pound test–metres. Series notes, tiers and service guidance are
                    ours, written from those figures and Quantum’s own descriptions. Compare them with every other brand in our{" "}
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
                    Prices are Quantum’s US list prices, checked on 18 December 2026 on Quantum’s own site for every
                    model, and each links to its page. Quantum sells through dealers, and none of these reels is listed
                    for Malaysia, so expect shipping and import costs on top. Check with the dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Quantum, the Quantum logo and all product and technology names (such as Exceed, Cabo, SEALOQ, CFX200,
                    GEARTEQ and Hot Sauce) are trademarks of Zebco Brands or its affiliates, and the product information
                    belongs to Quantum. Fishyology is independent and is not affiliated with, sponsored or endorsed by
                    Quantum. Specs can change without notice; Quantum’s official product pages are the final word.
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
