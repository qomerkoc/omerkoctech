import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";

const temizle = (k: string) =>
  k
    .toLocaleLowerCase("tr-TR")
    .replace(/[.,!?;:"'“”‘’()]/g, "")
    .trim();

const Sayfa: React.FC<{
  sayfa: TikTokPage;
  font: string;
  vurguRenk: string;
  yaziRenk: string;
  vurgular: Set<string>;
  konum: number;
}> = ({ sayfa, font, vurguRenk, yaziRenk, vurgular, konum }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const simdiMs = sayfa.startMs + (frame / fps) * 1000;
  const giris = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 6 });

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: `${konum}%` }}>
      <div
        style={{
          fontFamily: font,
          fontWeight: 900,
          fontSize: 82,
          lineHeight: 1.1,
          textAlign: "center",
          maxWidth: 880,
          textTransform: "uppercase",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 34,
          transform: `scale(${0.85 + giris * 0.15})`,
          opacity: giris,
        }}
      >
        {sayfa.tokens.map((t) => {
          const aktif = t.fromMs <= simdiMs && t.toMs > simdiMs;
          const vurgu = vurgular.has(temizle(t.text));
          return (
            <span
              key={t.fromMs}
              style={{
                display: "inline-block",
                color: vurgu || aktif ? vurguRenk : yaziRenk,
                transform: aktif ? "scale(1.06) translateY(-4px)" : "none",
                WebkitTextStroke: "10px black",
                paintOrder: "stroke",
                textShadow: "0 6px 18px rgba(0,0,0,0.55)",
              }}
            >
              {t.text.trim().toLocaleUpperCase("tr-TR")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Altyazi: React.FC<{
  altyazilar: Caption[];
  font: string;
  vurguRenk: string;
  yaziRenk: string;
  vurgular: string[];
  konum: number;
  offsetMs: number; // A-roll'un başlangıç kırpması
}> = ({ altyazilar, font, vurguRenk, yaziRenk, vurgular, konum, offsetMs }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions: altyazilar
          .map((c) => ({ ...c, startMs: c.startMs - offsetMs, endMs: c.endMs - offsetMs }))
          .filter((c) => c.endMs > 0),
        combineTokensWithinMilliseconds: 900,
      }),
    [altyazilar, offsetMs],
  );
  const vurguSet = useMemo(() => new Set(vurgular.map(temizle)), [vurgular]);

  return (
    <>
      {pages.map((sayfa, i) => {
        const sonraki = pages[i + 1] ?? null;
        const basKare = Math.max(0, Math.round((sayfa.startMs / 1000) * fps));
        const bitisMs = sonraki ? Math.min(sonraki.startMs, sayfa.startMs + 2500) : sayfa.startMs + 2500;
        const sure = Math.max(1, Math.round(((bitisMs - sayfa.startMs) / 1000) * fps));
        return (
          <Sequence key={i} from={basKare} durationInFrames={sure} layout="none">
            <Sayfa
              sayfa={sayfa}
              font={font}
              vurguRenk={vurguRenk}
              yaziRenk={yaziRenk}
              vurgular={vurguSet}
              konum={konum}
            />
          </Sequence>
        );
      })}
    </>
  );
};
