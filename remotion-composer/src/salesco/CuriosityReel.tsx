import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

// SalesCo brand: navy ground, cream text, yellow accent, sage cards, corner triangles.
const NAVY = "#192F3C", CREAM = "#FBFDF0", YEL = "#FABD20", SAGE = "#C9CFC6";
const FONT = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Visual =
  | { kind: "head"; tag?: string; lines: string[]; size?: number }
  | { kind: "list"; tag?: string; items: string[] }
  | { kind: "steps"; items: { n: string; t: string; d: string }[] }
  | { kind: "stat"; tag?: string; value: number; prefix?: string; suffix?: string; label: string }
  | { kind: "stats"; items: { v: string; l: string }[] }
  | { kind: "cta"; lines: string[] };

export type Seg = { start: number; end: number; sub: string; visual: Visual };
export type ReelProps = { audio: string; dur: number; segs: Seg[]; cover?: boolean };

// "*word*" -> yellow
const Rich: React.FC<{ s: string }> = ({ s }) => (
  <>{s.split(/(\*[^*]+\*)/).map((p, i) => p.startsWith("*") ? <span key={i} style={{ color: YEL }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>
);

const useSp = (start: number, damping = 20) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - start, fps, config: { damping, stiffness: 90 } });
};

const In: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode; dy?: number }> = ({ at, style, children, dy = 50 }) => {
  const p = useSp(at);
  return <div style={{ opacity: Math.min(1, p), transform: `translateY(${(1 - p) * dy}px)`, ...style }}>{children}</div>;
};

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 5, textTransform: "uppercase", color: YEL, marginBottom: 28 }}>{children}</div>
);
const H: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 100, children }) => (
  <div style={{ fontSize: size, fontWeight: 800, textTransform: "uppercase", letterSpacing: -2, lineHeight: 1.06, whiteSpace: "pre-line" }}>{children}</div>
);

const Corners: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const drift = Math.sin(f / 50) * 10;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, borderTop: `300px solid ${CREAM}`, borderRight: `520px solid transparent`, transform: `translate(${(a - 1) * 520 + drift}px, ${(a - 1) * 300}px)` }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 0, height: 0, borderTop: `160px solid ${YEL}`, borderLeft: `160px solid transparent`, transform: `translate(${(1 - a) * 160}px, ${-drift / 2}px)` }} />
    </>
  );
};

// slow progress line along the top: quiet sense of "something unfolding"
const Progress: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 90, right: 90, top: 330, height: 4, background: "rgba(251,253,240,.12)" }}>
    <div style={{ height: 4, width: `${Math.min(100, (f / total) * 100)}%`, background: YEL }} />
  </div>;
};

