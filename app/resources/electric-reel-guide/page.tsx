import { cloudinaryImage, HERO_WIDTHS } from "@/lib/cloudinary";
import Link from "next/link";
import GuideMethodNote from "@/components/GuideMethodNote";
import { BRANDS, type ChecklistItem } from "@/lib/electricGuideData";
import { Metadata } from "next";
import { jsonLdString, socialMetadata } from "@/lib/seo";
import ReelGuideChecklist from "@/components/ReelGuideChecklist";
import { ArrowLeft } from "lucide-react";
import ElectricGuideIntro from "@/components/ElectricGuideIntro";
import ElectricGuideSizeRuler from "@/components/ElectricGuideSizeRuler";
import ElectricGuideQuadrantPlot from "@/components/ElectricGuideQuadrantPlot";
import ElectricGuideBrandExplorer from "@/components/ElectricGuideBrandExplorer";
import ElectricGuideInsights from "@/components/ElectricGuideInsights";
import MasterSectionHead from "@/components/MasterSectionHead";

const description =
  "A side-by-side spec sheet for nine electric reel brands — Shimano, Daiwa, Banax, Miya Epoch, Penn, Fishing Ferrari, Hooker Electric, Kristal and Lindgren-Pitman — motors, power, drag, line capacity, US-dollar prices and service costs, for deep dropping offshore shoals, working Giant Grouper out of wrecks, and everything down to Tai Rubber in 50 metres.";

// Shorter text for search results and link previews; the hero keeps the full description.
const metaDescription =
  "Electric reels from Shimano, Daiwa, Banax, Miya Epoch, Penn and four deep-drop specialists compared: motors, 12V/24V power, drag, line capacity, USD prices and service costs.";

const SERIES_COUNT = BRANDS.reduce((n, b) => n + b.lineup.length, 0);

