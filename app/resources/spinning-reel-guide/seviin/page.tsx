import { cloudinaryImage } from "@/lib/cloudinary";
import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { loadSeviinFactsheet } from "@/lib/seviinFactsheet";
import type { BrandMeta } from "@/lib/reelFactsheetTypes";
import { SEVIIN_CAPACITY, SEVIIN_FAQ, SEVIIN_MAINTENANCE, SEVIIN_NOTES } from "@/lib/seviinGuideNotes";
import SheetBrandGuide, { IMPORT_MARKETS, MasterGuideLink, brandGuideJsonLd, buildDesigns, sheetPriceCard } from "@/components/SheetBrandGuide";
import type { InfoCard } from "@/components/BrandInfoCards";

// The Seviin factsheet lists US models in imperial units; the shared adapter converts them. Prices are
// the sheet's own until they're checked against Seviin's shop.
const series = loadSeviinFactsheet("seviin-spinning-2026.csv");
const models = series.flatMap((s) => s.models);
const prices = models.map((m) => m.street?.usd).filter((n): n is number => n != null);
const cheapest = Math.min(...prices);
const dearest = Math.max(...prices);
const newSeries = series.filter((s) => s.newYear != null).length;

const designs = buildDesigns(series, [
  {
    name: "Carbon Chassis",
    feel: "Built light",
    description: "A carbon or carbon-polymer body, sideplate and rotor on the freshwater reels, from 181g on the Veltrix 1000.",
    uses: (s) => /carbon/i.test(s.body),
  },
  {
    name: "Hard Brass Pinion",
    feel: "Built strong",
    description: "A hard brass pinion driving the main gear, precision-hobbed on the G-series and paired with a machined aluminium drive gear on the Veltrix.",
    uses: (s) => s.tech.some((t) => /brass pinion/i.test(t)),
  },
  {
    name: "TruTorque Gearing",
    feel: "Built smooth",
    description: "Seviin’s name for the gearing on its newest reels: the Veltrix, Nautrex and GF Color Rush.",
    uses: (s) => s.tech.some((t) => /TruTorque/.test(t)),
  },
  {
    name: "Aluminium Body, IPX5",
    feel: "Built for salt",
    description: "The GW’s die-cast aluminium body and sideplate, rated IPX5 against spray and rain, with up to 15.9kg of drag.",
    uses: (s) => /IPX/.test(s.water),
  },
]);

