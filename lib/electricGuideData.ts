// Data for the Electric Reel Master Guide (/resources/electric-reel-guide)
// Nine brands, from the 2026 electric reel factsheets (see the note above BRANDS).
// Same architecture as lib/reelGuideData.ts (the spinning reel guide), with the
// guide-specific shapes called out in AGENTS.md: a 3-element drag tuple, motor/power/
// programmable-jigging fields on lineup items, and no suffix-decoder UI (see the note
// above ElectricGuideBrandPanel's usage of `suffix` below).

// Drag is published as [min, max, plusBoolean] for this brand set — a different shape
// again from the spinning guide's {min,max,note,src} object.
export type DragInfo = [number, number, boolean] | null;

export interface ReelSeries {
  s: string; // series name
  t: string; // tier label
  sz: string[]; // sizes / model codes
  w: string; // weight range text
  b: string; // bearing count text
  dg: DragInfo; // [min, max, plus]
  mo: string | null; // motor description (nullable — cheapest models often don't name one)
  pw: string; // power / voltage requirement text
  ej: boolean; // has a programmable "Electric Jigging" mode
  a: string; // advantage
  k: string; // weakness
  ap: string; // best applications
  p: string; // price text
}

export interface PhilosophyItem {
  t: string;
  d: string;
}

export interface SuffixItem {
  k: string;
  v: string;
}

export interface CapacityRow {
  sz: string;
  br: string; // braid capacity — electric reels are fished on braid, no mono/fluoro column here
  st: string; // rigging strategy
}

export interface MaintenanceItem {
  sv: string; // service/repair
  c: string; // estimated cost (USD)
  n: string; // notes
}

export interface ChecklistItem {
  h: string; // heading
  pts: string[];
}

export interface Brand {
  id: string;
  name: string;
  code: string;
  tagline: string;
  philosophy: PhilosophyItem[];
  // Each brand does carry suffix/designation data in the source, but the source's own
  // buildBrandPanels() never renders a suffix-decoder subsection for this guide (only
  // the spinning-reel reference panel's section list — title, philosophy, lineup,
  // capacity, maintenance, checklist — has an equivalent here). We keep the data typed
  // and populated for completeness but deliberately do NOT render it, matching both the
  // source's actual behaviour and the reference component's architecture. See
  // ElectricGuideBrandPanel.tsx for the same note next to where it's omitted.
  suffix: SuffixItem[];
  lineup: ReelSeries[];
  capacity: CapacityRow[];
  maintenance: MaintenanceItem[];
  checklist: ChecklistItem[];
  env: string;
  logistics: string;
  /** Transparent logo in Cloudinary (path after /upload/), where we have one; otherwise the name is set as text. */
  logo?: { path: string; width: number; height: number };
}

const CLOUDINARY_UPLOAD = "https://res.cloudinary.com/dub3h3elq/image/upload";

/** Logo URL scaled to a given pixel height (2x the display height for sharp screens). */
export function brandLogoUrl(logo: NonNullable<Brand["logo"]>, height: number): string {
  return `${CLOUDINARY_UPLOAD}/c_scale,h_${height},f_auto,q_auto/${logo.path}`;
}

