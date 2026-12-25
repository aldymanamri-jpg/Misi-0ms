import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useVideoConfig } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/900.css";
import "@fontsource/bangers";
import "@fontsource/permanent-marker";
import timeline from "./timeline.json";

export const FONT = "Poppins";
export const DISPLAY = "Bangers";
export const HAND = "Permanent Marker";
export const C = {
  ink: "#2B1D14",
  cream: "#FFF4DE",
  orange: "#F28C28",
  yellow: "#FFD23F",
  red: "#E4572E",
  coffee: "#6B4226",
  milk: "#C99A6B",
  aren: "#8A4B1C",
  teal: "#2BC4B6",
  sky: "#8FD3F4",
  night: "#14183A",
};

export type Word = { t: string; s: number; e: number };
export type Seg = {
  id: string;
  scene: string;
  start: number;
  dur: number;
  words?: Word[];
  day?: number;
  label?: string;
};
export const TL = timeline as unknown as {
  fps: number;
  total: number;
  frames: number;
  segments: Seg[];
  mouth: number[];
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");

/** Local frame (inside the segment) at which word `t` (occurrence `occ`) starts. */
export const wf = (seg: Seg, t: string, occ = 0, fallback = 0): number => {
  let n = -1;
  for (const w of seg.words ?? []) {
    if (norm(w.t) === norm(t)) {
      n++;
      if (n === occ) return Math.round(w.s * 30);
    }
  }
  return fallback;
};
export const segFrames = (seg: Seg) => Math.round(seg.dur * 30);

export const ease = Easing.bezier(0.33, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** keyframe helper: values at frames, eased */
export const kf = (frame: number, frames: number[], values: number[], e = ease) =>
  interpolate(frame, frames, values, { ...clamp, easing: e });

export const pop = (frame: number, at: number, damping = 11) =>
  spring({ frame: frame - at, fps: 30, config: { damping, stiffness: 180 } });

export const appear = (frame: number, at: number, len = 10) =>
  interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: easeOut });

/* ---------------- Camera + depth layers ---------------- */
type Cam = { s: number; x: number; y: number; r: number; focus: number };
const CamCtx = createContext<Cam>({ s: 1, x: 0, y: 0, r: 0, focus: 1 });

/**
 * keys: [frame, scale, x, y, rotateDeg?, focusDepth?]
 * focusDepth = layer depth that is sharp; layers far from it get blurred (depth of field).
 */
export const Camera: React.FC<{
  keys: number[][];
  shake?: { at: number; len: number; amp: number }[];
  children: React.ReactNode;
}> = ({ keys: rawKeys, shake = [], children }) => {
  const frame = useCurrentFrame();
  const keys = [...rawKeys].sort((a, b) => a[0] - b[0]).map((k) => [...k]);
  for (let i = 1; i < keys.length; i++) if (keys[i][0] <= keys[i - 1][0]) keys[i][0] = keys[i - 1][0] + 0.01;
  const fr = keys.map((k) => k[0]);
  const v = (i: number, d: number) =>
    keys.length === 1 ? keys[0][i] ?? d : kf(frame, fr, keys.map((k) => k[i] ?? d));
  let sx = 0,
    sy = 0;
  for (const sh of shake) {
    const p = frame - sh.at;
    if (p >= 0 && p < sh.len) {
      const k = (1 - p / sh.len) * sh.amp;
      sx += (random(`sx${frame}`) - 0.5) * 2 * k;
      sy += (random(`sy${frame}`) - 0.5) * 2 * k;
    }
  }
  const cam = { s: v(1, 1), x: v(2, 0) + sx, y: v(3, 0) + sy, r: v(4, 0), focus: v(5, 1) };
  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

/** A parallax layer. depth 0 = infinitely far (static), 1 = subject plane, >1 = foreground. */
export const Layer: React.FC<{
  depth: number;
  blur?: number;
  dof?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ depth, blur, dof = 7, style, children }) => {
  const cam = useContext(CamCtx);
  const s = 1 + (cam.s - 1) * depth;
  const autoBlur = blur ?? Math.min(18, Math.abs(depth - cam.focus) * dof);
  return (
    <AbsoluteFill
      style={{
        scale: String(s),
        translate: `${-cam.x * depth}px ${-cam.y * depth}px`,
        rotate: `${cam.r * Math.min(depth, 1)}deg`,
        filter: autoBlur > 0.3 ? `blur(${autoBlur.toFixed(1)}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- Atmosphere ---------------- */
export const Bokeh: React.FC<{ n?: number; color?: string; seed?: string; y?: [number, number]; size?: [number, number]; opacity?: number }> = ({
  n = 14,
  color = "#FFE9B0",
  seed = "b",
  y = [0, 1080],
  size = [30, 120],
  opacity = 0.35,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const r = size[0] + random(`${seed}r${i}`) * (size[1] - size[0]);
        const x = random(`${seed}x${i}`) * 1920 + Math.sin(frame / 60 + i) * 20;
        const yy = y[0] + random(`${seed}y${i}`) * (y[1] - y[0]) + Math.cos(frame / 80 + i * 2) * 15;
        const tw = 0.6 + 0.4 * Math.sin(frame / 25 + i * 3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r / 2,
              top: yy - r / 2,
              width: r,
              height: r,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${color} 0%, ${color}88 40%, transparent 70%)`,
              opacity: opacity * tw,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{ n?: number; color?: string }> = ({ n = 40, color = "#fff" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const x = (random(`dx${i}`) * 1920 + frame * (0.3 + random(`dv${i}`))) % 1920;
        const y = (random(`dy${i}`) * 1080 - frame * (0.2 + random(`dw${i}`) * 0.4) + 1080 * 4) % 1080;
        const r = 2 + random(`dr${i}`) * 4;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: color, opacity: 0.25 + 0.3 * Math.sin(frame / 10 + i) }} />;
      })}
    </AbsoluteFill>
  );
};

