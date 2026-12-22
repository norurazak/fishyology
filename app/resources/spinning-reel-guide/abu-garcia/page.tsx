import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadAbuGarciaFactsheet } from "@/lib/abuFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS, RULER_ROWS } from "@/lib/reelGuideData";
import { ABU_CAPACITY, ABU_FAQ, ABU_MAINTENANCE, ABU_NOTES } from "@/lib/abuGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Abu Garcia factsheet lists Abu Garcia Japan's range in its own layout; the adapter turns it
// into the shared series shape.
const series = loadAbuGarciaFactsheet("abu-garcia-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const international = series.filter((s) => s.soldInMalaysia).length;
const jdmOnly = series.filter((s) => s.jdmOnly).length;
const newSeries = series.filter((s) => s.newYear != null).length;

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "A-SYM (Asymmetric) Body",
    feel: "Built light",
    description:
      "Introduced on the Zenon and rolled out to the Revo series: the body loses the unused space on the non-handle side, so it is more compact and lighter.",
    uses: (s) => /asymmetric/i.test(s.body),
  },
  {
    name: "Rocket Gear Ratio",
    feel: "Built for speed",
    description: "Rocket models push a 7.6:1 gear ratio for line pickup speed rarely found in other spinning reels.",
    uses: (s) => s.gears.some((g) => g >= 7),
  },
  {
    name: "Salt Shield Bearings",
    feel: "Built for salt",
    description:
      "A water-repellent coating on the bearing races that cuts salt crystal build-up and grinding noise, on the bearings that see the most water.",
    uses: (s) => /Salt Shield/i.test(s.water),
  },
  {
    name: "Carbon Matrix Drag",
    feel: "Built for smooth drag",
    description: "Carbon-fibre drag washers in place of felt. Every series from the Rayrex SP up uses them; the Max SX keeps a felt drag.",
    uses: (s) => s.tech.some((t) => /Carbon Matrix/i.test(t)),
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

// Search wording: "Abu Garcia spinning reel guide" and "Abu Garcia spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Abu Garcia Spinning Reel Guide & Lineup 2026/2027";
const description = `Abu Garcia spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// Hero and share images are built from the Abu Garcia logo in Cloudinary: tinted white, on the logo's own red.
const LOGO_PATH = "v1797134391/Abu_Garcia_transparent_ertts7.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const ABU_RED = "#D9212E";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on Abu red. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_460/c_lpad,w_1200,h_630,b_rgb:${ABU_RED.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/abu-garcia";

/** Map dots in Abu red, darkened slightly from the logo red so the dots hold 5.9:1 on white. */
const BRAND: BrandMeta = {
  name: "Abu Garcia",
  dot: "#C21D29",
  codeLabel: "JAN code / JDM list",
  monoLabel: "Nylon capacity",
  searchExample: "2500SH",
};

/** Abu Garcia logo, black and red on transparent. */
const ABU_LOGO = `${CLD}/${LOGO_PATH}`;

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

const ABU_SIZES = RULER_ROWS.find((r) => r.b === "Abu Garcia")!.vals;

// Tiers named with series in the 2026 factsheet.
const ABU_TIERS = [
  { tier: "Heavy SW Flagship", names: "Not offered: the range stops at 5000" },
  { tier: "Finesse Flagship", names: "Zenon CX · Revo MGX Ganma" },
  { tier: "Shore Casting", names: "Beast SP" },
  { tier: "All-round Workhorse", names: "Revo SP Rocket · Roxani SP" },
  { tier: "Budget Entry", names: "Rayrex SP · Max SX · Max X" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Abu Garcia Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Abu Garcia" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Abu Garcia spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Abu Garcia ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ABU_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  {
    code: "1000–5000",
    meaning: "Japanese four-digit sizes, as in this guide. Abu’s US range uses two digits instead: 20 is about a 2500, 30 a 3000, 40 a 4000.",
  },
  { code: "S / MS", meaning: "Shallow and medium-shallow spools for thin braid without backing, e.g. 1000S, 3000MSH." },
  {
    code: "H · SH · MSH",
    meaning: "H is the high gear (6.1–6.2:1). SH is a shallow spool with high gear; MSH a medium-shallow spool with high gear. No H usually means 5.2:1.",
  },
  { code: "D", meaning: "Deep spool for thicker line or more of it, e.g. 2500D, 2500SHD." },
  { code: "Rocket", meaning: "The Revo SP Rocket: 7.6:1 gear (7.0:1 on the 2000S), up to 124cm of line per turn." },
  { code: "Underspin", meaning: "A closed-face reel that hangs under the rod, with the line covered by a cone: the 506 MK II and Abumatic 276Ui." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "JDM", text: "Made for Japan's domestic market and listed by Abu Garcia Japan only. Outside Japan you buy it as an import." },
      { label: "Intl & JDM", text: "Listed for Malaysia and South East Asia as well as Japan." },
    ],
  },
  {
    title: "Drag",
    tagline: "Max drag only",
    points: [
      { label: "Max", text: "The most the drag can lock up to. Abu doesn't list a practical setting; fish at roughly a third of max." },
      { label: "Retrieve", text: "Line picked up per handle turn, in cm, from Abu Garcia Japan. Shown in each model table." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Abu Garcia's US shop where it sells the same reel, linked in each model table." },
      { label: "Malaysian estimate", text: "A per-series estimate of Malaysian retail from the factsheet, converted from ringgit." },
      { label: "JDM list", text: "Abu Garcia Japan's yen list price for each model." },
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
      {
        label: "Home servicing",
        text: "No magnetic oil and no special tools: Abu reels strip, clean and re-grease at home with standard tools.",
      },
      {
        label: "Brackish water",
        text: "Salt Shield bearings hold up well in Port Klang and Jugra, but still seize if the reel is dunked and left uncleaned.",
      },
      { label: "Unshielded reels", text: "The Rayrex SP and the Max range list no Salt Shield bearings, so rinse them after every salt trip." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Global models", text: "Parts come through local Pure Fishing dealers such as TCE Tackles." },
      { label: "JDM models", text: "Spools, carbon handles and other JDM parts usually come from Japan via Plat or Digitaka." },
      { label: "Downtime", text: "Expect a 2–4 week wait for JDM parts." },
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

export default function AbuGarciaSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Abu red, white type, white logo centre-right (above the text on phones). The red deepens
          behind the text so the small type keeps well over 4.5:1 contrast with white. */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#D9212E_0%,#C41C28_45%,#B0161F_100%)] lg:bg-[linear-gradient(110deg,#A8141D_0%,#BE1A25_50%,#D9212E_100%)]">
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
              sizes="(min-width: 1024px) 25vw, 48vw"
              alt="Abu Garcia"
              width={1897}
              height={1405}
              fetchPriority="high"
              className="relative w-[48%] sm:w-[36%] lg:w-[72%] max-w-[22rem] h-auto drop-shadow-[0_8px_24px_rgba(60,0,0,0.25)]"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Abu Garcia <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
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
          How Abu Garcia builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Abu Garcia’s 2026/2027 Japanese spinning range runs to {series.length} series and {models.length} models,
            from pre-spooled beginner reels to the magnesium Zenon CX. Three ideas run through most of it: the
            asymmetric A-SYM body, Carbon Matrix drag and Salt Shield bearings, with the Rocket’s 7.6:1 gear as the
            outlier.
          </p>
          <p>
            The range is smaller than Shimano’s or Daiwa’s and stops at size 5000, so it is built for lure fishing in
            fresh and brackish water rather than offshore. The rest of this guide puts every series side by side so
            you can see the trade-offs in the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(ABU_LOGO, { sizes: "(min-width: 768px) 160px, 120px", widths: [120, 160, 240, 320] })}
          alt="Abu Garcia"
          width={1897}
          height={1405}
          loading="lazy"
          className="block h-20 md:h-28 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Abu Garcia size is for, which series sits at each tier, and how to read the letters in a model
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
                    {ABU_SIZES.map((v, i) => (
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
            {ABU_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={ABU_NOTES} index="02" title="Abu Garcia Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={ABU_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Typical braid and mono capacity for each Abu Garcia spool type, with the rigging each one suits. The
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
                  {ABU_CAPACITY.map((c, i) => (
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
                  {ABU_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={ABU_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Abu Garcia Japan product pages for the 2026 season, with Japanese model
                    names translated. Series notes, line capacity and service guidance are ours; compare these reels with every other brand in our{" "}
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
                    Shop prices were checked on 18 December 2026 at Abu Garcia’s US online shop, for the Zenon CX,
                    Beast, Max SX and Max X, and each one links to its page. Where the shop lists only another gear
                    ratio or spool of the same size, that price is shown. Other series show an estimate of Malaysian
                    retail where we have one, and every model shows Abu Garcia Japan’s list price, converted to US$ at
                    fixed rates. Prices move with sales and stock, so check with an authorised Abu Garcia dealer before
                    you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Abu Garcia, the Abu Garcia logo and all product and technology names (such as Zenon, Revo, Rocket
                    and Carbon Matrix) are trademarks of Pure Fishing, Inc. or its affiliates, and the product
                    information belongs to Abu Garcia. Fishyology is independent and is not affiliated with, sponsored
                    or endorsed by Abu Garcia. Specs can change without notice; Abu Garcia’s official product pages are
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
