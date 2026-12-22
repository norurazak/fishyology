import { OVERHEAD_BRAND_PAGES, brandTile } from "@/lib/overheadBrandPages";
import { BAITCAST_BRAND_PAGES } from "@/lib/baitcastBrandPages";
import { cloudinaryImage, HERO_WIDTHS } from "@/lib/cloudinary";
import Link from "next/link";
import AutoScrollRow from "@/components/AutoScrollRow";
import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { ArrowRight, Wrench, Spline, Ruler, Hand, Fish, IdCard, Heart, type LucideIcon } from "lucide-react";

const description =
  "Gear guides, field reference and tackle intel from Fishyology — practical resources for anglers fishing Malaysia's fresh and saltwater.";

export const metadata: Metadata = {
  title: "Resources",
  description,
  alternates: {
    canonical: "/resources",
  },
  ...socialMetadata({
    title: "Resources",
    description,
    path: "/resources",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1788587308/Fishyology_Spinning_Reel_Master_Resources_yzsa2i.jpg",
    alt: "Technical drawing of a spinning reel",
  }),
};

interface ResourceEntry {
  slug: string;
  title: string;
  category: string;
  summary: string;
  tag: string;
  /** Leave out for a guide that isn't written yet; the card then shows as coming soon. */
  href?: string;
  image?: string;
}