export const LightLeak: React.FC<{ color?: string; strength?: number }> = ({ color = "#FFB347", strength = 0.35 }) => {
  const frame = useCurrentFrame();
  const x = 50 + 40 * Math.sin(frame / 90);
  const y = 30 + 20 * Math.cos(frame / 110);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${x}% ${y}%, ${color} 0%, transparent 55%)`,
        mixBlendMode: "screen",
        opacity: strength,
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 55%, rgba(10,5,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`ep01/grain${frame % 4}.png`)})`,
        backgroundSize: "256px 256px",
        mixBlendMode: "overlay",
        opacity: 0.55,
        pointerEvents: "none",
      }}
    />
  );
};

/* ---------------- Typography ---------------- */
export const Kinetic: React.FC<{
  text: string;
  at: number;
  size?: number;
  color?: string;
  accent?: string[];
  accentColor?: string;
  stagger?: number;
  font?: string;
  stroke?: string;
  style?: React.CSSProperties;
  tilt?: number;
}> = ({ text, at, size = 150, color = "#fff", accent = [], accentColor = C.yellow, stagger = 4, font = DISPLAY, stroke = C.ink, style, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.22}px`, rotate: `${tilt}deg`, ...style }}>
      {words.map((w, i) => {
        const s = pop(frame, at + i * stagger, 9);
        const isA = accent.includes(w);
        return (
          <span
            key={i}
            style={{
              fontFamily: font,
              fontSize: size,
              lineHeight: 1.05,
              color: isA ? accentColor : color,
              scale: String(s),
              opacity: s > 0.01 ? 1 : 0,
              rotate: `${(1 - s) * (i % 2 ? 14 : -14)}deg`,
              WebkitTextStroke: `${size / 22}px ${stroke}`,
              paintOrder: "stroke fill",
              textShadow: `0 ${size / 18}px 0 ${stroke}`,
              display: "inline-block",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Stamp: React.FC<{ text: string; at: number; color?: string; x: number; y: number; rot?: number; size?: number }> = ({
  text,
  at,
  color = C.red,
  x,
  y,
  rot = -12,
  size = 110,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = interpolate(frame, [at, at + 6], [2.4, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const o = interpolate(frame, [at, at + 3], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        rotate: `${rot}deg`,
        scale: String(s),
        opacity: o,
        border: `${size / 12}px solid ${color}`,
        color,
        fontFamily: DISPLAY,
        fontSize: size,
        padding: `${size * 0.05}px ${size * 0.3}px`,
        borderRadius: size * 0.15,
        letterSpacing: size * 0.04,
        background: "rgba(255,255,255,0.85)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

export const Neon: React.FC<{ text: string; color?: string; size?: number; flicker?: boolean; style?: React.CSSProperties }> = ({
  text,
  color = "#2BD2FF",
  size = 200,
  flicker = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const f = flicker && (frame % 41 === 0 || frame % 67 === 0) ? 0.55 : 1;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        color: "#fff",
        opacity: f,
        textShadow: `0 0 8px ${color}, 0 0 24px ${color}, 0 0 60px ${color}, 0 0 120px ${color}`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Lower-third style caption card */
export const InfoCard: React.FC<{ at: number; x: number; y: number; w?: number; title: string; sub?: string; color?: string; out?: number }> = ({
  at,
  x,
  y,
  w = 620,
  title,
  sub,
  color = C.yellow,
  out,
}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at, 13);
  const o = out !== undefined ? interpolate(frame, [out, out + 8], [1, 0], clamp) : 1;
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        scale: String(s),
        opacity: o,
        transformOrigin: "left center",
        background: "rgba(255,255,255,0.96)",
        borderRadius: 28,
        borderLeft: `18px solid ${color}`,
        padding: "22px 30px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
        fontFamily: FONT,
        color: C.ink,
      }}
    >
      <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.1 }}>{title}</div>
      {sub ? <div style={{ fontSize: 32, fontWeight: 400, marginTop: 8 }}>{sub}</div> : null}
    </div>
  );
};

/* ---------------- Captions ---------------- */
export const Captions: React.FC<{ seg: Seg }> = ({ seg }) => {
  const frame = useRealFrame();
  const t = frame / 30;
  const words = seg.words ?? [];
  // chunk words
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.!?,]$/.test(w.t) && cur.length >= 3;
    const gap = i + 1 < words.length && words[i + 1].s - w.e > 0.45;
    if (cur.length >= 7 || end || gap || i === words.length - 1) {
      chunks.push(cur);
      cur = [];
    }
  });
  const chunk = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const endT = next ? Math.min(next[0].s, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.6;
    return t >= c[0].s - 0.05 && t < endT;
  });
  if (!chunk) return null;
  const inT = (t - chunk[0].s + 0.05) * 30;
  const s = interpolate(inT, [0, 5], [0.85, 1], { ...clamp, easing: easeOut });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 70, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 1150,
          textAlign: "center",
          scale: String(s),
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 56,
          lineHeight: 1.25,
          padding: "10px 30px",
          borderRadius: 24,
          background: "rgba(20,12,6,0.55)",
        }}
      >
        {chunk.map((w, i) => {
          const active = t >= w.s - 0.03 && t < w.e + 0.05;
          const said = t >= w.s;
          return (
            <span
              key={i}
              style={{
                color: active ? C.yellow : said ? "#fff" : "rgba(255,255,255,0.75)",
                display: "inline-block",
                margin: "0 14px",
                scale: active ? "1.04" : "1",
                textShadow: "0 4px 0 rgba(0,0,0,0.6)",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Transitions ---------------- */
/** Flash + zoom-blur in at the start of a scene, fade out at the end. */
export const SceneWrap: React.FC<{ seg: Seg; children: React.ReactNode; inType?: "zoom" | "whip" | "fade" | "iris"; bg?: string }> = ({
  seg,
  children,
  inType = "zoom",
  bg = "#000",
}) => {
  const frame = useRealFrame();
  const { durationInFrames } = useVideoConfig();
  const total = segFrames(seg) || durationInFrames;
  const p = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: easeOut });
  const outP = interpolate(frame, [total - 8, total], [0, 1], clamp);
  let style: React.CSSProperties = {};
  if (inType === "zoom") style = { scale: String(1.25 - 0.25 * p), filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined };
  if (inType === "whip") style = { translate: `${(1 - p) * 1400}px 0px`, filter: p < 1 ? `blur(${(1 - p) * 30}px)` : undefined };
  if (inType === "fade") style = { opacity: p };
  if (inType === "iris") style = { clipPath: `circle(${p * 120}% at 50% 50%)` };
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(frame, [0, 5], [0.5, 0], clamp), pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#000", opacity: outP * 0.9, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const Pic: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => <Img src={staticFile(src)} style={style} />;