// Lineups, sizes, weights, bearings, drag, line capacity and motor/power figures are taken from the 2026 electric
// reel factsheets in data/reel-factsheets/*-electric-2026.csv (one per brand). Prices are in US dollars: Penn's
// from Penn's US shop, Japanese brands from the JDM list price at ¥150 to the dollar, and the rest from the
// factsheet's retail estimate (quoted in ringgit) at RM 4.20 to the dollar. Series with no published price say so and stay
// off the price axis of the positioning map.
export const BRANDS: Brand[] = [
  {
    id: "shimano",
    logo: { path: "v1797134393/Shimano_transparent_rchzvb.png", width: 2454, height: 387 },
    name: "Shimano",
    code: "SHI",
    tagline:
      "Brute force and heat management – a GigaMax brushless motor at the top, Muteki brushed motors below, and programmable jigging written into the firmware.",
    philosophy: [
      { t: "GigaMax Motor (Brushless)", d: "BeastMaster and BeastMaster MD only. No carbon brushes to wear out or generate heat, so it delivers higher torque, faster winding and a far longer life under continuous heavy load." },
      { t: "Muteki / Muteki+ (Brushed)", d: "The refined brushed motors in Plays (Muteki) and ForceMaster (Muteki+). They run hotter than the GigaMax but offer the best torque-to-price ratio in the range." },
      { t: "Thermo Adjust Drag & Touch Drive", d: "Heat-dissipating vents plus software that cuts motor output if the drag washers pass a critical temperature. Touch Drive lets you set winding speed with a thumb on the side of the reel." },
      { t: "EJ (Electric Jigging) Mode", d: "On the BeastMaster EJ models you program jerk-and-pause cadences into the microcomputer, so the reel works slow-pitch or high-speed jigging motions on its own, all day." },
    ],
    suffix: [
      { k: "MD (Monster Drive)", v: "Vastly oversized motor and reinforced gear train for Giant Grouper or Swordfish." },
      { k: "EJ", v: "Carries the programmable jerk/fall jigging software." },
      { k: "XP", v: "Extra-power variants of the 3000 (ForceMaster 3000XP, Plays 3000XP)." },
      { k: "Left hand", v: "Most electrics are right-hand. Left-hand models end in 1 (ForceMaster 201, 601) and are rare above size 1000." },
    ],
    lineup: [
      { s: "BeastMaster MD", t: "Monster Drive Flagship", sz: ["MD 3000", "MD 6000", "MD 12000"], w: "1090g – 2300g", b: "15+1 to 20+0", dg: [25.0, 43.0, false], mo: "GigaMax brushless", pw: "12V boat power or large external lithium", ej: false, a: "The most powerful reels Shimano makes: GigaMax brushless motor, Monster Drive gearing and a colour LCD on the 6000 and 12000.", k: "Immensely heavy at the top end (2.3kg for the 12000); needs boat power or a big external lithium pack to run at full output.", ap: "Extreme deep dropping (300m+), Giant Grouper, Ruby Snapper, Swordfish.", p: "$730 – $1,600+" },
      { s: "BeastMaster / BM EJ", t: "Standard Flagship", sz: ["1000EJ", "2000", "2000EJ", "3000EJ", "9000B"], w: "690g – 1485g", b: "8+1 to 14+1", dg: [15.0, 25.0, false], mo: "GigaMax brushless", pw: "12V / 14.4V lithium", ej: true, a: "Brushless GigaMax power in a palmable 690–810g frame for sizes 1000–3000. The EJ models add programmable jigging; the 9000B is the heavy dropper.", k: "Expensive for the small sizes next to a ForceMaster that does most of the same work.", ap: "Electric Jigging, deep water Amberjack, heavy bottom dropping (150m–200m); the 9000B for 300m+.", p: "$630 – $1,600+" },
      { s: "ForceMaster", t: "High-End Workhorse", sz: ["200", "600", "1000", "2000", "3000", "3000XP", "9000A"], w: "395g – 1495g", b: "3+0 to 12+1", dg: [5.0, 25.0, false], mo: "Muteki+ brushed", pw: "12V / 14.4V lithium", ej: false, a: "The widest size spread in the guide, from a 395g Tai Rubber reel to a 9000 deep dropper, on the Muteki+ brushed motor.", k: "Motor runs hotter than the GigaMax during prolonged fights with big fish.", ap: "The all-rounder: Tai Rubber at 200, deep dropping and heavy live baiting from 1000 up.", p: "$460 – $1,330" },
      { s: "Plays", t: "Budget Workhorse", sz: ["600", "800", "1000", "3000A", "3000XP", "4000A"], w: "470g – 1230g", b: "2+0 to 8+1", dg: [5.0, 15.0, false], mo: "Muteki brushed", pw: "12V / 14.4V lithium", ej: false, a: "Shimano's cheapest current electric line: the Muteki motor, a simple legible LCD and Super Free Spool for fast drops.", k: "Lower drag (15kg ceiling) and slower winding under load than the ForceMaster.", ap: "Budget deep dropping, commercial handline replacement, weekend offshore bottom fishing.", p: "$300 – $530" },
    ],
    capacity: [
      { sz: "200 / 600 (Ultra-light)", br: "PE 0.8 - 270m, PE 1.5 - 150m (200) · PE 2 - 300m, PE 3 - 200m (600)", st: "Tai Rubber (Madai), Tenya and light jigging in 50m–100m. Easily palmed in one hand." },
      { sz: "800 / 1000 / 2000 (Medium)", br: "PE 3 - 400–500m, PE 4 - 300–400m, PE 5 - 200–300m", st: "The standard for Electric Jigging and medium bottom dropping for Snapper and Trevally (80m–150m)." },
      { sz: "3000 / 4000 (Heavy)", br: "PE 4 - 450m, PE 6 - 300m, PE 8 - 200m (3000) · PE 5 - 600m, PE 8 - 300m (Plays 4000)", st: "The most-used deep-drop class – heavy baits for Grouper, Amberjack and Ruby Snapper on offshore shoals (150m–250m)." },
      { sz: "MD 6000 / 9000 (Extra heavy)", br: "PE 6 - 830–1100m, PE 8 - 600–900m, PE 10 - 450–650m", st: "Deep drop specialty (250m–400m+). Pulling Giant Grouper from wrecks, deep-water oil rig fishing." },
      { sz: "MD 12000 (Commercial)", br: "PE 6 - 1660m, PE 8 - 1200m, PE 10 - 900m, PE 12 - 760m", st: "Extreme depths. Swordfish dropping and hauling 100kg-class fish from the deep." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Clean & Lube)", c: "$20 – $35", n: "Strip down, ultrasonic clean of gears, re-grease. Excludes electronic repairs." },
      { sv: "Power Cable Replacement", c: "$35 – $60", n: "OEM Shimano cables are expensive but vital once the alligator clips rust out." },
      { sv: "LCD Screen / Motherboard", c: "$120 – $240+", n: "Required if the board is fried by an unstable boat battery or deep saltwater submersion." },
      { sv: "Muteki Motor Replacement", c: "$110 – $190", n: "Replacing a burnt-out brushed motor on a Plays or ForceMaster. Scales with reel size." },
      { sv: "GigaMax Motor Replacement", c: "$190 – $360+", n: "Brushless motors rarely burn out, but replacement parts are costly." },
      { sv: "Levelwind Pawl / Worm Gear", c: "$15 – $25", n: "The most common mechanical failure point. Cheap and easy to fix if parts are in stock." },
    ],
    env: "The number one cause of Shimano electric reel death is running off the boat's main battery – alternator voltage spikes fry the LCD microcomputer. Use a dedicated 14.4V lithium pack. The 2-pin power port suffers galvanic corrosion: if saltwater pools in it and you connect a live battery, the pins oxidise and snap off. Wash, dry with compressed air, and apply dielectric grease.",
    logistics: "The levelwind worm gear is exposed, and retrieving 300 metres of wet braid squeezes saltwater straight onto it. Flush aggressively or the salt crystallises and the carriage pawl shatters on the next drop. Parts often have to be ordered from Shimano Japan.",
    checklist: [
      { h: "Brushless (BeastMaster) vs. Brushed (ForceMaster)", pts: ["Buy the BeastMaster if you fish 250m+, drop 1kg sinkers, and target fish over 30kg. The brushless motor won't overheat and fade during a 20-minute winching battle.", "Buy the ForceMaster or Plays if you're a weekend angler at 100m–200m. The brushed motor has enough torque for most bottom fishing at a fraction of the cost."] },
      { h: "Electric Jigging (EJ) vs. Bottom Dropping", pts: ["Buy an EJ model (1000EJ, 2000EJ, 3000EJ) if you want to slow-pitch jig but lack the stamina to do it manually all day.", "Skip EJ if you just drop cut bait or live squid and wait for a bite – the software adds cost bait anglers never use."] },
      { h: "Size 3000 vs. MD 6000 / 9000", pts: ["Buy size 3000 for most offshore deep dropping at 150m–250m. At around 800g it is light enough to hold and feel the bite.", "Buy 6000/9000 only if the rod stays in the holder to winch dead weight – at 1.5–2kg they're too heavy to hold for more than a few minutes."] },
      { h: "The Battery Mandate", pts: ["Factor an extra $100 – $200 for a dedicated 14.4V lithium battery.", "Running a high-end BeastMaster on a dying 12V lead-acid boat battery cuts winding power by up to 40% and risks the internal electronics."] },
    ],
  },
  {
    id: "daiwa",
    logo: { path: "v1797134392/Daiwa_transparent_qs6okz.png", width: 2174, height: 373 },
    name: "Daiwa",
    code: "DAI",
    tagline:
      "Digital refinement over brute force – the JOG thumb lever, MagSealed bearings, and MEGATWIN gearing that shifts down when a big fish loads the spool.",
    philosophy: [
      { t: "MAGMAX / MEGATORQUE Motors", d: "MAGMAX powers the Seaborg 200–500 (MAGMAX-G on the G models, with a three-year motor warranty). The big Seaborgs and the Seapower run MEGATORQUE; MEGATWIN on the 800MJ and 1200MJ shifts from a high-speed retrieve to a low winch gear under load." },
      { t: "JOG Power Lever", d: "A scrolling wheel on top of the reel body instead of a side-mounted throttle dial, so you set winding speed with the thumb of the palming hand. Seaborg and Leobritz both have it." },
      { t: "MagSealed Ball Bearings", d: "Magnetic oil (ferrofluid) placed directly in the bearing race creates a liquid seal that stops saltwater intrusion at the most vulnerable rotational points." },
      { t: "ATD Drag & Drag Radiator", d: "ATD yields smoothly at the moment of a strike, then tightens as the fish runs. The heavy Seaborgs add a Drag Radiator to shed heat on long fights." },
    ],
    suffix: [
      { k: "J / JL", v: "Standard JDM styling; JL is left-hand retrieve." },
      { k: "MJ (MegaTwin)", v: "Carries the MEGATWIN shifting dual-gear system (Seaborg 500MJ, 800MJ, 1200MJ)." },
      { k: "G", v: "MAGMAX-G or MEGATORQUE-G motor with an extended warranty (Seaborg G300J, G800MJ)." },
      { k: "JP / JS", v: "Seaborg 500 variants: JP is the power-handle build, JS the standard." },
    ],
    lineup: [
      { s: "Seaborg 800 – 1800", t: "Monster Flagship", sz: ["800MJ", "G800MJ", "1200MJ", "1200J", "G1800M-RJ"], w: "1770g – 3510g", b: "15+0 to 22+0", dg: [33.0, 50.0, false], mo: "MEGATORQUE / MEGATORQUE-G with MEGATWIN", pw: "12V–24V boat power or large external battery", ej: false, a: "MEGATWIN two-speed gearing, Drag Radiator and the JOG lever on a monster frame. The G1800M-RJ reaches 50kg of drag.", k: "Very heavy (up to 3.5kg) and very expensive; the G1800M-RJ lists at over ¥400,000.", ap: "Extreme deep dropping (300m+), Giant Grouper, Swordfish dropping.", p: "$1,420 – $2,750" },
      { s: "Seaborg / Seaborg G", t: "Standard Flagship", sz: ["100J", "200J", "G200J", "300J", "G300J", "400J", "G400J", "500JP", "500JS", "500MJ"], w: "375g – 980g", b: "12+0 to 22+1", dg: [7.0, 23.0, false], mo: "MAGMAX / MAGMAX-G brushed", pw: "14.4V lithium", ej: true, a: "The benchmark palmable electric. JOG Power Lever, MAGMAX motors and MagSealed bearings, from a 375g 100J to the 500MJ.", k: "Higher maintenance costs if a MagSealed bearing fails, compared with standard seals.", ap: "Electric Jigging, Amberjack, medium-heavy deep dropping, offshore all-rounder.", p: "$550 – $970" },
      { s: "Leobritz", t: "Premium Mid-Tier Workhorse", sz: ["200J", "300J", "S500JP"], w: "480g – 800g", b: "8+1 to 12+1", dg: [8.5, 16.0, false], mo: "BRITZ brushed", pw: "14.4V lithium", ej: false, a: "The JOG Power Lever and ATD drag in a Seaborg-like body at a much lower price.", k: "BRITZ brushed motors give less torque than MAGMAX; no MagSealed bearings.", ap: "Deep dropping for Snapper and Grouper, light Electric Jigging, weekend offshore.", p: "$410 – $550" },
      { s: "Seapower", t: "Budget Monster Winch", sz: ["800", "1200"], w: "1980g – 2110g", b: "10+0", dg: [30.0, 30.0, false], mo: "MEGATORQUE brushed, planetary gearing", pw: "12V / 14.4V", ej: false, a: "Daiwa's budget winch: up to 1000m of PE 8 and planetary gearing for lifting power without the Seaborg price.", k: "Basic electronics next to the Seaborg; heavy; no MEGATWIN gear shifting.", ap: "Budget Swordfish dropping, heavy kite fishing, deep oil-rig bait fishing.", p: "$650 – $750" },
      { s: "Tanacom", t: "The Global Budget Standard", sz: ["500", "750", "800", "1000", "1200"], w: "750g – 2040g", b: "4+0 to 11+0", dg: [10.0, 25.0, false], mo: null, pw: "12V / 14.4V", ej: false, a: "The best-known budget electric in the world. Simple power lever, huge capacity, very affordable.", k: "Heavy for their size; slow winding; older bulky bodies without the JOG lever.", ap: "Deep drop rigs, heavy kite fishing, budget charter setups, beginner electric dropping.", p: "$470 – $770" },
      { s: "Marine Power", t: "Commercial Winch", sz: ["3000"], w: "5500g", b: "16+0", dg: [40.0, 40.0, false], mo: "Heavy-duty DC", pw: "12V / 24V boat power", ej: false, a: "Daiwa's deck machine: 1600m of PE 10 and a sustained 80 m/min retrieve under heavy load.", k: "5.5kg; a rod-holder reel only, and priced like commercial gear.", ap: "Commercial deep dropping, Swordfish, multi-hook rigs at 500m+.", p: "$3,500 – $4,000" },
    ],
    capacity: [
      { sz: "100 / 200 (Ultra-light)", br: "PE 1 - 300m (100) · PE 1.5 - 450m, PE 2 - 300m, PE 3 - 200m (200)", st: "Tai Rubber (Madai), Tenya and light jigging in 50m–100m. Easily palmed in one hand." },
      { sz: "300 / 400 (Medium)", br: "PE 3 - 400–500m, PE 4 - 300–400m, PE 5 - 230–300m", st: "The standard for Electric Jigging and medium bottom dropping for Snapper and Trevally (80m–150m). The Seaborg 300J is heavily favoured." },
      { sz: "500 (Heavy)", br: "PE 4 - 500m, PE 5 - 400m, PE 6 - 300m", st: "The most-used deep-drop class – heavy baits for Grouper, Amberjack and Ruby Snapper on offshore shoals (150m–250m)." },
      { sz: "750 / 800 (Extra heavy)", br: "PE 6 - 770–800m, PE 8 - 600m, PE 10 - 500m", st: "Deep drop specialty (250m–400m+). Pulling Giant Grouper from wrecks, heavy kite fishing." },
      { sz: "1000 / 1200 (Commercial)", br: "PE 8 - 1000m, PE 10 - 800m, PE 12 - 600m", st: "Extreme depths. Swordfish dropping and 100kg-class fish." },
      { sz: "G1800 / Marine Power 3000", br: "PE 8 - 1600m, PE 10 - 1200m (G1800) · PE 10 - 1600m, PE 12 - 1400m (3000)", st: "Commercial-grade deep dropping past 500m, mounted in a heavy rod holder." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Tanacom / Leobritz)", c: "$20 – $35", n: "Strip down, ultrasonic clean of gears, re-grease. Excludes electronic repairs." },
      { sv: "Full Service (Seaborg / MagSealed)", c: "$30 – $50", n: "Higher labour for handling and replenishing MagSealed ferrofluid bearings." },
      { sv: "Power Cable Replacement", c: "$35 – $60", n: "OEM Daiwa cables; vital once the 2-pin connector oxidises or the alligator clips rust." },
      { sv: "LCD Screen / Motherboard", c: "$120 – $240+", n: "Required if the board is fried by an unstable boat battery. Parts ordered from Japan." },
      { sv: "Motor Replacement (BRITZ / MAGMAX)", c: "$110 – $240+", n: "Replacing a burnt-out brushed motor. Scales with reel size and motor tier." },
      { sv: "MagSealed Bearing Replacement", c: "$20 – $35", n: "Replacing a seized pinion or sideplate MagSealed bearing, part plus labour." },
    ],
    env: "MagSealed bearings keep saltwater out of the Seaborg but are not DIY friendly – once one runs dry or gets contaminated you cannot flush and re-pack it at home. It goes to a service centre or a specialist who stocks aftermarket ferrofluid. As with every brand here, relying on the boat's main battery risks frying the LCD microcomputer; use a dedicated 14.4V lithium.",
    logistics: "The JOG Power Lever sits flush in the reel body. Fish messy cut baits – squid, oily tuna belly – and debris works into the dial crevice until it turns sticky or fails to engage the motor smoothly. Rinse the dial area with a light freshwater mist after every trip.",
    checklist: [
      { h: "Seaborg vs. Leobritz", pts: ["Buy the Seaborg if you fish harsh offshore conditions, target big fish, and want MagSealed waterproofing plus MAGMAX torque.", "Buy the Leobritz if you're a weekend angler on Snapper and Grouper at 100m–200m. You get the JOG lever far cheaper, giving up only MagSealed and top-end torque."] },
      { h: "Seaborg vs. Seaborg G", pts: ["The G models carry the MAGMAX-G motor with a three-year warranty and a few more bearings, for roughly ¥10,000–30,000 more at list.", "If the reel will see charter-boat hours week after week, the longer motor warranty is the reason to pay up."] },
      { h: "Tanacom vs. Seapower", pts: ["Buy the Seapower (800/1200) for big fish at 300m+ – a budget winch with more pulling power and capacity than the Tanacom.", "Buy the Tanacom if you need a dependable tank for kite fishing or dead-weight dropping and don't care about weight, ergonomics or speed."] },
      { h: "The Battery Mandate", pts: ["Factor an extra $100 – $200 for a dedicated 14.4V lithium battery.", "Running a high-end Seaborg on a dying 12V lead-acid boat battery reduces winding power and risks the internal electronics."] },
    ],
  },
  {
    id: "banax",
    logo: { path: "v1797134391/Banax_transparent_rbear9.png", width: 2273, height: 931 },
    name: "Banax",
    code: "BNX",
    tagline:
      "The Korean workhorse. Rugged 12V mechanics, simple menus, a twin-motor option – and parts that are easier to find across Asia than JDM boutique spares.",
    philosophy: [
      { t: "12V DC Motors – and Twin Motor (TM)", d: "High-torque 12V DC motors with oversized gears. The TM models (500TM, 1500TM) run two motors for more lifting power without stepping up a frame size." },
      { t: "Compact High-Power 7000", d: "The 7000CP and 7000BM put a hybrid high-power motor in an 790–885g body – Banax's answer to people who want winch-class drag in a reel they can still hold." },
      { t: "Speed Lever & Memory Backup", d: "A speed lever throttle with memory backup – lose power mid-trip and the computer keeps your line length and depth settings." },
      { t: "Washable Die-Cast Frames", d: "Anodised aluminium die-cast frames with sealed electronic ports, so the reel can be safely rinsed with freshwater after a saltwater trip." },
    ],
    suffix: [
      { k: "TM (Twin Motor)", v: "Two motors driving one spool for extra lifting power (500TM, 1500TM)." },
      { k: "X / XP", v: "Kaigen 500 variants; XP is the extra-power build." },
      { k: "CP / BM", v: "Kaigen 7000 compact high-power (CP) and brushless/hybrid (BM) builds." },
      { k: "L", v: "Left-hand retrieve configuration." },
    ],
    lineup: [
      { s: "Kaigen 300 – 500", t: "Compact Workhorse", sz: ["300C", "500X", "500XP", "500TM"], w: "572g – 885g", b: "2+0 to 8+0", dg: [10.0, 16.0, false], mo: "12V DC (twin motor on 500TM)", pw: "12V / 14.4V lithium", ej: false, a: "Simple digital LCD with auto-stop, fast 220–240 m/min retrieve on the 300C, and a twin-motor 500TM.", k: "Lacks the multi-axis microcomputer features of a BeastMaster or Seaborg.", ap: "Light electric jigging, Snapper and Grouper in 50m–200m, general charter work.", p: "$580 – $590" },
      { s: "Kaigen 7000", t: "Compact Power Workhorse", sz: ["7000CP", "7000BM"], w: "790g – 885g", b: "7+0", dg: [30.0, 60.0, false], mo: "Hybrid high-power DC (brushless on 7000BM)", pw: "12V", ej: false, a: "Winch-class drag in a sub-900g body; the 7000BM is listed at 60kg drag and a 250 m/min top speed.", k: "Modest line capacity for the drag (PE 5 - 500m on the CP).", ap: "Hard-pulling reef fish and Amberjack where you want to hold the rod, not leave it in the holder.", p: "$460 – $630" },
      { s: "Kaigen 1000 / 1500TM", t: "Deep-Drop Workhorse", sz: ["1000", "1500TM"], w: "1625g – 2600g", b: "2+0 to 8+0", dg: [20.0, 30.0, false], mo: "12V DC (twin motor on 1500TM)", pw: "12V / 14.4V lithium", ej: false, a: "Proven reliability, a simple interface, and up to 1200m of PE 6 on the twin-motor 1500TM.", k: "Slower retrieve and bulkier bodies than JDM flagships.", ap: "Deep dropping from 300m+ for Giant Grouper and Ruby Snapper.", p: "$380 – $1,020" },
    ],
    capacity: [
      { sz: "300C", br: "PE 3 - 400m, PE 4 - 300m, PE 5 - 200m", st: "Light electric jigging, Tai Rubber (Madai), shallow bottom dropping in 50m–100m." },
      { sz: "500X / 500XP / 500TM", br: "PE 4 - 400m, PE 5 - 350m, PE 6 - 300m, PE 8 - 200m", st: "The versatile mid-tier standard. Multi-hook rigs for Snapper and medium Grouper in 100m–200m." },
      { sz: "7000CP / 7000BM", br: "PE 5 - 500m (CP) · PE 4 - 400m, PE 6 - 300m, PE 8 - 200m (BM)", st: "Heavy drag in a compact body for hard-pulling fish in 100m–200m." },
      { sz: "1000", br: "PE 6 - 1000m, PE 8 - 800m, PE 10 - 600m, PE 12 - 500m", st: "The workhorse deep-drop size. Giant Grouper and Ruby Snapper from 300m+." },
      { sz: "1500TM", br: "PE 6 - 1200m, PE 8 - 1000m, PE 10 - 800m, PE 12 - 650m", st: "Extreme deep dropping with twin-motor lifting power." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Clean & Lube)", c: "$15 – $25", n: "Complete mechanical strip-down, gear degreasing and re-greasing. Very straightforward layout." },
      { sv: "Power Cable Replacement (OEM)", c: "$25 – $45", n: "Replacing corroded or damaged power cords with genuine Banax replacements." },
      { sv: "Carbon Drag Washer Set Refit", c: "$10 – $20", n: "Replacing the multi-disc carbon stack to restore smooth drag pressure." },
      { sv: "LCD Screen / Motherboard Repair", c: "$70 – $140", n: "Local board repairs or module swaps – cheaper and faster than JDM imports." },
      { sv: "Motor Assembly Replacement", c: "$100 – $200", n: "Replacing a worn or burnt-out DC motor unit from distributor stock. Twin-motor models cost more." },
    ],
    env: "Plugging into an unstable or dying boat alternator can spike the voltage and fry the circuit board – use a dedicated 14.4V lithium marine pack. The 2-pin connector port is prone to green salt-crystal oxidation if left unwashed; rinse it thoroughly and apply a dab of dielectric or marine grease before attaching cables.",
    logistics: "This is the reason Banax sells here. Local tackle houses stock most internal spare parts, avoiding the multi-month waits that come with boutique JDM brands. The exposed levelwind worm gear collects salt and grit during deep retrieval – flush it and apply light machine oil to stop the carriage pawl binding.",
    checklist: [
      { h: "Why choose Banax over the JDM giants?", pts: ["Buy Banax (Kaigen) for solid reliability, easy digital menus, and easy-to-find parts and service without paying Shimano or Daiwa prices.", "Look elsewhere if you need an ultra-compact palmable body, magnetic waterproofing, or programmable jigging cadences."] },
      { h: "Kaigen 500 vs. Kaigen 1000", pts: ["Buy the Kaigen 500 if you mainly target table-size reef fish in 100m–200m and want a lighter, more manageable reel.", "Buy the Kaigen 1000 for multi-hook rigs to 300m+, or heavy bottom fish where capacity and a 20kg drag ceiling matter."] },
      { h: "Single motor vs. Twin Motor (TM)", pts: ["The TM models add lifting power without moving up a frame: the 500TM over the 500X, the 1500TM over the 1000.", "The cost is weight – the 1500TM is about a kilogram heavier than the 1000 – and a pricier motor replacement."] },
    ],
  },
  {
    id: "miya",
    logo: { path: "v1797134392/Miya_Epoch_transparent_vcdaiz.png", width: 2000, height: 891 },
    name: "Miya Epoch",
    code: "MIY",
    tagline:
      "Not a fishing reel so much as deck machinery. Commercial winches rated in hoisting force, available in 24V, weighing up to 6.3 kilograms.",
    philosophy: [
      { t: "Hoisting Force vs. Drag", d: "Miya publishes an instant hoisting force – the pull the motor exerts before stalling – alongside drag. The CZ-20 and CZ-30 hoist 115–120kg; the CZ-9 75kg; the CX-4 25kg on 12V and 35kg on 24V." },
      { t: "Drag Assist Lever", d: "An external control on the Command Z series lets you fine-tune drag mid-fight without taking your hands off the main control unit, which matters when a 100kg tuna lunges." },
      { t: "12V vs. 24V Architecture", d: "The CX-4, CZ-9 and CZ-15 come in 12V or 24V; the CZ-20 and CZ-30 are 24V only. 24V cuts amperage draw on the boat's system while holding torque a 12V system cannot sustain over a long fight." },
      { t: "Click Sound Brake System", d: "Dropping 2kg to 4kg weights past 800 metres, Miya uses a mechanical sound-brake rather than a digital tensioner – audible feedback that stops the spool overrunning as the sinker falls." },
    ],
    suffix: [
      { k: "CX / CZ / Z", v: "Command series families. The number is the size class (CX-4, CZ-9, Z-15 to Z-30)." },
      { k: "NP / US", v: "Market variants of the CX-9 (CX-9NP, US-9)." },
      { k: "12V / 24V", v: "The most critical designation on the reel. A 12V reel will fry on a 24V system, and a 24V reel will not run on a 12V battery." },
    ],
    lineup: [
      { s: "Command Z / CZ", t: "Industrial Flagship", sz: ["CZ-15", "CZ-20", "CZ-30"], w: "5700g – 6300g", b: "Not published", dg: [110.0, 110.0, false], mo: "Industrial DC", pw: "12V or 24V (CZ-15); 24V only (CZ-20, CZ-30)", ej: false, a: "Hoisting power up to 120kg, a sustained 65kg on the CZ-30, carbon drag linings, and up to 2000m of PE 10 on the CZ-15.", k: "Needs a dedicated 24V marine battery system for the 24V models. Immensely heavy.", ap: "Giant Bluefin Tuna, Swordfish, commercial deep dropping, hauling several 50kg fish at once.", p: "$2,250 – $3,070+" },
      { s: "Command CX-9 / CZ-9", t: "Heavy Commercial Workhorse", sz: ["CX-9NP", "CZ-9", "US-9"], w: "4150g", b: "Not published", dg: [47.8, 47.8, false], mo: "Industrial DC", pw: "12V or 24V", ej: false, a: "75kg instant hoist and 32–40kg sustained in a frame a strong angler can still manage.", k: "Still far heavier than a Shimano BeastMaster 9000 (4.2kg vs 1.5kg).", ap: "Giant Grouper, heavy deep-water oil rig fishing (300m+).", p: "$1,860 – $1,930" },
      { s: "Command CX-4", t: "Entry Commercial", sz: ["CX-4"], w: "1800g", b: "Not published", dg: [28.8, 28.8, false], mo: "Industrial DC", pw: "12V or 24V", ej: false, a: "Miya build quality at a fraction of the Z price, with 1200m of PE 5 and up to 170 m/min on 24V.", k: "Older-style LCD and a bulkier body than JDM consumer reels of similar drag.", ap: "Heavy deep dropping on offshore shoals, multi-hook rigs for Ruby Snapper.", p: "$400 – $530" },
    ],
    capacity: [
      { sz: "CX-4", br: "PE 5 - 1200m, PE 6 - 1000m, PE 8 - 800m, PE 10 - 600m", st: "Heavy deep dropping on offshore shoals. Multi-hook rigs for Ruby Snapper." },
      { sz: "CX-9 / CZ-9", br: "PE 10 - 1600m, PE 12 - 1400m, PE 15 - 900m, PE 20 - 800m", st: "Pulling Giant Grouper from deep wrecks, hauling five-hook rigs loaded with 10kg fish." },
      { sz: "CZ-15", br: "PE 10 - 2000m, PE 12 - 1600m, PE 15 - 1200m, PE 20 - 1000m", st: "Extreme depths (400m+). Commercial Swordfish drops, heavy shark hauling." },
      { sz: "CZ-20 / CZ-30", br: "PE 20 - 1000–1200m, PE 30 - 700–900m", st: "The limit of rod-and-reel fishing. Mounted to heavy gunwales for Giant Bluefin and commercial work." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Clean & Lube)", c: "$60 – $95", n: "Strip-down and degreasing of large gear trains. Labour-intensive due to the heavy housing." },
      { sv: "Power Cord Replacement (OEM)", c: "$70 – $120", n: "Commercial-grade cords are thick to handle high amperage, and expensive to replace." },
      { sv: "Drag Washer Refit (Industrial)", c: "$50 – $95", n: "Replacing the oversized carbon drag linings." },
      { sv: "LCD Screen / Motherboard", c: "$360 – $710+", n: "The worst failure. Usually means shipping the housing back to Japan to recalibrate the software." },
      { sv: "Motor Replacement", c: "$480 – $1,050+", n: "Replacing a burnt-out 120kg hoisting motor on a CZ-30 costs about what a new high-end Shimano does." },
    ],
    env: "Buy a CZ-20 or CZ-30 and you cannot use standard portable 12V lithium reel batteries – the reel wires into a dedicated 24V marine bank on the boat. Unstable boat alternators fry the internal computers, which cost a fortune to replace. These reels use large shielded bearings and heavy brass/stainless gear trains, so they want thick high-viscosity marine grease rather than standard reel oils.",
    logistics: "Outside Japan there is little walk-in retail support for Miya Epoch parts. Burn out a motor or snap a drag lever on a CZ-9 and the reel often ships back to Japan through a broker, or parts come direct from Miyamae Co., Ltd. Wait times can exceed two to three months.",
    checklist: [
      { h: "Recreational or commercial?", pts: ["Skip Miya Epoch – buy Shimano or Daiwa – if you're doing a standard multi-day offshore trip and want a reel you can pack in luggage and hold in your hand.", "Buy Miya Epoch (CZ series) if you own a large boat, bolt the rod into a heavy gunwale holder, and haul 50kg to 100kg of fish and weight at a time, trip after trip."] },
      { h: "12V vs. 24V systems", pts: ["Buy 12V (CX-4, CZ-9, CZ-15) if you use portable deep-cycle or lithium batteries, or your boat runs a standard 12V system.", "Buy 24V only if the vessel has a dedicated 24V system. The CX-4 shows the gain: 35kg of hoist and 170 m/min on 24V against 25kg and 110 m/min on 12V."] },
      { h: "CZ-9 vs. CZ-30", pts: ["The CZ-9 is the largest size a strong, dedicated angler could realistically manage without relying entirely on boat-mounted rod holders. Ideal for Giant Grouper.", "The CZ-30 is for Giant Tuna, commercial work or Swordfish. It weighs 6.3kg and is deck machinery, not a fishing reel."] },
    ],
  },
  {
    id: "penn",
    logo: { path: "v1797134391/Penn_transparent_inu7f1.png", width: 1354, height: 993 },
    name: "Penn",
    code: "PEN",
    tagline: "The American answer to a cable problem. The Fathom Electric carries its own lithium battery, so nothing trails across the deck.",
    philosophy: [
      { t: "Integrated Lithium-Ion Battery", d: "A 12V 5Ah lithium pack lives in the reel's own chassis, behind an IPX6-sealed compartment. No alligator clips, no long cables, no auxiliary battery bank – you move freely around the deck." },
      { t: "Brushless Motor", d: "The Fathom Electric runs a brushless motor – cooler and longer-lived than brushed designs, which matters when it is drawing from a battery inside the reel." },
      { t: "HT-100 Carbon Fiber Drag", d: "Penn's carbon drag material, greased on both sides, built to absorb friction heat through long fights with bottom fish." },
      { t: "Manual Backup Handle", d: "If the battery runs flat the reel still winds by hand. Simple buttons, a digital line counter and autostop replace convoluted microcomputer menus." },
    ],
    suffix: [
      { k: "FTH", v: "Fathom family code; the number is the size (30, 50, 80)." },
      { k: "EL", v: "Electric – integrated motor and battery." },
      { k: "Kit", v: "Package adds a spare battery and charger (about $170 more in the US shop)." },
    ],
    lineup: [
      { s: "Fathom Electric", t: "Cordless Flagship", sz: ["30", "50", "80"], w: "1701g – 2381g", b: "5+0", dg: [13.6, 18.1, false], mo: "Brushless", pw: "Integrated 12V 5Ah lithium (cordless)", ej: false, a: "Completely wireless operation via an integrated lithium battery, a brushless motor and a manual backup handle.", k: "None of the JDM multi-axis computer features; needs spare batteries for multi-day trips.", ap: "Deep dropping to about 300m, flying kites for pelagics, mobile reef fishing without trailing wires.", p: "$780 – $900" },
    ],
    capacity: [
      { sz: "Fathom 30", br: "Braid 20lb - 1325yd, 30lb - 910yd, 40lb - 745yd", st: "Deep reef bottom dropping, multi-hook rigs for Snapper and Grouper." },
      { sz: "Fathom 50", br: "Braid 30lb - 1635yd, 40lb - 1335yd, 50lb - 1140yd", st: "Heavy deep dropping, flying large live-bait kites, Grouper from deep structure." },
      { sz: "Fathom 80", br: "Braid 40lb - 2085yd", st: "The deepest drops in the range, and heavy kite and live-bait work." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Clean & Lube)", c: "$15 – $25", n: "Complete strip-down, gear degreasing and re-greasing of the mechanical housing." },
      { sv: "HT-100 Drag Washer Service / Swap", c: "$10 – $15", n: "Cleaning and re-greasing the carbon drag washers." },
      { sv: "Replacement Battery Pack (OEM)", c: "$85 – $140", n: "Proprietary lithium pack. A recommended spare for multi-day trips." },
      { sv: "Motor / Gear Assembly Maintenance", c: "$50 – $95", n: "Servicing the internal gear drive and motor housing." },
    ],
    env: "The lithium packs are sealed, but leaving spares in a hot car boot or on an unshaded deck at 35°C+ degrades their capacity over time – store them in a cool, dry tackle locker. Because the Fathom drops the external wires, the battery compartment seal is what stands between the electronics and the sea: keep the O-ring clean, lightly silicone-greased and firmly locked before fishing in heavy spray.",
    logistics: "HT-100 washers are durable, but tropical humidity and oily bait residue make them stick if the reel is stored wet. Routine cleaning and light re-greasing keeps the drag curve smooth. Penn's heavier International reels are not sold as electrics by Penn – the electric versions are Hooker Electric conversions (see that tab).",
    checklist: [
      { h: "Why choose the Fathom Electric?", pts: ["Buy the Fathom if you want an electric motor for deep dropping or kite fishing but refuse to deal with external 12V wires, alligator clips and auxiliary batteries cluttering the cockpit.", "Look to Shimano or Daiwa instead if you need multi-axis computer depth screens, programmable jigging, or an ultra-compact palmable body."] },
      { h: "Battery management strategy", pts: ["For a multi-day liveaboard trip, buy at least one spare OEM lithium pack (the kit version includes one).", "Wall charging isn't available mid-trip, so a single battery is a hard limit on how much dropping you can do."] },
    ],
  },
  {
    id: "ferrari",
    logo: { path: "v1797910631/Ferrari-Fishing-transparent_mrhydy.png", width: 2111, height: 836 },
    name: "Fishing Ferrari",
    code: "FFR",
    tagline:
      "The Italian take on the Korean workhorse. The KGN reels track Banax's Kaigen 1000 and 1500TM almost figure for figure, with overheat protection on every model.",
    philosophy: [
      { t: "PTC Overheat Protection", d: "Every KGN model carries PTC protection: a thermal cut-out that drops motor power before the windings overheat on a long winch." },
      { t: "Surge Winding Power", d: "Fishing Ferrari publishes instant winding figures: 45kg on the KGN 500, an 88kg surge on the KGN 1000 Evolution, and 30kg of sustained lift on the twin-motor 1500." },
      { t: "Twin Motor (TM)", d: "The KGN 1500 TM drives one spool with two motors for deep-drop lifting power, the same idea as Banax's 1500TM." },
      { t: "Digital Depth Meter & Auto-Stop", d: "A digital counter reads line out, and auto-stop halts the retrieve at the surface so the rig doesn't wind into the rod tip." },
    ],
    suffix: [
      { k: "KGN", v: "The electric reel family." },
      { k: "Evolution / Hi-Speed", v: "The updated, faster KGN 1000." },
      { k: "TM", v: "Twin Motor." },
    ],
    lineup: [
      { s: "KGN 500", t: "Offshore Workhorse", sz: ["500S", "500TM"], w: "785g", b: "6+0", dg: [20.0, 20.0, false], mo: "12V DC", pw: "12V", ej: false, a: "Fast 180 m/min retrieve and 45kg of instant winding power in the smallest KGN.", k: "Line capacity is not published.", ap: "Snapper and Grouper in 100m–200m, offshore bottom fishing.", p: "$595" },
      { s: "KGN 1000 Evolution", t: "Deep-Drop Workhorse", sz: ["1000 Evolution Hi-Speed"], w: "1620g", b: "2+0", dg: [20.0, 20.0, false], mo: "12V DC", pw: "12V", ej: false, a: "An 88kg surge rating, 160 m/min retrieve, star drag and up to 1000m of PE 6.", k: "Only two bearings.", ap: "Deep dropping past 300m for Ruby Snapper and big Grouper.", p: "$675 – $855" },
      { s: "KGN 1500 TM", t: "Twin-Motor Deep-Drop", sz: ["1500 TM"], w: "2640g", b: "8+0", dg: [22.0, 22.0, false], mo: "12V DC twin motor", pw: "12V", ej: false, a: "Two motors, 170 m/min and up to 1200m of PE 6 – the largest KGN.", k: "2.6kg; a rod-holder reel.", ap: "The deepest recreational drops, heavy multi-hook rigs.", p: "$1,485 – $2,165" },
    ],
    capacity: [
      { sz: "KGN 500", br: "Not published", st: "Offshore bottom fishing in 100m–200m." },
      { sz: "KGN 1000 Evolution", br: "PE 6 - 1000m, PE 8 - 800m, PE 10 - 600m, PE 12 - 500m", st: "Deep dropping from 300m for Ruby Snapper and Grouper." },
      { sz: "KGN 1500 TM", br: "PE 6 - 1200m, PE 8 - 1000m, PE 10 - 800m, PE 12 - 650m", st: "Extreme deep dropping with twin-motor lift." },
    ],
    maintenance: [
      { sv: "Basic Full Service (Clean & Lube)", c: "$15 – $30", n: "A conventional 12V DC layout, so any electric-reel technician can strip and re-grease it." },
      { sv: "Power Cable Replacement", c: "Quote on request", n: "Cables and connectors come through Fishing Ferrari's distributors in Europe." },
      { sv: "Motor / Board Replacement", c: "Quote on request", n: "Outside Europe, expect to order parts from Italy." },
    ],
    env: "PTC protection guards the motor, not the board: an unstable boat alternator can still damage the electronics, so run the reel off a dedicated 12V or 14.4V lithium pack. Rinse the power port and dry it before plugging in.",
    logistics: "Fishing Ferrari is a European brand with little distribution outside Europe, so elsewhere the reel and its parts are imports. The KGN 1000 and 1500 TM specs sit very close to Banax's Kaigen 1000 and 1500TM, which is worth knowing before you pay import costs for one.",
    checklist: [
      { h: "Fishing Ferrari or Banax?", pts: ["The published KGN 1000 and 1500 TM capacities match Banax's Kaigen 1000 and 1500TM exactly, and the weights are within 40g.", "Outside Europe, Banax is usually easier to buy and service; the Fishing Ferrari version makes most sense if you're buying in Europe or find it cheaper."] },
      { h: "KGN 1000 vs. KGN 1500 TM", pts: ["The KGN 1000 Evolution is the faster single-motor reel and a kilogram lighter.", "The 1500 TM adds a second motor and 200m more line for the deepest drops."] },
    ],
  },
  {
    id: "hooker",
    logo: { path: "v1797910627/Hooker-Electric-transparent_rdnar1.png", width: 2365, height: 733 },
    name: "Hooker Electric",
    code: "HKR",
    tagline:
      "Not a reel maker but a converter. Hooker takes Shimano Tiagra and Penn International big-game reels and adds a brushless 12V/24V drive with a manual override.",
    philosophy: [
      { t: "Brushless Conversion Drive", d: "A 12V/24V brushless motor of 1–2 horsepower bolted to a proven lever-drag big-game reel. The 130 sizes can take a single or dual motor." },
      { t: "Two-Speed Reels Kept", d: "The Tiagra and International keep their two gear ratios (for example 3.1 and 1.3 on the Tiagra 50), so you can drop to low gear by hand when the motor is off." },
      { t: "Detachable Drive & Manual Override", d: "The drive unit detaches, and the reel can always be wound by hand – the safeguard if power fails mid-fight." },
      { t: "Variable Speed Retrieve", d: "500–1000 ft/min on the 50s, 500+ ft/min on the larger sizes, with autostop and, on the 130s, a wireless two-speed remote." },
    ],
    suffix: [
      { k: "Tiagra 50WLRSA / 80WA / 130A", v: "The Shimano Tiagra models Hooker converts." },
      { k: "Penn 50VISW / 80VISW / 130VIS", v: "The Penn International VI models Hooker converts." },
    ],
    lineup: [
      { s: "Hooker Tiagra / International", t: "Big-Game Conversion Winch", sz: ["Tiagra 50WLRSA", "Tiagra 80WA", "Tiagra 130A", "Penn 50VISW", "Penn 80VISW", "Penn 130VIS"], w: "3265g (Tiagra 80WA)", b: "4+0 to 6+0", dg: [20.4, 45.4, false], mo: "Brushless conversion drive (1–2HP)", pw: "12V / 24V", ej: false, a: "Shimano Tiagra or Penn International VI lever drag and two-speed gearing, with a brushless drive and full manual override. The Penn 130VIS holds 5,025yd of 100lb.", k: "Very expensive; a heavy big-game reel plus a motor, for rod-holder use and boat power only.", ap: "Swordfish deep dropping, tuna, teaser and dredge control, heavy tournament kite fishing.", p: "$4,290 – $5,950+" },
    ],
    capacity: [
      { sz: "50 (Tiagra 50WLRSA / Penn 50VISW)", br: "Mono 80lb - 1575yd (Tiagra) · 100lb - 1810yd, 200lb - 1110yd (Penn)", st: "Daytime Swordfish and heavy deep dropping." },
      { sz: "80 (Tiagra 80WA / Penn 80VISW)", br: "Mono 100lb - 2445yd (Tiagra) · 100lb - 3640yd, 200lb - 2235yd (Penn)", st: "Swordfish at full depth, big tuna, heavy kites." },
      { sz: "130 (Tiagra 130A / Penn 130VIS)", br: "Mono 150lb - 3315yd (Tiagra) · 100lb - 5025yd, 200lb - 3085yd (Penn)", st: "Commercial big game, dredges and the heaviest teasers." },
    ],
    maintenance: [
      { sv: "Reel Service (Tiagra / International)", c: "$35 – $70", n: "The base reel is a standard big-game reel, so any big-game technician can service the drag and gears." },
      { sv: "Drive Unit Service", c: "Quote on request", n: "The conversion drive goes back to Hooker in the US." },
      { sv: "Power Cable / Remote", c: "Quote on request", n: "Parts ordered from the US." },
    ],
    env: "These reels draw heavily at full load, so they need proper boat wiring – a 24V supply where the boat has one – not a portable reel battery. Keep the drive's connectors clean and greased; the reel itself is a sealed big-game design and tolerates spray well.",
    logistics: "Hooker is a US specialist with few dealers outside the US. You buy direct or through an importer, and the drive unit goes back to the US for repair. The upside is that the reel half is a Tiagra or International that big-game technicians everywhere already know.",
    checklist: [
      { h: "Tiagra or Penn International?", pts: ["Pick the Penn International conversion for maximum line capacity – the 80VISW holds far more than the Tiagra 80WA.", "Pick the Tiagra if you already run Tiagras and want one drag feel across the boat."] },
      { h: "Conversion vs. a Miya Epoch", pts: ["A Hooker keeps a big-game lever drag and a manual override – you can fight the fish by hand like a normal reel.", "A Miya CZ hoists harder but is built purely as a winch; choose it for commercial lifting, the Hooker for sport fishing with a motor."] },
    ],
  },
  {
    id: "kristal",
    logo: { path: "v1797910627/Kristal-Fishing-transparent_jkcvmf.png", width: 966, height: 1374 },
    name: "Kristal Fishing",
    code: "KRS",
    tagline:
      "Florida deep-drop machinery. Simple single-speed winches with twin or lever drags, up to a programmable XL 655 with a jigging mode.",
    philosophy: [
      { t: "12V or 24V on Every Model", d: "Each XL runs on 12V or 24V. Current draw scales with size – 5A on the XL 601, 7A on the 621/625 and 12A on the 651/655." },
      { t: "Twin-Drag or Lever Drag", d: "The XL 601 and 651 use Kristal's twin-drag; the XL 621 uses a lever drag. All are built for long, slow, heavy retrieves." },
      { t: "Single Speed or Variable", d: "The basic XLs run one fixed speed (280–420 ft/min depending on model). The 625 and 655 add variable speed, a digital counter and auto-stop." },
      { t: "Programmable XL 655", d: "The flagship XL 655 adds a programmable digital display and a jigging mode – rare on a reel this size." },
    ],
    suffix: [
      { k: "XL 6xx", v: "The electric family; higher numbers are bigger and pull harder." },
      { k: "-N", v: "A variant of the XL 651." },
    ],
    lineup: [
      { s: "XL 601", t: "Kite & Light Specialist", sz: ["XL 601"], w: "2722g", b: "Not published", dg: [18.1, 18.1, false], mo: "DC (5A)", pw: "12V / 24V", ej: false, a: "The smallest Kristal: twin-drag and a simple single-speed retrieve.", k: "2.7kg for an 18kg drag – heavy for its class.", ap: "Kite fishing and lighter deep drops.", p: "$1,900 – $3,570+" },
      { s: "XL 621 / 625", t: "Heavy Commercial", sz: ["XL 621", "XL 625"], w: "6577g – 9072g", b: "Not published", dg: [34.0, 34.0, false], mo: "DC (7A)", pw: "12V / 24V", ej: false, a: "Lever drag on the 621; variable speed, digital counter and auto-stop on the 625.", k: "6.6–9kg; boat-mounted only.", ap: "Heavy deep dropping, Swordfish, big Grouper.", p: "$1,900 – $3,570+" },
      { s: "XL 651 / 655", t: "Commercial Monster", sz: ["XL 651", "XL 651-N", "XL 655"], w: "7711g – 7938g", b: "Not published", dg: [45.4, 45.4, false], mo: "DC (12A)", pw: "12V / 24V", ej: true, a: "The biggest Kristals: 45kg drag, and on the 655 a programmable display with a jigging mode.", k: "Nearly 8kg and a 12A draw; serious boat wiring required.", ap: "Commercial Swordfish and the deepest drops.", p: "$1,900 – $3,570+" },
    ],
    capacity: [
      { sz: "XL 601", br: "Mono 80lb - 1000yd, 130lb - 550–600yd", st: "Kite fishing and lighter deep dropping." },
      { sz: "XL 621 / 625", br: "Mono 130lb - 1000–1350yd, 200lb - 1200yd", st: "Heavy deep dropping and Swordfish." },
      { sz: "XL 651 / 655", br: "130–200lb - 3000–4500ft (about 900–1370m)", st: "Commercial deep drops and Swordfish." },
    ],
    maintenance: [
      { sv: "Basic Full Service", c: "$50 – $95", n: "Large housings and simple mechanics: labour-heavy but not complicated." },
      { sv: "Drag Service", c: "Quote on request", n: "Twin-drag and lever-drag parts come from Kristal in the US." },
      { sv: "Motor / Board Replacement", c: "Quote on request", n: "Parts ordered from the US; the variable-speed boards on the 625 and 655 are the costly ones." },
    ],
    env: "Wire these to the boat's own 12V or 24V system with properly sized cable and a breaker – a 12A draw under load will cook thin wiring. The single-speed models have little electronics to fail; the 625 and 655 boards want the same protection from alternator spikes as any other electric.",
    logistics: "Kristal is a US commercial brand with few dealers outside the US, so elsewhere it's an import. The price range in the factsheet is wide ($1,900 – $3,570+) because it covers the whole XL range.",
    checklist: [
      { h: "Single speed or variable?", pts: ["The single-speed XLs (601, 621, 651) are the simplest and most rugged – fewer electronics to fail far offshore.", "Pay for the 625 or 655 if you want a line counter, auto-stop, and on the 655 a jigging mode."] },
      { h: "Kristal vs. Miya Epoch", pts: ["Both are commercial deep-drop winches. Miya is lighter for its drag (CZ-30 6.3kg at 110kg) and easier to find through Japanese channels.", "Kristal suits US-style Swordfish rigs on mono and is built around 12V/24V boat wiring."] },
    ],
  },
  {
    id: "lindgren",
    logo: { path: "v1797910627/Lindgren-Pitman-transparent_kggwse.png", width: 2118, height: 1312 },
    name: "Lindgren-Pitman",
    code: "LPI",
    tagline:
      "The commercial longline maker's electric reels. Nine to twelve kilograms of anodised aluminium, rated in pounds of pull, built for Swordfish and deep drops off Florida.",
    philosophy: [
      { t: "Rated in Pull, Not Drag", d: "Lindgren-Pitman quotes maximum pull: about 110lb (50kg) on the S2-1200 and SV-1200, and 150lb+ (68kg) on the 24V SV-2400." },
      { t: "Two-Speed or Fully Variable", d: "The S-1200 and S2-1200 have high and low speeds; the SV models are fully variable (100–750 ft/min on the SV-2400)." },
      { t: "Stop-at-Top", d: "Auto stop-at-top halts the retrieve as the rig reaches the surface, alongside a digital line counter." },
      { t: "Brushless on the S2", d: "The S2-1200 moves to a brushless motor; the SV-2400 steps up to 24V." },
    ],
    suffix: [
      { k: "S / S2", v: "Two-speed models; S2 adds the brushless motor." },
      { k: "SV", v: "Variable-speed models." },
      { k: "1200 / 2400", v: "Size and power class; the 2400 is 24V." },
    ],
    lineup: [
      { s: "S-1200 / S2-1200", t: "Commercial Winch", sz: ["S-1200", "S2-1200"], w: "9072g", b: "Not published", dg: [27.2, 27.2, false], mo: "12V DC (brushless on S2-1200)", pw: "12V", ej: false, a: "Two-speed retrieve, 2-stage smooth drag, auto stop-at-top and about 110lb of pull on the S2.", k: "9kg; strictly a mounted reel. Very expensive.", ap: "Swordfish deep dropping, commercial bottom fishing.", p: "$5,950 – $9,520+" },
      { s: "SV-1200 / SV-2400", t: "Industrial Winch", sz: ["SV-1200", "SV-2400"], w: "9072g – 11793g", b: "Not published", dg: [45.4, 45.4, false], mo: "DC, fully variable speed", pw: "12V (SV-1200) / 24V (SV-2400)", ej: false, a: "Fully variable speed and the highest pull in the guide's US group – 150lb+ on the SV-2400.", k: "Up to 11.8kg; needs commercial boat wiring, 24V for the 2400.", ap: "Commercial deep drop, dredge and longline-style fishing.", p: "$5,950 – $9,520+" },
    ],
    capacity: [
      { sz: "S2-1200", br: "Mono 80lb - 2500yd, 200lb - 1200yd", st: "Swordfish and deep commercial drops." },
      { sz: "S-1200 / SV-1200 / SV-2400", br: "Not published", st: "Commercial deep dropping and dredge work." },
    ],
    maintenance: [
      { sv: "Basic Full Service", c: "$60 – $110", n: "Heavy housings and gear trains; labour-intensive." },
      { sv: "Motor / Control Board", c: "Quote on request", n: "Parts from Lindgren-Pitman in the US." },
    ],
    env: "These are built to be bolted to a commercial boat and wired into its power. Use heavy-gauge cable with a breaker, keep the connectors greased, and rinse the reel with fresh water after every trip.",
    logistics: "Dealers are mainly in the US; outside it, the factsheet's $5,950 – $9,520+ is an import estimate. Outside the US, a Miya Epoch CZ or Daiwa Marine Power does the same job with easier access to parts.",
    checklist: [
      { h: "Who is this for?", pts: ["Commercial or charter boats running Swordfish or deep drops every week, wired for 12V or 24V.", "Not for the recreational angler: at 9–12kg and $5,950+, a Shimano BeastMaster MD or Daiwa Seaborg 1200 covers recreational deep dropping for far less."] },
      { h: "S2-1200 vs. SV-2400", pts: ["The S2-1200 is the simpler two-speed brushless 12V reel.", "The SV-2400 adds fully variable speed and 150lb+ of pull, but needs a 24V system."] },
    ],
  },
];

