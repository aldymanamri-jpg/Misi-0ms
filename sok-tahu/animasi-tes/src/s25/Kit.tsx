import React from "react";
import { AbsoluteFill, interpolate, Easing, random } from "remotion";
import { useCurrentFrame, WarpCtx } from "../ep04/frame";
import { C, DISPLAY, FONT, pop, appear, clamp } from "../ep04/lib";
import type { SD } from "../ep04/shorts/VKit";

export type Line = { id: string; who: string; start: number; end: number; text: string };
export type KD = { fps: number; frames: number; lines: Line[]; words: { t: string; s: number; e: number; who: string }[]; mouth: Record<string, number[]> };
export type Vis = "A" | "E" | "I" | "O" | "U" | "M";
export const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");

/** timing + lip-sync helpers bound to one Short's data.json */
export const makeData = (raw: unknown) => {
  const K = raw as KD;
  const L = Object.fromEntries(K.lines.map((l) => [l.id, { ...l, a: Math.round(l.start * 30), b: Math.round(l.end * 30) }]));
  const W = (t: string, after = 0) => {
    for (const w of K.words) {
      const fr = Math.round(w.s * 30);
      if (fr >= after && norm(w.t) === norm(t)) return fr;
    }
    throw new Error(`word not found: ${t} after ${after}`);
  };
  const D: SD = { frames: K.frames, janji: 999999, mouth: K.mouth.nar ?? [], words: K.words };
  const talk = (f: number, who: string): { mouth: number; vis: Vis } => {
    const t = f / 30;
    const w = K.words.find((q) => q.who === who && t >= q.s - 0.02 && t <= q.e + 0.02);
    if (!w) return { mouth: 0, vis: "M" };
    const s = norm(w.t);
    const vs = s.match(/[aiueo]/g) ?? ["a"];
    const p = (t - w.s) / Math.max(0.05, w.e - w.s);
    if (/^[mbp]/.test(s) && p < 0.15) return { mouth: 0, vis: "M" };
    const v = vs[Math.min(vs.length - 1, Math.max(0, Math.floor(p * vs.length)))].toUpperCase() as Vis;
    return { mouth: K.mouth[who]?.[f] ?? 0, vis: v };
  };
  return { K, L, W, D, talk, a: (id: string) => L[id].a };
};
/** generic chatter for background characters */
export const chatter = (f: number, i: number, on: boolean) => ({ mouth: on && (f + i * 5) % 12 < 6 ? 2 : 0, vis: (["A", "O", "E", "U"] as Vis[])[Math.floor(f / 6 + i) % 4] });

/** Full-bleed 9:16 camera onto the 1920x1080 scene. z>=1 zooms in, anchored at the floor (scene bottom = screen bottom). */
export const Titles: React.FC<{ items: [number, string, string?][]; y?: number; size?: number }> = ({ items, y = 330, size = 84 }) => {
  const f = useCurrentFrame();
  let k = -1;
  items.forEach(([at], i) => {
    if (f >= at) k = i;
  });
  if (k < 0) return null;
  const [at, t, col] = items[k];
  const sz = t.length > 26 ? size * 0.72 : t.length > 16 ? size * 0.85 : size;
  return (
    <div style={{ position: "absolute", left: 30, right: 230, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, at, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: sz, lineHeight: 1.0, color: col ?? C.yellow, WebkitTextStroke: `${sz / 18}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${sz / 14}px 0 ${C.ink}`, letterSpacing: 1 }}>
      {t}
    </div>
  );
};

/** name tag above captions while a character is talking */
export const Speaker: React.FC<{ k: KD; names: Record<string, [string, string]>; top?: number }> = ({ k, names, top = 808 }) => {
  const f = useCurrentFrame();
  const l = k.lines.find((q) => f >= q.start * 30 - 3 && f <= q.end * 30 + 6);
  if (!l || !names[l.who]) return null;
  const [name, col] = names[l.who];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
      <span style={{ display: "inline-block", scale: String(pop(f, Math.round(l.start * 30) - 3, 10)), background: col, border: `5px solid ${C.ink}`, borderRadius: 30, padding: "4px 24px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>{name}</span>
    </div>
  );
};

export const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", right: 24, top: 1858, background: "rgba(0,0,0,0.55)", borderRadius: 12, padding: "4px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#fff" }}>{text}</div>
);

