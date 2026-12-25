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

/** Giveaway promise: 1000 likes -> Rp100.000 for one lucky commenter */
export const Janji: React.FC<{ d: SD }> = ({ d }) => {
  const rf = useRealFrame();
  const j = d.janji;
  if (rf < j) return null;
  const f = rf - j;
  const likes = Math.round(interpolate(f, [40, 95], [0, 1000], { ...clamp, easing: easeOut }));
  return (
    <AbsoluteFill style={{ background: "#000", opacity: appear(f, 0, 6) }}>
      <Burst a="#C0392B" b="#E74C3C" speed={0.5} />
      {f > 100
        ? new Array(16).fill(0).map((_, i) => {
            const t = f - 100 - i * 4;
            if (t < 0) return null;
            return (
              <div key={i} style={{ position: "absolute", left: ((i * 263) % 1000) + Math.sin(t / 8 + i) * 30, top: -120 + t * (9 + (i % 4)), fontSize: 90, rotate: `${t * (i % 2 ? 6 : -5)}deg` }}>
                💸
              </div>
            );
          })
        : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: DISPLAY, fontSize: 110, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, 12)), rotate: "-3deg" }}>EH, BENTAR!</div>
      {f >= 34 ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 390, background: "#fff", borderRadius: 40, border: `8px solid ${C.ink}`, boxShadow: `0 14px 0 ${C.ink}`, padding: "26px 20px", textAlign: "center", scale: String(pop(f, 34)) }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 150, color: C.ink, lineHeight: 1 }}>
            👍 {likes.toLocaleString("id-ID")}
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#666" }}>LIKE</div>
        </div>
      ) : null}
      {f >= 104 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", scale: String(pop(f, 104, 8)) }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 170, color: "#9CFFB0", WebkitTextStroke: `9px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 12px 0 ${C.ink}` }}>Rp100.000</div>
        </div>
      ) : null}
      {f >= 150 ? (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1000, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", textShadow: "0 4px 0 #000", opacity: appear(f, 150) }}>
          buat 1 orang beruntung yang <span style={{ color: C.yellow }}>KOMEN</span>!
        </div>
      ) : null}
      {f >= 222 ? (
        <div style={{ position: "absolute", right: 150, top: 1150 + Math.sin(f / 4) * 12, fontSize: 120, scale: String(pop(f, 222)) }}>
          👉👍
        </div>
      ) : null}
      {f >= 248 ? (
        <div style={{ position: "absolute", right: 150, top: 1300 + Math.sin(f / 4 + 1) * 12, fontSize: 120, scale: String(pop(f, 248)) }}>
          👉💬
        </div>
      ) : null}
      <Mascot gStart={0} mouthArr={d.mouth} x={300} y={1600} size={440} expr={f > 104 ? "semangat" : "kaget"} acts={[["jump", j + 104], ["hop", j + 222]]} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1640, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.9)", opacity: appear(f, 60) }}>
        Pemenang diundi dari yang komen • diumumin di komentar tersemat
      </div>
    </AbsoluteFill>
  );
};
