// Every brand's spinning reel factsheet in one place, for the Spinning Reel Master Guide. Server-only: the loaders
// read CSV files from data/reel-factsheets.

import { loadFactsheet } from "@/lib/reelFactsheet";
import { loadDaiwaFactsheet } from "@/lib/daiwaFactsheet";
import { loadAbuGarciaFactsheet } from "@/lib/abuFactsheet";
import { loadOkumaFactsheet } from "@/lib/okumaFactsheet";
import { loadPennFactsheet } from "@/lib/pennFactsheet";
import { loadQuantumFactsheet } from "@/lib/quantumFactsheet";
import { loadPfluegerFactsheet } from "@/lib/pfluegerFactsheet";
import { loadVanStaalFactsheet } from "@/lib/vanStaalFactsheet";
import { loadLewsFactsheet } from "@/lib/lewsFactsheet";
import { loadThirteenFishingFactsheet } from "@/lib/thirteenFishingFactsheet";
import { loadToadfishFactsheet } from "@/lib/toadfishFactsheet";
import { loadSeviinFactsheet } from "@/lib/seviinFactsheet";
import { loadIrtFactsheet } from "@/lib/irtFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

export interface BrandSource {
  /** URL slug of the brand page under /resources/spinning-reel-guide. */
  slug: string;
  name: string;
  /** The brand's map colour, as on its own page. */
  color: string;
  /**
   * The brand's colour on the master guide's lineup map, where all 13 show at once. Brand colours repeat (five
   * blues, four reds), so this is a separate set: checked with the dataviz palette validator (lightness, chroma,
   * contrast on white, and colour-blind and normal-vision separation between neighbours in this order). Shimano
   * blue and Abu Garcia red were kept; the rest were ordered for separation. Change one only by re-running it.
   */
  chart: string;
  /** The brand's logo tile (4:3, logo centred on the brand colour), as on its Resources card. Van Staal has no logo
   * in Cloudinary, so its tile is a typed wordmark. */
  tile: string;
  /** Where the brand's reels are sold from; "Japan" brands are priced from Japanese list prices. */
  origin: string;
  /** Whether prices have been checked against a shop (false: the factsheet's own list price). */
  pricesChecked: boolean;
  load: () => FactsheetSeries[];
}

