/**
 * The fishing spots on the game's map. To add one, add an entry to PLACES: its pin, depth,
 * fish and look all come from here. Fish are named as in the game's fish table, and a fish
 * only bites where its own depth range overlaps the spot's.
 */
import type { GameLang } from "@/lib/game-i18n";

type RGB = [number, number, number];
type Text = Record<GameLang, string>;

/** How the scene is drawn at a spot. */
export interface PlaceLook {
  /** Midday water colour by depth, shallow to deep. */
  water: { d: number; c: RGB }[];
  /** Depth in metres where the shafts of sunlight have faded out. */
  sunlight: number;
  /** What stands on the horizon. */
  coast: "headland" | "islands" | "distant" | "island" | "rock" | "peaks" | "platform" | "atoll" | "stilts";
  /** The seabed: far layer, near layer. */
  bed: [string, string];
  /** 0 = flat sand, 1 = rocky. */
  rock: number;
  /** How much of the seabed is covered in coral, 0-1. */
  reef: number;
}

export interface Place {
  id: string;
  name: Text;
  area: Text;
  about: Text;
  /** The picture on the map card: the part of its Cloudinary URL after /image/upload/. */
  photo: string;
  region: "peninsula" | "borneo";
  lon: number;
  lat: number;
  /** Which side of the pin its name goes and how far down it is moved, in px, on the whole map and on a phone's half map. */
  pin?: Record<"wide" | "half", ["left" | "right" | "middle", number]>;
  /** Seabed, metres. */
  depth: number;
  /** Which fish live here, and how often each one bites compared with the others. */
  fish: Record<string, number>;
  look: PlaceLook;
}