export interface RulerRow {
  b: string;
  vals: string[];
}

export const RULER_COLS: string[] = [
  "Ultra-light / Tai Rubber",
  "Medium / EJ",
  "Heavy 150–250m",
  "Extra heavy 250–400m",
  "Commercial 400m+",
  "Industrial winch",
];

export const RULER_ROWS: RulerRow[] = [
  { b: "Shimano", vals: ["200 / 600", "800 / 1000 / 2000", "3000 / 4000", "MD 6000 / 9000", "MD 12000", "–"] },
  { b: "Daiwa", vals: ["100 / 200", "300 / 400", "500", "750 / 800", "1000 / 1200 · G1800", "Marine Power 3000"] },
  { b: "Banax", vals: ["300C", "500X / 500XP · 7000", "500TM", "1000", "1500TM", "–"] },
  { b: "Miya Epoch", vals: ["–", "–", "–", "CX-4", "CX-9 / CZ-9", "CZ-15 / 20 / 30"] },
  { b: "Penn", vals: ["–", "–", "Fathom 30", "Fathom 50", "Fathom 80", "–"] },
  { b: "Fishing Ferrari", vals: ["–", "–", "KGN 500", "KGN 1000", "KGN 1500 TM", "–"] },
  { b: "Hooker Electric", vals: ["–", "–", "–", "50", "80", "130"] },
  { b: "Kristal Fishing", vals: ["–", "–", "XL 601", "–", "XL 621 / 625", "XL 651 / 655"] },
  { b: "Lindgren-Pitman", vals: ["–", "–", "–", "–", "S-1200 / S2-1200 / SV-1200", "SV-2400"] },
];

