import { METAL_COLORS, type Level } from "@/lib/game-levels";

const file = (name: string) => `/game/patches/${name}.webp`;

/**
 * A level's sewn patch, `width` px wide. Decorative: the words beside it carry the meaning.
 * The pictures are drawn by scripts/rank-patches, which has to be run again for a new level.
 */
export function RankPatch({ level, ...rest }: { level: Level; width: number; locked?: boolean }) {
  return <Patch name={`${level.n}`} {...rest} />;
}

/** The special patch for landing every species at a star rating, 1 to 5. */
export function StarsPatch({ stars, ...rest }: { stars: number; width: number; locked?: boolean }) {
  return <Patch name={`stars-${stars}`} {...rest} />;
}

function Patch({ name, width, locked = false }: { name: string; width: number; locked?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img
      alt=""
      src={file(`${name}-small`)}
      srcSet={`${file(`${name}-small`)} 180w, ${file(name)} 480w`}
      sizes={`${width}px`}
      width={width}
      height={width * 1.2}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`shrink-0 ${locked ? "opacity-70 brightness-[.55] grayscale" : "drop-shadow-[0_4px_6px_rgba(0,0,0,.45)]"}`}
    />
  );
}

/** The avatar's frame: a sewn ring in the level's metal, with the level number on a plate. */
export function RankFrame({ level, size, children }: { level: Level; size: number; children: React.ReactNode }) {
  const c = METAL_COLORS[level.metal];
  const outer = Math.round(size * 1.27); // the ring's hole is a little smaller than the picture
  return (
    <span className="relative flex shrink-0 items-center justify-center" style={{ width: outer, height: outer }}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img alt="" src={file(`ring-${level.metal}`)} width={outer} height={outer} draggable={false} className="pointer-events-none absolute inset-0 drop-shadow-[0_3px_5px_rgba(0,0,0,.5)]" />
      <span aria-hidden="true" className="fs-num absolute -bottom-[6px] left-1/2 flex h-[24px] min-w-[32px] -translate-x-1/2 items-center justify-center rounded-full border-2 px-1.5 text-[13px] font-bold leading-none text-white" style={{ background: c.field, borderColor: c.border }}>{level.n}</span>
    </span>
  );
}