export const BRAND_SOURCES: BrandSource[] = [
  {
    slug: "shimano",
    name: "Shimano",
    color: "#0066B3",
    chart: "#2E6FDB",
    origin: "Japan",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_720/c_lpad,w_1280,h_960,b_rgb:0099DC/f_auto,q_auto:best/v1797134393/Shimano_transparent_rchzvb.png",
    load: () => loadFactsheet("shimano-spinning-2026.csv"),
  },
  {
    slug: "daiwa",
    name: "Daiwa",
    color: "#2F6B57",
    chart: "#0E9180",
    origin: "Japan",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_720/c_lpad,w_1280,h_960,b_rgb:000000/f_auto,q_auto:best/v1797134392/Daiwa_transparent_qs6okz.png",
    load: () => loadDaiwaFactsheet("daiwa-spinning-2026.csv"),
  },
  {
    slug: "abu-garcia",
    name: "Abu Garcia",
    color: "#C21D29",
    chart: "#D13B2E",
    origin: "Japan",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_520/c_lpad,w_1280,h_960,b_rgb:D9212E/f_auto,q_auto:best/v1797134391/Abu_Garcia_transparent_ertts7.png",
    load: () => loadAbuGarciaFactsheet("abu-garcia-spinning-2026.csv"),
  },
  {
    slug: "penn",
    name: "Penn",
    color: "#C8102E",
    chart: "#7E57D8",
    origin: "US & Japan",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_560/c_lpad,w_1280,h_960,b_rgb:13317F/f_auto,q_auto:best/v1797134391/Penn_transparent_inu7f1.png",
    load: () => loadPennFactsheet("penn-spinning-2026.csv"),
  },
  {
    slug: "okuma",
    name: "Okuma",
    color: "#1A5DB8",
    chart: "#D12F6B",
    origin: "US & Europe",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_760/c_lpad,w_1280,h_960,b_rgb:0D2A5C/f_auto,q_auto:best/v1797134393/Okuma_transparent_gl089b.png",
    load: () => loadOkumaFactsheet("okuma-spinning-2026.csv"),
  },
  {
    slug: "quantum",
    name: "Quantum",
    color: "#0B5CAD",
    chart: "#E5701F",
    origin: "US",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_820/c_lpad,w_1280,h_960,b_rgb:0B4F96/f_auto,q_auto:best/v1797134392/Quantum_transparent_gifqzv.png",
    load: () => loadQuantumFactsheet("quantum-spinning-2026.csv"),
  },
  {
    slug: "pflueger",
    name: "Pflueger",
    color: "#1B3A6B",
    chart: "#C4398F",
    origin: "US",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_860/b_white,c_lpad,w_1000,h_340/r_28/c_lpad,w_1280,h_960,b_rgb:14284B/f_auto,q_auto:best/v1797134391/Pflueger_transparent_ylzay2.png",
    load: () => loadPfluegerFactsheet("pflueger-spinning-2026.csv"),
  },
  {
    slug: "van-staal",
    name: "Van Staal",
    color: "#2E3640",
    chart: "#6E8F1A",
    origin: "US",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_rgb:16181C/c_lpad,w_1280,h_960,b_rgb:16181C/l_text:Arial_150_bold_letter_spacing_18:VAN%20STAAL,co_rgb:FFFFFF/fl_layer_apply,g_center/f_auto,q_auto:best/v1797134391/Penn_transparent_inu7f1.png",
    load: () => loadVanStaalFactsheet("van-staal-spinning-2026.csv"),
  },
  {
    slug: "lews",
    name: "Lew’s",
    color: "#B5121B",
    chart: "#0F9DB0",
    origin: "US",
    pricesChecked: true,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_820/c_lpad,w_1280,h_960,b_rgb:121212/f_auto,q_auto:best/v1797598041/Lews-transparent_qdfbis.png",
    load: () => loadLewsFactsheet("lews-spinning-2026.csv"),
  },
  {
    slug: "13-fishing",
    name: "13 Fishing",
    color: "#2B2B2B",
    chart: "#B48A00",
    origin: "US",
    pricesChecked: false,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/e_colorize:100,co_white/c_scale,w_860/c_lpad,w_1280,h_960,b_rgb:111111/f_auto,q_auto:best/v1797598039/13-Fishing-transparent_p0igjz.png",
    load: () => loadThirteenFishingFactsheet("13-fishing-spinning-2026.csv"),
  },
  {
    slug: "toadfish",
    name: "Toadfish",
    color: "#0E6577",
    chart: "#4A55C8",
    origin: "US",
    pricesChecked: false,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_900/c_lpad,w_1280,h_960,b_rgb:0E4D5C/f_auto,q_auto:best/v1797598040/Toadfish-Reels-transparent_jnidyk.png",
    load: () => loadToadfishFactsheet("toadfish-spinning-2026.csv"),
  },
  {
    slug: "seviin",
    name: "Seviin",
    color: "#C42019",
    chart: "#1A9A5B",
    origin: "US",
    pricesChecked: false,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_620/b_white,c_lpad,w_760,h_400/r_28/c_lpad,w_1280,h_960,b_rgb:1E2430/f_auto,q_auto:best/v1797598040/Seviin-transparent_xafcjx.png",
    load: () => loadSeviinFactsheet("seviin-spinning-2026.csv"),
  },
  {
    slug: "irt",
    name: "IRT",
    color: "#1F3A6E",
    chart: "#9C5A2E",
    origin: "US",
    pricesChecked: false,
    tile: "https://res.cloudinary.com/dub3h3elq/image/upload/c_scale,w_860/c_lpad,w_1280,h_960,b_rgb:0F1E3D/f_auto,q_auto:best/v1797598040/IRT-Reels-transparent_q6v3lq.png",
    load: () => loadIrtFactsheet("irt-spinning-2026.csv"),
  },
];

export interface BrandLineup {
  brand: BrandSource;
  series: FactsheetSeries[];
}

let cache: BrandLineup[] | null = null;

/** Every brand's series, in BRAND_SOURCES order (read once per build). */
export function loadAllLineups(): BrandLineup[] {
  cache ??= BRAND_SOURCES.map((brand) => ({ brand, series: brand.load() }));
  return cache;
}
