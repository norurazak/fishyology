import { cloudinaryImage } from "@/lib/cloudinary";
import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadFactsheet } from "@/lib/reelFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta } from "@/lib/reelFactsheetTypes";
import { RULER_COLS, RULER_ROWS, TIER_ROWS } from "@/lib/reelGuideData";
import {
  SHIMANO_CAPACITY,
  SHIMANO_FAQ,
  SHIMANO_MAINTENANCE,
  SHIMANO_NOTES,
  SHIMANO_PHILOSOPHY,
} from "@/lib/shimanoGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

const series = loadFactsheet("shimano-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const international = series.filter((s) => s.soldInMalaysia).length;
const jdmOnly = series.filter((s) => s.jdmOnly).length;
const newSeries = series.filter((s) => s.newYear != null).length;

// The three designs, each with the series that use it (from the tier on each series note)
// and real figures from the factsheet.
const DESIGN_META: { match: RegExp; feel: string }[] = [
  { match: /CoreSolid/, feel: "Built for torque" },
  { match: /MGL/, feel: "Built for feel" },
  { match: /SW/, feel: "Built for pelagics" },
];

const designs: DesignCard[] = SHIMANO_PHILOSOPHY.map((p, i) => {
  const meta = DESIGN_META[i];
  const members = series.filter((s) => meta.match.test(SHIMANO_NOTES[s.key]?.tier ?? ""));
  const weights = members.map((s) => s.weightMin).filter((n): n is number => n != null);
  const drags = members.map((s) => s.dragMax).filter((n): n is number => n != null);
  return {
    name: p.t,
    feel: meta.feel,
    // The master text ends with a list of example series; the card lists the real members instead.
    description: p.d.replace(/\s+[A-Z][A-Za-z ]+(?:, [A-Z][A-Za-z ]+)+\.$/, ""),
    members: members.map((s) => ({ key: s.key, name: s.name })),
    lightest: weights.length ? Math.min(...weights) : null,
    strongest: drags.length ? Math.max(...drags) : null,
  };
});

// Search wording: "Shimano spinning reel guide" and "Shimano spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Shimano Spinning Reel Guide & Lineup 2026/2027";
const description = `Shimano spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";
const PRICES_CHECKED = "18 December 2026";

// Hero and share images are built from the Shimano logo in Cloudinary: tinted white, on the logo's own blue.
const LOGO_PATH = "v1797134393/Shimano_transparent_rchzvb.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const SHIMANO_BLUE = "#0099DC";
const whiteLogo = (w: number) => `${CLD}/e_colorize:100,co_white/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
/** 1200×630 link-preview image: the white logo centred on Shimano blue. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_white/c_scale,w_640/c_lpad,w_1200,h_630,b_rgb:${SHIMANO_BLUE.slice(1)}/f_jpg,q_auto:best/${LOGO_PATH}`;

const PATH = "/resources/spinning-reel-guide/shimano";

/** Map dots in Shimano blue, darkened from the logo blue to 5.9:1 on white. */
const BRAND: BrandMeta = { name: "Shimano", dot: "#0066B3" };

/** Shimano wordmark, blue on transparent. */
const SHIMANO_LOGO = "https://res.cloudinary.com/dub3h3elq/image/upload/v1797134393/Shimano_transparent_rchzvb.png";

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

const SHIMANO_SIZES = RULER_ROWS.find((r) => r.b === "Shimano")!.vals;

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Shimano Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Shimano" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Shimano spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Shimano ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SHIMANO_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "C", meaning: "Compact body: the next size down's body with this size's spool, e.g. C3000. Lighter for the line it holds." },
  { code: "S / SS", meaning: "Shallow / super-shallow spool for thin line without backing, e.g. C2000S, C2000SSPG." },
  { code: "M", meaning: "Medium-depth spool, between shallow and standard, e.g. C3000MHG." },
  { code: "DH", meaning: "Double handle, common on eging and finesse models, e.g. C3000SDH." },
  { code: "PG · HG · XG · XXG", meaning: "Power, high, extra-high and extra-extra-high gear. No letter means the standard ratio." },
  { code: "SW", meaning: "Large saltwater series with heavier sealing and drag for offshore work." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "JDM", text: "Made for Japan's domestic market. Outside Japan you buy it as an import, and parts can take longer to source." },
      { label: "International", text: "Sold through Shimano's distributors outside Japan. Spool or drag can differ from the Japanese reel of the same name." },
      { label: "Intl & JDM", text: "The model comes in both versions." },
    ],
  },
  {
    title: "Drag",
    tagline: "Practical vs max",
    points: [
      { label: "Practical", text: "The setting the reel is designed to fish at. Only Shimano Japan lists it." },
      { label: "Max", text: "The most the drag can lock up to." },
      { label: "International only", text: "Shimano's international site lists max drag only, so practical drag shows a dash." },
      { label: "Lever brake & surf", text: "These list brake or allowable drag instead." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Shimano's US shop or a named US or UK store, linked in each model table." },
      { label: "JDM list", text: "Shimano Japan's yen MSRP for each model." },
      {
        label: "Conversion",
        text: `RM${FX.myrPerUsd.toFixed(2)}, ¥${FX.jpyPerUsd} and £${(1 / FX.usdPerGbp).toFixed(2)} to US$1 (${FX.asOf}), so treat converted prices as a guide.`,
      },
      { label: "Open Price", text: "Shimano sets no list price." },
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
        label: "Heat (30°C+)",
        text: "Thins low-viscosity grease. Many anglers switch to tropical-rated grease such as Shimano DG06/DG13 or IOS Factory/Bored.",
      },
      { label: "Brackish water", text: "Salt crystals can seize even premium S A-RB bearings, a real risk when chasing Mangrove Jack." },
      { label: "Monsoon rain", text: "Unsealed reels (Sahara, Sedona) need servicing sooner after a soaking." },
      {
        label: "Changing waters",
        text: "Moving between freshwater dams (Royal Belum) and brackish estuaries (Port Klang) calls for a service routine to match.",
      },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      {
        label: "International models",
        text: "Stradic, Twin Power and Stella parts are widely stocked by authorised distributors such as TCE Tackles.",
      },
      { label: "JDM specialist models", text: "Complex, Sephia and Soare parts usually have to be ordered from Japan, via Plat or Digitaka." },
      { label: "Downtime", text: "A blown gear or seized bearing on an Exsence can mean 2–4 weeks off the water." },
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

export default function ShimanoSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Shimano blue, white type, white logo centre-right (above the text on phones).
          The blue deepens behind the text so the small type keeps at least 4.5:1 contrast with white;
          the logo sits on the brighter logo blue (#0099DC). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#0099DC_0%,#0072BC_45%,#005EA6_100%)] lg:bg-[linear-gradient(110deg,#005EA6_0%,#0068B0_50%,#0099DC_100%)]">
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
              alt="Shimano"
              width={2454}
              height={387}
              fetchPriority="high"
              className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto drop-shadow-[0_8px_24px_rgba(0,40,80,0.25)]"
            />
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Shimano Spinning <br /> Reel Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `${international} International`,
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
          How Shimano builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Shimano sells more spinning reels than anyone can keep in their head: {series.length} series and{" "}
            {models.length} models in 2026/2027, from beginner reels to big-game reels for GT and tuna. Underneath the
            names there are three designs: CoreSolid for torque, MagnumLite (MGL) for low-inertia finesse, and
            dedicated heavy saltwater (SW) reels for pelagics.
          </p>
          <p>
            Once you know which design a series uses, its place in the range follows: the rotor sets how the reel
            feels on the twitch, the body sets how it holds up under load, and sealing sets where you can take it.
            The rest of this guide puts every series side by side so you can see those trade-offs in the numbers.
          </p>
        </div>
        <img
          {...cloudinaryImage(SHIMANO_LOGO, { sizes: "(min-width: 768px) 320px, 224px", widths: [224, 320, 448, 640] })}
          alt="Shimano"
          width={2454}
          height={387}
          loading="lazy"
          className="block h-9 md:h-12 w-auto mx-auto mt-12"
        />
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Shimano size is for, which series sits at each tier, and how to read the letters in a model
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
                    {SHIMANO_SIZES.map((v, i) => (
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
            {TIER_ROWS.map((r) => (
              <div key={r.tier} className="bg-white border border-abyss/10 rounded-xl p-4">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-abyss/40 mb-1">{r.tier}</span>
                <span className="font-serif font-bold text-abyss">{r.shi}</span>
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

        <BrandReelPositioningMap series={series} notes={SHIMANO_NOTES} index="02" title="Shimano Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={SHIMANO_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Typical braid and mono capacity for each Shimano spool type, with the rigging each one suits. The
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
                  {SHIMANO_CAPACITY.map((c, i) => (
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
                  {SHIMANO_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={SHIMANO_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Shimano Japan and Shimano Singapore product pages for the 2026 season. Series
                    notes, line capacity and service guidance are ours; compare these reels with every other brand in our{" "}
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
                    Shop prices were checked on {PRICES_CHECKED} at Shimano’s US online shop, Tackle Warehouse
                    and Angling Direct, and each one links to its page. Where a shop lists only another gear ratio of
                    the same size, that price is shown. Series without a shop price show an estimate of Malaysian
                    retail; JDM models show Shimano Japan’s list price. UK and Malaysian prices are converted to
                    US$ at fixed rates. Prices move with sales and stock, so check with an authorised Shimano dealer
                    before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Shimano, the Shimano logo and all product and technology names (such as Stella, Vanquish,
                    CoreSolid and HAGANE) are trademarks of Shimano Inc., and the product information belongs to
                    Shimano. Fishyology is independent and is not affiliated with, sponsored or endorsed by Shimano.
                    Specs can change without notice; Shimano’s official product pages are the final word.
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