// One row per role; cells are keyed by brand id so the table's columns follow BRANDS.
export interface TierRow {
  tier: string;
  cells: Record<string, string>;
}

export const TIER_ROWS: TierRow[] = [
  { tier: "Monster / commercial winch", cells: { shimano: "BeastMaster MD", daiwa: "Seaborg 800–1800 · Seapower · Marine Power", banax: "Kaigen 1500TM", miya: "Command Z (CZ-15/20/30)", penn: "–", ferrari: "KGN 1500 TM", hooker: "Tiagra & International 80–130", kristal: "XL 621 – 655", lindgren: "S & SV series" } },
  { tier: "Palmable flagship", cells: { shimano: "BeastMaster / BM EJ", daiwa: "Seaborg / Seaborg G", banax: "–", miya: "–", penn: "–", ferrari: "–", hooker: "–", kristal: "–", lindgren: "–" } },
  { tier: "High-end workhorse", cells: { shimano: "ForceMaster", daiwa: "Leobritz", banax: "Kaigen 1000 · 7000", miya: "Command CX-9 / CZ-9", penn: "Fathom Electric (cordless)", ferrari: "KGN 1000 Evolution", hooker: "Tiagra & International 50", kristal: "XL 601", lindgren: "–" } },
  { tier: "Budget workhorse", cells: { shimano: "Plays", daiwa: "Tanacom", banax: "Kaigen 300C / 500", miya: "Command CX-4", penn: "–", ferrari: "KGN 500", hooker: "–", kristal: "–", lindgren: "–" } },
];

