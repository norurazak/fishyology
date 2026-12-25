import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Post } from "@/lib/mdx";
import { cloudinaryImage } from "@/lib/cloudinary";
import { GAME_LOGO, GAME_LOGO_WIDTHS } from "@/lib/game-logo";
import VideoCarousel, { type FeaturedVideo } from "./VideoCarousel";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1582236371719-216960d70b77?auto=format&fit=crop&q=80&w=1200";

/* Videos from the @FishyologyTV channel, shown in order in the showcase's
   swipeable video tile. Add one by pasting its YouTube id (the part after
   youtu.be/ or v= in the URL) and its title. */
const FEATURED_VIDEOS: FeaturedVideo[] = [
  { id: "bAsURlbHmak", title: "Chasing Pacific Sailfish | Tioman Island Fishing Expedition 2026" },
  { id: "do6SLGq2d5A", title: "Kolam Pancing Dinosaur | Gasak Chao Phraya di Kuala Kangsar" },
];

/* Shared keyboard focus ring for the tile links. The ring sits outside the box
   so the tiles' overflow-hidden never clips it. */
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]";

/* Same hover as the Follow The Journey cards: a 4px lift and a deeper shadow,
   with the lift only under no reduced-motion preference. */
const TILE = `group relative overflow-hidden rounded-3xl shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1 ${FOCUS_RING}`;

const ZOOM = "absolute inset-0 w-full h-full object-cover";

/* Every tile's headline is the link's own text, so the photos are decorative:
   an alt that repeated the title would be read out twice. */

/** Photo tile with the text laid over a dark gradient. */
function PhotoTile({
  href,
  image,
  eyebrow,
  title,
  summary,
  byline,
  sizes,
  large = false,
  className = "",
}: {
  href: string;
  image?: string;
  eyebrow: string;
  title: string;
  summary?: string;
  byline?: string;
  sizes: string;
  large?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`${TILE} flex items-end bg-abyss ${className}`}>
      <img {...cloudinaryImage(image || FALLBACK_IMAGE, { sizes })} alt="" loading="lazy" className={ZOOM} />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/40 to-transparent" />
      <span
        aria-hidden="true"
        className={`absolute flex items-center justify-center rounded-full bg-[#FFFFFF] text-abyss shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-45 ${
          large ? "top-5 right-5 md:top-6 md:right-6 h-11 w-11" : "top-4 right-4 h-10 w-10"
        }`}
      >
        <ArrowUpRight className="w-5 h-5" />
      </span>
      <div className={`relative z-10 ${large ? "p-8 md:p-10" : "p-6"}`}>
        <span className="block text-[#FFFFFF]/85 text-xs font-bold uppercase tracking-widest mb-3">{eyebrow}</span>
        <h3
          className={`font-serif text-[#FFFFFF] text-balance ${
            large ? "text-3xl md:text-5xl leading-[1.1] mb-3" : "text-xl md:text-2xl leading-snug line-clamp-3"
          }`}
        >
          {title}
        </h3>
        {summary && (
          <p
            className={`text-[#FFFFFF]/80 text-sm leading-relaxed ${
              large ? "md:text-base line-clamp-2 max-w-2xl" : "mt-2 line-clamp-2"
            }`}
          >
            {summary}
          </p>
        )}
        {byline && <p className="mt-4 text-[#FFFFFF]/85 text-xs font-bold uppercase tracking-widest">{byline}</p>}
      </div>
    </Link>
  );
}

/** The game: its logo is the whole tile, so the row is as tall as the logo. */
function GameTile() {
  return (
    <Link
      href="/game"
      className={`group block w-full rounded-3xl motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:-translate-y-1 ${FOCUS_RING}`}
    >
      <img
        {...cloudinaryImage(GAME_LOGO, { sizes: "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw", widths: GAME_LOGO_WIDTHS })}
        alt="Play Jigging Master, the Fishyology fishing game"
        width={1847}
        height={1854}
        loading="lazy"
        className="h-auto w-full motion-safe:transition-[filter] motion-safe:duration-500 group-hover:drop-shadow-xl"
      />
    </Link>
  );
}

/** The call for authors: a dark tile whose Tuna pill is the one accent. On small laptops it is
    cut down so the game logo beside it still sets the height of the row. */
function AuthorCallTile({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/about#pitch-section"
      className={`${TILE} flex flex-col justify-between gap-5 bg-abyss p-6 md:p-7 lg:max-xl:gap-3 lg:max-xl:p-5 ${className}`}
    >
      <div>
        <span className="block text-white text-xs font-bold uppercase tracking-widest mb-3">Write for Fishyology</span>
        <h3 className="font-serif text-2xl md:text-3xl lg:max-xl:text-[1.375rem] leading-[1.1] text-white text-balance">
          Tell your story. Inspire the next cast.
        </h3>
        <p className="mt-3 text-[#FFFFFF]/80 text-sm leading-relaxed lg:max-xl:hidden">
          Have a trip report or strategy worth sharing? We want to publish it in the Fishyology Journal.
        </p>
      </div>
      <span className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-full bg-tuna px-6 text-sm font-bold text-white motion-safe:transition-colors group-hover:bg-tuna-on-light">
        Pitch your story
        <ArrowRight
          aria-hidden="true"
          className="w-4 h-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}

/**
 * What Fishyology is about, not just the newest posts: Noru's latest story as
 * the 2×2 feature, a YouTube embed beside it, and the game and a call for
 * authors sharing the row below the video. On desktop it is 4 columns;
 * tablets use 2 and phones 1.
 */
export default function Showcase({ story }: { story?: Post }) {
  return (
    <section
      aria-labelledby="showcase-heading"
      className="py-12 md:py-14 px-6 md:px-12 max-w-[1600px] mx-auto"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 md:mb-8">
        <div>
          <span className="text-abyss/70 font-bold tracking-widest uppercase mb-3 block text-sm">
            Inside Fishyology
          </span>
          <h2
            id="showcase-heading"
            className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-abyss"
          >
            Start Here
          </h2>
        </div>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[minmax(18rem,auto)_auto] gap-4">
        {story && (
          <li className="md:col-span-2 lg:row-span-2">
            <PhotoTile
              href={`/blog/${story.slug}`}
              image={story.frontmatter.image}
              eyebrow={`Latest story · ${story.frontmatter.date}`}
              title={story.frontmatter.title}
              summary={story.frontmatter.summary}
              byline="By Noru Razak"
              sizes="(max-width: 1024px) 100vw, 50vw"
              large
              className="h-full min-h-[26rem]"
            />
          </li>
        )}
        <li className="md:col-span-2">
          <VideoCarousel videos={FEATURED_VIDEOS} className="w-full aspect-video" />
        </li>
        <li className="flex items-center">
          <GameTile />
        </li>
        <li>
          <AuthorCallTile className="h-full" />
        </li>
      </ul>
    </section>
  );
}
