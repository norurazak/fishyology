import { LOGO_SIZES, logoUrl } from "@/lib/brandLogos";

export interface CompareLogo {
  key: string;
  name: string;
  /** Transparent logo path in Cloudinary (see lib/brandLogos.ts); without one the name is set as text. */
  path?: string;
  /** Colour for the text fallback. */
  color?: string;
}

// "Compared in this guide": the brands' logos in one centred row, for show only. Used on every master guide.
export default function CompareLogoRow({ logos }: { logos: CompareLogo[] }) {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-16" aria-label={`The ${logos.length} brands in this guide`}>
      <div className="mt-14 pt-10 border-t border-abyss/10">
        <p className="text-center text-[10px] font-black uppercase tracking-widest text-abyss/40 mb-7">
          Compared in this guide
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((b) => {
            // A mostly white logo is swapped for its black-outline version, which shows on the white page.
            const path = b.path ? (LOGO_SIZES[b.path]?.onWhite ?? b.path) : undefined;
            const size = path ? LOGO_SIZES[path] : undefined;
            const ratio = size ? size.width / size.height : 0;
            return (
              <div key={b.key} className="h-11 md:h-14 flex items-center justify-center">
                {path && size ? (
                  // Wide wordmarks are set shorter than near-square badges so they read at a similar size.
                  <img
                    src={logoUrl(path, 120)}
                    alt={`${b.name} logo`}
                    width={size.width}
                    height={size.height}
                    loading="lazy"
                    className={`w-auto opacity-70 hover:opacity-100 transition-opacity duration-300 ${
                      ratio > 4 ? "h-5 md:h-6" : ratio < 2 ? "h-11 md:h-14" : "h-9 md:h-11"
                    }`}
                  />
                ) : (
                  <span
                    style={{ color: b.color ?? "#121212" }}
                    className="font-serif text-xl md:text-2xl font-bold opacity-50 hover:opacity-100 transition-opacity duration-300"
                  >
                    {b.name}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