// ---------------- Tagging / classification for the lineup filter chips ----------------

export type TierTag = "all" | "flagship" | "workhorse" | "winch" | "budget" | "ej" | "cordless" | "v24";

export const TAG_LABELS: Record<TierTag, string> = {
  all: "All",
  flagship: "Flagship",
  workhorse: "Workhorse",
  winch: "Winch",
  budget: "Budget",
  ej: "Programmable jigging",
  cordless: "Cordless",
  v24: "24V capable",
};

export const TAG_ORDER: TierTag[] = ["all", "flagship", "workhorse", "winch", "budget", "ej", "cordless", "v24"];

// Ported faithfully from the source's classify(). Tags are independent checks, not
// mutually exclusive, so a "Standard Flagship" reel legitimately picks up both
// `flagship` and `workhorse` (it contains both "flagship" and "standard"). The
// source's dead `item.sc && item.sc[1] >= 6` branch on the winch check is omitted —
// this guide's lineup items never carry an `sc` field (see the Brand/ReelSeries
// interfaces above), so that branch could never fire in the original either.
export function classify(item: ReelSeries): TierTag[] {
  const tags: TierTag[] = [];
  const s = item.t.toLowerCase();
  if (s.includes("flagship")) tags.push("flagship");
  if (/commercial|winch|monster|industrial/.test(s)) tags.push("winch");
  if (/workhorse|standard|mid-tier|recreational/.test(s)) tags.push("workhorse");
  if (s.includes("budget")) tags.push("budget");
  if (item.ej) tags.push("ej");
  if (/cordless|integrated/i.test(item.pw)) tags.push("cordless");
  if (/24V/.test(item.pw)) tags.push("v24");
  if (tags.length === 0) tags.push("workhorse");
  return tags;
}

