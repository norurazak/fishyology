import CompareLogoRow from "@/components/CompareLogoRow";
import { BRANDS, BRAND_COLORS } from "@/lib/electricGuideData";

// Intro laid out like the master guides' intro, followed by the "Compared in this guide" logo row.
export default function ElectricGuideIntro() {
  return (
    <>
      <section className="max-w-3xl mx-auto px-6 md:px-0 mt-20">
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss text-center">
          Electric Reels &amp; Their Applications
        </h2>
        <div className="mt-6 space-y-5 font-serif text-lg md:text-xl text-abyss/70 leading-relaxed">
          <p>
            Electric reels are mechanical devices that use a motor and rechargeable battery to retrieve fishing
            line automatically, reducing the physical effort required during deep water fishing. They are commonly
            used for deep dropping and jigging in waters that are too deep or too demanding to fish comfortably by
            hand. An electric reel is normally mounted on top of the rod and consists of a motor unit, a spool, a
            drag system, and a control panel or lever for adjusting retrieval speed.
          </p>
          <p>
            The motor drives the spool to wind in line at a controlled speed, allowing anglers to work heavy jigs
            or baits at depth without exhausting their arms. The drag system still manages the resistance needed to
            fight a fish once it is hooked, working alongside the motor to bring it safely to the surface. Some
            electric reels also include programmable settings that repeat a jigging motion automatically. Electric
            reels are widely used for extended deep sea sessions where manual reels would quickly tire out even
            experienced anglers.
          </p>
        </div>
      </section>

      {/* Compared in this guide: the brands' logos, for show only (each has its own tab further down). */}
      <CompareLogoRow
        logos={BRANDS.map((b) => ({ key: b.id, name: b.name, path: b.logo?.path, color: BRAND_COLORS[b.id] }))}
      />
    </>
  );
}
