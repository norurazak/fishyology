/** A "NEW 2026" / "NEW 2027" box label for series and models released in 2026 or later. */
export default function NewYearBadge({ year, size = "md", title }: { year: number; size?: "sm" | "md"; title?: string }) {
  const sizing = size === "sm" ? "px-1 py-px text-[9px]" : "px-1.5 py-0.5 text-[10px]";
  return (
    <span
      title={title}
      className={`inline-block rounded border border-tuna-on-light bg-tuna-on-light text-white font-mono font-bold uppercase whitespace-nowrap align-middle leading-tight ${sizing}`}
    >
      New {year}
    </span>
  );
}
