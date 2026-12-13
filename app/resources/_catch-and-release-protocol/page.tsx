import Link from "next/link";
import { Metadata } from "next";
import { ArrowLeft, Camera } from "lucide-react";
import {
  AirClock,
  BarotraumaResponse,
  BillfishRelease,
  CleanCycle,
  DepthGauge,
  FightCompare,
  FishyologyFive,
  GearGrid,
  HandlingRules,
  HookDecision,
  LandingDoDont,
  MeasureTip,
  PhotoModes,
  ReleaseSetups,
  RevivalSteps,
  RiverAndEveryRelease,
} from "@/components/protocol/ProtocolVisuals";
import { breadcrumbJsonLd, jsonLdString, SITE_URL } from "@/lib/seo";

const description =
  "The procedure we follow to release a fish alive in warm Malaysian water: rig, fight, land, photograph, revive and clean up, plus the cases that need special care.";

// Empty until the cover photo is shot; the hero falls back to the dark brand panel.
const HERO_IMAGE = "";

const UPDATED = "2026-10-26";

export const metadata: Metadata = {
  title: "Catch & Release Protocol",
  description,
  alternates: {
    canonical: "/resources/catch-and-release-protocol",
  },
  openGraph: {
    title: "Catch & Release Protocol | Fishyology",
    description,
    type: "article",
    siteName: "Fishyology",
    url: `${SITE_URL}/resources/catch-and-release-protocol`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Catch & Release Protocol",
    description,
  },
};