const VisualView: React.FC<{ v: Visual; s: number; e: number }> = ({ v, s, e }) => {
  const f = useCurrentFrame();
  const span = e - s;
  if (v.kind === "head") return <>
    {v.tag && <In at={s}><Tag>{v.tag}</Tag></In>}
    {v.lines.map((l, i) => <In key={i} at={s + 4 + i * Math.min(10, span / (v.lines.length + 2))}><H size={v.size}><Rich s={l} /></H></In>)}
  </>;
  if (v.kind === "list") return <>
    {v.tag && <In at={s}><Tag>{v.tag}</Tag></In>}
    {v.items.map((t, i) => {
      const at = s + (i * span * 0.8) / v.items.length;
      const active = f >= at && (i === v.items.length - 1 || f < s + ((i + 1) * span * 0.8) / v.items.length);
      return <In key={i} at={at} dy={30} style={{ display: "flex", alignItems: "center", gap: 34, margin: "22px 0" }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: active ? YEL : SAGE, flexShrink: 0 }} />
        <div style={{ fontSize: 84, fontWeight: 800, textTransform: "uppercase", letterSpacing: -2, color: active ? CREAM : "rgba(251,253,240,.55)" }}>{t}</div>
      </In>;
    })}
  </>;
  if (v.kind === "steps") return <>
    {v.items.map((it, i) => {
      const at = s + (i * span * 0.85) / v.items.length;
      const active = f >= at;
      return <In key={i} at={at} dy={40} style={{ display: "flex", alignItems: "center", gap: 36, margin: "18px 0", padding: "26px 34px", borderRadius: 26, background: active ? CREAM : SAGE, color: NAVY }}>
        <div style={{ fontSize: 70, fontWeight: 800, color: active ? YEL : NAVY, width: 110, WebkitTextStroke: active ? `2px ${NAVY}` : undefined }}>{it.n}</div>
        <div><div style={{ fontSize: 60, fontWeight: 800, textTransform: "uppercase", letterSpacing: -1 }}>{it.t}</div>
          <div style={{ fontSize: 32, fontWeight: 500, marginTop: 4 }}>{it.d}</div></div>
      </In>;
    })}
  </>;
  if (v.kind === "stat") {
    const val = interpolate(f, [s + 4, s + 4 + span * 0.6], [0, v.value], { ...clamp, easing: Easing.out(Easing.cubic) });
    return <>
      {v.tag && <In at={s}><Tag>{v.tag}</Tag></In>}
      <In at={s + 2}><div style={{ fontSize: 260, fontWeight: 800, letterSpacing: -10, color: YEL, lineHeight: 1 }}>{v.prefix}{Math.round(val).toLocaleString("tr-TR")}{v.suffix}</div></In>
      <In at={s + 14}><H size={86}><Rich s={v.label} /></H></In>
    </>;
  }
  if (v.kind === "stats") return <>
    {v.items.map((it, i) => <In key={i} at={s + (i * span * 0.6) / v.items.length} style={{ display: "flex", alignItems: "baseline", gap: 30, margin: "26px 0", borderBottom: `3px solid rgba(251,253,240,.15)`, paddingBottom: 26 }}>
      <div style={{ fontSize: 170, fontWeight: 800, letterSpacing: -6, color: YEL, minWidth: 330 }}>{it.v}</div>
      <div style={{ fontSize: 54, fontWeight: 700, textTransform: "uppercase", lineHeight: 1.1, whiteSpace: "pre-line" }}>{it.l}</div>
    </In>)}
  </>;
  // cta
  return <>
    {v.lines.map((l, i) => <In key={i} at={s + i * 8}><H size={92}><Rich s={l} /></H></In>)}
    <In at={s + 30} style={{ marginTop: 70, display: "flex", alignItems: "center", gap: 40 }}>
      <Img src={staticFile("salesco/logo.jpg")} style={{ width: 340 }} />
      <div style={{ fontSize: 38, fontWeight: 500, opacity: 0.85 }}>salesco.com.tr</div>
    </In>
  </>;
};

// Subtitle: whole sentence, words lighting up in step with the voice (by character share).
const Subtitle: React.FC<{ seg: Seg; s: number; e: number }> = ({ seg, s, e }) => {
  const f = useCurrentFrame();
  const words = seg.sub.split(" ");
  const total = seg.sub.length;
  let acc = 0;
  const o = interpolate(f, [s - 6, s + 2], [0, 1], clamp);
  return <div style={{ position: "absolute", left: 90, right: 160, top: 1450, opacity: o }}>
    <div style={{ display: "inline", fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", background: "rgba(10,25,33,.72)", padding: "8px 18px", borderRadius: 10 }}>
      {words.map((w, i) => {
        const at = s + (acc / total) * (e - s); acc += w.length + 1;
        return <span key={i} style={{ color: f >= at ? CREAM : "rgba(251,253,240,.45)" }}>{w}{i < words.length - 1 ? " " : ""}</span>;
      })}
    </div>
  </div>;
};

export const CuriosityReel: React.FC<ReelProps> = ({ audio, dur, segs, cover }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const total = Math.round(dur * fps);
  const F = (t: number) => Math.round(t * fps);
  const idx = segs.findIndex((g, i) => f < F(i + 1 < segs.length ? segs[i + 1].start : dur + 1) - 4);
  const cur = idx === -1 ? segs.length - 1 : idx;
  const seg = segs[cur];
  const sceneStart = F(seg.start) - 8;
  const sceneEnd = cur + 1 < segs.length ? F(segs[cur + 1].start) - 8 : total + 10;
  const outO = interpolate(f, [sceneEnd - 8, sceneEnd], [1, 0], clamp);
  const fadeAll = interpolate(f, [total - 8, total], [1, 0.0], clamp);
  return (
    <AbsoluteFill lang="tr" style={{ background: NAVY, color: CREAM, fontFamily: FONT }}>
      <Audio src={staticFile(audio)} />
      <Corners />
      {!cover && <Progress total={total} />}
      <div style={{ position: "absolute", inset: 0, opacity: fadeAll }}>
        <div key={cur} style={{ position: "absolute", left: 90, right: 90, top: 400, height: 990, display: "flex", flexDirection: "column", justifyContent: "center", opacity: outO }}>
          <VisualView v={seg.visual} s={sceneStart} e={F(seg.end)} />
        </div>
        {!cover && f < F(seg.end) + 10 && f >= F(seg.start) - 6 && <Subtitle seg={seg} s={F(seg.start)} e={F(seg.end)} />}
      </div>
    </AbsoluteFill>
  );
};