// Search wording: "Seviin spinning reel guide" leads the title, description and H1.
const TITLE = "Seviin Spinning Reel Guide & Lineup 2026/2027";
const description = `Seviin spinning reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
const PATH = "/resources/spinning-reel-guide/seviin";

// The Seviin logo is red and dark navy, so it sits on a white plate over Seviin navy.
const LOGO_PATH = "v1797598040/Seviin-transparent_xafcjx.png";
const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";
const logo = (w: number) => `${CLD}/f_auto,q_auto:best,w_${w}/${LOGO_PATH}`;
const HERO_IMAGE = `${CLD}/c_scale,w_620/b_white,c_lpad,w_760,h_400/r_28/c_lpad,w_1200,h_630,b_rgb:1E2430/f_jpg,q_auto:best/${LOGO_PATH}`;

/** Map dots in Seviin red, about 5.9:1 on white. */
const BRAND: BrandMeta = {
  name: "Seviin",
  dot: "#C42019",
  monoLabel: "Mono capacity",
  braidLabel: "Braid capacity",
  searchExample: "2500",
  markets: IMPORT_MARKETS,
};

export const metadata: Metadata = {
  title: TITLE,
  description,
  alternates: { canonical: PATH },
  ...socialMetadata({ title: TITLE, description, path: PATH, image: HERO_IMAGE }),
};

const jsonLd = brandGuideJsonLd({
  brand: "Seviin",
  title: TITLE,
  description,
  path: PATH,
  image: HERO_IMAGE,
  updated: "2026-12-18",
  series,
  faq: SEVIIN_FAQ,
  itemPrefix: "Seviin ",
});

const SPEC_CARDS: InfoCard[] = [
  {
    title: "Market",
    tagline: "Where it's sold",
    points: [
      { label: "US", text: "Every series is a Seviin US model; none is listed for Malaysia or Japan. Here you buy them cross-border." },
      { label: "Parts", text: "Drag washers and gears come from the US." },
    ],
  },
  {
    title: "Specs",
    tagline: "Converted from imperial",
    points: [
      { label: "Max drag & weight", text: "Converted from lb and ounces. Seviin doesn’t list a practical drag setting; fish at roughly a third of max." },
      { label: "Line capacity", text: "By pound test: 15lb-169m is 169 metres of 15lb line." },
      { label: "Veltrix gearing", text: "Our factsheet writes the Veltrix 2000–3000 ratio as “5:1:1”; we read it as 5.1:1." },
    ],
  },
  sheetPriceCard("Seviin", "RM400–850+"),
];

const CARE_CARDS: InfoCard[] = [
  {
    title: "Environment",
    tagline: "Heat, rain & salt",
    points: [
      { label: "Salt water", text: "Only the GW is rated (IPX5, splash-proof). Rinse any Seviin after brackish or salt water with the drag done up." },
      { label: "Grease", text: "Re-grease more often in 30°C+ heat, when light oils and grease thin out." },
      { label: "Storage", text: "Back the drag off before storing so the washers don’t compress." },
    ],
  },
  {
    title: "Parts",
    tagline: "How long a fix takes",
    points: [
      { label: "Bearings", text: "Standard stainless bearings swap locally." },
      { label: "Proprietary parts", text: "Drag washers, gears and spools are ordered from the US." },
      { label: "Downtime", text: "Expect a three to five week wait for parts." },
    ],
  },
];

export default function SeviinSpinningReelGuidePage() {
  return (
    <SheetBrandGuide
      series={series}
      notes={SEVIIN_NOTES}
      faq={SEVIIN_FAQ}
      maintenance={SEVIIN_MAINTENANCE}
      capacity={SEVIIN_CAPACITY}
      capacityIntro="Rated braid and mono capacity for each Seviin size, with the rigging each one suits. The GX, GS, GF and GF Color Rush share figures size for size; the GW, Nautrex and Veltrix have their own spools."
      brand={BRAND}
      h1Brand="Seviin"
      description={description}
      jsonLd={jsonLd}
      hero={{
        background:
          "bg-[linear-gradient(180deg,#2A3242_0%,#1E2430_45%,#12161E_100%)] lg:bg-[linear-gradient(110deg,#10141B_0%,#1E2430_50%,#2E3748_100%)]",
        logo: (
          <div className="relative rounded-[1.75rem] bg-white px-8 py-6 lg:px-10 lg:py-8 shadow-2xl w-[70%] sm:w-[50%] lg:w-full max-w-[24rem]">
            <img
              src={logo(800)}
              srcSet={[400, 800, 1200].map((w) => `${logo(w)} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 24rem, 60vw"
              alt="Seviin"
              width={1813}
              height={848}
              fetchPriority="high"
              className="w-full h-auto"
            />
          </div>
        ),
      }}
      chips={[
        `${series.length} Series`,
        `${models.length} Models`,
        "Sizes 750–6000",
        `US$${Math.round(cheapest)}–${Math.round(dearest)}`,
        `${newSeries} New for 2026/27`,
      ]}
      intro={{
        heading: "How Seviin builds a spinning reel",
        paragraphs: [
          <>
            Seviin’s 2026/2027 spinning range is {series.length} series and {models.length} models, from the US$
            {cheapest.toFixed(0)} Veltrix to the US${dearest.toFixed(0)} GX. Most of it is the G-series for fresh
            water: the GX, GS and GF share sizes, gearing, drag and line capacity, and differ in bearings and price.
          </>,
          <>
            For salt water there’s the aluminium, IPX5-rated GW and the lighter graphite Nautrex. New are the Nautrex
            and GF Color Rush for 2026 and the Veltrix for 2027: Seviin’s cheapest reel, yet one with a machined aluminium
            drive gear. Seviin isn’t sold in Malaysian shops, so every reel here is an import.
          </>,
        ],
        logo: (
          <img
            {...cloudinaryImage(`${CLD}/${LOGO_PATH}`, { sizes: "(min-width: 768px) 103px, 77px", widths: [77, 103, 154, 206] })}
            alt="Seviin"
            width={1813}
            height={848}
            loading="lazy"
            className="block h-9 md:h-12 w-auto mx-auto mt-12"
          />
        ),
      }}
      designs={designs}
      sizes={["750 / 1000", "2000 / 2500", "3000", "4000 / 5000", "6000", "– (not offered)"]}
      sizesNote="Sizes by job, close to Shimano and Daiwa sizes of the same number; only the GW goes past 5000. Check each model’s exact spool capacity in section 03 before buying."
      tiers={[
        { tier: "Freshwater Flagship", names: "GX" },
        { tier: "Freshwater Mid & Value", names: "GS · GF · GF Color Rush" },
        { tier: "New for 2027", names: "Veltrix" },
        { tier: "Saltwater", names: "GW (IPX5) · Nautrex" },
      ]}
      tierGrid="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4"
      codeKey={[
        { code: "750 – 6000", meaning: "Seviin sizes. The freshwater reels run 750 (Ultralight), 1000 (Light), 2000 and 2500 (Medium Light) and 3000 (Medium); the GW goes to 6000." },
        { code: "GXS · GSS · GFS", meaning: "Series letters plus S for spinning, then the size: GSS2500 is a GS spinning reel, size 2500. GW SKUs drop the S." },
        { code: "27 prefix", meaning: "The newest SKUs start with 27 (27VTXS, 27NTRXS, 27GFSCR), Seviin’s 2027 product code, even where the reel was published in 2026." },
        { code: "5.2 · 6.0 · 6.2", meaning: "The G-series runs 5.2:1 on the 750–1000 and 6.0:1 above; the saltwater reels 5.7–6.2:1; the Veltrix 4.8–5.1:1." },
      ]}
      specCards={SPEC_CARDS}
      careCards={CARE_CARDS}
      mapTitle="Seviin Spinning Reel Lineup"
      about={{
        sources: (
          <>
            Specs and prices come from our factsheet of Seviin’s US product pages for the 2026 season, with imperial
            figures converted to metric; they haven’t yet been checked against Seviin’s shop. Series notes, tiers and
            service guidance are ours. Compare them with every other brand in our <MasterGuideLink />.
          </>
        ),
        prices: (
          <>
            Prices are Seviin’s US list prices as our factsheet gives them, and each links to the reel’s page. Seviin
            isn’t sold in Malaysia, so expect shipping and import costs on top. Check with the seller before you buy.
          </>
        ),
        disclaimer: (
          <>
            Seviin, the Seviin logo and all product and technology names (such as Veltrix, Nautrex and TruTorque) are
            trademarks of Seviin or its affiliates, and the product information belongs to Seviin. Fishyology is
            independent and is not affiliated with, sponsored or endorsed by Seviin. Specs can change without notice;
            Seviin’s official product pages are the final word.
          </>
        ),
      }}
    />
  );
}
