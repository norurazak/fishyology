import Link from "next/link";
import { Metadata } from "next";
import { SITE_URL, breadcrumbJsonLd, jsonLdString, socialMetadata } from "@/lib/seo";
import { loadVanStaalFactsheet } from "@/lib/vanStaalFactsheet";
import { FX, rmRangeToUsd, seriesAnchor, type BrandMeta, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { RULER_COLS } from "@/lib/reelGuideData";
import { VAN_STAAL_CAPACITY, VAN_STAAL_FAQ, VAN_STAAL_MAINTENANCE, VAN_STAAL_NOTES } from "@/lib/vanStaalGuideNotes";
import BrandReelPositioningMap from "@/components/BrandReelPositioningMap";
import BrandReelSeriesExplorer from "@/components/BrandReelSeriesExplorer";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import BrandInfoCards, { InfoCard } from "@/components/BrandInfoCards";
import BrandDesignCards, { DesignCard } from "@/components/BrandDesignCards";

// The Van Staal factsheet lists Van Staal USA models in imperial units, one row per colour and hand;
// the adapter folds those into one model per size and turns it into the shared series shape.
const series = loadVanStaalFactsheet("van-staal-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const newSeries = series.filter((s) => s.newYear != null).length;
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);
const usd = (n: number) => `US$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// The four designs, each with the series the factsheet says use it, and real figures from those series.
const DESIGN_META: { name: string; feel: string; description: string; uses: (s: FactsheetSeries) => boolean }[] = [
  {
    name: "Fully Sealed",
    feel: "Built for salt",
    description:
      "Every Van Staal spinning reel is fully sealed against water and sand, with a waterproof drag. It is what the brand is known for among surf anglers.",
    uses: (s) => /sealed/i.test(s.water),
  },
  {
    name: "Bail-less",
    feel: "Built to last",
    description: "No bail arm to bend, snap or flip shut mid-cast: you lay the line over the roller with a finger. The VSX2 comes either way; the VR ships with a conversion kit.",
    uses: (s) => s.tech.some((t) => /bail-less/i.test(t)),
  },
  {
    name: "VSX2 Unibody",
    feel: "Built rigid",
    description: "A one-piece body for strength and sealing, with an oversized clutch moved to the pinion side for instant hook sets, and a longer handle and power knob.",
    uses: (s) => /Unibody/i.test(s.body),
  },
  {
    name: "6061 Aluminium",
    feel: "Built light",
    description: "The VR and VR II are machined from 6061 aluminium: fully sealed like the VSX2, at about US$400 less size for size.",
    uses: (s) => /6061/.test(s.body),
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

// Search wording: "Van Staal spinning reel guide" and "Van Staal spinning reel lineup" lead the title,
// description and H1. The description stays under ~155 characters so search results show it whole.
const TITLE = "Van Staal Spinning Reel Guide & Lineup 2026/2027";
const description = `Van Staal spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by drag, gear ratio, line capacity and price.`;
const UPDATED = "2026-12-18";

// There is no Van Staal logo in our image library yet, so the hero sets the name in type and the share
// image is drawn by Cloudinary as text on Van Staal black. (The base image is a logo tinted to the
// background colour, so only the text shows.)
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const VAN_STAAL_BLACK = "#16181C";
/** 1200×630 link-preview image: "VAN STAAL" in white on black. */
const HERO_IMAGE = `${CLD}/e_colorize:100,co_rgb:${VAN_STAAL_BLACK.slice(1)}/c_lpad,w_1200,h_630,b_rgb:${VAN_STAAL_BLACK.slice(1)}/l_text:Arial_132_bold_letter_spacing_18:VAN%20STAAL,co_rgb:FFFFFF/fl_layer_apply,g_center,y_-20/l_text:Arial_30_bold_letter_spacing_10:SPINNING%20REEL%20GUIDE%202026%252F2027,co_rgb:A9B0BA/fl_layer_apply,g_center,y_80/f_jpg,q_auto:best/v1797134391/Penn_transparent_inu7f1.png`;

const PATH = "/resources/spinning-reel-guide/van-staal";

/** Map dots in Van Staal's charcoal, well over 10:1 on white. */
const BRAND: BrandMeta = {
  name: "Van Staal",
  dot: "#2E3640",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "150",
  // Every series is a Van Staal USA model, bought in Malaysia as a special order.
  markets: {
    both: "Malaysia & US",
    intl: "Sold in Malaysia",
    other: "Special order in Malaysia",
    chips: { "MY & JDM": "MY", MY: "MY", JDM: "Import" },
    filterIntl: "Sold in Malaysia",
    filterOther: "Special order",
    otherNoPrice: "Special order in Malaysia",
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

// Van Staal sizes by job, matched to Japanese sizes by braid capacity.
const VAN_STAAL_SIZES = ["– (not offered)", "– (not offered)", "– (not offered)", "25", "50–150", "175–300"];

// Tiers named with series in the 2026 factsheet.
const VAN_STAAL_TIERS = [
  { tier: "Bail-less Flagship", names: "VSX2 Bail-less" },
  { tier: "Bail-less, Fast", names: "VSX2 Bail-less Fast" },
  { tier: "Bailed Flagship", names: "VSX2 Bailed" },
  { tier: "Sealed Aluminium", names: "VR II (new for 2026)" },
  { tier: "Prior Gen", names: "VR (bail and bail-less kit)" },
  { tier: "Limited Edition", names: "VSX2 Bail-less LE (red, gold)" },
];

// Structured data: where the page sits, what it is, and the series it covers.
const jsonLd = [
  breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Spinning Reel Master Guide", path: "/resources/spinning-reel-guide" },
    { name: "Van Staal Spinning Reel Guide", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description,
    image: HERO_IMAGE,
    dateModified: UPDATED,
    about: { "@type": "Brand", name: "Van Staal" },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Fishyology" },
    mainEntityOfPage: `${SITE_URL}${PATH}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Van Staal spinning reel lineup 2026/2027",
    numberOfItems: series.length,
    itemListElement: series.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Van Staal ${s.name}`,
      url: `${SITE_URL}${PATH}#${seriesAnchor(s.key)}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: VAN_STAAL_FAQ.map((q) => ({
      "@type": "Question",
      name: q.h,
      acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
    })),
  },
];

