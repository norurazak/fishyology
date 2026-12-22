import { cloudinaryImage } from "@/lib/cloudinary";
import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { loadToadfishFactsheet } from "@/lib/toadfishFactsheet";
import type { BrandMeta } from "@/lib/reelFactsheetTypes";
import { TOADFISH_CAPACITY, TOADFISH_FAQ, TOADFISH_MAINTENANCE, TOADFISH_NOTES } from "@/lib/toadfishGuideNotes";
import SheetBrandGuide, { IMPORT_MARKETS, MasterGuideLink, brandGuideJsonLd, buildDesigns, sheetPriceCard } from "@/components/SheetBrandGuide";
import type { InfoCard } from "@/components/BrandInfoCards";

// The Toadfish factsheet lists US models in imperial units; the shared adapter converts them. Prices are
// the sheet's own until they're checked against Toadfish's shop.
const series = loadToadfishFactsheet("toadfish-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);
const newSeries = series.filter((s) => s.newYear != null).length;

const designs = buildDesigns(series, [
  {
    name: "Sealed Carbon Drag",
    feel: "Built for salt",
    description: "Every Toadfish spinning reel has a sealed carbon drag; the Carbon Elite II stacks three carbon washers.",
    uses: (s) => /sealed.*drag|drag.*sealed/i.test(s.water),
  },
  {
    name: "Sealed Bearings",
    feel: "Built to last",
    description: "Sealed stainless steel bearings throughout, 7+1 on the Carbon Elites and 3+1 on the Stono.",
    uses: (s) => /bearings/i.test(s.water),
  },
  {
    name: "Carbon Body",
    feel: "Built light",
    description: "A carbon body and rotor on the inshore reels: the Carbon Elite II starts at 181g.",
    uses: (s) => /^Carbon/.test(s.body),
  },
  {
    name: "Machined Aluminium Gear",
    feel: "Built smooth",
    description: "A machined aluminium main gear on the Carbon Elite II, cut rather than cast for a smoother, longer-lasting drive.",
    uses: (s) => s.tech.some((t) => /Machined aluminium/.test(t)),
  },
]);

// Search wording: "Toadfish spinning reel guide" leads the title, description and H1.
const TITLE = "Toadfish Spinning Reel Guide & Lineup 2026/2027";
const description = `Toadfish spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const PATH = "/resources/spinning-reel-guide/toadfish";

// Hero and share images are built from the Toadfish logo in Cloudinary: white on transparent, on Toadfish teal.
const LOGO_PATH = "v1797598040/Toadfish-Reels-transparent_jnidyk.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const logo = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
const HERO_IMAGE = `${CLD}/c_scale,w_860/c_lpad,w_1200,h_630,b_rgb:0E4D5C/f_jpg,q_auto:best/${LOGO_PATH}`;

/** Map dots in Toadfish teal, about 6.7:1 on white. */
const BRAND: BrandMeta = {
  name: "Toadfish",
  dot: "#0E6577",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "3000",
  markets: IMPORT_MARKETS,
};

export const metadata: Metadata = {
  title: TITLE,
  description,
  alternates: { canonical: PATH },
  ...socialMetadata({ title: TITLE, description, path: PATH, image: HERO_IMAGE }),
};

const jsonLd = brandGuideJsonLd({
  brand: "Toadfish",
  title: TITLE,
  description,
  path: PATH,
  image: HERO_IMAGE,
  updated: "2026-12-18",
  series,
  faq: TOADFISH_FAQ,
  itemPrefix: "Toadfish ",
});

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "Every series is a Toadfish US model; none is listed for Malaysia or Japan. Here you buy them as imports." },
      { label: "Parts", text: "Seals, drag washers and gears come from the US." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag & weight", text: "Converted from lb and ounces. Toadfish doesn’t list a practical drag setting; fish at roughly a third of max." },
      { label: "Line capacity", text: "Three line classes per size, by pound test: 15lb-183m is 183 metres of 15lb line." },
      { label: "Nearshore figures", text: "Our factsheet had pounds and yards swapped for the 5000 and 6000 (“225lb~12yd”); we read them as 12lb on 225yd." },
    ],
  },
  sheetPriceCard("Toadfish", "RM700–950+"),
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Sealed, not submersible", text: "Toadfish seals the drag and bearings but gives no IPX rating. Rinse after salt water with the drag done up; don’t soak the reel." },
      { label: "Grease", text: "Re-grease more often in 30°C+ heat, when light oils and grease thin out." },
      { label: "Reopening", text: "Seals must be refitted properly after a service to keep water out." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "Seals, carbon drag washers and gears are ordered from the US." },
      { label: "Downtime", text: "Expect a three to five week wait for parts." },
    ],
  },
];

export default function ToadfishSpinningReelGuidePage() {
  return (
    <SheetBrandGuide
      series={series}
      notes={TOADFISH_NOTES}
      faq={TOADFISH_FAQ}
      maintenance={TOADFISH_MAINTENANCE}
      capacity={TOADFISH_CAPACITY}
      capacityIntro="Rated braid and mono capacity for each Toadfish size, three line classes each, with the rigging each one suits. The Carbon Elite II and Stono list the same figures size for size, except the 2000’s braid: 123m of 8lb on the Carbon Elite II, 110m on the Stono."
      brand={BRAND}
      h1Brand="Toadfish"
      description={description}
      jsonLd={jsonLd}
      hero={{
        background:
          "bg-[linear-gradient(180deg,#136275_0%,#0E4D5C_45%,#083540_100%)] lg:bg-[linear-gradient(110deg,#06303A_0%,#0E4D5C_50%,#16707F_100%)]",
        logo: (
          <img
            src={logo(1200)}
            srcSet={[480, 800, 1200].map((w) => `${logo(w)} ${w}w`).join(", ")}
            sizes="(min-width: 1024px) 34vw, 75vw"
            alt="Toadfish Reels"
            width={2112}
            height={523}
            fetchPriority="high"
            className="relative w-[75%] sm:w-[60%] lg:w-full max-w-[32rem] h-auto"
          />
        ),
      }}
      chips={[
        `${series.length} Series`,
        `${models.length} Models`,
        "Sizes 2000–6000",
        `US$${Math.round(cheapest)}–${Math.round(dearest)}`,
        `${newSeries} New for 2026`,
      ]}
      intro={{
        heading: "How Toadfish builds a spinning reel",
        paragraphs: [
          <>
            Toadfish’s 2026/2027 spinning range is short and built for salt water: {series.length} series and{" "}
            {models.length} models, from the US${cheapest.toFixed(0)} Stono to the US${dearest.toFixed(0)} Carbon
            Elite Nearshore/Offshore. Every reel has a sealed carbon drag and sealed stainless bearings.
          </>,
          <>
            The Carbon Elite II and the new Stono share sizes, gear ratios, drag and nearly all their line capacity from 2000 to 4000;
            what you pay the extra US$98 for is less weight, more bearings and a machined aluminium gear. The
            Nearshore/Offshore adds 5000 and 6000 sizes on an aluminium body. Toadfish isn’t sold in Malaysian shops,
            so every reel here is an import.
          </>,
        ],
        logo: (
          <img
            {...cloudinaryImage(`${CLD}/e_colorize:100,co_rgb:0E4D5C/${LOGO_PATH}`, { sizes: "(min-width: 768px) 194px, 145px", widths: [145, 194, 290, 388] })}
            alt="Toadfish Reels"
            width={2112}
            height={523}
            loading="lazy"
            className="block h-9 md:h-12 w-auto mx-auto mt-12"
          />
        ),
      }}
      designs={designs}
      sizes={["– (not offered)", "2000 / 2500", "3000", "4000", "5000 / 6000", "– (not offered)"]}
      sizesNote="Sizes by job, close to Shimano and Daiwa sizes of the same number. Check each model’s exact spool capacity in section 03 before buying."
      tiers={[
        { tier: "Inshore Flagship", names: "Carbon Elite II" },
        { tier: "Inshore Value", names: "Stono (new for 2026)" },
        { tier: "Nearshore / Offshore", names: "Carbon Elite Nearshore/Offshore" },
      ]}
      tierGrid="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4"
      codeKey={[
        { code: "2000 – 6000", meaning: "Toadfish sizes, close to Shimano and Daiwa sizes of the same number. The inshore reels run 2000–4000, the Nearshore/Offshore 5000 and 6000." },
        { code: "5.2 · 6.2 · 5.6", meaning: "Gear ratio by size: 5.2:1 on the 2000, 6.2:1 on the 2500–4000, 5.6:1 on the 5000 and 6000." },
        { code: "TF7600 – TF7603", meaning: "Carbon Elite II SKUs, 2000 to 4000. TF1313–TF1316 are the Stono, TF7067 and TF7068 the Nearshore/Offshore 5000 and 6000." },
        { code: "Series", meaning: "Toadfish names each size a “Series”: the 3000 Series is the 3000 size." },
      ]}
      specCards={SPEC_CARDS}
      careCards={CARE_CARDS}
      mapTitle="Toadfish Spinning Reel Lineup"
      about={{
        sources: (
          <>
            Specs and prices come from our factsheet of Toadfish’s US product pages for the 2026 season, with
            imperial figures converted to metric; they haven’t yet been checked against Toadfish’s shop. Series notes,
            tiers and service guidance are ours. Compare them with every other brand in our <MasterGuideLink />.
          </>
        ),
        prices: (
          <>
            Prices are Toadfish’s US list prices as our factsheet gives them, and each links to the reel’s page.
            Toadfish isn’t sold in Malaysia, so expect shipping and import costs on top. Check with the seller before
            you buy.
          </>
        ),
        disclaimer: (
          <>
            Toadfish, the Toadfish logo and all product names (such as Carbon Elite and Stono) are trademarks of
            Toadfish or its affiliates, and the product information belongs to Toadfish. Fishyology is independent
            and is not affiliated with, sponsored or endorsed by Toadfish. Specs can change without notice; Toadfish’s
            official product pages are the final word.
          </>
        ),
      }}
    />
  );
}