export const PLACES: Place[] = [
  {
    id: "port-dickson",
    photo: "v1798004418/Port_Dickson_lk94vo.jpg",
    name: { en: "Port Dickson", ms: "Port Dickson" },
    area: { en: "Negeri Sembilan", ms: "Negeri Sembilan" },
    about: {
      en: "Shallow, green Straits water below the Cape Rachado lighthouse. Quick drops and fast fish.",
      ms: "Air Selat yang cetek dan kehijauan di bawah rumah api Tanjung Tuan. Labuhan singkat, ikan pantas.",
    },
    region: "peninsula",
    lon: 101.8,
    lat: 2.52,
    depth: 30,
    fish: {
      "Yellowtail Scad": 5.5, Queenfish: 5.5, "Crescent Grunter": 4, "Yellowfin Barracuda": 3, "Spotted Mackerel": 3, "Fourfinger Threadfin": 3,
      "Golden Snapper": 3, "Common Grouper": 3, "Red Snapper": 2, "Longfin Trevally": 2, "Golden Trevally": 2, "Great Barracuda": 2,
      "Narrow-barred Spanish Mackerel": 2, "Giant Trevally": 1,
    },
    look: {
      water: [{ d: 0, c: [62, 146, 122] }, { d: 9, c: [38, 112, 100] }, { d: 20, c: [22, 78, 76] }, { d: 30, c: [13, 50, 53] }],
      sunlight: 24,
      coast: "headland",
      bed: ["#3a5a4e", "#24413a"],
      rock: 0.25,
      reef: 0.22,
    },
  },
  {
    id: "pulau-sembilan",
    pin: { wide: ["left", -18], half: ["left", -20] },
    photo: "v1798004409/Sembilan_Island_afszoc.jpg",
    name: { en: "Sembilan Island", ms: "Pulau Sembilan" },
    area: { en: "Perak", ms: "Perak" },
    about: {
      en: "Nine jungle islands off Lumut, with rock and coral underneath. Deeper water and stronger fish.",
      ms: "Sembilan pulau berhutan di perairan Lumut, dengan batu dan karang di bawahnya. Lebih dalam, ikan lebih kuat.",
    },
    region: "peninsula",
    lon: 100.55,
    lat: 4.03,
    depth: 40,
    fish: {
      // Percent of bites between 10 m and the bottom, adding up to 100. The two fish that don't
      // live at every depth here are set higher, so that each still comes out at 10%.
      "Hardtail Scad": 15, Houndfish: 23.16, "Crescent Grunter": 12.63, Queenfish: 9, "Bigeye Trevally": 8, Cobia: 7,
      "Yellowtail Scad": 7, "Great Barracuda": 6, "Narrow-barred Spanish Mackerel": 6,
      "Common Grouper": 5, "Golden Snapper": 5, "Golden Trevally": 5, "Coral Trout": 3, "Giant Trevally": 3, Sailfish: 1,
    },
    look: {
      water: [{ d: 0, c: [26, 160, 162] }, { d: 12, c: [14, 122, 142] }, { d: 26, c: [9, 78, 106] }, { d: 40, c: [6, 46, 72] }],
      sunlight: 36,
      coast: "islands",
      bed: ["#1d4354", "#0a1f2c"],
      rock: 1,
      reef: 1,
    },
  },
  {
    // Shares are relative. Here and at the spots below they are percentages adding up to 100,
    // agreed with the site's owner.
    id: "deep-sea", // players' saved choice of spot uses this id, so it stays
    pin: { wide: ["right", -6], half: ["left", 0] },
    photo: "v1798004409/Lucornia_Shoals_hv9twh.jpg",
    name: { en: "Luconia Shoals", ms: "Beting Luconia" },
    area: { en: "Sarawak", ms: "Sarawak" },
    about: {
      en: "Remote reefs far off Miri, where the water drops away to 300 m. Home of the giants and the deep-water fish.",
      ms: "Terumbu terpencil jauh dari Miri, dengan air sedalam 300 m. Rumah ikan gergasi dan ikan laut dalam.",
    },
    region: "borneo",
    lon: 112.6,
    lat: 5.6,
    depth: 300,
    fish: {
      "Dogtooth Tuna": 7.5, "Yellowfin Tuna": 7.5, "Giant Trevally": 7.5, "Bigeye Trevally": 7.5, Amberjack: 7.5, "Ruby Snapper": 7.5,
      "Skipjack Tuna": 5, "Diamond Trevally": 5, "Great Barracuda": 5, Cobia: 5, "Coral Trout": 5, "Mahi-Mahi": 5,
      "Rosy Jobfish": 3.75, "Rusty Jobfish": 3.75, "Common Grouper": 3.75, "Eightbar Grouper": 3.75, "Longnose Emperor": 2.5, "Blue-lined Snapper": 2.5,
      Wahoo: 2.5, Squirrelfish: 2.5,
    },
    look: {
      water: [{ d: 0, c: [22, 150, 172] }, { d: 25, c: [12, 110, 156] }, { d: 70, c: [8, 66, 116] }, { d: 140, c: [5, 34, 72] }, { d: 220, c: [3, 17, 40] }, { d: 300, c: [2, 9, 22] }],
      sunlight: 80,
      coast: "distant",
      bed: ["#0a2233", "#030b14"],
      rock: 1,
      reef: 1,
    },
  },
  {
    id: "jarak",
    photo: "v1798006967/Jarak_Island_x63j68.jpg",
    pin: { wide: ["left", 14], half: ["left", 16] },
    name: { en: "Jarak Island", ms: "Pulau Jarak" },
    area: { en: "Perak", ms: "Perak" },
    about: {
      en: "A lone jungle island far out in the Straits. Strong current, big groupers and hungry trevallies.",
      ms: "Pulau berhutan yang terpencil di tengah Selat. Arus deras, kerapu besar dan ikan GT yang lapar.",
    },
    region: "peninsula",
    lon: 100.1,
    lat: 3.97,
    depth: 60,
    fish: {
      "Giant Trevally": 8.5, "Bigeye Trevally": 8.5, "Narrow-barred Spanish Mackerel": 8.5, "Common Grouper": 7.2, "Giant Grouper": 5.9, "Diamond Trevally": 5.9,
      Cobia: 5.9, Queenfish: 5.9, "Coral Trout": 5.9, "Starry Triggerfish": 5.9, Lizardfish: 5.9, "Great Barracuda": 5.1,
      "Golden Snapper": 4.7, "Mangrove Jack": 4.7, "Longtail Tuna": 3.2, "Mackerel Tuna": 3.2, "Blacktip Reef Shark": 3.2, "Bluefin Trevally": 1.9,
    },
    look: {
      water: [{ d: 0, c: [22, 142, 130] }, { d: 15, c: [11, 106, 110] }, { d: 35, c: [7, 64, 80] }, { d: 60, c: [4, 33, 48] }],
      sunlight: 44,
      coast: "island",
      bed: ["#1a3f50", "#091c29"],
      rock: 0.8,
      reef: 1,
    },
  },
  {
    id: "perak-island",
    photo: "v1798006966/Tukun_Perak_yalbgn.jpg",
    pin: { wide: ["left", 0], half: ["middle", -26] },
    name: { en: "Perak Island", ms: "Pulau Perak" },
    area: { en: "Kedah", ms: "Kedah" },
    about: {
      en: "A bare rock with 100 m cliffs, alone in the middle of the Straits. Giant trevally country.",
      ms: "Batu besar bertebing 100 m di tengah-tengah Selat Melaka. Kawasan ikan GT gergasi.",
    },
    region: "peninsula",
    lon: 98.94,
    lat: 5.68,
    depth: 100,
    fish: {
      "Giant Trevally": 9.4, Queenfish: 9.4, "Common Grouper": 9.4, "Bigeye Trevally": 6.8, "Narrow-barred Spanish Mackerel": 6.3, "Rainbow Runner": 6.3,
      "Great Barracuda": 6.3, Cobia: 6.3, "Coral Trout": 6.3, "Mangrove Jack": 6.3, "Golden Snapper": 4.6, "Red Snapper": 4.6,
      "Dogtooth Tuna": 3, "Longtail Tuna": 3, "Mackerel Tuna": 3, "Bigeye Tuna": 3, "Pearl Perch": 3, "Blacktip Reef Shark": 3,
    },
    look: {
      water: [{ d: 0, c: [26, 116, 156] }, { d: 20, c: [12, 82, 130] }, { d: 50, c: [7, 50, 96] }, { d: 100, c: [3, 22, 48] }],
      sunlight: 60,
      coast: "rock",
      bed: ["#15303f", "#071520"],
      rock: 1,
      reef: 1,
    },
  },
  {
    id: "tioman",
    photo: "v1798007175/Tioman_Island_jkwmxz.jpg",
    pin: { wide: ["right", 0], half: ["middle", -24] },
    name: { en: "Tioman Island", ms: "Pulau Tioman" },
    area: { en: "Pahang", ms: "Pahang" },
    about: {
      en: "Green peaks over clear South China Sea water. Mackerel, cobia and the odd sailfish.",
      ms: "Gunung menghijau dan air Laut China Selatan yang jernih. Tenggiri, haruan tasik dan kadang-kadang ikan layaran.",
    },
    region: "peninsula",
    lon: 104.28,
    lat: 2.85,
    depth: 50,
    fish: {
      "Narrow-barred Spanish Mackerel": 9, Cobia: 8, "Great Barracuda": 7, "Golden Trevally": 6, Queenfish: 5, "Yellowtail Scad": 5,
      Sailfish: 4, "Golden Snapper": 4, "Common Grouper": 4, "Diamond Trevally": 4, "Red Snapper": 4, "Longtail Tuna": 4,
      "Spotted Mackerel": 3, "Mahi-Mahi": 3, "Giant Trevally": 3, "Coral Trout": 3, "Mackerel Tuna": 3, "Yellowfin Barracuda": 3,
      "Painted Sweetlips": 3, "Blue-lined Snapper": 3, Lizardfish: 3, Kembong: 2, "Red Emperor": 2, "Longnose Emperor": 2, "Blacktip Reef Shark": 2, Wahoo: 1,
    },
    look: {
      water: [{ d: 0, c: [34, 176, 182] }, { d: 12, c: [18, 138, 162] }, { d: 28, c: [10, 92, 130] }, { d: 50, c: [6, 52, 88] }],
      sunlight: 44,
      coast: "peaks",
      bed: ["#2f5560", "#10303c"],
      rock: 0.6,
      reef: 1,
    },
  },
  {
    id: "cakerawala",
    photo: "v1798006954/Cakerawala_Rig_qshobq.jpg",
    name: { en: "Cakerawala", ms: "Cakerawala" },
    area: { en: "Kelantan", ms: "Kelantan" },
    about: {
      en: "Gas platforms 150 km off Kota Bharu. Their legs work like a reef and pull in hunters from all around.",
      ms: "Pelantar gas 150 km dari Kota Bharu. Kaki pelantar menjadi tukun yang menarik ikan pemangsa.",
    },
    region: "peninsula",
    lon: 103.2,
    lat: 7.05,
    depth: 60,
    fish: {
      "Giant Trevally": 7.3, "Diamond Trevally": 7.3, "Golden Trevally": 7.3, "Longfin Trevally": 7.3, "Narrow-barred Spanish Mackerel": 7.3, "Bigeye Trevally": 5.3,
      Cobia: 4.8, "Great Barracuda": 4.8, "Red Snapper": 4.8, "Common Grouper": 4.8, Queenfish: 4.5, Wahoo: 4.5,
      "Rainbow Runner": 4.4, Kembong: 4, Houndfish: 4, "Mahi-Mahi": 3.2, "Longtail Tuna": 2.4, "Mackerel Tuna": 2.4,
      "Golden Snapper": 2.4, "Mangrove Jack": 2.4, Amberjack: 2.4, "Painted Sweetlips": 2.4,
    },
    look: {
      water: [{ d: 0, c: [28, 108, 146] }, { d: 15, c: [15, 78, 122] }, { d: 35, c: [8, 48, 90] }, { d: 60, c: [5, 27, 56] }],
      sunlight: 42,
      coast: "platform",
      bed: ["#2a4550", "#0e2029"],
      rock: 0.15,
      reef: 1,
    },
  },
  {
    id: "layang-layang",
    photo: "v1798006990/Layang_Layang_Shoal_mkuglt.jpg",
    pin: { wide: ["right", -14], half: ["left", 0] },
    name: { en: "Layang-Layang Shoals", ms: "Beting Layang-Layang" },
    area: { en: "Sabah", ms: "Sabah" },
    about: {
      en: "A ring of reef 300 km from Sabah, where the wall falls away into the deep. Dogtooth tuna patrol the edge.",
      ms: "Terumbu bulat 300 km dari Sabah, dengan dinding yang menjunam ke laut dalam. Tuna gigi anjing meronda di tepinya.",
    },
    region: "borneo",
    lon: 113.83,
    lat: 7.37,
    depth: 300,
    fish: {
      "Dogtooth Tuna": 7.4, "Giant Trevally": 7.4, "Yellowfin Tuna": 7.4, "Ruby Snapper": 7.4, "Common Grouper": 6.1, "Bluefin Trevally": 4.9,
      "Bigeye Tuna": 4.9, "Skipjack Tuna": 4.9, "Narrow-barred Spanish Mackerel": 4.9, "Great Barracuda": 4.9, "Coral Trout": 4.9, "Red Snapper": 4.9,
      "Red Emperor": 4.9, "Mahi-Mahi": 4, Amberjack: 3.7, "Almaco Jack": 3.7, "Green Jobfish": 2.5, "Rosy Jobfish": 2.5,
      "Rusty Jobfish": 2.5, Wahoo: 2.5, Oilfish: 2.5, "Giant Grouper": 1.2,
    },
    look: {
      water: [{ d: 0, c: [26, 168, 190] }, { d: 25, c: [12, 118, 172] }, { d: 70, c: [7, 70, 130] }, { d: 140, c: [4, 36, 80] }, { d: 220, c: [3, 18, 44] }, { d: 300, c: [2, 9, 24] }],
      sunlight: 90,
      coast: "atoll",
      bed: ["#0b2538", "#030c16"],
      rock: 1,
      reef: 1,
    },
  },
  {
    id: "semporna",
    photo: "v1798006994/Semporna_Coastal_gpzzzz.jpg",
    pin: { wide: ["left", 22], half: ["left", 22] },
    name: { en: "Semporna", ms: "Semporna" },
    area: { en: "Sabah", ms: "Sabah" },
    about: {
      en: "Island peaks and stilt villages on the Celebes Sea, with reef walls close by. A bit of everything, up to dogtooth tuna.",
      ms: "Puncak pulau dan kampung air di Laut Sulawesi, dengan dinding terumbu yang dekat. Pelbagai ikan, hingga tuna gigi anjing.",
    },
    region: "borneo",
    lon: 118.75,
    lat: 4.35,
    depth: 150,
    fish: {
      "Dogtooth Tuna": 6.7, "Giant Trevally": 6.7, Amberjack: 6.7, "Pearl Perch": 6.7, "Ruby Snapper": 6.7, "Red Snapper": 6.7,
      "Common Grouper": 6.7, "Coral Trout": 6.7, "Longnose Emperor": 6.7, "Skipjack Tuna": 4.5, "Bluefin Trevally": 4.4, "Yellowfin Tuna": 4.4,
      "Narrow-barred Spanish Mackerel": 4.4, "Great Barracuda": 4.4, "Mangrove Jack": 4.4, "Green Jobfish": 2.2, "Rusty Jobfish": 2.2, "Bigeye Tuna": 2.2,
      Wahoo: 2.2, Cobia: 2.2, Queenfish: 2.2,
    },
    look: {
      water: [{ d: 0, c: [44, 190, 190] }, { d: 15, c: [18, 148, 176] }, { d: 45, c: [9, 92, 146] }, { d: 95, c: [5, 48, 94] }, { d: 150, c: [3, 24, 54] }],
      sunlight: 64,
      coast: "stilts",
      bed: ["#16384a", "#071724"],
      rock: 0.9,
      reef: 1,
    },
  },
];

/** Luconia Shoals. The cover screen always shows it. */
export const DEEP_SEA = PLACES.find((p) => p.id === "deep-sea")!;

/** Picks what bites at this depth, by how common each fish is here and how well the angler's choices suit it. */
export function pickFish<F extends { name: string; minDepth: number; maxDepth: number }>(place: Place, depth: number, table: F[], favour: (fish: string) => number = () => 1): F {
  const local = table.filter((f) => place.fish[f.name]);
  const inRange = local.filter((f) => depth >= f.minDepth && depth <= f.maxDepth);
  const options = inRange.length > 0 ? inRange : local;
  const odds = (f: F) => place.fish[f.name] * favour(f.name);
  let roll = Math.random() * options.reduce((sum, f) => sum + odds(f), 0);
  return options.find((f) => (roll -= odds(f)) < 0) ?? options[options.length - 1];
}

const KEY = "fishyology_place";
export function readPlace(): Place {
  try {
    const id = localStorage.getItem(KEY);
    return PLACES.find((p) => p.id === id) ?? PLACES[0];
  } catch {
    return PLACES[0];
  }
}
export function savePlace(place: Place) {
  try { localStorage.setItem(KEY, place.id); } catch { /* not remembered, but still chosen */ }
}