export const Meong: React.FC<{ at: number; x: number; y: number; text?: string; size?: number; rot?: number; out?: number }> = ({ at, x, y, text = "MEONG!", size = 64, rot = -6, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(pop(f, at, 8)), rotate: `${rot}deg`, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 26, padding: "4px 18px", fontFamily: DISPLAY, fontSize: size, color: C.ink, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

/* =================== camera + FX =================== */
export type Punch = [number, number]; // [frame, extra zoom]
export type LightMode = "pagi" | "siang" | "malam" | "warung" | "pink" | "biru" | "air" | "none";
/** 2.5D light pass: beams, colour grade, dust, vignette (screen space) */
export const Light: React.FC<{ mode: LightMode }> = ({ mode }) => {
  const f = useCurrentFrame();
  if (mode === "none") return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(30,10,0,0.35) 100%)", pointerEvents: "none" }} />;
  const beams = mode === "pagi" || mode === "warung";
  const grade = { pagi: "rgba(255,190,110,0.16)", siang: "rgba(255,230,170,0.10)", malam: "rgba(40,70,170,0.30)", warung: "rgba(255,170,90,0.14)", pink: "rgba(255,120,170,0.14)", biru: "rgba(120,200,255,0.14)", air: "rgba(60,170,230,0.22)" }[mode];
  return (
    <>
      <AbsoluteFill style={{ background: grade, mixBlendMode: mode === "malam" ? "multiply" : "soft-light", pointerEvents: "none" }} />
      {mode === "malam" ? <div style={{ position: "absolute", right: -120, top: 120, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,225,255,0.45), rgba(200,225,255,0) 70%)", mixBlendMode: "screen" }} /> : null}
      {beams ? (
        <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
          <svg width={1080} height={1920}>
            <defs>
              <linearGradient id={`bm${mode}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgba(255,236,190,0.5)" />
                <stop offset="1" stopColor="rgba(255,236,190,0)" />
              </linearGradient>
            </defs>
            {[0, 1, 2].map((i) => (
              <polygon key={i} points={`${-60 + i * 150},0 ${30 + i * 150},0 ${820 + i * 190},1920 ${560 + i * 190},1920`} fill={`url(#bm${mode})`} opacity={0.45 + 0.15 * Math.sin(f / 20 + i)} />
            ))}
          </svg>
        </AbsoluteFill>
      ) : null}
      {mode === "air" ? (
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.35, pointerEvents: "none" }}>
          <svg width={1080} height={1920}>
            {Array.from({ length: 9 }).map((_, i) => (
              <path key={i} d={`M ${-100 + i * 150 + Math.sin(f / 18 + i) * 40} 0 Q ${i * 150 + Math.cos(f / 22 + i) * 70} 900 ${60 + i * 150 + Math.sin(f / 15 + i * 2) * 50} 1920`} stroke="rgba(220,250,255,0.6)" strokeWidth={10 + (i % 3) * 8} fill="none" />
            ))}
          </svg>
        </AbsoluteFill>
      ) : null}
      {Array.from({ length: mode === "malam" ? 12 : 22 }).map((_, i) => {
        const x = 60 + random(`dx${i}`) * 960 + Math.sin(f / 30 + i) * 30;
        const y = 300 + random(`dy${i}`) * 1500 - ((f * (0.6 + random(`ds${i}`))) % 300);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 7, height: 7, borderRadius: "50%", background: mode === "malam" ? "rgba(210,230,255,0.8)" : "rgba(255,248,220,0.85)", filter: "blur(1.5px)" }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 48%, rgba(30,10,0,0.42) 100%)", pointerEvents: "none" }} />
    </>
  );
};

/** Full-bleed 9:16 2.5D camera. Scene point (cx, ay) lands at screen (540, sy).
 *  `bg` = environment plane: soft focus + slower parallax; children = sharp subject plane with contact shading. */