export function priceLow(p: string): number {
  const m = p.match(/\$?([\d,]+)/);
  return m ? parseInt(m[1].replace(/,/g, ""), 10) : 0;
}

export function weightLow(w: string): number {
  const m = w.match(/([\d.]+)g/);
  return m ? parseFloat(m[1]) : 0;
}

function parseNums(str: string): number[] {
  return (str.match(/[\d.]+/g) || []).map(Number).filter((n) => !isNaN(n));
}

function priceMid(p: string): number {
  const n = parseNums(p.replace(/,/g, ""));
  return n.length ? (Math.min(...n) + Math.max(...n)) / 2 : 0;
}

function weightRange(w: string): { min: number; max: number } {
  const n = (w.match(/([\d.]+)\s*g/g) || []).map((s) => parseFloat(s));
  return n.length ? { min: Math.min(...n), max: Math.max(...n) } : { min: 0, max: 0 };
}

function bearingCount(b: string): number {
  const n = (b.match(/(\d+)\s*\+/g) || []).map((s) => parseInt(s));
  return n.length ? Math.max(...n) : 0;
}

// [min, max, plusBoolean] -> "min–max(+) kg", or "max(+) kg" when min === max.
export function dragRange(d: DragInfo): string | null {
  if (!d) return null;
  const plus = d[2] ? "+" : "";
  return d[0] === d[1] ? d[1].toFixed(1) + plus + " kg" : d[0].toFixed(1) + "–" + d[1].toFixed(1) + plus + " kg";
}

