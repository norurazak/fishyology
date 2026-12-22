import { cloudinaryImage } from "@/lib/cloudinary";
import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { loadIrtFactsheet } from "@/lib/irtFactsheet";
import type { BrandMeta } from "@/lib/reelFactsheetTypes";
import { IRT_CAPACITY, IRT_FAQ, IRT_MAINTENANCE, IRT_NOTES } from "@/lib/irtGuideNotes";
import SheetBrandGuide, { IMPORT_MARKETS, MasterGuideLink, brandGuideJsonLd, buildDesigns, sheetPriceCard } from "@/components/SheetBrandGuide";
import type { InfoCard } from "@/components/BrandInfoCards";

// The IRT factsheet lists US models in imperial units; the shared adapter converts them. Prices are
// the sheet's own until they're checked against IRT's shop.
const series = loadIrtFactsheet("irt-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);
const weights = models.map((m) => m.weight).filter((n): n is number => n != null);
const drags = models.map((m) => m.maxDrag).filter((n): n is number => n != null);

const designs = buildDesigns(series, [
  {
    name: "Dual Drag",
    feel: "Built for big fish",
    description: "Two drag stacks on every current 400 to 800, from 13.6kg on the 400 DD up to 29.5kg on the 800 DD.",
    uses: (s) => s.tech.includes("Dual drag"),
  },
  {
    name: "Stainless Pinion",
    feel: "Built strong",
    description: "A stainless steel pinion gear on the 200, 300UL and 300XL, the only gear material IRT names.",
    uses: (s) => s.tech.includes("Stainless steel pinion"),
  },
  {
    name: "Micro Profile",
    feel: "Built compact",
    description: "The 100 and 100XL pack IRT’s build into its smallest frames, from 278g, for light inshore work.",
    uses: (s) => /^IRT 100/.test(s.name),
  },
  {
    name: "Braid-rated Spools",
    feel: "Built for braid",
    description: "Every IRT spool is rated for braid only; IRT publishes no mono figures.",
    uses: (s) => s.models.some((m) => m.pe !== ""),
  },
]);

// Search wording: "IRT spinning reel guide" leads the title, description and H1.
const TITLE = "IRT Spinning Reel Guide & Lineup 2026/2027";
const description = `IRT spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const PATH = "/resources/spinning-reel-guide/irt";

// Hero and share images are built from the IRT logo in Cloudinary: white with the flag, on navy.
const LOGO_PATH = "v1797598040/IRT-Reels-transparent_q6v3lq.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const logo = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
const HERO_IMAGE = `${CLD}/c_scale,w_820/c_lpad,w_1200,h_630,b_rgb:0F1E3D/f_jpg,q_auto:best/${LOGO_PATH}`;

/** Map dots in IRT navy, about 14:1 on white. */
const BRAND: BrandMeta = {
  name: "IRT",
  dot: "#1F3A6E",
  braidLabel: "Braid capacity",
  searchExample: "500",
  markets: IMPORT_MARKETS,
};

export const metadata: Metadata = {
  title: TITLE,
  description,
  alternates: { canonical: PATH },
  ...socialMetadata({ title: TITLE, description, path: PATH, image: HERO_IMAGE }),
};

const jsonLd = brandGuideJsonLd({
  brand: "IRT",
  title: TITLE,
  description,
  path: PATH,
  image: HERO_IMAGE,
  updated: "2026-12-18",
  series,
  faq: IRT_FAQ,
  itemPrefix: "",
});

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "Every IRT is a US model; none is listed for Malaysia or Japan. Here you buy them as imports." },
      { label: "Clearance", text: "The Reel Deals are one-off clearance reels with a single drag, gone once sold." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag & weight", text: "Converted from lb and ounces. IRT doesn’t list a practical drag setting; fish at roughly a third of max." },
      { label: "Bearings", text: "IRT gives a total bearing count only, with no roller-bearing split." },
      { label: "Line capacity", text: "Braid only, by pound test: 30lb-229m is 229 metres of 30lb braid." },
    ],
  },
  sheetPriceCard("IRT", "RM2,300–4,200+"),
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Salt water", text: "Built for salt, but rinse after every trip with the drag done up and dry the reel before storing it." },
      { label: "Grease", text: "Re-grease more often in 30°C+ heat, when light oils and grease thin out." },
      { label: "Storage", text: "Back the drag off before storing so the washers don’t compress." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "Drag stacks, gears and spools come from IRT in the US." },
      { label: "Downtime", text: "Expect a three to five week wait for parts." },
    ],
  },
];

export default function IrtSpinningReelGuidePage() {
  return (
    <SheetBrandGuide
      series={series}
      notes={IRT_NOTES}
      faq={IRT_FAQ}
      maintenance={IRT_MAINTENANCE}
      capacity={IRT_CAPACITY}
      capacityIntro="Rated braid capacity for each IRT size, with the rigging each one suits. IRT doesn’t publish mono figures."
      brand={BRAND}
      h1Brand="IRT"
      description={description}
      jsonLd={jsonLd}
      hero={{
        background:
          "bg-[linear-gradient(180deg,#1A2D55_0%,#0F1E3D_45%,#081227_100%)] lg:bg-[linear-gradient(110deg,#07101F_0%,#0F1E3D_50%,#1C3366_100%)]",
        logo: (
          <img
            src={logo(1200)}
            srcSet={[480, 800, 1200].map((w) => `${logo(w)} ${w}w`).join(", ")}
            sizes="(min-width: 1024px) 34vw, 75vw"
            alt="IRT Reels"
            width={2183}
            height={802}
            fetchPriority="high"
            className="relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto"
          />
        ),
      }}
      chips={[
        `${series.length} Series`,
        `${models.length} Models`,
        "Sizes 100–800",
        `US$${Math.round(cheapest)}–${Math.round(dearest)}`,
        "Dual Drag 400–800",
      ]}
      intro={{
        heading: "How IRT builds a spinning reel",
        paragraphs: [
          <>
            IRT makes premium saltwater spinning reels in one line, sized by number: {series.length - 1} sizes from
            the 100 to the 800 DD, plus a few clearance reels. Prices run from US${cheapest.toFixed(0)} to US$
            {dearest.toFixed(0)}, weights from {Math.min(...weights)}g to {Math.max(...weights)}g, and drag from{" "}
            {Math.min(...drags).toFixed(1)}kg to {Math.max(...drags).toFixed(1)}kg.
          </>,
          <>
            The 100 to 300s are inshore and light surf reels, the 200 and 300s with a stainless pinion. Every current
            reel from the 400 up has a dual drag, built for surf and big fish offshore. IRT isn’t sold in Malaysian shops, so
            every reel here is an import.
          </>,
        ],
        logo: (
          <img
            {...cloudinaryImage(`${CLD}/e_colorize:100,co_rgb:0F1E3D/${LOGO_PATH}`, { sizes: "(min-width: 768px) 131px, 98px", widths: [98, 131, 196, 262] })}
            alt="IRT Reels"
            width={2183}
            height={802}
            loading="lazy"
            className="block h-9 md:h-12 w-auto mx-auto mt-12"
          />
        ),
      }}
      designs={designs}
      sizes={["– (not offered)", "100", "100XL", "200 / 300UL / 300XL", "400 DD / 500 DD", "600 DD – 800 DD"]}
      sizesNote="IRT numbers its sizes 100 to 800; this maps each to the job a Shimano or Daiwa size does. Check each model’s exact spool capacity in section 03 before buying."
      tiers={[
        { tier: "Micro", names: "100 · 100XL" },
        { tier: "Small", names: "200 · 300UL · 300XL" },
        { tier: "Medium", names: "400 DD · 500 DD" },
        { tier: "Large", names: "600 DD · 700 DD · 800 DD" },
        { tier: "Clearance", names: "Reel Deals" },
      ]}
      tierGrid="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4"
      codeKey={[
        { code: "100 – 800", meaning: "IRT sizes, smallest to largest: from 278g on the 100 to 794g on the 800 DD." },
        { code: "DD", meaning: "Dual drag, on every current size from the 400 up. The clearance 300 Power Grip and 400 The Hunter have a single drag." },
        { code: "UL · XL", meaning: "Spool variants: the XL holds more line than the 100 or 300UL of the same size." },
        { code: "Standard · Limited Edition", meaning: "Finishes of the 100 and 100XL; specs are the same, the price differs." },
      ]}
      specCards={SPEC_CARDS}
      careCards={CARE_CARDS}
      mapTitle="IRT Spinning Reel Lineup"
      about={{
        sources: (
          <>
            Specs and prices come from our factsheet of IRT’s US product pages for the 2026 season, with imperial
            figures converted to metric; they haven’t yet been checked against IRT’s shop. Series notes, tiers and
            service guidance are ours. Compare them with every other brand in our <MasterGuideLink />.
          </>
        ),
        prices: (
          <>
            Prices are IRT’s US list prices as our factsheet gives them, and each links to the reel’s page. IRT isn’t
            sold in Malaysia, so expect shipping and import costs on top. Check with the seller before you buy.
          </>
        ),
        disclaimer: (
          <>
            IRT, the IRT logo and all product names are trademarks of IRT Reels or its affiliates, and the product
            information belongs to IRT. Fishyology is independent and is not affiliated with, sponsored or endorsed by
            IRT. Specs can change without notice; IRT’s official product pages are the final word.
          </>
        ),
      }}
    />
  );
}