export const Win: React.FC<{ cx?: number; z?: number; ay?: number; sy?: number; punch?: Punch[]; shake?: Punch[]; bg?: React.ReactNode; bgBlur?: number; par?: number; light?: LightMode; children: React.ReactNode }> = ({ cx = 960, z = 1, ay = 1080, sy = 1920, punch = [], shake = [], bg, bgBlur = 3, par = 0.55, light = "none", children }) => {
  const f = useCurrentFrame();
  let zz = Math.max(1, z);
  for (const [at, amt] of punch) {
    const p = interpolate(f, [at, at + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
    zz *= 1 + amt * p;
  }
  let ox = 0, oy = 0;
  for (const [at, amp] of shake) {
    const k = f - at;
    if (k >= 0 && k < 22) {
      const d = amp * Math.exp(-k / 6);
      ox += d * Math.sin(k * 2.3);
      oy += d * Math.cos(k * 1.9);
    }
  }
  const sc = (1920 / 1080) * zz;
  const place = (x: number): React.CSSProperties => {
    let left = 540 - x * sc;
    let top = sy - ay * sc;
    left = Math.min(0, Math.max(1080 - 1920 * sc, left));
    top = Math.min(0, Math.max(1920 - 1080 * sc, top));
    return { position: "absolute", left: left + ox, top: top + oy, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" };
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bg ? (
        <AbsoluteFill style={{ filter: `blur(${bgBlur}px)`, scale: "1.04" }}>
          <div style={place(960 + (cx - 960) * par)}>{bg}</div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ filter: "drop-shadow(0 16px 14px rgba(30,15,5,0.35))" }}>
        <div style={place(cx)}>{children}</div>
      </AbsoluteFill>
      <Light mode={light} />
    </AbsoluteFill>
  );
};

/** anime speed lines (screen space) */
export const Speed: React.FC<{ at: number; out?: number; cx?: number; cy?: number; color?: string; op?: number }> = ({ at, out = 99999, cx = 540, cy = 1250, color = "#fff", op = 0.55 }) => {
  const f = useCurrentFrame();
  if (f < at || f > out) return null;
  const k = Math.floor(f / 2);
  const o = op * appear(f, at, 4) * interpolate(f, [out - 6, out], [1, 0], clamp);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, pointerEvents: "none" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const a = (i / 46) * Math.PI * 2 + random(`a${i}${k}`) * 0.1;
        const r0 = 430 + random(`r${i}${k}`) * 220;
        const wdt = 4 + random(`w${i}${k}`) * 12;
        return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * 1500} y2={cy + Math.sin(a) * 1500} stroke={color} strokeWidth={wdt} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** impact star (scene or screen space) */
export const Impact: React.FC<{ at: number; x: number; y: number; r?: number; color?: string }> = ({ at, x, y, r = 120, color = "#FFE14D" }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0 || k > 12) return null;
  const s = interpolate(k, [0, 4, 12], [0.3, 1.15, 1.3]);
  const o = interpolate(k, [0, 8, 12], [1, 1, 0]);
  const pts = Array.from({ length: 16 }).map((_, i) => {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i / 16) * Math.PI * 2;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  });
  return (
    <svg width={r * 3} height={r * 3} viewBox={`${-r * 1.5} ${-r * 1.5} ${r * 3} ${r * 3}`} style={{ position: "absolute", left: x - r * 1.5, top: y - r * 1.5, opacity: o, scale: String(s), overflow: "visible", pointerEvents: "none" }}>
      <polygon points={pts.join(" ")} fill={color} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};

/** falling emoji rain (screen space) */
export const Rain: React.FC<{ at: number; e: string; n?: number }> = ({ at, e, n = 14 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`fx${i}`) * 1000 + 40;
        const sp = 18 + random(`fs${i}`) * 14;
        const y = 420 + (f - at - random(`fd${i}`) * 20) * sp;
        if (y < 420) return null;
        return <div key={i} style={{ position: "absolute", left: x - 45, top: y, fontSize: 90, rotate: `${(f - at) * (i % 2 ? 9 : -7)}deg` }}>{e}</div>;
      })}
    </>
  );
};

/** grayscale freeze-frame of a scene component: frozen at `at`, desaturates from `from`, slow push until `to` */
export const Freeze: React.FC<{ at: number; from: number; to: number; children: React.ReactNode }> = ({ at, from, to, children }) => {
  const f = useCurrentFrame();
  return (
    <WarpCtx.Provider value={[[0, at], [100000, at]]}>
      <AbsoluteFill style={{ filter: `grayscale(${appear(f, from, 4)}) contrast(1.1)`, scale: String(interpolate(f, [from, to], [1, 1.08], clamp)) }}>{children}</AbsoluteFill>
    </WarpCtx.Provider>
  );
};

/** source credit pill, bottom-left */
export const Source: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 30, top: 1850, opacity: appear(f, at) }}>
      <span style={{ background: "rgba(255,255,255,0.92)", border: `4px solid ${C.ink}`, borderRadius: 14, padding: "4px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>📚 {text}</span>
    </div>
  );
};

/** dark top/bottom gradient so titles + captions read on any scene */
export const ReadGrad: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 85%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />;

export const Lift: React.FC<{ dy: number; children: React.ReactNode }> = ({ dy, children }) => <div style={{ position: "absolute", inset: 0, translate: `0 ${dy}px` }}>{children}</div>;
