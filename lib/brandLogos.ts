// Transparent brand logos in Cloudinary, keyed by their path after /upload/, with the original pixel size so a logo
// can be set at a height that suits its shape. Shared by the "Compared in this guide" rows on the master guides.

export const CLOUDINARY_UPLOAD = "https://res.cloudinary.com/dub3h3elq/image/upload";

// `onWhite`: a version of a mostly white logo with a black outline, used instead of it on a white background.
export const LOGO_SIZES: Record<string, { width: number; height: number; onWhite?: string }> = {
  "v1797134391/Abu_Garcia_transparent_ertts7.png": { width: 1897, height: 1405 },
  "v1797134391/Accurate_transparent_sszxrf.png": { width: 2506, height: 560 },
  "v1797653488/Alutecnos-transparent_lyhjkb.png": { width: 2277, height: 958 },
  "v1797653488/AVET-Reels-transparent_dsnzxf.png": { width: 1971, height: 871 },
  "v1797134391/Banax_transparent_rbear9.png": { width: 2273, height: 931 },
  "v1797134392/Daiwa_transparent_qs6okz.png": { width: 2174, height: 373 },
  "v1797653488/Everol-transparent_av3mpm.png": { width: 2088, height: 714 },
  "v1797910631/Ferrari-Fishing-transparent_mrhydy.png": { width: 2111, height: 836 },
  "v1797653488/Fin-Nor-transparent_iqkq8n.png": { width: 1755, height: 896 },
  "v1797910627/Hooker-Electric-transparent_rdnar1.png": { width: 2365, height: 733 },
  "v1797598040/IRT-Reels-transparent_q6v3lq.png": { width: 2183, height: 802, onWhite: "v1797912185/IRT-Reels-black-outline_xij9vj.png" },
  "v1797912185/IRT-Reels-black-outline_xij9vj.png": { width: 2221, height: 840 },
  "v1797910627/Kristal-Fishing-transparent_jkcvmf.png": { width: 966, height: 1374 },
  "v1797598041/Lews-transparent_qdfbis.png": { width: 1710, height: 1024 },
  "v1797910627/Lindgren-Pitman-transparent_kggwse.png": { width: 2118, height: 1312 },
  "v1797653947/Maxel-transparent_dbm7ug.png": { width: 1354, height: 1102 },
  "v1797134392/Miya_Epoch_transparent_vcdaiz.png": { width: 2000, height: 891 },
  "v1797653947/Oceans-Legacy-transparent_mxxkbi.png": { width: 1996, height: 927 },
  "v1797134393/Okuma_transparent_gl089b.png": { width: 2008, height: 440 },
  "v1797134391/Penn_transparent_inu7f1.png": { width: 1354, height: 993 },
  "v1797134391/Pflueger_transparent_ylzay2.png": { width: 2537, height: 640 },
  "v1797134392/Quantum_transparent_gifqzv.png": { width: 2576, height: 559 },
  "v1797598040/Seviin-transparent_xafcjx.png": { width: 1813, height: 848 },
  "v1797134393/Shimano_transparent_rchzvb.png": { width: 2454, height: 387 },
  "v1797134393/Studio_Ocean_Mark_transparent_wu8sgr.png": { width: 2284, height: 681 },
  "v1797598039/13-Fishing-transparent_p0igjz.png": { width: 2151, height: 864 },
  "v1797598040/Toadfish-Reels-transparent_jnidyk.png": { width: 2112, height: 523, onWhite: "v1797912185/Toadfish-Reels-black-outline_wviuji.png" },
  "v1797912185/Toadfish-Reels-black-outline_wviuji.png": { width: 2146, height: 557 },
  "v1797920742/Ark-Fishing-transparent_g2nstu.png": { width: 2386, height: 528 },
  "v1797920742/Bass-Pro-Shops-transparent_ceftel.png": { width: 2009, height: 1338 },
  "v1797920742/Bates-Fishing-transparent_qkqgbe.png": { width: 1327, height: 1327 },
  "v1797920743/Haibo-transparent_wmgapg.png": { width: 2274, height: 523 },
  "v1797920744/Handing-transparent_vxremf.png": { width: 1434, height: 1180 },
  "v1797920743/KastKing-transparent_wku0m2.png": { width: 1355, height: 1019 },
  "v1797920743/Megabass-transparent_ri6tb6.png": { width: 2511, height: 401 },
  "v1797920743/Piscifun-transparent_kiavsf.png": { width: 1284, height: 1114 },
  "v1797920743/Seahawk-transparent_h7p5ia.png": { width: 1723, height: 1103 },
  "v1797920743/Tailwalk-transparent_it1zif.png": { width: 1746, height: 964 },
};

/** The transparent logo path at the end of a Cloudinary tile URL, unless the tile is a typed wordmark. */
export function logoPathFromTile(tile: string): string | undefined {
  if (tile.includes("l_text:")) return undefined;
  const m = tile.match(/(v\d+\/[^/]+\.png)$/);
  return m && LOGO_SIZES[m[1]] ? m[1] : undefined;
}

/** Logo URL scaled to a given pixel height (2x the display height for sharp screens). */
export function logoUrl(path: string, height: number): string {
  return `${CLOUDINARY_UPLOAD}/c_scale,h_${height},f_auto,q_auto/${path}`;
}
