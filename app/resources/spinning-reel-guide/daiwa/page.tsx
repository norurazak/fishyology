import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadDaiwaFactsheet } from "@/lib/daiwaFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS, RULER_ROWS } from "@/lib/reelGuideData";
import {
  DAIWA_CAPACITY,
  DAIWA_FAQ,
  DAIWA_MAINTENANCE,
  DAIWA_NOTES,
  DAIWA_PHILOSOPHY,
} from "@/lib/daiwaGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Daiwa factsheet mixes Daiwa Japan and Daiwa Malaysia rows in its own layout; the adapter
// turns it into the shared series shape.
const series = loadDaiwaFactsheet("daiwa-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const international = series.filter((s) => s.soldInMalaysia).length;
const jdmOnly = series.filter((s) => s.jdmOnly).length;
const newSeries = series.filter((s) => s.newYear != null).length;

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { feel: string; uses: (s: FactsheetSeries) => boolean }[] = [
  { feel: "Smaller, lighter, tougher", uses: (s) => s.models.some((m) => /\bLT\d/.test(m.model)) },
  { feel: "Built for torque", uses: (s) => /\bMQ\b|Monocoque/i.test(s.body) },
  { feel: "Built for feel", uses: (s) => /Airdrive/i.test(`${s.rotor} ${s.tech.join(" ")}`) },
  { feel: "Built for salt", uses: (s) => /Magsealed/i.test(s.water) },
];

const designs: DesignCard[] = DAIWA_PHILOSOPHY.map((p, i) => {
  const meta = DESIGN_META[i];
  const members = series.filter(meta.uses);
  const weights = members.map((s) => s.weightMin).filter((n): n is number => n != null);
  const drags = members.map((s) => s.dragMax).filter((n): n is number => n != null);
  return {
    name: p.t,
    feel: meta.feel,
    description: p.d,
    members: members.map((s) => ({ key: s.key, name: s.name })),
    lightest: weights.length ? Math.min(...weights) : null,
    strongest: drags.length ? Math.max(...drags) : null,
  };
});

// Search wording: "Daiwa spinning reel guide" and "Daiwa spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Daiwa Spinning Reel Guide & Lineup 2026/2027";
const description = `Daiwa spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the Daiwa logo in Cloudinary: tinted white, on black.
const LOGO_PATH = "v1797134392/Daiwa_transparent_qs6okz.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on black. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_640/c_lpad,w_1200,h_630,b_rgb:000000/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/daiwa";

/** Map dots in Daiwa green, darkened from the site's Daiwa colour (#408A71) to 6:1 on white. */
const BRAND: BrandMeta = {
  name: "Daiwa",
  dot: "#2F6B57",
  codeLabel: "JAN code / JDM list",
  monoLabel: "Nylon / fluoro capacity",
  searchExample: "LT3000",
};

/** Daiwa wordmark, black on transparent. */
const DAIWA_LOGO = `${CLD}/${LOGO_PATH}`;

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

const DAIWA_SIZES = RULER_ROWS.find((r) => r.b === "Daiwa")!.vals;

// Tiers named with series in the 2026 factsheet (the master guide's row lists the Saltist MQ, which isn't in it).
const DAIWA_TIERS = [
  { tier: "Heavy SW Flagship", names: "Saltiga" },
  { tier: "Finesse / LT Flagship", names: "Exist · Airity" },
  { tier: "Heavy / Mid SW", names: "Certate SW · Caldia SW · BG SW" },
  { tier: "All-round Workhorse", names: "Certate · Luvias · Caldia" },
  { tier: "Budget Entry", names: "Legalis · Exceler · Revros" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Daiwa Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Daiwa" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Daiwa spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Daiwa ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: DAIWA_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "LT", meaning: "Light & Tough sizing, used across most of the range since 2018, e.g. LT3000. An LT3000 is close to a Shimano C3000." },
  { code: "SF", meaning: "Super Finesse: a small body for the thinnest lines, e.g. SF2000SS-P." },
  { code: "C", meaning: "Compact body: the next size down's body with this size's spool, e.g. LT4000-C. Lighter for the line it holds." },
  { code: "S / SS · D", meaning: "Shallow and super-shallow spools for thin braid without backing; D is a deep spool for thicker line, e.g. LT2500S, LT5000D." },
  { code: "PC", meaning: "Power Control: a smaller spool on a larger body for more cranking power, e.g. PC LT2500." },
  { code: "P · H · XH", meaning: "Power, high and extra-high gear; no letter means the standard ratio. CXH is a compact body with extra-high gear." },
  { code: "DH", meaning: "Double handle, common on eging and finesse models, e.g. LT2500S-DH." },
  { code: "QD · LBD", meaning: "QD is QuickDrag, which goes from free to full drag in about one turn; LBD and LBQD have a lever brake." },
  { code: "ST · (G) · (U)", meaning: "ST versions use oil-lubricated bearings instead of Magsealed. (G) and (U) mark international versions." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "JDM", text: "Made for Japan's domestic market and listed by Daiwa Japan. Outside Japan you buy it as an import, and parts can take longer to source." },
      { label: "Intl", text: "Listed by Daiwa Malaysia. Spool, bearings or generation can differ from the Japanese reel of the same name." },
      { label: "Intl & JDM", text: "The model is listed by both." },
    ],
  },
  {
    title: "Drag",
    tagline: "Max drag only",
    points: [
      { label: "Max", text: "The most the drag can lock up to. Daiwa doesn't list a practical setting; fish at roughly a third of max." },
      { label: "Lever brake", text: "LBD and LBQD reels add a brake on top of the drag, so compare them with each other." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Daiwa's US shop where it sells the same reel, linked in each model table." },
      { label: "Malaysian estimate", text: "A per-series estimate of Malaysian retail from our own research, converted from ringgit." },
      { label: "JDM list", text: "Daiwa Japan's yen list price for each model." },
      {
        label: "Conversion",
        text: `RM${FX.myrPerUsd.toFixed(2)} and ¥${FX.jpyPerUsd} to US$1 (${FX.asOf}), so treat converted prices as a guide.`,
      },
      { label: "Open price", text: "Daiwa sets no list price." },
    ],
    foot: "Always confirm with an authorised dealer.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      {
        label: "Heat & humidity",
        text: "Tropical heat (30°C+), humidity and brackish water, as on Mangrove Jack trips in Jugra, make Magsealed and MQ bodies worth having.",
      },
      {
        label: "Magsealed",
        text: "Opening a Magsealed reel yourself breaks the seal, and Daiwa's Mag oil isn't sold over the counter. Leave it to a workshop.",
      },
      { label: "MQ bodies", text: "Need Daiwa's MQ wrench to open, which limits home servicing further." },
      { label: "Unsealed reels", text: "Legalis, Exceler and Revros strip and re-grease easily at home, and need it sooner after a soaking." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Malaysian models", text: "Parts come through Daiwa Malaysia and its dealers." },
      {
        label: "JDM specialist models",
        text: "A blown proprietary bearing or damaged spool on an Emeraldas or Gekkabijin is hard to source in Malaysia; parts come from Japan via Plat or Digitaka.",
      },
      { label: "Downtime", text: "Expect a 2–4 week wait for JDM parts. SLP Works is Daiwa's JDM customisation wing for upgraded spools and knobs." },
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

export default function DaiwaSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: black, white type, white logo centre-right (above the text on phones). Daiwa's own
          wordmark is black, so black is its identity colour here. */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#1C1C1C_0%,#0A0A0A_55%,#000000_100%)] lg:bg-[linear-gradient(110deg,#000000_0%,#0A0A0A_50%,#222222_100%)]">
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
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] lg:w-[40rem] lg:h-[40rem] rounded-full bg-white/[0.07] blur-[100px]" />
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
              alt="Daiwa"
              width={2174}
              height={373}
              fetchPriority="high"
              className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Daiwa Spinning <br /> Reel Guide 2026/2027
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
          How Daiwa builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Daiwa’s 2026/2027 spinning range runs to {series.length} series and {models.length} models across Japan and
            Malaysia, from beginner reels to the Saltiga for GT and tuna. Four ideas run through nearly all of it:
            LT sizing, the MQ monocoque body, the Airdrive front end and Magsealed waterproofing.
          </p>
          <p>
            How many of the four a series has sets its place in the range: the body sets how it holds up under load,
            the front end sets how it feels on the twitch, and sealing sets where you can take it. The rest of this
            guide puts every series side by side so you can see those trade-offs in the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(DAIWA_LOGO, { sizes: "(min-width: 768px) 320px, 224px", widths: [224, 320, 448, 640] })}
          alt="Daiwa"
          width={2174}
          height={373}
          loading="lazy"
          className="block h-9 md:h-12 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Daiwa size is for, which series sits at each tier, and how to read the letters in a model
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
                    {DAIWA_SIZES.map((v, i) => (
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
            {DAIWA_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={DAIWA_NOTES} index="02" title="Daiwa Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={DAIWA_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Typical braid and mono capacity for each Daiwa spool type, with the rigging each one suits. The
            per-model table in section 03 has the exact figures.
          </SectionHead>
          <div className="bg-white rounded-[1.5rem] border border-abyss/10 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[720px]">
                <thead>
                  <tr>
                    {["Size & suffix", "Braid (PE – metres)", "Mono/fluoro (lb – metres)", "Rigging strategy"].map((h) => (
                      <th key={h} className={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAIWA_CAPACITY.map((c, i) => (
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
                  {DAIWA_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={DAIWA_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Daiwa Japan and Daiwa Malaysia product pages for the 2026 season, with Japanese
                    terms translated. Series notes, line capacity and service guidance are ours; compare these reels with every other brand in our{" "}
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
                    Shop prices were checked on 18 December 2026 at Daiwa’s US online shop, for the series it sells
                    in the same generation, and each one links to its page. Where the shop lists only another gear
                    ratio or spool of the same size, that price is shown. Other series show an estimate of Malaysian
                    retail where we have one, and JDM models show Daiwa Japan’s list price, converted to US$ at fixed
                    rates. Prices move with sales and stock, so check with an authorised Daiwa dealer before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Daiwa, the Daiwa logo and all product and technology names (such as Saltiga, Exist, Magsealed and
                    Airdrive) are trademarks of Globeride, Inc., and the product information belongs to Daiwa.
                    Fishyology is independent and is not affiliated with, sponsored or endorsed by Daiwa. Specs can
                    change without notice; Daiwa’s official product pages are the final word.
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
