import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

const resimMi = (dosya: string) => /\.(png|jpe?g|webp|gif)$/i.test(dosya);

/** Ekran kaydı: yumuşak zoom/pan + istenirse ok işareti. Ses kapalı (ses A-roll'dan gelir). */
export const EkranKaydi: React.FC<{
  src: string;
  kaynakBas: number;
  zoom?: { baslangic: number; bitis: number; x?: number; y?: number };
  ok?: { x: number; y: number; aci?: number };
  vurguRenk: string;
  anaRenk: string;
}> = ({ src, kaynakBas, zoom, ok, vurguRenk, anaRenk }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const giris = spring({ frame, fps, config: { damping: 18, stiffness: 160 } });
  const ilerleme = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const olcek = zoom ? interpolate(ilerleme, [0, 1], [zoom.baslangic, zoom.bitis]) : 1;
  const ox = zoom?.x ?? 50;
  const oy = zoom?.y ?? 50;

  return (
    <AbsoluteFill style={{ backgroundColor: anaRenk, justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: "92%",
          height: "78%",
          borderRadius: 36,
          overflow: "hidden",
          boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          border: `6px solid ${vurguRenk}`,
          transform: `scale(${0.8 + giris * 0.2}) translateY(${(1 - giris) * 120}px)`,
          position: "relative",
          backgroundColor: "#000",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${olcek})`,
            transformOrigin: `${ox}% ${oy}%`,
          }}
        >
          {resimMi(src) ? (
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          ) : (
            <OffthreadVideo
              src={staticFile(src)}
              muted
              startFrom={Math.round(kaynakBas * fps)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          )}
        </div>
        {ok ? <Ok x={ok.x} y={ok.y} aci={ok.aci ?? 135} renk={vurguRenk} /> : null}
      </div>
    </AbsoluteFill>
  );
};

export const Ok: React.FC<{ x: number; y: number; aci: number; renk: string }> = ({ x, y, aci, renk }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const giris = spring({ frame: frame - 8, fps, config: { damping: 10 } });
  const zipla = Math.sin(frame / 4) * 10;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) rotate(${aci}deg) translateX(${-60 - zipla}px) scale(${giris})`,
      }}
    >
      <svg width="170" height="90" viewBox="0 0 170 90">
        <path
          d="M5 45 H125 M95 12 L140 45 L95 78"
          stroke={renk}
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,.6))" }}
        />
      </svg>
    </div>
  );
};

/** Tam ekran başlık kartı. */
export const BaslikKarti: React.FC<{
  metin: string;
  altMetin?: string;
  ikon?: string;
  font: string;
  anaRenk: string;
  vurguRenk: string;
  yaziRenk: string;
}> = ({ metin, altMetin, ikon, font, anaRenk, vurguRenk, yaziRenk }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g1 = spring({ frame, fps, config: { damping: 12 } });
  const g2 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const g3 = spring({ frame: frame - 12, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, ${vurguRenk}33 0%, ${anaRenk} 60%)`,
        backgroundColor: anaRenk,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: font,
        padding: 80,
        textAlign: "center",
      }}
    >
      {ikon ? <div style={{ fontSize: 200, transform: `scale(${g1}) rotate(${(1 - g1) * -30}deg)` }}>{ikon}</div> : null}
      <div
        style={{
          fontSize: 110,
          fontWeight: 900,
          color: yaziRenk,
          lineHeight: 1.05,
          marginTop: 30,
          textTransform: "uppercase",
          transform: `translateY(${(1 - g2) * 80}px)`,
          opacity: g2,
        }}
      >
        {metin.toLocaleUpperCase("tr-TR")}
      </div>
      {altMetin ? (
        <div
          style={{
            marginTop: 36,
            fontSize: 54,
            fontWeight: 700,
            color: anaRenk,
            backgroundColor: vurguRenk,
            padding: "14px 34px",
            borderRadius: 20,
            transform: `scale(${g3})`,
          }}
        >
          {altMetin}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** A-roll üstünde pop-up ikon / etiket. */
export const Popup: React.FC<{
  metin?: string;
  ikon?: string;
  konum: "ust" | "orta" | "alt";
  font: string;
  anaRenk: string;
  vurguRenk: string;
}> = ({ metin, ikon, konum, font, anaRenk, vurguRenk }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const giris = spring({ frame, fps, config: { damping: 9, stiffness: 180 } });
  const cikis = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const top = konum === "ust" ? "16%" : konum === "orta" ? "42%" : "60%";
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontFamily: font,
          fontWeight: 900,
          fontSize: 64,
          color: anaRenk,
          backgroundColor: vurguRenk,
          padding: metin ? "18px 40px" : "10px 24px",
          borderRadius: 999,
          boxShadow: "0 14px 40px rgba(0,0,0,.45)",
          transform: `scale(${giris * cikis}) rotate(${(1 - giris) * 8}deg)`,
        }}
      >
        {ikon ? <span style={{ fontSize: metin ? 72 : 130 }}>{ikon}</span> : null}
        {metin ? <span>{metin.toLocaleUpperCase("tr-TR")}</span> : null}
      </div>
    </AbsoluteFill>
  );
};

/** B-roll: video ya da görsel, hafif Ken Burns. */
export const AraSahne: React.FC<{ src: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const olcek = interpolate(frame, [0, durationInFrames], [1.05, 1.15]);
  const stil: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: `scale(${olcek})`,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {resimMi(src) ? <Img src={staticFile(src)} style={stil} /> : <OffthreadVideo src={staticFile(src)} muted style={stil} />}
    </AbsoluteFill>
  );
};

/** Son saniyelerdeki CTA kartı (platforma göre metin). */
export const CtaKarti: React.FC<{
  metin: string;
  anahtarKelime?: string;
  hesap?: string;
  font: string;
  anaRenk: string;
  vurguRenk: string;
  yaziRenk: string;
}> = ({ metin, anahtarKelime, hesap, font, anaRenk, vurguRenk, yaziRenk }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = spring({ frame, fps, config: { damping: 12 } });
  const nabiz = 1 + Math.sin(frame / 5) * 0.04;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: font, textAlign: "center" }}>
      <div
        style={{
          width: 900,
          padding: "50px 50px 60px",
          borderRadius: 48,
          backgroundColor: `${anaRenk}EE`,
          border: `6px solid ${vurguRenk}`,
          transform: `translateY(${(1 - g) * 300}px)`,
          boxShadow: "0 30px 80px rgba(0,0,0,.5)",
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 700, color: yaziRenk, lineHeight: 1.2 }}>{metin}</div>
        {anahtarKelime ? (
          <div
            style={{
              marginTop: 34,
              display: "inline-block",
              fontSize: 110,
              fontWeight: 900,
              color: anaRenk,
              backgroundColor: vurguRenk,
              padding: "6px 44px",
              borderRadius: 24,
              transform: `scale(${nabiz})`,
            }}
          >
            {anahtarKelime.toLocaleUpperCase("tr-TR")}
          </div>
        ) : null}
        {hesap ? <div style={{ marginTop: 30, fontSize: 44, fontWeight: 700, color: vurguRenk }}>{hesap}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
