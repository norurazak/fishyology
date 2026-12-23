import type { GameLang } from "@/lib/game-i18n";

/** A scientific name and one-line description for each species, shown on the catch card. */
export const FISH_INFO: Record<string, { sci: string; en: string; ms: string }> = {
  "Kembong": {
    sci: "Rastrelliger kanagurta",
    en: "A schooling mackerel of Malaysia's coastal waters, filtering plankton in dense shoals and a staple of local kitchens.",
    ms: "Ikan kembung yang berkumpulan di perairan pantai Malaysia, menapis plankton dalam kawanan padat dan hidangan asas dapur tempatan.",
  },
  "Queenfish": {
    sci: "Scomberoides commersonnianus",
    en: "A fast, silver jack with dark blotches along its side that chases small fish and bursts into sudden, flashy runs.",
    ms: "Ikan jek perak yang laju dengan tompok gelap di sisi, memburu ikan kecil dan meluru tiba-tiba dengan larian yang mengejutkan.",
  },
  "Mahi-Mahi": {
    sci: "Coryphaena hippurus",
    en: "A fast-growing, gold-and-green open-ocean hunter, famous for leaping clear of the water when hooked.",
    ms: "Pemburu lautan terbuka yang cepat membesar, berwarna emas dan hijau, terkenal melompat keluar dari air apabila terkail.",
  },
  "Great Barracuda": {
    sci: "Sphyraena barracuda",
    en: "A long, silver ambush predator with a mouthful of fangs that strikes from stillness in one violent burst.",
    ms: "Pemangsa penyergap yang panjang dan keperakan dengan mulut penuh taring, menyerang dari keadaan diam dalam satu letusan ganas.",
  },
  "Narrow-barred Spanish Mackerel": {
    sci: "Scomberomorus commerson",
    en: "A streamlined Spanish mackerel with narrow bars, built for blistering runs and prized across the region as a table fish.",
    ms: "Ikan tenggiri yang ramping dengan belang halus, dibina untuk larian pantas dan dihargai di seluruh rantau sebagai ikan hidangan.",
  },
  "Rainbow Runner": {
    sci: "Elagatis bipinnulata",
    en: "A slender jack with blue and yellow stripes that cruises offshore in fast, tight schools.",
    ms: "Ikan jek langsing berjalur biru dan kuning yang meronda di lepas pantai dalam kawanan laju dan padat.",
  },
  "Golden Trevally": {
    sci: "Gnathanodon speciosus",
    en: "A golden jack that roots along the bottom for small prey, then fights with strong, steady pulls.",
    ms: "Ikan jek keemasan yang mencari mangsa kecil di dasar, kemudian melawan dengan tarikan yang kuat dan mantap.",
  },
  "Cobia": {
    sci: "Rachycentron canadum",
    en: "A solitary, broad-headed fish that often shadows rays and sharks, and a dogged, tireless fighter.",
    ms: "Ikan bersendirian berkepala lebar yang sering mengekori pari dan jerung, dan pelawan yang gigih serta tidak penat.",
  },
  "Coral Trout": {
    sci: "Plectropomus leopardus",
    en: "A red, blue-spotted reef predator that ambushes prey around coral and bolts for cover the moment it is hooked.",
    ms: "Pemangsa terumbu merah berbintik biru yang menyergap mangsa di sekitar karang dan meluru berlindung sebaik sahaja terkail.",
  },
  "Giant Trevally": {
    sci: "Caranx ignobilis",
    en: "The reef's heavyweight jack, thick-shouldered and relentless, known for smashing lures and fighting to the last.",
    ms: "Jek berat terumbu yang bahunya tebal dan tidak mengalah, terkenal menerkam umpan dan melawan sehingga akhir.",
  },
  "Sailfish": {
    sci: "Istiophorus platypterus",
    en: "A billfish with a towering sail-like fin, among the fastest in the sea, making long runs and leaps across the surface.",
    ms: "Ikan paruh dengan sirip tinggi seperti layar, antara yang terpantas di laut, membuat larian panjang dan lompatan di permukaan.",
  },
  "Green Jobfish": {
    sci: "Aprion virescens",
    en: "A deep-bodied, olive-green snapper that prowls reefs and drop-offs and darts hard when it feels the hook.",
    ms: "Ikan merah berbadan dalam dan hijau zaitun yang meronda di terumbu dan cerun curam, meluru laju apabila terasa kail.",
  },
  "Dogtooth Tuna": {
    sci: "Gymnosarda unicolor",
    en: "A reef-edge tuna with conical teeth and one of the hardest pulls in the sea, with an explosive first run.",
    ms: "Tuna tepi terumbu bergigi tirus dengan tarikan antara yang paling kuat di laut, bermula dengan larian pertama yang meletup.",
  },
  "Amberjack": {
    sci: "Seriola dumerili",
    en: "A powerful, deep-diving jack with an amber stripe through the eye, famous for sheer endurance.",
    ms: "Ikan jek yang kuat dan menyelam dalam dengan jalur ambar melalui mata, terkenal dengan ketahanan yang luar biasa.",
  },
  "Ruby Snapper": {
    sci: "Etelis carbunculus",
    en: "A deep-water red snapper of rocky slopes, giving a slow, heavy and honest pull all the way up.",
    ms: "Ikan merah laut dalam di cerun berbatu, memberi tarikan yang perlahan, berat dan jujur sepanjang perjalanan ke atas.",
  },
  "Rosy Jobfish": {
    sci: "Pristipomoides filamentosus",
    en: "A pink-tinted snapper of the deep slopes, prized at the table and found hundreds of metres down.",
    ms: "Ikan merah kemerah-jambuan di cerun dalam, dihargai sebagai hidangan dan ditemui ratusan meter ke bawah.",
  },
  "Eightbar Grouper": {
    sci: "Hyporthodus octofasciatus",
    en: "A heavy grouper of the deep reef, banded with dark bars, that dives for caves and ledges the moment it is hooked.",
    ms: "Kerapu berat di terumbu dalam dengan belang gelap, menyelam ke gua dan tebing sebaik sahaja terkail.",
  },
  "Almaco Jack": {
    sci: "Seriola rivoliana",
    en: "A dark, deep-bodied jack that patrols reefs and open water and wears anglers down with tireless pulling.",
    ms: "Ikan jek gelap berbadan dalam yang meronda di terumbu dan air terbuka, memenatkan pemancing dengan tarikan yang tidak kenal lelah.",
  },
  "Oilfish": {
    sci: "Ruvettus pretiosus",
    en: "A dark, rough-skinned deep-water fish with very oily flesh, sluggish but crushingly heavy on the line.",
    ms: "Ikan laut dalam berkulit kasar dan gelap dengan isi sangat berminyak, lembap tetapi sangat berat pada tali.",
  },
  "Giant Grouper": {
    sci: "Epinephelus lanceolatus",
    en: "The largest bony fish of the coral reef, an enormous grouper that swallows prey whole and dives for cover.",
    ms: "Ikan bertulang terbesar di terumbu karang, kerapu gergasi yang menelan mangsa bulat-bulat dan menyelam untuk berlindung.",
  },
  "Crescent Grunter": {
    sci: "Terapon jarbua",
    en: "A small, striped fish of sandy shores and river mouths, named after the curved dark bands on its back. It grunts when caught.",
    ms: "Ikan kecil berbelang di pantai berpasir dan kuala sungai, dinamakan sempena jalur gelap melengkung di belakangnya. Ia berbunyi apabila ditangkap.",
  },
  "Yellowtail Scad": {
    sci: "Atule mate",
    en: "A small, fast schooling scad with a yellow tail and faint bars, common in coastal waters and a favourite meal for bigger hunters.",
    ms: "Ikan kecil pantas yang berkumpulan dengan ekor kuning dan belang samar, biasa di perairan pantai dan menjadi santapan pemangsa lebih besar.",
  },
  "Yellowfin Barracuda": {
    sci: "Sphyraena flavicauda",
    en: "A slim, small barracuda with two yellow-brown stripes and a yellow tail that hunts in schools over shallow reefs.",
    ms: "Alu-alu kecil yang ramping dengan dua jalur kuning keperangan dan ekor kuning, memburu secara berkumpulan di terumbu cetek.",
  },
  "Spotted Mackerel": {
    sci: "Scomberomorus guttatus",
    en: "A smaller cousin of the Spanish mackerel, marked with rows of dark spots instead of bars, and a prized table fish.",
    ms: "Saudara kecil tenggiri batang, bertanda barisan tompok gelap dan bukannya belang, serta ikan hidangan yang digemari.",
  },
  "Fourfinger Threadfin": {
    sci: "Eleutheronema tetradactylum",
    en: "Known as senangin, a silver hunter of murky coasts that feels for prey with four thread-like feelers under its head.",
    ms: "Ikan senangin, pemburu keperakan di pantai keruh yang mengesan mangsa dengan empat sesungut halus di bawah kepalanya.",
  },
  "Longfin Trevally": {
    sci: "Atropus armatus",
    en: "A deep-bodied silver trevally whose fins trail behind it in long, fine threads. It uses its flat side to pull hard for its size.",
    ms: "Ikan jek keperakan berbadan lebar dengan sirip yang memanjang seperti benang halus. Badannya yang leper membuat tarikannya kuat.",
  },
  "Golden Snapper": {
    sci: "Lutjanus johnii",
    en: "Known as jenahak, a golden snapper with a dark spot on its back, found around reefs and wrecks and highly prized by local anglers.",
    ms: "Ikan jenahak, berwarna keemasan dengan tompok gelap di belakang, menghuni karang dan kapal karam serta sangat diburu pemancing tempatan.",
  },
  "Red Snapper": {
    sci: "Lutjanus malabaricus",
    en: "Known as ikan merah, a bright red snapper of deeper reefs and rubble, and one of Malaysia's best-loved table fish.",
    ms: "Ikan merah, penghuni karang dan dasar berbatu yang lebih dalam, antara ikan hidangan paling digemari di Malaysia.",
  },
  "Common Grouper": {
    sci: "Epinephelus coioides",
    en: "The everyday kerapu, a thick, mottled ambusher that waits among rocks and wrecks, then swallows its prey whole.",
    ms: "Kerapu yang biasa ditemui, penyerang hendap berbadan tebal dan bertompok yang menunggu di celah batu dan kapal karam, lalu menelan mangsanya bulat-bulat.",
  },
  "Hardtail Scad": {
    sci: "Megalaspis cordyla",
    en: "Known as cencaru, a torpedo-shaped scad with hard, bony plates along its tail that travels in fast, hungry schools.",
    ms: "Ikan cencaru, berbentuk torpedo dengan sisik keras di sepanjang ekornya, bergerak dalam kawanan yang pantas dan lapar.",
  },
  "Houndfish": {
    sci: "Tylosurus crocodilus",
    en: "Known as todak, a long needle-jawed hunter of the surface that leaps and skips across the water when hooked.",
    ms: "Ikan todak, pemburu permukaan yang panjang dengan muncung tajam seperti jarum, melompat di atas air apabila terkail.",
  },
  "Bigeye Trevally": {
    sci: "Caranx sexfasciatus",
    en: "A silver trevally with large eyes for hunting in the dark. It gathers in big schools by day and spreads out to feed at night.",
    ms: "Ikan jek keperakan bermata besar untuk memburu dalam gelap. Berkumpul dalam kawanan besar pada siang hari dan berpecah mencari makan pada waktu malam.",
  },
  "Longtail Tuna": {
    sci: "Thunnus tonggol",
    en: "Known as aya, a slim coastal tuna that races after baitfish in fast, tight schools.",
    ms: "Ikan aya, tuna pantai yang ramping dan memburu ikan umpan dalam kawanan yang laju dan padat.",
  },
  "Mackerel Tuna": {
    sci: "Euthynnus affinis",
    en: "Known as tongkol, a small, hard-pulling tuna with wavy lines on its back, common around islands and current lines.",
    ms: "Ikan tongkol, tuna kecil yang kuat dengan corak beralun di belakang, biasa ditemui di sekitar pulau dan garisan arus.",
  },
  "Yellowfin Tuna": {
    sci: "Thunnus albacares",
    en: "A blue-water tuna with long yellow fins, built to run fast and far, then circle deep under the boat.",
    ms: "Tuna laut dalam dengan sirip kuning yang panjang, mampu meluru laju dan jauh, kemudian berpusing di bawah bot.",
  },
  "Bigeye Tuna": {
    sci: "Thunnus obesus",
    en: "A thick-bodied tuna with large eyes for hunting in deep, dim water, and the stamina to match its weight.",
    ms: "Tuna berbadan tebal dengan mata besar untuk memburu di air dalam yang gelap, serta tenaga yang setanding beratnya.",
  },
  "Skipjack Tuna": {
    sci: "Katsuwonus pelamis",
    en: "A small, striped ocean tuna that feeds in huge, fast-moving schools near the surface.",
    ms: "Tuna lautan bersaiz kecil dengan belang di perut, makan dalam kawanan besar yang bergerak pantas dekat permukaan.",
  },
  "Wahoo": {
    sci: "Acanthocybium solandri",
    en: "A long, striped, razor-toothed hunter of open water, and one of the fastest fish in the sea.",
    ms: "Pemburu laut terbuka yang panjang, berbelang dan bergigi tajam, antara ikan terpantas di laut.",
  },
  "Diamond Trevally": {
    sci: "Alectis indica",
    en: "Known as ebek or cermin, a flat, mirror-silver trevally shaped like a diamond. It fights in wide, heavy circles.",
    ms: "Ikan ebek atau cermin, jek leper berkilat seperti cermin dan berbentuk berlian. Ia melawan dalam pusingan yang lebar dan berat.",
  },
  "Bluefin Trevally": {
    sci: "Caranx melampygus",
    en: "An electric-blue trevally that hunts along reef edges in small packs and strikes without warning.",
    ms: "Ikan jek biru terang yang memburu di tepi terumbu dalam kumpulan kecil dan menyerang tanpa amaran.",
  },
  "Mangrove Jack": {
    sci: "Lutjanus argentimaculatus",
    en: "Known as siakap merah, a copper-red snapper that grows up in mangroves, then moves to deep reefs. A stubborn, dirty fighter.",
    ms: "Ikan siakap merah, membesar di kawasan bakau lalu berpindah ke terumbu dalam. Pelawan yang degil dan suka masuk ke celah batu.",
  },
  "Red Emperor": {
    sci: "Lutjanus sebae",
    en: "A deep-bodied snapper with bold red bands, found on outer banks and prized as a table fish.",
    ms: "Ikan merah berbadan tebal dengan jalur merah yang jelas, menghuni beting luar dan sangat digemari sebagai hidangan.",
  },
  "Longnose Emperor": {
    sci: "Lethrinus olivaceus",
    en: "Known as landuk, the largest of the emperors, with a long, sloping snout for digging out prey on reef slopes.",
    ms: "Ikan landuk, ahli keluarga landuk yang terbesar, dengan muncung panjang untuk mencari mangsa di cerun terumbu.",
  },
  "Blue-lined Snapper": {
    sci: "Lutjanus kasmira",
    en: "A small, bright yellow snapper with four blue stripes that gathers in large schools over the reef.",
    ms: "Ikan merah kecil berwarna kuning terang dengan empat jalur biru, berkumpul dalam kawanan besar di atas terumbu.",
  },
  "Pearl Perch": {
    sci: "Glaucosoma spp.",
    en: "A chunky, silver, big-eyed fish of deep seabed mounds, and one of the finest to eat.",
    ms: "Ikan keperakan yang tebal dan bermata besar di busut dasar laut dalam, antara yang paling sedap dimakan.",
  },
  "Rusty Jobfish": {
    sci: "Aphareus rutilans",
    en: "Known as kerisi bali, a slender, rust-red snapper with a forked tail that hunts along deep drop-offs.",
    ms: "Ikan kerisi bali, ikan merah ramping berwarna karat dengan ekor bercabang, memburu di sepanjang cerun laut dalam.",
  },
  "Painted Sweetlips": {
    sci: "Diagramma pictum",
    en: "Known as kaci, a thick-lipped grey fish that sifts the sand beside reefs, pipelines and wrecks.",
    ms: "Ikan kaci, ikan kelabu berbibir tebal yang mencari makan di pasir berhampiran terumbu, paip dan kapal karam.",
  },
  "Starry Triggerfish": {
    sci: "Abalistes stellaris",
    en: "Known as ayam-ayam, a tough-skinned fish of sand and rubble with strong teeth that crush shells.",
    ms: "Ikan ayam-ayam, ikan berkulit keras di dasar berpasir dengan gigi kuat yang memecahkan cangkerang.",
  },
  "Lizardfish": {
    sci: "Saurida spp.",
    en: "Known as conor, a slim, toothy ambusher that lies flat on the sand and grabs whatever swims past.",
    ms: "Ikan conor, penyerang hendap yang ramping dan bergigi, berbaring di pasir lalu menyambar apa sahaja yang lalu.",
  },
  "Squirrelfish": {
    sci: "Sargocentron spp.",
    en: "Known as ikan durian for its spines, a red, big-eyed fish that hides in the reef by day and feeds at night.",
    ms: "Ikan durian, dinamakan kerana durinya. Ikan merah bermata besar yang bersembunyi di karang pada siang hari dan makan pada waktu malam.",
  },
  "Blacktip Reef Shark": {
    sci: "Carcharhinus melanopterus",
    en: "A sleek reef shark with black-tipped fins that often turns up when it senses a hooked fish.",
    ms: "Yu terumbu yang tangkas dengan hujung sirip hitam, sering muncul apabila mengesan ikan yang terkail.",
  },
};

export function fishInfo(name: string, lang: GameLang) {
  const info = FISH_INFO[name];
  return info ? { sci: info.sci, text: lang === "ms" ? info.ms : info.en } : null;
}