// ---------------- Quadrant plot support ----------------

// `scMax` is included for parity with the source's AXES object, but no lineup item in
// this guide's data carries a size-class field, so ElectricPoint.scMax is always 0 and
// this axis can never plot a point (see the AXES.scMax entry below and AGENTS.md point
// 7). This is the source's actual behaviour, not a bug we're introducing.
export type AxisKey = "price" | "dragMax" | "wMin" | "wMax" | "scMax" | "bearings";

export interface AxisConfig {
  label: string;
  get: (p: ElectricPoint) => number;
  log: boolean;
  fmt: (v: number) => string;
  low: string;
  high: string;
}

export interface ElectricPoint {
  brand: string;
  brandName: string;
  color: string;
  name: string;
  tier: string;
  adv: string;
  weak: string;
  app: string;
  sizes: string[];
  priceTxt: string;
  wTxt: string;
  bTxt: string;
  drag: DragInfo;
  dragMax: number;
  price: number;
  wMin: number;
  wMax: number;
  bearings: number;
  scMax: number; // always 0 — see the AxisKey comment above
  motor: string | null;
  power: string;
  ej: boolean;
}

// Chart colours, one per brand in BRANDS order. Shimano, Daiwa and Penn use the same hues as the overhead master
// guide; the order was checked with the dataviz palette validator (light surface: every adjacent pair clears the
// normal-vision floor; worst colour-blind pair is 7.9, so the legend and tooltips always name the brand too).
export const BRAND_COLORS: Record<string, string> = {
  shimano: "#2E6FDB",
  daiwa: "#0E9180",
  banax: "#E5701F",
  miya: "#C4398F",
  penn: "#7E57D8",
  ferrari: "#B48A00",
  hooker: "#D13B2E",
  kristal: "#0F9DB0",
  lindgren: "#6E8F1A",
};

