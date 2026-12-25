import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame, useRealFrame } from "../frame";
import { C, DISPLAY, FONT, pop, appear, clamp, easeOut } from "../lib";
import { Mascot, Expr, Act } from "../Mascot";
import { Burst } from "../kit";

export type SD = { frames: number; janji: number; mouth: number[]; words: { t: string; s: number; e: number }[] };

/** Vertical headline that wraps inside the 1080 frame */
export const VBig: React.FC<{ text: string; at: number; y?: number; size?: number; color?: string; rot?: number; out?: number }> = ({ text, at, y = 330, size = 120, color = C.yellow, rot = -3, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out)) return null;
  const s = pop(f, at, 9);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, translate: "0 -50%", textAlign: "center", scale: String(s), rotate: `${rot}deg`, fontFamily: DISPLAY, fontSize: size, lineHeight: 1.02, color, WebkitTextStroke: `${size / 18}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size / 14}px 0 ${C.ink}`, letterSpacing: 2 }}>
      {text}
    </div>
  );
};

/** Big centered word-by-word captions for Shorts */
export const VCaptions: React.FC<{ d: SD; y?: number }> = ({ d, y = 1150 }) => {
  const f = useRealFrame();
  const t = f / 30;
  const words = d.words;
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.!?,]$/.test(w.t) && cur.length >= 2;
    const gap = i + 1 < words.length && words[i + 1].s - w.e > 0.4;
    if (cur.length >= 4 || end || gap || i === words.length - 1) {
      chunks.push(cur);
      cur = [];
    }
  });
  const chunk = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const endT = next ? Math.min(next[0].s, c[c.length - 1].e + 0.5) : c[c.length - 1].e + 0.5;
    return t >= c[0].s - 0.05 && t < endT;
  });
  if (!chunk) return null;
  const inT = (t - chunk[0].s + 0.05) * 30;
  const s = interpolate(inT, [0, 5], [0.8, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, translate: "0 -50%", textAlign: "center", scale: String(s), pointerEvents: "none" }}>
      {chunk.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 14px", fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.2, color: active ? C.yellow : "#fff", WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.6)" }}>
            {w.t.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

export const VNarrator: React.FC<{ d: SD; expr?: Expr | ((f: number) => Expr); x?: number; y?: number; size?: number; at?: number; acts?: [Act, number][]; flip?: boolean }> = ({ d, expr = "normal", x = 200, y = 1590, size = 340, at = 0, acts, flip }) => {
  const f = useCurrentFrame();
  const e = typeof expr === "function" ? expr(f) : expr;
  return <Mascot gStart={0} mouthArr={d.mouth} x={x} y={y} size={size} expr={e} enterAt={at} acts={acts} flip={flip} />;
};

/** progress bar on top + vignette */
export const VChrome: React.FC<{ d: SD }> = ({ d }) => {
  const f = useRealFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: `${(f / d.frames) * 100}%`, background: C.yellow }} />
    </>
  );
};

/** Giveaway up front: big banner for the first seconds, then a small pill that stays */
export const GiveFront: React.FC<{ hold?: number }> = ({ hold = 105 }) => {
  const f = useRealFrame();
  const likes = Math.round(interpolate(f, [8, 40], [0, 1000], { ...clamp, easing: easeOut }));
  const out = interpolate(f, [hold, hold + 10], [1, 0], clamp);
  return (
    <>
      {f < hold + 10 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 28, opacity: out, scale: String(pop(f, 0, 8) * (0.9 + 0.1 * out)), background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 34, boxShadow: `0 12px 0 ${C.ink}`, padding: "14px 20px 16px", textAlign: "center" }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 74, lineHeight: 1.05, color: C.ink }}>
            🎁 {likes.toLocaleString("id-ID")} LIKE = <span style={{ color: "#16A34A" }}>Rp100.000</span>
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: "#444" }}>
            buat 1 orang beruntung nyang <span style={{ color: "#DC2626" }}>KOMEN</span>! 👇
          </div>
        </div>
      ) : null}
      {f >= hold ? (
        <div style={{ position: "absolute", left: 30, top: 30, opacity: appear(f, hold, 8), background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: 40, padding: "6px 22px", fontFamily: DISPLAY, fontSize: 38, color: C.ink, rotate: "-2deg" }}>
          🎁 1.000 LIKE = Rp100RB
        </div>
      ) : null}
    </>
  );
};
