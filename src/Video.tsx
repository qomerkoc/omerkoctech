import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontYukle } from "./fontlar";
import { Altyazi } from "./sahneler/Altyazi";
import { AraSahne, BaslikKarti, CtaKarti, EkranKaydi, Popup } from "./sahneler/Katmanlar";
import type { KompozisyonProps, Sahne } from "./tipler";

const yol = (slug: string, dosya: string) => `videolar/${slug}/${dosya}`;

/** A-roll: tüm video boyunca akan konuşma videosu + "zoomAroll" sahnelerinde punch-in. */
const Aroll: React.FC<{ src: string; basKare: number; zoomlar: Extract<Sahne, { tip: "zoomAroll" }>[] }> = ({
  src,
  basKare,
  zoomlar,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let olcek = 1;
  for (const z of zoomlar) {
    const b = Math.round(z.bas * fps);
    const e = b + Math.round(z.sure * fps);
    if (frame >= b && frame < e) {
      const s = spring({ frame: frame - b, fps, config: { damping: 200 }, durationInFrames: 5 });
      olcek = interpolate(s, [0, 1], [1, z.olcek ?? 1.15]);
    }
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile(src)}
        startFrom={basKare}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${olcek})` }}
      />
    </AbsoluteFill>
  );
};

export const Video: React.FC<KompozisyonProps> = ({ slug, platform, veri, altyazilar }) => {
  const { fps, durationInFrames } = useVideoConfig();
  if (!veri) return <AbsoluteFill style={{ backgroundColor: "#111" }} />;

  const font = fontYukle(veri.font);
  const anaRenk = veri.renkler.ana;
  const vurguRenk = veri.renkler.vurgu;
  const yaziRenk = veri.renkler.yazi ?? "#FFFFFF";
  const k = (sn: number) => Math.round(sn * fps);
  const ctaSure = k(veri.cta.sure ?? 3);
  const zoomlar = veri.sahneler.filter((s): s is Extract<Sahne, { tip: "zoomAroll" }> => s.tip === "zoomAroll");

  // Altyazı, tam ekran kartların (başlık) üstünde de görünür ama CTA sırasında gizlenir
  const ctaBas = durationInFrames - ctaSure;

  return (
    <AbsoluteFill style={{ backgroundColor: anaRenk }}>
      <Aroll src={yol(slug, veri.aroll)} basKare={k(veri.arollBas ?? 0)} zoomlar={zoomlar} />

      {veri.sahneler.map((s, i) => {
        if (s.tip === "zoomAroll") return null;
        const ic = (() => {
          switch (s.tip) {
            case "ekran":
              return (
                <EkranKaydi
                  src={yol(slug, s.dosya)}
                  kaynakBas={s.kaynakBas ?? 0}
                  zoom={s.zoom}
                  ok={s.ok}
                  anaRenk={anaRenk}
                  vurguRenk={vurguRenk}
                />
              );
            case "baslik":
              return (
                <BaslikKarti
                  metin={s.metin}
                  altMetin={s.altMetin}
                  ikon={s.ikon}
                  font={font}
                  anaRenk={anaRenk}
                  vurguRenk={vurguRenk}
                  yaziRenk={yaziRenk}
                />
              );
            case "popup":
              return (
                <Popup metin={s.metin} ikon={s.ikon} konum={s.konum ?? "ust"} font={font} anaRenk={anaRenk} vurguRenk={vurguRenk} />
              );
            case "araSahne":
              return <AraSahne src={yol(slug, s.dosya)} />;
          }
        })();
        return (
          <Sequence key={i} from={k(s.bas)} durationInFrames={Math.max(1, k(s.sure))} name={`${s.tip} ${s.bas}sn`}>
            {ic}
            {s.sfx ? <Audio src={staticFile(`sfx/${s.sfx}`)} volume={0.7} /> : null}
          </Sequence>
        );
      })}

      {altyazilar && altyazilar.length > 0 ? (
        <Sequence durationInFrames={Math.max(1, ctaBas)} name="Altyazı">
          <Altyazi
            altyazilar={altyazilar}
            font={font}
            vurguRenk={vurguRenk}
            yaziRenk={yaziRenk}
            vurgular={veri.altyazi?.vurgu ?? []}
            konum={veri.altyazi?.konum ?? 26}
            offsetMs={(veri.arollBas ?? 0) * 1000}
          />
        </Sequence>
      ) : null}

      <Sequence from={ctaBas} durationInFrames={ctaSure} name={`CTA ${platform}`}>
        <CtaKarti
          metin={platform === "reels" ? veri.cta.reels.metin : veri.cta.shorts.metin}
          anahtarKelime={platform === "reels" ? veri.cta.reels.anahtarKelime : undefined}
          hesap={platform === "reels" ? (veri.cta.reels.hesap ?? "@omerkoctech") : veri.cta.shorts.hesap}
          font={font}
          anaRenk={anaRenk}
          vurguRenk={vurguRenk}
          yaziRenk={yaziRenk}
        />
        <Audio src={staticFile("sfx/ding.mp3")} volume={0.6} />
      </Sequence>

      {veri.muzik ? (
        <Audio
          src={staticFile(`muzik/${veri.muzik.dosya}`)}
          volume={(f) =>
            interpolate(f, [0, k(0.5), durationInFrames - k(1), durationInFrames], [0, veri.muzik?.ses ?? 0.12, veri.muzik?.ses ?? 0.12, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
          loop
        />
      ) : null}
    </AbsoluteFill>
  );
};