export const POINTS: ElectricPoint[] = (() => {
  const pts: ElectricPoint[] = [];
  BRANDS.forEach((b) => {
    b.lineup.forEach((i) => {
      const wr = weightRange(i.w);
      pts.push({
        brand: b.id,
        brandName: b.name,
        color: BRAND_COLORS[b.id],
        name: i.s,
        tier: i.t,
        adv: i.a,
        weak: i.k,
        app: i.ap,
        sizes: i.sz,
        priceTxt: i.p,
        wTxt: i.w,
        bTxt: i.b,
        drag: i.dg,
        dragMax: i.dg ? i.dg[1] : 0,
        price: priceMid(i.p),
        wMin: wr.min,
        wMax: wr.max,
        bearings: bearingCount(i.b),
        scMax: 0,
        motor: i.mo,
        power: i.pw,
        ej: i.ej,
      });
    });
  });
  return pts;
})();

export const AXES: Record<AxisKey, AxisConfig> = {
  price: { label: "Price (USD, midpoint)", get: (p) => p.price, log: true, fmt: (v) => "$" + Math.round(v), low: "Budget", high: "Premium" },
  dragMax: { label: "Max drag (kg, largest confirmed size)", get: (p) => p.dragMax, log: true, fmt: (v) => v.toFixed(v < 10 ? 1 : 0) + "kg", low: "Light drag", high: "Heavy drag" },
  wMin: { label: "Weight – lightest size (g)", get: (p) => p.wMin, log: true, fmt: (v) => Math.round(v) + "g", low: "Featherweight", high: "Heavy" },
  wMax: { label: "Weight – heaviest size (g)", get: (p) => p.wMax, log: true, fmt: (v) => Math.round(v) + "g", low: "Compact range", high: "Deck-monster range" },
  scMax: { label: "Max size class (not tracked for electric reels)", get: (p) => p.scMax, log: true, fmt: (v) => Math.round(v).toString(), low: "Compact", high: "Large" },
  bearings: { label: "Bearing count (BB)", get: (p) => p.bearings, log: false, fmt: (v) => Math.round(v) + " BB", low: "Simple", high: "Refined" },
};

export const DRAG_AXES: Set<AxisKey> = new Set(["dragMax"]);

export const QUAD_LABELS: Record<string, [string, string, string, string]> = {
  "price|dragMax": ["Budget muscle", "Premium winches", "Entry-level, light duty", "Overpriced for the pull"],
  "price|wMin": ["Cheap and heavy", "Expensive and heavy", "Budget featherweights", "Premium featherweights"],
  "price|wMax": ["Budget deck monsters", "Premium deck monsters", "Cheap and compact", "Paying for compactness"],
  "wMin|dragMax": ["Light but brutal", "Heavy and brutal", "Light duty, light weight", "Heavy for what it pulls"],
  "price|bearings": ["Overbuilt for the money", "Flagship refinement", "Bare-bones budget", "Paying for motor, not bearings"],
  "scMax|dragMax": ["Compact, high drag", "Large, high drag", "Compact, light duty", "Large, light duty"],
};

export function median(arr: number[]): number {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