const resources: ResourceEntry[] = [
  {
    slug: "spinning-reel-guide",
    title: "Spinning Reel Master Guide",
    category: "Fishing Reel Guide",
    summary:
      "Every spinning reel from 13 brands on one scale: a size translator, what each price band buys, the full lineup mapped, and the leaders at every size.",
    tag: "Reel Guide",
    href: "/resources/spinning-reel-guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140406/Spinning_Reel_Schematics_whda3i.jpg",
  },
  {
    slug: "baitcasting-reel-guide",
    title: "Baitcasting Reel Master Guide",
    category: "Fishing Reel Guide",
    summary:
      "Baitcasting reels from 18 brands on one scale: which reel for which job, from BFS to saltwater, a size translator across brands, what each price band buys, every model mapped and the leaders for each use.",
    tag: "Reel Guide",
    href: "/resources/baitcasting-reel-guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140407/Baitcaster_Schematics_bdrfhi.jpg",
  },
  {
    slug: "overhead-reel-guide",
    title: "Overhead Reel Master Guide",
    category: "Fishing Reel Guide",
    summary:
      "Overhead reels from 13 brands on one scale: which reel for which job, a size translator across brands, what each price band buys, every model mapped and the leaders for each use, from slow pitch jigging to big game.",
    tag: "Reel Guide",
    href: "/resources/overhead-reel-guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140405/Overhead_Reel_Schematics_ptnb1w.jpg",
  },
  {
    slug: "electric-reel-guide",
    title: "Electric Reel Master Guide",
    category: "Fishing Reel Guide",
    summary:
      "26 series from nine brands compared: Shimano, Daiwa, Banax, Miya Epoch, Penn and four deep-drop specialists — motors, power, drag and line capacity, from palmable jigging reels to industrial 24V deck winches.",
    tag: "Reel Guide",
    href: "/resources/electric-reel-guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140405/Electric_Reel_Schematics_td2bts.jpg",
  },

  // One page per brand, each built from that brand's factsheet in data/reel-factsheets/.
  {
    slug: "shimano-spinning-reel-guide",
    title: "Shimano Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Shimano spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and price for every series, international and JDM.",
    tag: "Shimano",
    href: "/resources/spinning-reel-guide/shimano",
    // The Shimano logo in white, centred on Shimano blue (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_720/c_lpad,w_1280,h_960,b_rgb:0099DC/f_auto,q_auto:best/v1797134393/Shimano_transparent_rchzvb.png",
  },
  {
    slug: "daiwa-spinning-reel-guide",
    title: "Daiwa Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Daiwa spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and price for every series, Malaysian and JDM.",
    tag: "Daiwa",
    href: "/resources/spinning-reel-guide/daiwa",
    // The Daiwa logo in white, centred on black (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_720/c_lpad,w_1280,h_960,b_rgb:000000/f_auto,q_auto:best/v1797134392/Daiwa_transparent_qs6okz.png",
  },
  {
    slug: "abu-garcia-spinning-reel-guide",
    title: "Abu Garcia Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Abu Garcia spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and price for every series, Malaysian and JDM.",
    tag: "Abu Garcia",
    href: "/resources/spinning-reel-guide/abu-garcia",
    // The Abu Garcia logo in white, centred on Abu red (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_520/c_lpad,w_1280,h_960,b_rgb:D9212E/f_auto,q_auto:best/v1797134391/Abu_Garcia_transparent_ertts7.png",
  },
  {
    slug: "okuma-spinning-reel-guide",
    title: "Okuma Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Okuma spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and price for every series, Malaysian, US and European.",
    tag: "Okuma",
    href: "/resources/spinning-reel-guide/okuma",
    // The Okuma logo in white, centred on Okuma navy (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_760/c_lpad,w_1280,h_960,b_rgb:0D2A5C/f_auto,q_auto:best/v1797134393/Okuma_transparent_gl089b.png",
  },
  {
    slug: "penn-spinning-reel-guide",
    title: "Penn Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Penn spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and price for every series, Malaysian and JDM.",
    tag: "Penn",
    href: "/resources/spinning-reel-guide/penn",
    // The Penn badge in its own colours, centred on Penn blue (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_560/c_lpad,w_1280,h_960,b_rgb:13317F/f_auto,q_auto:best/v1797134391/Penn_transparent_inu7f1.png",
  },
  {
    slug: "quantum-spinning-reel-guide",
    title: "Quantum Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Quantum spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and US list price for every sealed series.",
    tag: "Quantum",
    href: "/resources/spinning-reel-guide/quantum",
    // The Quantum logo in white, centred on Quantum blue (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_820/c_lpad,w_1280,h_960,b_rgb:0B4F96/f_auto,q_auto:best/v1797134392/Quantum_transparent_gifqzv.png",
  },
  {
    slug: "pflueger-spinning-reel-guide",
    title: "Pflueger Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Pflueger spinning reel lineup, model by model: drag, gear ratio, bearings, line capacity and price for every series, from Monarch to Patriarch.",
    tag: "Pflueger",
    href: "/resources/spinning-reel-guide/pflueger",
    // The Pflueger logo in its own colours on a white plate, centred on Pflueger navy (built by Cloudinary).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_860/b_white,c_lpad,w_1000,h_340/r_28/c_lpad,w_1280,h_960,b_rgb:14284B/f_auto,q_auto:best/v1797134391/Pflueger_transparent_ylzay2.png",
  },
  {
    slug: "van-staal-spinning-reel-guide",
    title: "Van Staal Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Van Staal spinning reel lineup, model by model: drag, gear ratio, line capacity and price for every sealed VSX2 and VR II, bailed and bail-less.",
    tag: "Van Staal",
    href: "/resources/spinning-reel-guide/van-staal",
    // "VAN STAAL" set as text on Van Staal black by Cloudinary; there is no Van Staal logo in the library yet.
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_rgb:16181C/c_lpad,w_1280,h_960,b_rgb:16181C/l_text:Arial_150_bold_letter_spacing_18:VAN%20STAAL,co_rgb:FFFFFF/fl_layer_apply,g_center/f_auto,q_auto:best/v1797134391/Penn_transparent_inu7f1.png",
  },
  {
    slug: "lews-spinning-reel-guide",
    title: "Lew's Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Lew's spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and US list price, from the HyperMag to the crappie reels.",
    tag: "Lew's",
    href: "/resources/spinning-reel-guide/lews",
    // The full-colour Lew's badge, centred on Lew's black (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_820/c_lpad,w_1280,h_960,b_rgb:121212/f_auto,q_auto:best/v1797598041/Lews-transparent_qdfbis.png",
  },
  {
    slug: "13-fishing-spinning-reel-guide",
    title: "13 Fishing Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 13 Fishing spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and US list price for the new SHYFT, Slate and STRYD and the ice reels.",
    tag: "13 Fishing",
    href: "/resources/spinning-reel-guide/13-fishing",
    // The 13 Fishing logo in white, centred on black (built by Cloudinary from the transparent logo).
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_860/c_lpad,w_1280,h_960,b_rgb:111111/f_auto,q_auto:best/v1797598039/13-Fishing-transparent_p0igjz.png",
  },
  {
    slug: "toadfish-spinning-reel-guide",
    title: "Toadfish Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Toadfish spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and US list price for the Carbon Elite II, the new Stono and the Nearshore/Offshore.",
    tag: "Toadfish",
    href: "/resources/spinning-reel-guide/toadfish",
    // The white Toadfish logo, centred on Toadfish teal.
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_900/c_lpad,w_1280,h_960,b_rgb:0E4D5C/f_auto,q_auto:best/v1797598040/Toadfish-Reels-transparent_jnidyk.png",
  },
  {
    slug: "seviin-spinning-reel-guide",
    title: "Seviin Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 Seviin spinning reel lineup, model by model: weight, drag, gear ratio, line capacity and US list price for the G-series, the GW, the new Nautrex and the 2027 Veltrix.",
    tag: "Seviin",
    href: "/resources/spinning-reel-guide/seviin",
    // The red and navy Seviin logo on a white rounded plate, centred on navy.
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_620/b_white,c_lpad,w_760,h_400/r_28/c_lpad,w_1280,h_960,b_rgb:1E2430/f_auto,q_auto:best/v1797598040/Seviin-transparent_xafcjx.png",
  },
  {
    slug: "irt-spinning-reel-guide",
    title: "IRT Spinning Reel Guide 2026/2027",
    category: "Brand Spinning Reel Guide",
    summary:
      "The full 2026/2027 IRT spinning reel lineup, model by model: weight, drag, gear ratio, braid capacity and US list price from the 100 to the dual-drag 800 DD.",
    tag: "IRT",
    href: "/resources/spinning-reel-guide/irt",
    // The white IRT logo with its flag, centred on navy.
    image:
      "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_860/c_lpad,w_1280,h_960,b_rgb:0F1E3D/f_auto,q_auto:best/v1797598040/IRT-Reels-transparent_q6v3lq.png",
  },

  // Rod guides are not written yet; each shows as a coming-soon card until it gets an href.
  // One card per overhead brand guide, built from the brand list so new brands appear here automatically.
  ...OVERHEAD_BRAND_PAGES.map((b) => ({
    slug: `${b.slug}-overhead-reel-guide`,
    title: `${b.name} Overhead Reel Guide 2026/2027`,
    category: "Brand Overhead Reel Guide",
    summary: `The full 2026/2027 ${b.name} overhead reel lineup, model by model: ${b.blurb}, compared by weight, drag, gear ratio, line capacity and price.`,
    tag: b.name,
    href: `/resources/overhead-reel-guide/${b.slug}`,
    image: brandTile(b, 1280, 960),
  })),
  // One card per baitcasting brand guide, built from the brand list in the same way.
  ...BAITCAST_BRAND_PAGES.map((b) => ({
    slug: `${b.slug}-baitcasting-reel-guide`,
    title: `${b.name} Baitcasting Reel Guide 2026/2027`,
    category: "Brand Baitcasting Reel Guide",
    summary: `The full 2026/2027 ${b.name} baitcasting reel lineup, model by model: ${b.blurb}, compared by weight, drag, gear ratio, braking and price.`,
    tag: b.name,
    href: `/resources/baitcasting-reel-guide/${b.slug}`,
    image: brandTile(b, 1280, 960),
  })),
  {
    slug: "spinning-rod-guide",
    title: "Spinning Rod Guide",
    category: "Fishing Rod Guide",
    summary: "Length, power and action for spinning rods, matched to the reels in the spinning reel guide.",
    tag: "Rod Guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140401/Spinning_Rod_kd0wuu.jpg",
  },
  {
    slug: "baitcasting-rod-guide",
    title: "Baitcasting Rod Guide",
    category: "Fishing Rod Guide",
    summary: "Length, power and action for baitcasting rods, matched to the reels in the baitcasting reel guide.",
    tag: "Rod Guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140400/Baitcasting_Rod_dpd9lk.jpg",
  },
  {
    slug: "spinning-jigging-rod-guide",
    title: "Jigging Rod Guide: Spinning",
    category: "Fishing Rod Guide",
    summary: "Jigging rods built for spinning reels, from light jigs to heavier offshore work.",
    tag: "Rod Guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140400/Jigging_Rod_-_Spinning_kvei6l.jpg",
  },
  {
    slug: "overhead-jigging-rod-guide",
    title: "Jigging Rod Guide: Overhead",
    category: "Fishing Rod Guide",
    summary: "Jigging rods built for overhead reels, from slow pitch to deep dropping.",
    tag: "Rod Guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140400/Jigging_Rod_-_Overhead_jauoak.jpg",
  },
  {
    slug: "fly-fishing-rod-guide",
    title: "Fly Fishing Rod Guide",
    category: "Fishing Rod Guide",
    summary: "Rod weights, lengths and actions for fly fishing, and how to match them to line and target.",
    tag: "Rod Guide",
    image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1797140400/Flyfishing_Rod_ydt1m5.jpg",
  },
];

