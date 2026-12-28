import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

const NAVY = "#192F3C", CREAM = "#FBFDF0", YEL = "#FABD20", SAGE = "#C9CFC6";
const FONT = "Inter, sans-serif";
export const TLKG_DURATION = 27 * 30;

// scene boundaries (frames)
const S = { hook: [0, 105], title: [105, 225], cards: [225, 390], calc: [390, 570], insight: [570, 690], cta: [690, 810] } as const;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (v: number) => v.toFixed(2).replace(".", ",");

const useSpring = (start: number, cfg = { damping: 16, stiffness: 120 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - start, fps, config: cfg });
};

// fade/slide wrapper used for every text block: in at `from`, out at `to`
const Enter: React.FC<{ from: number; to?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ from, to, dy = 60, style, children }) => {
  const f = useCurrentFrame();
  const p = useSpring(from);
  const out = to === undefined ? 0 : interpolate(f, [to - 12, to], [0, 1], clamp);
  return <div style={{ opacity: Math.min(p, 1) * (1 - out), transform: `translateY(${(1 - p) * dy - out * 30}px)`, ...style }}>{children}</div>;
};

const Corners: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const b = interpolate(f, [6, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // slow breathing so the background is never static
  const drift = Math.sin(f / 40) * 8;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, borderTop: `380px solid ${CREAM}`, borderRight: `660px solid transparent`, transform: `translate(${(a - 1) * 660 + drift}px, ${(a - 1) * 380}px)` }} />
      <div style={{ position: "absolute", right: 0, bottom: 0, width: 0, height: 0, borderBottom: `420px solid ${YEL}`, borderLeft: `380px solid transparent`, transform: `translate(${(1 - b) * 380 - drift}px, ${(1 - b) * 420}px)` }} />
    </>
  );
};

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 5, textTransform: "uppercase", color: YEL }}>{children}</div>
);
const H: React.FC<{ size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 104, children, style }) => (
  <div style={{ fontSize: size, fontWeight: 800, textTransform: "uppercase", letterSpacing: -2, lineHeight: 1.04, ...style }}>{children}</div>
);
const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: YEL }}>{children}</span>;

const Scene: React.FC<{ range: readonly [number, number]; children: React.ReactNode }> = ({ range, children }) => {
  const f = useCurrentFrame();
  if (f < range[0] || f >= range[1]) return null;
  return <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>{children}</AbsoluteFill>;
};

// ---------- product card ----------
const Card: React.FC<{ label: string; spec: string; start: number; kgValue: number; countFrom: number; note: string; win: boolean; winAt: number; showKg: boolean; dim: number }> = ({ label, spec, start, kgValue, countFrom, note, win, winAt, showKg, dim }) => {
  const f = useCurrentFrame();
  const p = useSpring(start);
  const counted = interpolate(f, [countFrom, countFrom + 40], [0, kgValue], { ...clamp, easing: Easing.out(Easing.cubic) });
  const kgIn = interpolate(f, [countFrom - 6, countFrom + 6], [0, 1], clamp);
  const w = win ? interpolate(f, [winAt, winAt + 12], [0, 1], clamp) : 0;
  const pulse = win ? 1 + 0.04 * Math.sin(Math.max(0, f - winAt) / 5) * Math.exp(-Math.max(0, f - winAt) / 30) : 1;
  return (
    <div style={{
      flex: 1, borderRadius: 30, padding: "44px 40px 40px", color: NAVY,
      background: win && w > 0.5 ? CREAM : SAGE,
      outline: `${8 * w}px solid ${YEL}`, outlineOffset: 0,
      opacity: p * (1 - dim * 0.45), transform: `translateY(${(1 - p) * 120}px) scale(${pulse})`,
    }}>
      <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 40, fontWeight: 500, marginTop: 20 }}>{spec}</div>
      <div style={{ height: 150, marginTop: 18, opacity: showKg ? kgIn : 0 }}>
        <div style={{ fontSize: 86, fontWeight: 800, letterSpacing: -3, lineHeight: 1.1 }}>{fmt(counted)}</div>
        <div style={{ fontSize: 32, fontWeight: 700, marginTop: 6 }}>TL/kg</div>
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, marginTop: 18, minHeight: 40, opacity: showKg ? interpolate(f, [countFrom + 40, countFrom + 52], [0, 1], clamp) : 0 }}>{note}</div>
    </div>
  );
};

const Footnote: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 90, bottom: 470, fontSize: 28, opacity: 0.65 * interpolate(f, [from, from + 15], [0, 1], clamp) }}>Örnek hesaplamadır.</div>;
};