function SectionHeader({
  number,
  title,
  intro,
  children,
}: {
  number: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex items-baseline gap-3 mb-2">
        <span className="font-mono text-[#0077C0] text-sm font-bold">{number}</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-[#1D242B]">{title}</h2>
      </div>
      <p className="text-[#1D242B]/60 text-base md:text-lg font-medium max-w-2xl mb-6">{intro}</p>
      <p className="text-[#1D242B]/70 font-serif text-lg md:text-xl leading-relaxed max-w-3xl mb-4">{children}</p>
    </>
  );
}

const sectionClass = "py-16 md:py-24 px-6 md:px-16 max-w-7xl mx-auto border-b border-[#1D242B]/10";

const STEPS = [
  "Rig for the release",
  "Fight to land, not to tire",
  "Land and unhook in the water",
  "One photo, camera ready",
  "Revive until it swims off on its own",
  "Check, clean and dry your gear",
];

export default function CatchAndReleaseProtocolPage() {
  const structuredData = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Resources", path: "/resources" },
      { name: "Catch & Release Protocol", path: "/resources/catch-and-release-protocol" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "The Fishyology Catch & Release Protocol",
      description,
      dateModified: UPDATED,
      url: `${SITE_URL}/resources/catch-and-release-protocol`,
      step: STEPS.map((name, index) => ({ "@type": "HowToStep", position: index + 1, name })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-20 selection:bg-[#0077C0] selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(structuredData) }} />

      {/* HERO */}
      <section className="relative h-[100dvh] min-h-[640px] w-full bg-[#1D242B] overflow-hidden">
        {HERO_IMAGE ? (
          <img
            src={HERO_IMAGE}
            alt="An angler releasing a fish just beneath the surface"
            className="absolute inset-0 w-full h-full object-cover scale-105"
          />
        ) : (
          <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-[#0077C0]/20 rounded-full blur-[140px] -translate-y-1/3 translate-x-1/4" />
        )}
        <div className="absolute inset-0 bg-[#1D242B]/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D242B] via-[#1D242B]/20 to-transparent" />
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.03] mix-blend-overlay">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>

        <div className="absolute bottom-24 md:bottom-32 left-0 w-full px-6 md:px-16 max-w-7xl mx-auto flex flex-col items-start">
          <Link
            href="/resources"
            className="flex items-center gap-2 text-[#FAFAFA]/80 hover:text-white text-sm font-bold uppercase tracking-widest mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Resources
          </Link>

          <span className="text-[#C7EEFF] font-bold tracking-widest uppercase mb-4 text-sm md:text-base drop-shadow-md">
            Field Protocol
          </span>

          <h1 className="text-5xl md:text-8xl lg:text-[7rem] leading-[0.85] font-black text-[#FAFAFA] tracking-tighter uppercase mb-6 drop-shadow-2xl max-w-5xl">
            Catch &amp; Release <br /> Protocol
          </h1>

          <p className="text-lg md:text-2xl text-[#FAFAFA]/90 max-w-3xl font-medium mb-10 leading-relaxed drop-shadow-md">
            {description}
          </p>

          <div className="flex flex-wrap gap-2">
            {["6 Steps", "Warm-Water Limits", "Rompin · Belum · Ponds", "Sailfish · Toman · Reef Fish"].map((tag) => (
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

      {/* INTRO */}
      <section className={sectionClass}>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-[#1D242B] text-center mb-8">
          The Five Rules
        </h2>
        <p className="max-w-3xl mx-auto text-center text-[#1D242B]/70 font-serif text-lg md:text-xl leading-relaxed">
          Warm water holds less oxygen, so every fish we catch in Malaysia is already working hard to breathe. Our limits
          are stricter than most because of it, and every step below comes back to these five rules.
        </p>
        <FishyologyFive />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="01" title="Rig" intro="Gear that shortens the fight and keeps your hands off the fish.">
          A good release is decided before the first cast. Barbless singles and circle hooks come out fast and clean, heavier line ends the fight sooner, and a rubber net protects the slime coat that keeps a fish healthy. Keep your pliers, cutter and camera within reach, so nothing slows you down once the fish is beside you.
        </SectionHeader>
        <GearGrid />
        <p className="text-[#1D242B]/60 text-base md:text-lg font-medium max-w-2xl mt-12">
          Before you cast, decide where the fish will be unhooked and who does what.
        </p>
        <ReleaseSetups />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="02" title="Fight" intro="Stay with your rod, and land the fish while it still has reserves.">
          Every minute on the line burns through the energy a fish needs to recover, and in warm water that energy runs out faster. Put pressure on early and keep it there. Never leave a bait rod unattended either, because a fish that runs with the bait is the fish that swallows the hook.
        </SectionHeader>
        <FightCompare />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="03" title="Land & Unhook" intro="The fish stays in the water. Tools do the work.">
          Most of the damage happens in the few seconds after a fish reaches you. Net it in the water, unhook it there with pliers, and keep it away from dry hands and hot decks. Where the hook sits decides what you do next, and hands are always the last resort.
        </SectionHeader>
        <LandingDoDont />
        <HookDecision />
        <HandlingRules />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="04" title="Photo" intro="One frame with the camera ready, or no lift at all.">
          Air is where good releases go wrong. Out of the water, a fish can&apos;t breathe and its gills begin to collapse. NOAA treats a minute as the outside limit. We work to ten seconds or less, and after a long fight or in the midday heat, the photo happens in the water. Frame the shot before anyone touches the fish.
        </SectionHeader>
        <AirClock />
        <PhotoModes />
        <MeasureTip />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="05"
          title="Revive"
          intro="Released means it swims off under its own power, not when you open your hands.">
          A fish that drifts away slowly and sinks out of sight hasn&apos;t recovered. Hold it upright, facing into a gentle current, until its gills are working steadily and it starts to kick against your hands. Then let go. If it rolls over, catch it and start again. Revival takes as long as it takes.
        </SectionHeader>
        <RevivalSteps />
        {/* Photo slot until the image is shot. */}
        <div className="aspect-[16/7] rounded-2xl border-2 border-dashed border-[#1D242B]/15 bg-[#1D242B]/[0.03] flex flex-col items-center justify-center gap-2 text-center px-6">
          <Camera className="w-6 h-6 text-[#1D242B]/30" />
          <span className="text-[11px] font-black uppercase tracking-widest text-[#1D242B]/40">Image coming soon</span>
          <span className="text-sm text-[#1D242B]/50">An angler holding a fish upright underwater, facing into the current</span>
        </div>
      </section>

      <section className={sectionClass}>
        <SectionHeader number="06"
          title="Clean Up"
          intro="Mud, weed and water carry parasites, disease and invasive species between waters.">
          Gear moves between waters, and parasites, disease and invasive species travel with it. A quick check, clean and dry between trips stops your next spot from inheriting problems from the last one. If you come across dead fish or a species that doesn&apos;t belong, report it.
        </SectionHeader>
        <CleanCycle />
      </section>

      <section className={sectionClass}>
        <SectionHeader number="07" title="Special Cases" intro="The fish and situations that need more than the standard procedure.">
          Some fish need more than the standard procedure. Reef fish brought up from depth need to be sent back down, sailfish stay in the water from start to finish, and a toman guarding its fry is better left alone. Wherever you fish, a released fish goes back exactly where it was caught.
        </SectionHeader>
        <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-center">
          <DepthGauge />
          <BarotraumaResponse stacked />
        </div>
        <BillfishRelease />
        <RiverAndEveryRelease />
      </section>

      <p className="text-center text-xs text-[#1D242B]/40 leading-relaxed max-w-2xl mx-auto px-6 mt-16">
        Our own protocol for Malaysian water, building on guidance from{" "}
        <a href="https://www.fisheries.noaa.gov/national/resources-fishing/catch-and-release-fishing-best-practices" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0077C0]">NOAA Fisheries</a>,{" "}
        <a href="https://www.nps.gov/subjects/fishing/how-to-safely-catch-and-release.htm" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0077C0]">the U.S. National Park Service</a>,{" "}
        <a href="https://www3.carleton.ca/fecpl/C&R_general_guidelines.html" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0077C0]">Carleton University&apos;s Cooke Lab</a>,{" "}
        <a href="https://fms.scot/wp-content/uploads/2025/01/Catch-and-Release-January-2025-RGB.pdf" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0077C0]">Fisheries Management Scotland</a> and{" "}
        <a href="https://venturesflyco.com/pages/catchandreleaseprotocol-fly-fishing-guide" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0077C0]">Ventures Fly Co</a>
        . Fishing rules vary by state, park and operator, so always check before you fish.
      </p>
    </div>
  );
}