const categories = Array.from(new Set(resources.map((r) => r.category)));

/** The brand guides outgrew a grid, so these categories scroll sideways on their own (the reader can scroll them too). */
const AUTO_SCROLL_CATEGORIES = new Set([
  "Brand Spinning Reel Guide",
  "Brand Overhead Reel Guide",
  "Brand Baitcasting Reel Guide",
]);
const categoryHeading = "text-xl md:text-2xl font-black uppercase tracking-tight text-abyss";

interface GettingStartedEntry {
  slug: string;
  title: string;
  summary: string;
  meta: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  href?: string;
}

const gettingStarted: GettingStartedEntry[] = [
  {
    slug: "knot-tying-101",
    title: "Knot Tying 101",
    summary: "Palomar, improved clinch, and braid-to-leader knots you'll actually tie on the water.",
    meta: "Coming Soon",
    icon: Spline,
    iconBg: "#1212120D",
    iconColor: "#12121259",
  },
  {
    slug: "rod-and-reel-sizing",
    title: "Rod & Reel Sizing",
    summary: "Spinning, baitcasting, overhead, and electric — sizing your first setup starts below.",
    meta: "Scroll to Guides",
    icon: Ruler,
    iconBg: "#121212",
    iconColor: "#FFFFFF",
    href: "#fishing-reel-guide",
  },
  {
    slug: "casting-fundamentals",
    title: "Casting Fundamentals",
    summary: "Overhead casting, roll casts, and distance control mechanics.",
    meta: "Coming Soon",
    icon: Hand,
    iconBg: "#1212120D",
    iconColor: "#12121259",
  },
  {
    slug: "live-bait-rigging",
    title: "Live Bait Rigging",
    summary: "Drop-shot, Carolina rig, slip bobber, and bottom rig setups.",
    meta: "Coming Soon",
    icon: Fish,
    iconBg: "#1212120D",
    iconColor: "#12121259",
  },
  {
    slug: "malaysia-fishing-licenses",
    title: "Fishing Licenses in Malaysia",
    summary: "No license, no bag limit, no closed season — the regulatory landscape as it stands.",
    meta: "Field Report",
    icon: IdCard,
    iconBg: "#121212",
    iconColor: "#FFFFFF",
    href: "/blog/malaysia-recreational-fishing-license-gap",
  },
  {
    slug: "catch-and-release-protocol",
    title: "Catch & Release Protocol",
    summary: "Proper fish handling, revival techniques, and de-hooking ethics.",
    meta: "Coming Soon",
    icon: Heart,
    iconBg: "#1212120D",
    iconColor: "#12121259",
  },
];

