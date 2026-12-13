"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import VideoEmbed from "./VideoEmbed";

export type FeaturedVideo = { id: string; title: string };

/**
 * Swipeable row of @FishyologyTV videos for the home page showcase. Each video
 * fills the tile; the row scrolls with touch, trackpad or the arrow buttons and
 * snaps to one video at a time. A video that scrolls out of view stops playing.
 * With a single video it renders just that video, without controls.
 */
export default function VideoCarousel({
  videos,
  className = "",
}: {
  videos: FeaturedVideo[];
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (videos.length <= 1) {
    const v = videos[0];
    return <VideoEmbed videoId={v?.id} title={v?.title ?? "Fishyology on YouTube"} className={className} />;
  }

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + videos.length) % videos.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const arrow =
    "flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF] text-abyss shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuna";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Videos from @FishyologyTV"
      className={`relative ${className}`}
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="hide-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl"
      >
        {videos.map((v, i) => (
          <div
            key={v.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${videos.length}`}
            className="h-full w-full shrink-0 snap-start"
          >
            <VideoEmbed videoId={v.id} title={v.title} active={i === index} className="h-full w-full" />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute top-4 right-4 flex items-center gap-2 md:top-5 md:right-5">
        <span className="rounded-full bg-abyss/70 px-3 py-1.5 text-xs font-bold tabular-nums text-[#FFFFFF] backdrop-blur-sm">
          {index + 1} / {videos.length}
        </span>
        <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous video" className={`pointer-events-auto ${arrow}`}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => goTo(index + 1)} aria-label="Next video" className={`pointer-events-auto ${arrow}`}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