// 05 FAQ: the questions buyers ask most, answered from the figures in this guide. Plain strings, so the same text
// feeds the accordion and the FAQPage structured data.
const FAQ: ChecklistItem[] = [
  {
    h: "What is an electric reel used for?",
    pts: [
      "Fishing deep water where winding by hand would take minutes per drop: deep dropping for Ruby Snapper and Grouper at 150m–400m, working Giant Grouper out of deep wrecks, Swordfish, and kite fishing.",
      "The smallest models (Shimano ForceMaster 200, Daiwa Seaborg 100J) also do Tai Rubber and light jigging in 50m–100m, and some models program an automatic jigging motion.",
    ],
  },
  {
    h: "What size electric reel do I need for deep dropping?",
    pts: [
      "For most offshore deep dropping at 150m–250m, a Shimano 3000, Daiwa 500 or Banax Kaigen 500 class reel holding 300m or more of PE 5–6 is the standard.",
      "Go up to a Shimano MD 6000/9000, Daiwa 800–1200 or Banax 1000 for 300m+ and Giant Grouper – but at 1.5–2kg they live in the rod holder. Reels of 690–825g (sizes 1000–3000) are the ones you can hold all day.",
    ],
  },
  {
    h: "Do I need a separate battery for an electric reel?",
    pts: [
      "Yes, for every reel here except the Penn Fathom Electric, which carries its own 12V 5Ah lithium battery. Budget $100–200 for a dedicated 14.4V lithium pack.",
      "Avoid running a reel off the boat's starting battery: alternator voltage spikes are the most common way these reels' circuit boards die, and a sagging 12V lead-acid battery cuts winding power.",
    ],
  },
  {
    h: "Should I choose a 12V or 24V electric reel?",
    pts: [
      "Choose 12V (or 14.4V lithium) unless your boat has a dedicated 24V system. All the hand-held reels in this guide run on 12V–14.4V.",
      "24V is for the commercial winches: Miya Epoch's CZ-20 and CZ-30 are 24V only, and Daiwa's Marine Power, the Hooker conversions, Kristal's XL range and Lindgren-Pitman's SV-2400 can all run on 24V. A 24V reel draws fewer amps and holds its pull longer – Miya's CX-4 goes from 25kg of hoist on 12V to 35kg on 24V.",
    ],
  },
  {
    h: "Is a brushless motor worth paying for?",
    pts: [
      "If you fish 250m+ with heavy sinkers and fight big fish for a long time, yes: a brushless motor (Shimano BeastMaster, Penn Fathom, Lindgren-Pitman S2-1200, the Hooker drives) runs cooler and wears less under continuous load.",
      "For weekend bottom fishing at 100m–200m, a brushed motor such as Shimano's Muteki+ in the ForceMaster or Daiwa's MAGMAX has more than enough torque and costs much less.",
    ],
  },
  {
    h: "How much does a good electric reel cost?",
    pts: [
      "In US dollars: entry reels such as the Shimano Plays and Daiwa Leobritz start around $300–550; the palmable flagships (Daiwa Seaborg, Shimano BeastMaster) run about $550–1,600; heavy Seaborgs reach $2,750.",
      "Commercial winches are another tier: Miya Epoch's Command Z at $2,250–3,070+, Kristal at $1,900–3,570+, Hooker conversions at $4,290–5,950+ and Lindgren-Pitman at $5,950–9,520+. Add a lithium battery and plan for service costs on top.",
    ],
  },
  {
    h: "Shimano or Daiwa – which electric reel is better?",
    pts: [
      "Both are excellent; they differ in feel. Shimano offers brushless power (BeastMaster), Touch Drive and the most complete programmable jigging (EJ models).",
      "Daiwa offers the JOG Power Lever, MagSealed bearings and MEGATWIN two-speed gearing on its big Seaborgs. Hold both: the control layout you prefer matters more over a long day than the spec sheet.",
    ],
  },
  {
    h: "What is Electric Jigging (EJ) mode?",
    pts: [
      "A program that makes the reel work the jig for you – a set rhythm of jerks and pauses – so you can slow-pitch jig at depth all day without tiring.",
      "Shimano's BeastMaster 1000EJ, 2000EJ and 3000EJ have it, and so does Kristal's XL 655. If you only drop bait and wait, you don't need it.",
    ],
  },
  {
    h: "What line should I use on an electric reel?",
    pts: [
      "PE braid, because thin line sinks faster and holds less current drag. PE 1–3 for Tai Rubber and light jigging, PE 3–5 for medium dropping at 80m–200m, PE 6–8 for 300m+, and PE 10 and up for commercial depths.",
      "The US deep-drop reels (Hooker, Kristal, Lindgren-Pitman) are often fished with heavy mono instead – 80lb to 200lb – for Swordfish.",
    ],
  },
  {
    h: "How do I stop an electric reel from failing in salt water?",
    pts: [
      "After every trip, rinse with fresh water, dry the 2-pin power port with compressed air and put a dab of dielectric grease on it before you next plug in – a wet port with a live battery corrodes the pins.",
      "Flush the levelwind worm gear, which takes saltwater from the wet line on every retrieve, and get the reel serviced once a season. Parts availability depends on where you fish: Shimano and Daiwa have the widest service networks, while Miya Epoch, Fishing Ferrari and the US deep-drop brands often mean ordering parts from the maker.",
    ],
  },
];

const HERO_IMAGE =
  "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140405/Electric_Reel_Schematics_td2bts.jpg";

export const metadata: Metadata = {
  title: "Electric Reel Master Guide",
  description: metaDescription,
  alternates: {
    canonical: "/resources/electric-reel-guide",
  },
  ...socialMetadata({
    title: "Electric Reel Master Guide",
    description: metaDescription,
    path: "/resources/electric-reel-guide",
    image: HERO_IMAGE,
  }),
};