const CODE_KEY: { code: string; meaning: string }[] = [
  { code: "25–300", meaning: "Van Staal sizes. By braid capacity a 50 is about a Japanese 5000–6000, a 150 about an 8000, a 200 a 10000 and a 300 an 18000–20000." },
  { code: "VS · VSB", meaning: "In a VSX2 code, VS is the bail-less reel and VSB the bailed one: VS150BX2 against VSB150BX2." },
  { code: "X2 · F", meaning: "X2 is the second generation of the VS series; a trailing F is the Fast version, with faster gears." },
  { code: "B · S", meaning: "Black or silver finish, with identical specs. This guide lists each size once." },
  { code: "51 · 151 · 201", meaning: "A size ending in 1 is the right-hand version of the 50, 150 or 200." },
  { code: "LE", meaning: "Limited edition finishes of the VSX2 Bail-less 150: red (2026) and gold (2022)." },
];

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "Import", text: "Every series is a Van Staal USA model. In Malaysia you buy them as a special order or import." },
      { label: "Variants", text: "Black and silver finishes and right-hand versions are folded into one model per size." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag", text: "The most the drag can lock up to, converted from lb. Van Staal doesn't list a practical setting; fish at roughly a third of max." },
      { label: "Gaps", text: "Van Staal publishes no weights, bearing counts or retrieve rates, so the guide can't compare them." },
      { label: "Line capacity", text: "Rated by pound test, not PE size: 30lb-402m is 402 metres of 30lb line." },
    ],
  },
  {
    title: "Prices",
    tagline: "All in US dollars",
    points: [
      { label: "Shop price", text: "Per model, from Van Staal's US shop, checked 18 December 2026, at the regular price where a reel was on sale." },
      { label: "Landed estimate", text: "A per-series estimate from the factsheet of what a special order costs landed in Malaysia, converted from ringgit." },
      { label: "Conversion", text: `RM${FX.myrPerUsd.toFixed(2)} to US$1 (${FX.asOf}), so treat converted prices as a guide.` },
    ],
    foot: "Always confirm with the dealer who orders it.",
  },
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Sealed reels", text: "Every Van Staal is fully sealed, but rinse it in fresh water after every salt trip all the same." },
      { label: "Reopening", text: "Don't open a sealed reel unless it needs a service: the seals have to be refitted properly." },
      { label: "Bail-less", text: "Check the line roller often: on a bail-less reel it carries every turn of line." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Local", text: "Few Malaysian workshops service Van Staal reels." },
      { label: "Parts", text: "Seals, drag washers and gears come from the US." },
      { label: "Downtime", text: "Allow six weeks or more for parts or a factory service." },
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

export default function VanStaalSpinningReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-10 selection:bg-tuna selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* HERO: Van Staal black, white type, the name set as a wordmark centre-right (above the text on phones). */}
      <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[linear-gradient(180deg,#2A2E35_0%,#16181C_45%,#0B0C0E_100%)] lg:bg-[linear-gradient(110deg,#0B0C0E_0%,#16181C_50%,#30353D_100%)]">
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
            <div className="relative text-center" aria-hidden="true">
              <span className="block font-black text-white tracking-[0.18em] text-5xl sm:text-6xl lg:text-7xl leading-none">VAN STAAL</span>
              <span className="block mx-auto mt-5 h-px w-2/3 bg-white/40" />
            </div>
          </div>

          <div className="lg:order-1 lg:col-span-7 flex flex-col items-start">
            <h1 className="text-5xl md:text-7xl lg:text-[4rem] leading-[0.88] font-black text-white tracking-tighter uppercase mb-6">
              Van Staal <br className="hidden lg:inline" /> Spinning Reel <br className="hidden lg:inline" /> Guide 2026/2027
            </h1>

            <p className="text-lg md:text-xl text-white max-w-2xl font-medium mb-8 leading-relaxed">{description}</p>

            <div className="flex flex-wrap gap-2">
              {[
                `${series.length} Series`,
                `${models.length} Models`,
                `Sizes 25–300`,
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
          How Van Staal builds a spinning reel
        </h2>
        <div className="max-w-3xl mx-auto space-y-6 text-abyss/70 font-serif text-lg md:text-xl leading-relaxed">
          <p>
            Van Staal makes one kind of reel: a fully sealed metal spinning reel for surf, rocks and offshore. The
            2026/2027 range is {series.length} series and {models.length} models, from the {usd(cheapest)} VR II
            to the {usd(dearest)} VSX2 Bailed 200, every one sealed against water and sand.
          </p>
          <p>
            The choice is between two families and two ways of fishing. The VSX2 has a one-piece unibody and the
            strongest drag; the new VR II is 6061 aluminium at about US$400 less. And the VSX2 comes bail-less,
            with no bail arm to break, as well as bailed. Van Staal publishes no weights, so this guide compares the
            range on drag, gearing, line capacity and price.
          </p>
        </div>
        <BrandDesignCards designs={designs} />
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* 01 SIZES, TIERS & CODES */}
        <section id="sizes" className="scroll-mt-24 py-16 md:py-24 border-b border-abyss/10">
          <SectionHead index="01" title="Sizes, tiers & codes">
            What each Van Staal size is for, which series sits at each tier, and how to read the letters in a model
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
                    {VAN_STAAL_SIZES.map((v, i) => (
                      <td key={i} className="px-4 py-3 font-mono text-sm text-abyss/70 whitespace-nowrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-abyss/50 px-4 py-3 leading-relaxed border-t border-abyss/5">
              Sizes by job, matched to Japanese sizes by braid capacity; Van Staal makes nothing below a 25. Check each model’s exact spool capacity in
              section 03 before buying.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {VAN_STAAL_TIERS.map((r) => (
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

        <BrandReelPositioningMap series={series} notes={VAN_STAAL_NOTES} index="02" title="Van Staal Spinning Reel Lineup" brand={BRAND} />
        <BrandReelSeriesExplorer series={series} notes={VAN_STAAL_NOTES} index="03" brand={BRAND} />

        {/* 04 LINE CAPACITY */}
        <section id="capacity" className="scroll-mt-24 py-16 md:py-24 border-t border-abyss/10">
          <SectionHead index="04" title="Spool size & line capacity">
            Rated braid and mono capacity for each Van Staal size, with a rough Japanese-size match and the
            rigging each one suits. The Fast models hold about one size more; section 03 has every figure.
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
                  {VAN_STAAL_CAPACITY.map((c, i) => (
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
                  {VAN_STAAL_MAINTENANCE.map((m, i) => (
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
          <ReelGuideChecklist items={VAN_STAAL_FAQ} accent="text-tuna-on-light" />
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
                    Specs come from Van Staal’s US product pages for the 2026 season, with imperial figures converted
                    to metric; Van Staal lists no weights, bearings or retrieve rates. Line capacity reads as pound
                    test–metres. Series notes, tiers and service guidance are ours, written from those figures. Compare them with every other brand in our{" "}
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
                    Shop prices were checked on 18 December 2026 at Van Staal’s US online shop, for every model it
                    sells, and each links to its page; reels on sale show their regular price. Series also show our
                    factsheet’s estimate of the landed cost of a special order in Malaysia, converted to US$ at a fixed
                    rate. Check with the dealer who orders it before you buy.
                  </>
                ),
              },
              {
                label: "Disclaimer",
                text: (
                  <>
                    Van Staal and all product and technology names (such as VSX2, VR II and No Limitations) are
                    trademarks of Pure Fishing, Inc. or its affiliates, and the product information belongs to Van
                    Staal. Fishyology is independent and is not affiliated with, sponsored or endorsed by Van Staal.
                    Specs can change without notice; Van Staal’s official product pages are the final word.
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
