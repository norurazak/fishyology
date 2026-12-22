// Numbered section heading in the master guides' style: a red index, a heavy uppercase title and an optional lead.
// The overhead master guide has the same markup inline; the electric guide's sections use this one.
export default function MasterSectionHead({
  index,
  title,
  children,
  tight,
}: {
  index: string;
  title: string;
  children?: React.ReactNode;
  /** Drop the space under the lead, for a section whose content brings its own. */
  tight?: boolean;
}) {
  return (
    <>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-tuna-on-light text-sm font-bold">{index}</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">{title}</h2>
      </div>
      {children && (
        <p className={`text-abyss/60 text-base md:text-lg font-medium max-w-3xl mt-2 ${tight ? "" : "mb-8"}`}>
          {children}
        </p>
      )}
    </>
  );
}