export const TlKgReel: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [TLKG_DURATION - 10, TLKG_DURATION], [1, 0.0], clamp);
  return (
    <AbsoluteFill lang="tr" style={{ background: NAVY, color: CREAM, fontFamily: FONT }}>
      <Corners />
      <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>

        {/* 1. HOOK */}
        <Scene range={S.hook}>
          <Enter from={4} to={S.hook[1]}><Tag>Rafın dili</Tag></Enter>
          <Enter from={10} to={S.hook[1]} style={{ marginTop: 30 }}><H size={96}>Rafta ucuz<br />görünen ürün…</H></Enter>
          <Enter from={45} to={S.hook[1]} style={{ marginTop: 30 }}><H size={96}><Y>gerçekten</Y><br /><Y>ucuz mu?</Y></H></Enter>
        </Scene>

        {/* 2. TITLE */}
        <Scene range={S.title}>
          <Enter from={S.title[0]} to={S.title[1]}><Tag>Rafın dili</Tag></Enter>
          <Enter from={S.title[0] + 6} to={S.title[1]} style={{ marginTop: 30 }}><H>Raf fiyatı<br />değil,</H></Enter>
          <Enter from={S.title[0] + 28} to={S.title[1]}><H><Y>TL/kg</Y><br />kazandırır</H></Enter>
        </Scene>

        {/* 3+4. CARDS + CALC (one continuous layout) */}
        {f >= S.cards[0] && f < S.calc[1] && (
          <AbsoluteFill style={{ padding: "0 90px", justifyContent: "center" }}>
            <div style={{ position: "relative", height: 250 }}>
              <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [S.calc[0] - 10, S.calc[0]], [1, 0], clamp) }}>
                <Enter from={S.cards[0]}><Tag>Örnek</Tag></Enter>
                <Enter from={S.cards[0] + 70} style={{ marginTop: 22 }}><H size={84}>Hangisi daha<br /><Y>ucuz?</Y></H></Enter>
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [S.calc[0], S.calc[0] + 12], [0, 1], clamp) }}>
                <Tag>Kilosuna bakın</Tag>
                <H size={84} style={{ marginTop: 22 }}>Fiyat ÷ gramaj<br />= <Y>TL/kg</Y></H>
              </div>
            </div>
            <div style={{ display: "flex", gap: 32, marginTop: 70 }}>
              <Card label="Ürün A" spec="500 g · 59,90 TL" start={S.cards[0] + 12} kgValue={119.8} countFrom={S.calc[0] + 25} note="daha avantajlı" win winAt={S.calc[0] + 105} showKg={f >= S.calc[0]} dim={0} />
              <Card label="Ürün B" spec="450 g · 54,90 TL" start={S.cards[0] + 22} kgValue={122} countFrom={S.calc[0] + 55} note="rafta ucuz görünür" win={false} winAt={0} showKg={f >= S.calc[0]} dim={interpolate(f, [S.calc[0] + 105, S.calc[0] + 117], [0, 1], clamp)} />
            </div>
            {/* shelf-price badge on B during cards scene */}
            <div style={{ height: 120, marginTop: 40, position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [S.cards[0] + 95, S.cards[0] + 108, S.calc[0] - 10, S.calc[0]], [0, 1, 1, 0], clamp) }}>
                <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.35 }}>Raf etiketinde <Y><b>Ürün B</b></Y> 5 TL daha ucuz görünüyor.</div>
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [S.calc[0] + 115, S.calc[0] + 128], [0, 1], clamp) }}>
                <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.35 }}>Ama kilosu <Y><b>Ürün A</b></Y>'da daha ucuz.</div>
              </div>
            </div>
            <Footnote from={S.cards[0] + 20} />
          </AbsoluteFill>
        )}

        {/* 5. INSIGHT */}
        <Scene range={S.insight}>
          <Enter from={S.insight[0]} to={S.insight[1]}><H size={80}>Tüketici rafta<br />ucuz görüneni değil,</H></Enter>
          <Enter from={S.insight[0] + 20} to={S.insight[1]} style={{ marginTop: 14 }}><H size={80}><Y>kilosu ucuz</Y><br /><Y>olanı</Y> fark eder.</H></Enter>
          <Enter from={S.insight[0] + 60} to={S.insight[1]} style={{ marginTop: 50 }}><div style={{ fontSize: 50, fontWeight: 500 }}>Peki sizin ürününüz nerede?</div></Enter>
        </Scene>

        {/* 6. CTA */}
        <Scene range={S.cta}>
          <Enter from={S.cta[0]}><Tag>SalesCo ile</Tag></Enter>
          <Enter from={S.cta[0] + 8} style={{ marginTop: 26 }}><H size={84}>Ürününüzün<br /><Y>TL/kg</Y> konumunu<br />birlikte analiz<br />edelim <Y>→</Y></H></Enter>
          <Enter from={S.cta[0] + 30} style={{ marginTop: 70, display: "flex", alignItems: "center", gap: 40 }}>
            <Img src={staticFile("salesco/logo.jpg")} style={{ width: 360 }} />
            <div style={{ fontSize: 36, fontWeight: 500, opacity: 0.85 }}>salesco.com.tr</div>
          </Enter>
        </Scene>
      </div>
    </AbsoluteFill>
  );
};
