import {
  Activity,
  Anchor,
  ArrowDown,
  ArrowRight,
  Ban,
  Camera,
  CircleCheck,
  CircleHelp,
  CircleX,
  Droplets,
  Eye,
  Fish,
  Gauge,
  Hand,
  Kayak,
  Megaphone,
  RefreshCw,
  Ruler,
  Scissors,
  Search,
  Ship,
  Sun,
  Timer,
  Trees,
  Waves,
  Wrench,
  type LucideIcon,
} from "lucide-react";

// Visual blocks for the Catch & Release Protocol page. Content lives here rather than in
// the MDX because each block is a layout, not a paragraph; the MDX keeps the prose around them.

const INK = "#1D242B";
const BLUE = "#0077C0";
const GREEN = "#408A71";

function IconBadge({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: "blue" | "green" | "ink" | "red" }) {
  const styles = {
    blue: "bg-[#C7EEFF] text-[#0077C0]",
    green: "bg-[#408A71]/12 text-[#408A71]",
    ink: "bg-[#1D242B] text-white",
    red: "bg-[#B4232A]/10 text-[#B4232A]",
  }[tone];
  return (
    <span className={`inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0 ${styles}`}>
      <Icon className="w-5 h-5" strokeWidth={1.9} />
    </span>
  );
}

const card = "bg-white border border-[#1D242B]/10 rounded-2xl";

// ---------------------------------------------------------------------------
// The Fishyology Five
// ---------------------------------------------------------------------------

