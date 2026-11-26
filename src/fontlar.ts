import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import liste from "./font-listesi.json";
import type { FontAdi } from "./tipler";

// Fontlar public/fontlar/ altında, internetsiz de çalışır (Türkçe karakterler dahil: latin + latin-ext).
type Kayit = { dosya: string; agirlik: string; aralik: string };
const fontlar = liste as Record<FontAdi, Kayit[]>;

const yuklenen = new Set<FontAdi>();

export const fontYukle = (ad: FontAdi): string => {
  const secilen: FontAdi = fontlar[ad] ? ad : "Montserrat";
  if (!yuklenen.has(secilen)) {
    yuklenen.add(secilen);
    const handle = delayRender(`Font yükleniyor: ${secilen}`);
    Promise.all(
      fontlar[secilen].map((f) =>
        loadFont({
          family: secilen,
          url: staticFile(`fontlar/${f.dosya}`),
          weight: f.agirlik,
          unicodeRange: f.aralik,
        }),
      ),
    )
      .then(() => continueRender(handle))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }
  return `"${secilen}"`;
};
