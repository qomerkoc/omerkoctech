import React from "react";
import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import type { Caption } from "@remotion/captions";
import { Video } from "./Video";
import type { KompozisyonProps, VideoVerisi } from "./tipler";

const FPS = 30;

const metaHesapla: CalculateMetadataFunction<KompozisyonProps> = async ({ props }) => {
  const kok = `videolar/${props.slug}`;
  const veri: VideoVerisi = await fetch(staticFile(`${kok}/video.json`)).then((r) => {
    if (!r.ok) throw new Error(`${kok}/video.json bulunamadı`);
    return r.json();
  });

  let altyazilar: Caption[] = [];
  const altyaziDosya = veri.altyazi?.dosya ?? "altyazi.json";
  const r = await fetch(staticFile(`${kok}/${altyaziDosya}`));
  if (r.ok) altyazilar = await r.json();

  let sure = veri.sure;
  if (!sure) {
    const { durationInSeconds } = await getVideoMetadata(staticFile(`${kok}/${veri.aroll}`));
    sure = durationInSeconds - (veri.arollBas ?? 0);
  }

  return {
    durationInFrames: Math.max(1, Math.round(sure * FPS)),
    props: { ...props, veri, altyazilar },
  };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Reels"
      component={Video}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 30}
      defaultProps={{ slug: "ornek", platform: "reels" } as KompozisyonProps}
      calculateMetadata={metaHesapla}
    />
    <Composition
      id="Shorts"
      component={Video}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 30}
      defaultProps={{ slug: "ornek", platform: "shorts" } as KompozisyonProps}
      calculateMetadata={metaHesapla}
    />
  </>
);
