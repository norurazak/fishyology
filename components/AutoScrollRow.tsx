"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

/** Pixels per second the row drifts at. */
const SPEED = 28;
/** How long the row waits after the reader's last touch, scroll or click before it drifts again. */
const IDLE_MS = 3000;

/** One loop: the distance from the first card to its copy, which includes the gap between the two copies. */
function loopWidth(el: HTMLElement): number {
  const half = el.children.length / 2;
  const a = el.children[0] as HTMLElement | undefined;
  const b = el.children[half] as HTMLElement | undefined;
  return a && b ? b.offsetLeft - a.offsetLeft : el.scrollWidth / 2;
}

/**
 * A row of cards that drifts sideways on its own and loops, and that the reader can scroll themselves at any time
 * (touch, trackpad, mouse wheel with shift, the arrow buttons or the keyboard). Any of those pauses the drift, which
 * picks up again from wherever they left it a few seconds later. Hovering or focusing a card holds it still. The
 * pause button stops it for good, and with reduced motion turned on it never moves by itself.
 *
 * The loop is seamless because the cards are rendered twice; the second copy is hidden from assistive technology
 * and can't be tabbed into.
 */
export default function AutoScrollRow({
  heading,
  label,
  items,
  slideClassName,
}: {
  heading: ReactNode;
  /** Accessible name for the row, e.g. "Brand spinning reel guides". */
  label: string;
  items: ReactNode[];
  /** Width of each card, to override the default (about 1.5 per row on phones, 3 on tablets, 5 on desktop). */
  slideClassName?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Mutable state the animation loop reads every frame, kept out of React renders.
  const s = useRef({
    pos: 0,
    hover: false,
    focus: false,
    pointer: false,
    visible: true,
    lastUser: 0,
    paused: false,
    reduced: false,
  });
  useEffect(() => {
    s.current.paused = paused;
    s.current.reduced = reduced;
  }, [paused, reduced]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;

    const period = () => loopWidth(el);

    const io = new IntersectionObserver(
      ([e]) => (s.current.visible = e.isIntersecting),
    );
    io.observe(el);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const st = s.current;
      const idle = now - st.lastUser > IDLE_MS;
      if (
        !st.paused &&
        !st.reduced &&
        st.visible &&
        idle &&
        !st.hover &&
        !st.focus &&
        !st.pointer &&
        el.scrollWidth > el.clientWidth
      ) {
        const p = period();
        st.pos += SPEED * dt;
        if (st.pos >= p) st.pos -= p;
        el.scrollLeft = st.pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // A scroll the loop didn't make is the reader's: hold the drift, and wrap at the ends so the row keeps looping.
    const onScroll = () => {
      const st = s.current;
      if (Math.abs(el.scrollLeft - st.pos) < 2) return;
      st.lastUser = performance.now();
      const p = period();
      if (!st.pointer) {
        if (el.scrollLeft >= p) el.scrollLeft -= p;
        else if (el.scrollLeft <= 0) el.scrollLeft += p;
      }
      st.pos = el.scrollLeft;
    };
    const touch = () => (s.current.lastUser = performance.now());
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", touch, { passive: true });
    el.addEventListener("touchstart", touch, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", touch);
      el.removeEventListener("touchstart", touch);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    s.current.lastUser = performance.now();
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const w = (card?.offsetWidth ?? el.clientWidth) + gap;
    const p = loopWidth(el);
    // At the start, jump to the matching spot in the second copy so "previous" can keep going left.
    if (dir < 0 && el.scrollLeft < w) {
      el.scrollLeft += p;
      s.current.pos = el.scrollLeft;
    }
    el.scrollBy({ left: dir * w, behavior: reduced ? "auto" : "smooth" });
  };

  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full border border-abyss/15 bg-white text-abyss shadow-sm transition-colors hover:bg-abyss hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-2";
  const slide = `flex shrink-0 [&>*]:w-full ${slideClassName ?? "w-[65%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-5rem)/5)]"}`;

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="flex items-end justify-between gap-4 mb-6">
        {heading}
        <div className="flex shrink-0 items-center gap-2">
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume scrolling" : "Pause scrolling"}
              aria-pressed={paused}
              className={btn}
            >
              {paused ? (
                <Play aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Pause aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous guides"
            className={btn}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next guides"
            className={btn}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        onPointerEnter={(e) =>
          e.pointerType === "mouse" && (s.current.hover = true)
        }
        onPointerLeave={() => (s.current.hover = false)}
        onPointerDown={() => (s.current.pointer = true)}
        onPointerUp={() => (
          (s.current.pointer = false),
          (s.current.lastUser = performance.now())
        )}
        onPointerCancel={() => (
          (s.current.pointer = false),
          (s.current.lastUser = performance.now())
        )}
        onFocus={() => (s.current.focus = true)}
        onBlur={(e) =>
          !e.currentTarget.contains(e.relatedTarget as Node) &&
          (s.current.focus = false)
        }
        className="hide-scrollbar flex gap-5 overflow-x-auto overscroll-x-contain -my-4 py-4 -mx-2 px-2"
      >
        {items.map((item, i) => (
          <div key={i} className={slide}>
            {item}
          </div>
        ))}
        {items.map((item, i) => (
          <div key={`clone-${i}`} className={slide} aria-hidden="true" inert>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
