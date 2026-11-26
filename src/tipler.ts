import type { Caption } from "@remotion/captions";

export type Platform = "reels" | "shorts";

export type FontAdi = "Montserrat" | "Poppins" | "Inter" | "Anton" | "Bebas Neue";

/** Kurgu planındaki tek bir üst katman sahnesi. A-roll (kameraya konuşma) hep en altta akar, sesi oradan gelir. */
export type Sahne =
  | {
      tip: "ekran"; // ekran kaydı (ChatGPT, araç ekranı)
      bas: number; // saniye
      sure: number; // saniye
      dosya: string; // videolar/<slug>/ altındaki dosya, ör. "ekran1.mp4"
      kaynakBas?: number; // ekran kaydının kaçıncı saniyesinden başlasın
      zoom?: { baslangic: number; bitis: number; x?: number; y?: number }; // x,y: 0-100 odak noktası (%)
      ok?: { x: number; y: number; aci?: number }; // ekran üstünde ok işareti (%)
      sfx?: string;
    }
  | {
      tip: "baslik"; // tam ekran başlık kartı
      bas: number;
      sure: number;
      metin: string;
      altMetin?: string;
      ikon?: string; // emoji
      sfx?: string;
    }
  | {
      tip: "popup"; // A-roll üstünde küçük ikon/yazı pop-up
      bas: number;
      sure: number;
      metin?: string;
      ikon?: string;
      konum?: "ust" | "orta" | "alt";
      sfx?: string;
    }
  | {
      tip: "araSahne"; // B-roll video ya da görsel
      bas: number;
      sure: number;
      dosya: string;
      sfx?: string;
    }
  | {
      tip: "zoomAroll"; // A-roll'a punch-in zoom
      bas: number;
      sure: number;
      olcek?: number; // varsayılan 1.15
    };

export type VideoVerisi = {
  baslik: string;
  renkler: { ana: string; vurgu: string; yazi?: string };
  font: FontAdi;
  aroll: string; // ör. "aroll.mp4"
  arollBas?: number; // A-roll'un kaçıncı saniyesinden başlasın
  sure?: number; // saniye; boşsa A-roll uzunluğu kullanılır
  muzik?: { dosya: string; ses?: number }; // dosya: public/muzik/ altında
  altyazi?: { dosya?: string; vurgu?: string[]; konum?: number }; // konum: alttan % (varsayılan 26)
  sahneler: Sahne[];
  cta: {
    reels: { metin: string; anahtarKelime: string; hesap?: string }; // hesap varsayılan "@omerkoctech"
    shorts: { metin: string; hesap?: string };
    sure?: number; // CTA kartı son kaç saniye (varsayılan 3)
  };
};

export type KompozisyonProps = {
  slug: string;
  platform: Platform;
  veri?: VideoVerisi;
  altyazilar?: Caption[];
  arollSure?: number;
};
