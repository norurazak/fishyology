/**
 * Species artwork on Cloudinary. To add a fish, upload it and add one line here:
 * the species name (as in the game's fish table) and the part of the Cloudinary URL
 * after /image/upload/, for example "v1794750201/Queenfish-Fishyology_fimay3.jpg".
 * A species with no entry shows the grey fish silhouette on its card.
 */
const BASE = "https://res.cloudinary.com/dub3h3elq/image/upload";

const FISH_IMAGES: Record<string, string> = {
  Queenfish: "v1794750201/Queenfish-Fishyology_fimay3.jpg",
  Cobia: "v1794750805/Cobia_-_Fishyology_dbzjsj.jpg",
  "Mahi-Mahi": "v1794750908/Mahi-Mahi-Fishyology_jmxlzp.jpg",
  Kembong: "v1794908954/Kembong_htkyge.jpg",
  "Great Barracuda": "v1794908953/Great_Barracuda_tuotvc.jpg",
  "Rainbow Runner": "v1794908953/Rainbow_Runner_uszlzg.jpg",
  "Coral Trout": "v1794909493/Coral_Trout_clyxig.jpg",
  "Green Jobfish": "v1794908953/Green_Jobfish_c3274r.jpg",
  "Dogtooth Tuna": "v1794908954/Dogtooth_Tuna_ummy4g.jpg",
  Amberjack: "v1794908957/Amberjack_hdye29.jpg",
  "Ruby Snapper": "v1794908954/Ruby_Snapper_kucxeu.jpg",
  "Rosy Jobfish": "v1794908953/Rosy_Jobfish_qlojse.jpg",
  "Eightbar Grouper": "v1794908953/Eightbar_Grouper_i87tzi.jpg",
  "Narrow-barred Spanish Mackerel": "v1794927200/Narrow_Barred_Spanish_Mackerel_-Fishyology_pnynxh.jpg",
  "Golden Trevally": "v1797996195/Golden_Travelly_spskyh.jpg",
  "Giant Trevally":"v1794927191/Giant_Trevalley_hisk85.jpg",
  Sailfish: "v1794927191/Pacific-Sailfish-Fishyology_krmk0l.jpg",
  "Giant Grouper": "v1798011358/Giant_Grouper_z1q88w.jpg",
  "Almaco Jack": "v1794908953/Almaco_Jack_mz06x2.jpg",
  Oilfish: "v1794908967/Oilfish_jzfzhy.jpg",
  "Crescent Grunter": "v1797997032/Crescent_grunter_eqjc3h.jpg",
  "Yellowtail Scad": "v1797996194/Yellow_Tail_Scad_zyux4e.jpg",
  "Yellowfin Barracuda": "v1797996194/Yellowfin_Barracuda_c1ujnf.jpg",
  "Spotted Mackerel": "v1797996984/Spotted_Mackerel_al8mwj.jpg",
  "Fourfinger Threadfin": "v1797996984/Fourfinger_Threadfin_fsejfu.jpg",
  "Longfin Trevally": "v1797996984/Longfin_Travelly_u0cuwa.jpg",
  "Golden Snapper": "v1797996486/Golden_Snapper_d2y9is.jpg",
  "Red Snapper": "v1797996494/Red_Snapper_dffon6.jpg",
  "Common Grouper": "v1797996194/Common_Grouper_a6bq75.jpg",
  "Hardtail Scad": "v1797999808/Hard-Tail_Scad_l3qvtk.jpg",
  Houndfish: "v1797999808/Houndfish_mcxy7q.jpg",
  "Bigeye Trevally": "v1798002760/Big-Eye_Trevalley_gmuxdy.jpg",
  "Skipjack Tuna": "v1798010721/Skipjack_Tuna_v8n9az.jpg",
  "Bigeye Tuna": "v1798010735/Big_Eye_Tuna_jesutk.jpg",
  Wahoo: "v1798010721/Wahoo_tgv4hj.jpg",
  "Red Emperor": "v1798010720/Red_Emperor_rigyfv.jpg",
  "Yellowfin Tuna": "v1798010894/Yellowfin_Tuna_gsflwk.jpg",
  "Longtail Tuna": "v1798010895/Longtail_Tuna_zrp9rf.jpg",
  "Mangrove Jack": "v1798010897/Mangrove_Jack_hqgmps.jpg",
  "Bluefin Trevally": "v1798010898/Bluefin_Travelly_ab6wj7.jpg",
  "Blue-lined Snapper": "v1798011363/Gemini_Generated_Image_9957a060eadcdab9_ec2rok.jpg",
  "Rusty Jobfish": "v1798011361/Rusty_Jobfish_uikolq.jpg",
  "Painted Sweetlips": "v1798011359/Painted_Sweetlips_rbamji.jpg",
  "Starry Triggerfish": "v1798011356/Trigger_Fish_fofetq.jpg",
  Lizardfish: "v1798011355/Lizard_Fish_m33bjc.jpg",
  Squirrelfish: "v1798011355/Squirrel_Fish_ddz4en.jpg",
  "Blacktip Reef Shark": "v1798011354/Black_Tip_Reef_Shark_obuxox.jpg",
  "Mackerel Tuna": "v1798011693/Mackerel_Tuna_ymzuxe.jpg",
  "Diamond Trevally": "v1798011692/Diamond_Travelly_khcbpf.jpg",
  "Longnose Emperor": "v1798011696/Longnose_Emperor_vixzvt.jpg",
  "Pearl Perch": "v1798011693/Pearl_Pearch_zf6utc.jpg",
};

/** Fish with fins too tall for the crop below: shown whole, with the background extended. */
const SHOW_WHOLE = new Set(["Longfin Trevally", "Diamond Trevally"]);

/**
 * A 720 px wide, modern-format version of the species image, or null if there is none yet.
 * Every image is cropped to Cobia's shape (2752 x 1536), so all species sit in the card's
 * picture area at the same size, whatever shape the original was uploaded in.
 */
export function fishImageUrl(name: string): string | null {
  const path = FISH_IMAGES[name];
  const fit = SHOW_WHOLE.has(name) ? "c_pad,ar_2752:1536,b_auto:border" : "c_fill,ar_2752:1536,g_center";
  return path ? `${BASE}/f_auto,q_auto,${fit},w_720/${path}` : null;
}