const HERO_IMAGE =
  "https://res.cloudinary.com/dub3h3elq/image/upload/v1788590836/Fishyology_Master_Resources_Cover_02_xb3gum.jpg";

/** One resource card: a link when the guide is written, otherwise a coming-soon card. */
function ResourceCard({ r, compact = false }: { r: ResourceEntry; compact?: boolean }) {
  const inner = (
    <>
      <div className="relative aspect-[4/3] bg-abyss flex items-center justify-center overflow-hidden">
        {r.image ? (
          <img
            {...cloudinaryImage(r.image, { sizes: compact ? "(max-width: 640px) 70vw, (max-width: 1024px) 33vw, 20vw" : "(max-width: 768px) 100vw, 33vw", quality: "auto:best" })}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <>
            <div className="absolute top-0 right-0 w-40 h-40 bg-tuna/20 rounded-full blur-[60px] -translate-y-1/3 translate-x-1/4" />
            <Wrench aria-hidden="true" className="w-12 h-12 text-[#FFFFFF]/70 relative z-10" strokeWidth={1.5} />
          </>
        )}
      </div>
      <div className={`flex flex-col flex-1 ${compact ? "p-5" : "p-6"}`}>
        {/* The brand row's cards skip the tag: the logo and title already name the brand. */}
        {!compact && (
          <span className="inline-block self-start bg-abyss/5 text-abyss/80 text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md mb-3">
            {r.tag}
          </span>
        )}
        <h3 className={`${compact ? "text-lg" : "text-xl"} font-serif font-bold text-abyss leading-tight ${r.href ? "group-hover:underline underline-offset-4" : ""} mb-2`}>
          {r.title}
        </h3>
        <p className="text-sm text-abyss/60 leading-relaxed line-clamp-3 flex-1">{r.summary}</p>
        {r.href ? (
          // Looks like a button; the whole card is the link, so it can't be a real <button> inside it.
          <span
            className={`mt-4 flex w-full items-center justify-center rounded-full bg-tuna-on-light font-bold uppercase tracking-widest text-[#FFFFFF] shadow-sm transition-colors group-hover:bg-abyss ${
              compact ? "px-4 py-2 text-[10px]" : "px-5 py-2.5 text-xs"
            }`}
          >
            Read the guide
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-abyss/60 mt-4">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-abyss/40 motion-safe:animate-pulse"></span>
            Coming Soon
          </span>
        )}
      </div>
    </>
  );
  return r.href ? (
    <Link
      key={r.slug}
      href={r.href}
      className="group flex flex-col bg-white border border-abyss/10 rounded-xl shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]"
    >
      {inner}
    </Link>
  ) : (
    <div key={r.slug} className="flex flex-col bg-white border border-abyss/10 rounded-xl shadow-sm overflow-hidden">
      {inner}
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] selection:bg-tuna selection:text-white">
      {/* HERO */}
      <section className="relative h-[100dvh] min-h-[600px] w-full bg-abyss overflow-hidden">
        <img
          {...cloudinaryImage(HERO_IMAGE, { sizes: "100vw", widths: HERO_WIDTHS, quality: "auto:best" })}
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-abyss/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
        <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.03] mix-blend-overlay">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>

        <div className="absolute bottom-24 md:bottom-32 left-0 w-full px-6 md:px-16 max-w-7xl mx-auto flex flex-col items-start">
          <span className="text-[#FFFFFF]/85 font-bold tracking-widest uppercase mb-4 text-sm md:text-base drop-shadow-md">
            Field Reference
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] font-extrabold text-[#FFFFFF] tracking-tight uppercase mb-5 drop-shadow-2xl max-w-5xl text-balance">
            Resources
          </h1>
          <p className="text-lg md:text-2xl text-[#FFFFFF]/90 max-w-3xl font-medium mb-10 leading-relaxed drop-shadow-md">
            Gear guides and field reference built from real Malaysian fishing conditions — starting with tackle,
            with more angles on the way.
          </p>
          <Link
            href="#fishing-reel-guide"
            className="btn-primary group relative inline-flex items-center gap-3 px-8 py-4 rounded-[1.5rem] font-bold text-lg hover:scale-[1.03] shadow-2xl"
          >
            <span className="relative z-10">Explore the Guides</span>
            <ArrowRight aria-hidden="true" className="w-5 h-5 relative z-10 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-16 pt-14 md:pt-16 pb-16 md:pb-20">

        {/* GETTING STARTED — beginner icon/box grid */}
        <div className="mb-14 scroll-mt-32" id="getting-started">
          <div className="mb-6 md:mb-8">
            <span className="text-abyss/70 font-bold tracking-widest uppercase mb-3 block text-sm">
              Getting Started
            </span>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-abyss mb-4">
              New to Angling? Start Here.
            </h2>
            <p className="text-abyss/60 max-w-xl text-sm md:text-base font-medium leading-relaxed">
              Field-tested fundamentals before you hit the water — zero fluff, just the basics.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {gettingStarted.map((item) => {
              const cardClassName = `group bg-white border border-abyss/10 rounded-xl p-6 flex items-start gap-4 ${
                item.href ? `shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]` : "shadow-sm"
              }`;

              const cardInner = (
                <>
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: item.iconBg }}
                  >
                    <item.icon aria-hidden="true" className="w-6 h-6" style={{ color: item.iconColor }} />
                  </div>
                  <div>
                    <h3
                      className={`font-serif italic text-lg text-abyss font-bold ${
                        item.href ? "group-hover:underline underline-offset-4" : ""
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="text-sm text-abyss/60 mt-1 leading-relaxed">{item.summary}</p>
                    {item.href ? (
                      <span className="text-xs font-bold uppercase tracking-widest text-tuna-on-light mt-2 inline-block">
                        {item.meta}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-abyss/60 mt-2">
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-abyss/40 motion-safe:animate-pulse"></span>
                        {item.meta}
                      </span>
                    )}
                  </div>
                </>
              );

              if (!item.href) {
                return (
                  <div key={item.slug} className={cardClassName}>
                    {cardInner}
                  </div>
                );
              }

              return (
                <Link key={item.slug} href={item.href} className={cardClassName}>
                  {cardInner}
                </Link>
              );
            })}
          </div>
        </div>

        {categories.map((category) => (
          <div
            key={category}
            id={category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}
            className="mb-12 last:mb-0 scroll-mt-32"
          >
            {AUTO_SCROLL_CATEGORIES.has(category) ? (
              <AutoScrollRow
                label={category}
                heading={<h2 className={categoryHeading}>{category}</h2>}
                items={resources.filter((r) => r.category === category).map((r) => <ResourceCard key={r.slug} r={r} compact />)}
              />
            ) : (
              <>
                <h2 className={`${categoryHeading} mb-6`}>{category}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {resources
                    .filter((r) => r.category === category)
                    .map((r) => (
                      <ResourceCard key={r.slug} r={r} />
                    ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