export default function ElectricReelGuidePage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 selection:bg-[#0077C0] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((q) => ({
              "@type": "Question",
              name: q.h,
              acceptedAnswer: { "@type": "Answer", text: q.pts.join(" ") },
            })),
          }),
        }}
      />
      {/* HERO */}
      <section className="relative h-[100dvh] min-h-[640px] w-full bg-abyss overflow-hidden">
        <img
          {...cloudinaryImage(HERO_IMAGE, {
            sizes: "100vw",
            widths: HERO_WIDTHS,
            quality: "auto:best",
          })}
          alt="Electric Reel Master Guide"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-abyss/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.03] mix-blend-overlay">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="4"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>

        <div className="absolute bottom-24 md:bottom-32 left-0 w-full px-6 md:px-16 max-w-7xl mx-auto flex flex-col items-start">
          <Link
            href="/resources"
            className="flex items-center gap-2 text-[#FFFFFF]/80 hover:text-white text-sm font-bold uppercase tracking-widest mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Resources
          </Link>

          <span className="text-[#C7EEFF] font-bold tracking-widest uppercase mb-4 text-sm md:text-base drop-shadow-md">
            Gear &amp; Tackle Guide
          </span>

          <h1 className="text-5xl md:text-8xl lg:text-[7rem] leading-[0.85] font-black text-[#FFFFFF] tracking-tighter uppercase mb-6 drop-shadow-2xl max-w-5xl">
            Electric Reel <br /> Master Guide
          </h1>

          <p className="text-lg md:text-2xl text-[#FFFFFF]/90 max-w-3xl font-medium mb-10 leading-relaxed drop-shadow-md">
            {description}
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              `${BRANDS.length} Brands`,
              `${SERIES_COUNT} Series Compared`,
              "Drag 5–110 kg",
              "12V · 14.4V · 24V · Cordless",
              "Grouper · Ruby Snapper · Swordfish",
            ].map((tag) => (
              <span
                key={tag}
                className="font-mono text-xs px-3 py-1.5 rounded-full border border-white/20 text-white/80 drop-shadow-md"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <ElectricGuideIntro />
      <ElectricGuideSizeRuler />
      <ElectricGuideInsights />
      <ElectricGuideQuadrantPlot />
      <ElectricGuideBrandExplorer />

      {/* 05 FAQ */}
      <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="faq">
        <MasterSectionHead index="05" title="Questions buyers ask">
          The ten we hear most, answered with the figures from this guide.
        </MasterSectionHead>
        <ReelGuideChecklist items={FAQ} accent="text-tuna-on-light" />
      </section>

      <GuideMethodNote
        brands={BRANDS.map((b) => b.name)}
        sources={
          <>
            Every figure comes from the 2026 electric reel factsheets: one per
            brand, built from manufacturer spec sheets and product pages. Weight,
            bearings, max drag, line capacity and power needs are given as a
            range across each series’ sizes, as the brands publish them; where a
            brand doesn’t publish a figure the guide says so rather than
            guessing. Check the exact model, and the battery it needs, before you
            buy.
          </>
        }
        prices={
          <>
            Prices are approximate US dollar ranges for each series. Penn’s are
            from Penn’s US shop; Shimano, Daiwa and Miya Epoch are the Japanese
            list price converted at ¥150 to the dollar; Banax and the US
            deep-drop brands are the factsheets&apos; retail estimates (quoted in
            ringgit) converted at RM 4.20 to the dollar (December 2026 rates).
            A few series without a factsheet price carry shop prices instead:
            the Banax Kaigen 7000 and the Fishing Ferrari KGN reels from US and
            European dealer listings (sale to regular price), and the Daiwa
            Marine Power from Daiwa’s last published US list price. Prices move with sales, stock and market, so confirm with an
            authorised dealer. Service, parts and electronics repair costs are
            typical independent workshop rates, also shown in US dollars; they
            vary by country and technician.
          </>
        }
      />
    </div>
  );
}
