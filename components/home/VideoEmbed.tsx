"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { cloudinaryImage } from "@/lib/cloudinary";

/**
 * Click-to-play YouTube tile for the home page showcase. It shows a poster and
 * only loads YouTube's player when someone presses play, so the page pays
 * nothing for it until then. The no-cookie domain is used for the same reason.
 *
 * With no video id it renders a placeholder, so the tile can ship before the
 * first video is chosen. Set the id in components/home/Showcase.tsx.
 */
export default function VideoEmbed({
  videoId,
  title,
  poster,
  className = "",
  active = true,
}: {
  videoId?: string;
  title: string;
  /** Backdrop photo for the placeholder, before a video id is set. */
  poster?: string;
  className?: string;
  /** False when a carousel has scrolled this video out of view; stops playback. */
  active?: boolean;
}) {
  const [playing, setPlaying] = useState(false);

  // Stop the player when the carousel scrolls this video out of view. Adjusting
  // state during render, not in an effect, avoids a second render pass.
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (!active) setPlaying(false);
  }
  const frame = `relative overflow-hidden rounded-3xl bg-abyss shadow-sm ${className}`;

  if (!videoId) {
    // A still from the water drifts slowly behind a frosted play button with a
    // ring pulsing out of it. Both motions live in globals.css and only run
    // without a reduced-motion preference.
    return (
      <div role="group" aria-label="Featured video, coming soon" className={`${frame} flex items-end`}>
        {poster && (
          <img
            {...cloudinaryImage(poster, { sizes: "(max-width: 768px) 100vw, 50vw" })}
            alt=""
            loading="lazy"
            className="placeholder-drift absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/45 to-abyss/10" />

        <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-3 py-1.5 text-xs font-bold text-abyss shadow-md">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-tuna" />
          Coming soon
        </span>

        <span aria-hidden="true" className="absolute left-1/2 top-[42%] h-16 w-16 -translate-x-1/2 -translate-y-1/2">
          <span className="play-ring absolute inset-0 rounded-full border-2 border-[#FFFFFF]/70" />
          <span className="play-ring play-ring-delayed absolute inset-0 rounded-full border-2 border-[#FFFFFF]/70" />
          <span className="relative flex h-full w-full items-center justify-center rounded-full bg-[#FFFFFF]/20 text-[#FFFFFF] ring-1 ring-[#FFFFFF]/50 backdrop-blur-md">
            <Play className="ml-0.5 h-7 w-7" fill="currentColor" />
          </span>
        </span>

        <div className="relative z-10 p-6">
          <span className="block text-[#FFFFFF]/85 text-xs font-bold uppercase tracking-widest mb-2">
            Featured video
          </span>
          <p className="font-serif text-xl md:text-2xl leading-snug text-[#FFFFFF]">{title}</p>
          <p className="mt-1 text-[#FFFFFF]/80 text-sm">@FishyologyTV</p>
        </div>
      </div>
    );
  }

  if (playing) {
    return (
      <div className={`${frame} bg-black`}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&color=white`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  // The channel's thumbnails are designed title cards with their own text, so
  // the tile shows the thumbnail whole and keeps its own controls small, in
  // the bottom-right corner, instead of laying a second title over it. The
  // title still reaches screen readers through the button's label.
  return (
    <div className={`${frame} hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1`}>
      <img
        src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
        onError={(e) => {
          // Not every video has a full-resolution thumbnail; fall back once.
          const img = e.currentTarget;
          const fallback = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
          if (img.src !== fallback) img.src = fallback;
        }}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play video: ${title}`}
        className="group absolute inset-0 flex items-end justify-end p-4 md:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFFFFF]"
      >
        <span
          aria-hidden="true"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#FFFFFF] py-2 pl-2 pr-4 text-abyss shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tuna text-[#FFFFFF]">
            <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
          </span>
          <span className="text-xs font-bold uppercase tracking-widest">Watch · @FishyologyTV</span>
        </span>
      </button>
    </div>
  );
}