export function FishyologyFive() {
  const rules: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Droplets, title: "Water first", text: "The fish stays in the water. It comes out for a reason, briefly, and goes straight back." },
    { icon: Wrench, title: "Tools before hands", text: "Pliers, a dehooker or a lip grip in the water do the work. Hands are the fallback." },
    { icon: Timer, title: "Finish the fight", text: "Tackle heavy enough to land the fish while it still has reserves left." },
    { icon: Camera, title: "One photo, camera ready", text: "Nobody lifts a fish until the shot is framed. One clean frame, then back." },
    { icon: Waves, title: "It leaves on its own", text: "Released means it swims off under its own power. Not when you open your hands." },
  ];
  return (
    <ol className="not-prose mt-12 bg-[#1D242B] rounded-2xl grid grid-cols-1 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-white/10 overflow-hidden">
      {rules.map((r, i) => (
        <li key={r.title} className="flex lg:flex-col items-center lg:items-start gap-5 lg:gap-4 px-5 md:px-8 lg:px-6 py-5 lg:py-8">
          <span className="text-4xl md:text-5xl font-black text-white/15 tabular-nums w-8 md:w-10 shrink-0" aria-hidden="true">
            {i + 1}
          </span>
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 shrink-0">
            <r.icon className="w-6 h-6 text-[#C7EEFF]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="font-black uppercase tracking-tight text-lg md:text-xl text-white leading-tight">{r.title}</p>
            <p className="text-sm text-white/65 leading-relaxed mt-1">{r.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Gear
// ---------------------------------------------------------------------------

export function GearGrid() {
  const gear: { icon: LucideIcon; name: string; standard: string; why: string; avoid?: boolean }[] = [
    { icon: Fish, name: "Hooks", standard: "Single and barbless, or barbs crushed flat. Singles in place of trebles on lures.", why: "Comes out fast and leaves a clean hole." },
    { icon: RefreshCw, name: "Bait rigs", standard: "Circle hooks on live and cut bait. Let the fish load the rod; don't strike.", why: "Designed to catch the corner of the jaw, not the gut." },
    { icon: Activity, name: "Line and leader", standard: "As heavy as the fish and the water allow.", why: "A short fight is the kindest thing you can give a fish." },
    { icon: Waves, name: "Net", standard: "Rubber or knotless mesh, wide and shallow.", why: "Knotted nylon strips slime and splits fins." },
    { icon: Scissors, name: "Pliers and cutter", standard: "Long-nosed pliers or a dehooker, plus a line cutter, on a lanyard.", why: "If you have to look for them, the fish is already in trouble." },
    { icon: ArrowDown, name: "Descender", standard: "A descending device or weighted release clip when fishing deeper than about 30 ft.", why: "Sends a bloated reef fish back to the pressure it needs." },
    { icon: Camera, name: "Camera", standard: "Phone on a lanyard or in a dry pouch, unlocked and ready.", why: "So the photo takes seconds, not minutes." },
    { icon: Ban, name: "Gaff", standard: "Never on a fish that's going back.", why: "A gaff is a decision to keep the fish.", avoid: true },
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {gear.map((g) => (
        <div key={g.name} className={`${card} p-5 flex flex-col gap-4 ${g.avoid ? "border-[#B4232A]/25 bg-[#B4232A]/[0.03]" : ""}`}>
          <IconBadge icon={g.icon} tone={g.avoid ? "red" : "blue"} />
          <div className="min-w-0">
            <p className="font-black text-[#1D242B] tracking-tight">{g.name}</p>
            <p className="text-sm text-[#1D242B]/80 leading-relaxed mt-1">{g.standard}</p>
            <p className="text-xs text-[#1D242B]/50 leading-relaxed mt-2">{g.why}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Where the release happens
// ---------------------------------------------------------------------------

export function ReleaseSetups() {
  const setups: { icon: LucideIcon; where: string; plan: string }[] = [
    { icon: Trees, where: "From the bank", plan: "A low, stable edge where you can lead the fish into the shallows." },
    { icon: Ship, where: "From a boat", plan: "Agree who's on the net, who's on the pliers and who's on the camera." },
    { icon: Kayak, where: "From a kayak", plan: "The fish stays alongside in the water, never in your lap." },
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-3 gap-4">
      {setups.map((s) => (
        <div key={s.where} className={`${card} p-5`}>
          <IconBadge icon={s.icon} tone="green" />
          <p className="font-black text-[#1D242B] tracking-tight mt-4">{s.where}</p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{s.plan}</p>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The fight: land vs tire
// ---------------------------------------------------------------------------

export function FightCompare() {
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-2xl p-6 bg-[#408A71]/10 border border-[#408A71]/25">
        <div className="flex items-center gap-2 text-[#408A71] text-[11px] font-black uppercase tracking-widest mb-3">
          <CircleCheck className="w-4 h-4" /> Fight to land
        </div>
        <p className="font-black text-[#1D242B] text-lg tracking-tight mb-4">Pressure early, pressure throughout</p>
        <FightBar fill={38} color={GREEN} label="Short fight" />
        <p className="text-sm text-[#1D242B]/70 leading-relaxed mt-4">
          The fish comes in with reserves left, recovers faster and swims off strongly.
        </p>
      </div>
      <div className="rounded-2xl p-6 bg-[#B4232A]/[0.05] border border-[#B4232A]/20">
        <div className="flex items-center gap-2 text-[#B4232A] text-[11px] font-black uppercase tracking-widest mb-3">
          <CircleX className="w-4 h-4" /> Fight to tire
        </div>
        <p className="font-black text-[#1D242B] text-lg tracking-tight mb-4">Light gear, long fight, fish rolls over</p>
        <FightBar fill={100} color="#B4232A" label="Long fight" />
        <p className="text-sm text-[#1D242B]/70 leading-relaxed mt-4">
          It makes a better story and a worse release. The fish has spent what it needed to recover.
        </p>
      </div>
    </div>
  );
}

function FightBar({ fill, color, label }: { fill: number; color: string; label: string }) {
  return (
    <div>
      <div className="h-2.5 rounded-full bg-[#1D242B]/10 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${fill}%`, backgroundColor: color }} />
      </div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-[#1D242B]/45 mt-2">{label}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Landing: do and don't
// ---------------------------------------------------------------------------

export function LandingDoDont() {
  const dos = [
    "Net it in the water, or lead it into the shallows",
    "Support its weight along the body",
    "If it must come aboard, onto a wet mat or towel",
  ];
  const donts = [
    "Swinging it aboard on the line",
    "Dragging it over rocks, sand or the deck",
    "Lifting by the tail or hanging it by the jaw",
    "Laying it on a sun-baked deck",
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className={`${card} p-6`}>
        <p className="text-[11px] font-black uppercase tracking-widest text-[#408A71] mb-4">Do</p>
        <ul className="space-y-3">
          {dos.map((d) => (
            <li key={d} className="flex gap-3 text-[#1D242B]/80 text-sm leading-relaxed">
              <CircleCheck className="w-5 h-5 text-[#408A71] shrink-0" /> {d}
            </li>
          ))}
        </ul>
      </div>
      <div className={`${card} p-6`}>
        <p className="text-[11px] font-black uppercase tracking-widest text-[#B4232A] mb-4">Never</p>
        <ul className="space-y-3">
          {donts.map((d) => (
            <li key={d} className="flex gap-3 text-[#1D242B]/80 text-sm leading-relaxed">
              <CircleX className="w-5 h-5 text-[#B4232A] shrink-0" /> {d}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Unhooking decision
// ---------------------------------------------------------------------------

export function HookDecision() {
  return (
    <div className="not-prose my-10">
      <div className="mx-auto w-fit bg-[#1D242B] text-white rounded-full px-5 py-2.5 text-sm font-black uppercase tracking-widest">
        Where&apos;s the hook?
      </div>
      <div className="mx-auto h-6 w-px bg-[#1D242B]/20" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`${card} p-5 border-t-4 border-t-[#408A71]`}>
          <p className="text-[11px] font-black uppercase tracking-widest text-[#1D242B]/45">Lip or jaw</p>
          <p className="font-black text-[#1D242B] tracking-tight mt-1 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#408A71]" /> Pliers, in the water
          </p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-2">
            Most of the time you shouldn&apos;t need to touch the fish at all.
          </p>
          <div className="mt-4 pt-4 border-t border-[#1D242B]/10 text-sm text-[#1D242B]/65 leading-relaxed flex gap-2">
            <ArrowRight className="w-4 h-4 mt-0.5 shrink-0 text-[#1D242B]/40" />
            Not coming out cleanly after a try or two? Stop and cut.
          </div>
        </div>
        <div className={`${card} p-5 border-t-4 border-t-[#0077C0]`}>
          <p className="text-[11px] font-black uppercase tracking-widest text-[#1D242B]/45">Throat, gut or gills</p>
          <p className="font-black text-[#1D242B] tracking-tight mt-1 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#0077C0]" /> Cut the line, leave the hook
          </p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-2">
            Cut as close to the hook as you can. A fish can live with a hook it eventually sheds. It can&apos;t survive you
            digging one out of its gills.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Handling
// ---------------------------------------------------------------------------

export function HandlingRules() {
  const rules: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Droplets, title: "Wet hands first", text: "Dry hands strip the slime coat that protects against infection." },
    { icon: Hand, title: "Support, don't squeeze", text: "One hand under the belly, one near the tail. A hard grip can damage organs." },
    { icon: Eye, title: "Clear of gills and eyes", text: "Never hold a fish by the gill plate." },
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-3 gap-4">
      {rules.map((r) => (
        <div key={r.title} className={`${card} p-5`}>
          <IconBadge icon={r.icon} />
          <p className="font-black text-[#1D242B] tracking-tight mt-4">{r.title}</p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{r.text}</p>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Air exposure: three limits on one 60-second scale
// ---------------------------------------------------------------------------

export function AirClock() {
  const rows: { who: string; seconds: number; label: string; note: string; color: string }[] = [
    { who: "NOAA Fisheries", seconds: 60, label: "60 sec", note: "Treated as the outside limit", color: INK },
    { who: "Fishyology", seconds: 10, label: "Under 10 sec", note: "One photo, camera already framed", color: BLUE },
    { who: "After a long fight or in midday heat", seconds: 0, label: "0 sec", note: "Photographed in the water only", color: GREEN },
  ];
  return (
    <figure className={`not-prose my-12 ${card} p-5 md:p-8`}>
      <p className="text-[11px] font-black uppercase tracking-widest text-[#408A71] mb-1">Time out of water</p>
      <p className="text-lg md:text-xl font-black text-[#1D242B] tracking-tight mb-8">Our limit is a sixth of NOAA&apos;s</p>
      <div className="space-y-6">
        {rows.map((r) => (
          <div key={r.who} className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)] gap-2 sm:gap-6 items-center">
            <div>
              <p className="font-black text-sm text-[#1D242B]">{r.who}</p>
              <p className="text-xs text-[#1D242B]/50">{r.note}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-6 rounded-r-[4px] bg-[#1D242B]/[0.04] relative">
                {r.seconds > 0 ? (
                  <div className="absolute inset-y-0 left-0 rounded-r-[4px]" style={{ width: `${(r.seconds / 60) * 100}%`, backgroundColor: r.color }} />
                ) : (
                  <div className="absolute inset-y-0 left-0 flex items-center pl-2">
                    <Droplets className="w-4 h-4" style={{ color: r.color }} />
                  </div>
                )}
              </div>
              <span className="w-24 shrink-0 text-sm font-black text-[#1D242B] tabular-nums">{r.label}</span>
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-6 text-xs text-[#1D242B]/50 leading-relaxed">
        Our ten-second limit is a house rule, not a measured threshold. Nobody has measured safe air time for the species we catch.
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Photo modes
// ---------------------------------------------------------------------------

export function PhotoModes() {
  const modes: { title: string; verdict: string; text: string; tone: "good" | "ok" | "bad" }[] = [
    { title: "In the water", verdict: "Default", text: "Half-submerged in the net, or held upright just under the surface. Usually the better photo anyway.", tone: "good" },
    { title: "Low lift", verdict: "Only when ready", text: "Just clear of the water, whole body supported, straight back in. One person on the fish, one on the camera.", tone: "ok" },
    { title: "Arms-out trophy hold", verdict: "Not on our pages", text: "High, held away from the body, often by the jaw. Long air time, poor support.", tone: "bad" },
  ];
  const tones = {
    good: { border: "border-t-[#408A71]", text: "text-[#408A71]", Icon: CircleCheck },
    ok: { border: "border-t-[#0077C0]", text: "text-[#0077C0]", Icon: Camera },
    bad: { border: "border-t-[#B4232A]", text: "text-[#B4232A]", Icon: CircleX },
  };
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-3 gap-4">
      {modes.map((m) => {
        const t = tones[m.tone];
        return (
          <div key={m.title} className={`${card} p-5 border-t-4 ${t.border}`}>
            <div className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-widest ${t.text}`}>
              <t.Icon className="w-4 h-4" /> {m.verdict}
            </div>
            <p className="font-black text-[#1D242B] tracking-tight mt-3">{m.title}</p>
            <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{m.text}</p>
          </div>
        );
      })}
    </div>
  );
}

export function MeasureTip() {
  return (
    <div className="not-prose my-10 flex flex-col sm:flex-row gap-5 items-start sm:items-center bg-[#C7EEFF]/40 border border-[#0077C0]/20 rounded-2xl p-6">
      <IconBadge icon={Ruler} />
      <div>
        <p className="font-black text-[#1D242B] tracking-tight">Measure, don&apos;t weigh</p>
        <p className="text-sm text-[#1D242B]/70 leading-relaxed mt-1">
          A tape or a rod handle marked in centimetres gets you a length while the fish stays in the water. A length-to-weight
          chart gives a fair estimate afterwards. Hanging scales have no place in a release.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Revival
// ---------------------------------------------------------------------------

export function RevivalSteps() {
  const steps: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Hand, title: "Hold upright", text: "Belly and tail supported, or resting in the net." },
    { icon: Waves, title: "Face the flow", text: "Gentle current over the gills, about walking speed." },
    { icon: ArrowRight, title: "No current? Make some", text: "Draw it slowly forward, head first. Never backwards." },
    { icon: Activity, title: "Watch the gills", text: "Steady, regular movement is what you're waiting for." },
    { icon: Fish, title: "Feel the kick", text: "When it tries to swim out of your hands, let it go." },
    { icon: RefreshCw, title: "Rolls or sinks?", text: "Catch it and start again. Don't give up on it." },
  ];
  return (
    <ol className="not-prose my-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {steps.map((s, i) => (
        <li key={s.title} className={`${card} p-4 flex flex-col gap-2 relative`}>
          <span className="text-[11px] font-black text-[#0077C0] tabular-nums">0{i + 1}</span>
          <s.icon className="w-6 h-6 text-[#1D242B]" strokeWidth={1.75} />
          <p className="font-black text-sm text-[#1D242B] tracking-tight leading-snug">{s.title}</p>
          <p className="text-xs text-[#1D242B]/60 leading-relaxed">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function DepthGauge() {
  // 0 to 70 ft scale drawn top to bottom.
  const MAX = 70;
  const pct = (ft: number) => `${(ft / MAX) * 100}%`;
  return (
    <figure className={`not-prose my-12 ${card} p-5 md:p-8`}>
      <p className="text-[11px] font-black uppercase tracking-widest text-[#408A71] mb-1">Depth and barotrauma</p>
      <p className="text-lg md:text-xl font-black text-[#1D242B] tracking-tight mb-6">
        We fish Rompin&apos;s reefs deeper than the depth where barotrauma sets in
      </p>
      <div className="grid grid-cols-[2.75rem_4.5rem_minmax(0,1fr)] gap-3 md:gap-4">
        {/* Depth ticks, outside the water column so they never sit on a marker line */}
        <div className="relative h-96">
          {[0, 10, 20, 30, 40, 50, 60, 70].map((ft) => (
            <span
              key={ft}
              className="absolute right-0 text-[11px] font-bold text-[#1D242B]/45 -translate-y-1/2 tabular-nums"
              style={{ top: pct(ft) }}
            >
              {ft} ft
            </span>
          ))}
        </div>
        <div className="relative h-96 rounded-xl overflow-hidden bg-gradient-to-b from-[#C7EEFF] via-[#0077C0]/70 to-[#1D242B]">
          {/* Rompin anchoring depth */}
          <div className="absolute inset-x-0 bg-white/30 border-y-2 border-white" style={{ top: pct(40), height: `calc(${pct(60)} - ${pct(40)})` }} />
          {/* NOAA threshold */}
          <div className="absolute inset-x-0 h-[3px] bg-[#1D242B]" style={{ top: pct(30) }} />
        </div>
        <div className="relative h-96">
          <div className="absolute left-0 right-0 -translate-y-1/2" style={{ top: pct(30) }}>
            <p className="text-sm font-black text-[#1D242B] flex items-center gap-2">
              <Gauge className="w-4 h-4" /> About 30 ft
            </p>
            <p className="text-xs text-[#1D242B]/60 leading-relaxed">NOAA: fish from deeper generally show some barotrauma.</p>
          </div>
          <div className="absolute left-0 right-0 -translate-y-1/2" style={{ top: pct(50) }}>
            <p className="text-sm font-black text-[#1D242B] flex items-center gap-2">
              <Anchor className="w-4 h-4 text-[#0077C0]" /> 40 to 60 ft
            </p>
            <p className="text-xs text-[#1D242B]/60 leading-relaxed">
              Where we anchor on our Kuala Rompin trips. Snapper and grouper from here need a descender.
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function BarotraumaResponse({ stacked = false }: { stacked?: boolean }) {
  const steps: { icon: LucideIcon; title: string; text: string; tone: "green" | "blue" | "ink" }[] = [
    { icon: ArrowDown, title: "Send it back down", text: "A descender or weighted release clip, released as close to the bottom as you can.", tone: "green" },
    { icon: CircleHelp, title: "Vent only if trained", text: "Puncturing the swim bladder needs the right tool and the know-how. A descender is better.", tone: "blue" },
    { icon: Gauge, title: "Still coming up bloated?", text: "Move shallower or switch targets.", tone: "ink" },
  ];
  return (
    <div className={`not-prose my-10 grid grid-cols-1 gap-4 ${stacked ? "" : "md:grid-cols-3"}`}>
      {steps.map((s) => (
        <div key={s.title} className={`${card} p-5`}>
          <IconBadge icon={s.icon} tone={s.tone} />
          <p className="font-black text-[#1D242B] tracking-tight mt-4">{s.title}</p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{s.text}</p>
        </div>
      ))}
    </div>
  );
}

export function BillfishRelease() {
  const steps: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Droplets, title: "Stays in the water", text: "No hauling a billfish over the gunwale." },
    { icon: Hand, title: "Gloves on the bill", text: "Leader gloves, hold the bill, keep it beside the boat." },
    { icon: Ship, title: "Revive moving forward", text: "Boat idling ahead, water through the mouth, until colour returns and it kicks." },
    { icon: Scissors, title: "Deep hook? Cut", text: "Cut the leader as close to the hook as you can." },
  ];
  return (
    <div className="not-prose my-10 bg-[#0077C0] rounded-2xl p-5 md:p-7">
      <p className="text-[11px] font-black uppercase tracking-widest text-[#C7EEFF] mb-5">Sailfish and billfish</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((s) => (
          <div key={s.title} className="bg-white/10 rounded-xl p-4">
            <s.icon className="w-6 h-6 text-white" strokeWidth={1.75} />
            <p className="font-black text-white tracking-tight mt-3">{s.title}</p>
            <p className="text-sm text-white/75 leading-relaxed mt-1">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Biosecurity cycle
// ---------------------------------------------------------------------------

export function CleanCycle() {
  const steps: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Search, title: "Check", text: "Knock off mud, pull weed from boots, net, boat and trailer before you leave." },
    { icon: Droplets, title: "Clean", text: "Rinse everything as soon as you can, with hot water where possible." },
    { icon: Sun, title: "Dry", text: "Fully dry before different water. Some organisms survive weeks in damp gear." },
    { icon: Megaphone, title: "Report", text: "Dead fish, disease or a species that doesn't belong: tell the Department of Fisheries." },
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-0">
      {steps.map((s, i) => (
        <div key={s.title} className="flex md:flex-col items-start md:items-stretch gap-3 md:gap-0">
          <div className="flex md:items-center w-auto md:w-full">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#408A71] text-white shrink-0">
              <s.icon className="w-5 h-5" strokeWidth={1.9} />
            </span>
            {i < steps.length - 1 && <span className="hidden md:block flex-1 h-[2px] bg-[#408A71]/30 mx-2" />}
          </div>
          <div className="md:pr-6 md:mt-4">
            <p className="font-black text-[#1D242B] uppercase tracking-tight">{s.title}</p>
            <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{s.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Rivers and every release
// ---------------------------------------------------------------------------

export function RiverAndEveryRelease() {
  const notes: { icon: LucideIcon; label: string; title: string; text: string }[] = [
    {
      icon: Fish,
      label: "Rivers and lakes",
      title: "Toman guarding fry",
      text: "Don't cast at a toman you can see guarding fry. Hooked one by accident? Keep the fight short and release it where you caught it, so it can find its brood.",
    },
    {
      icon: Trees,
      label: "Rivers and lakes",
      title: "Fast water",
      text: "Unhook river fish at the side of the boat and revive them in calm water, out of the main current.",
    },
    {
      icon: Ban,
      label: "Every release",
      title: "Never move a fish",
      text: "Put it back exactly where you caught it. Moving live fish between waters is how alien species spread.",
    },
  ];
  return (
    <div className="not-prose my-10 grid grid-cols-1 md:grid-cols-3 gap-4">
      {notes.map((n) => (
        <div key={n.title} className={`${card} p-5`}>
          <IconBadge icon={n.icon} tone="green" />
          <p className="text-[11px] font-black uppercase tracking-widest text-[#1D242B]/40 mt-4">{n.label}</p>
          <p className="font-black text-[#1D242B] tracking-tight mt-1">{n.title}</p>
          <p className="text-sm text-[#1D242B]/65 leading-relaxed mt-1">{n.text}</p>
        </div>
      ))}
    </div>
  );
}
