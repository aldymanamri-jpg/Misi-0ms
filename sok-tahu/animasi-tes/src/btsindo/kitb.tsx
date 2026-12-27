import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, HAND, clamp, pop, appear, easeOut, Seg } from "../ep04/lib";
import { Mascot, Expr, Act } from "../ep04/Mascot";
import { Person, JALI } from "../ep04/People";
import timeline from "./timeline.json";

export const TLB = timeline as unknown as { fps: number; total: number; frames: number; segments: (Seg & { who?: string; sub?: string; color?: string })[]; mouth: number[]; mouthJ: number[] };
export type SP = { seg: Seg; g: number };
export { C, DISPLAY, FONT, HAND, clamp, pop, appear, easeOut };

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame (relatif seg) kata t yang pertama muncul setelah frame `after` */
export const useW = (seg: Seg) => (t: string, after = 0, fb?: number) => {
  for (const w of seg.words ?? []) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return fb ?? after;
};

export const PN: React.FC<{ g: number; expr?: Expr | ((f: number) => Expr); at?: number; x?: number; y?: number; size?: number; flip?: boolean; acts?: [Act, number][]; talk?: boolean }> = ({ g, expr = "normal", at = 0, x = 1730, y = 1090, size = 400, flip, acts, talk = true }) => {
  const f = useCurrentFrame();
  const e = typeof expr === "function" ? expr(f) : expr;
  return <Mascot gStart={g} x={x} y={y} size={size} expr={e} enterAt={at} flip={flip} acts={acts} mouthArr={TLB.mouth} talk={talk} />;
};

/** Bang Jali, mulut ngikut track suara Jali */
export const Jali: React.FC<{ g: number; x: number; y: number; h?: number; eyes?: "open" | "wide" | "happy" | "side"; armL?: number; armR?: number; holdR?: React.ReactNode; flip?: boolean }> = ({ g, x, y, h = 620, eyes = "open", armL = 15, armR = -15, holdR, flip }) => {
  const f = useCurrentFrame();
  const m = TLB.mouthJ[g + f] ?? 0;
  const bob = Math.sin(f / 8) * 5;
  return (
    <div style={{ position: "absolute", inset: 0, translate: `0px ${bob}px` }}>
      <Person p={JALI} x={x} y={y} h={h} eyes={eyes} mouth="smile" talking={m > 0} armL={armL + Math.sin(f / 6) * 6} armR={armR + (m ? Math.sin(f / 4) * 14 : 0)} holdR={holdR} flip={flip} />
    </div>
  );
};

/* label fakta / perkiraan / khayalan */
const BADGE = { fakta: ["#16A34A", "FAKTA"], kira: ["#CA8A04", "PERKIRAAN"], khayalan: ["#2563EB", "KHAYALAN"] } as const;
export const Badge: React.FC<{ kind: keyof typeof BADGE; at?: number; src?: string }> = ({ kind, at = 0, src }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const [col, txt] = BADGE[kind];
  return (
    <div style={{ position: "absolute", right: 40, top: 36, scale: String(pop(f, at, 12)), transformOrigin: "right top", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.95)", border: `5px solid ${C.ink}`, borderRadius: 40, padding: "6px 22px 6px 12px", boxShadow: `0 6px 0 ${C.ink}` }}>
        <div style={{ width: 30, height: 30, borderRadius: 15, background: col, border: `3px solid ${C.ink}` }} />
        <div style={{ fontFamily: DISPLAY, fontSize: 44, color: C.ink, letterSpacing: 2 }}>{txt}</div>
      </div>
      {src ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: "#fff", background: "rgba(0,0,0,0.6)", padding: "3px 12px", borderRadius: 10, maxWidth: 900, textAlign: "right" }}>sumber: {src}</div> : null}
    </div>
  );
};

/* foto polaroid/plain + ken burns */
export const Foto: React.FC<{ src: string; at: number; out?: number; x: number; y: number; w: number; h: number; rot?: number; credit?: string; pos?: string; frame?: "polaroid" | "plain"; zoom?: [number, number]; caption?: string; enter?: "drop" | "pop" | "slide" }> = ({ src, at, out, x, y, w, h, rot = -3, credit, pos = "50% 40%", frame = "polaroid", zoom = [1, 1.1], caption, enter = "drop" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 8)) return null;
  const p = interpolate(f - at, [0, 14], [0, 1], { ...clamp, easing: easeOut });
  const o = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
  const z = interpolate(f - at, [0, 300], zoom, clamp);
  const ent = enter === "drop" ? { translate: `0px ${(1 - p) * -500}px`, rotate: `${rot + (1 - p) * 14}deg` } : enter === "slide" ? { translate: `${(1 - p) * 900}px 0px`, rotate: `${rot}deg` } : { scale: String(pop(f, at, 11)), rotate: `${rot}deg` };
  const pad = frame === "polaroid" ? 22 : 10;
  const bottom = frame === "polaroid" ? (caption ? 92 : 60) : pad;
  return (
    <div style={{ position: "absolute", left: x - w / 2 - pad, top: y - h / 2 - pad, opacity: o, ...ent }}>
      <div style={{ background: "#FDFBF5", padding: `${pad}px ${pad}px ${bottom}px ${pad}px`, borderRadius: frame === "plain" ? 18 : 6, boxShadow: "0 24px 50px rgba(0,0,0,0.45)", border: frame === "plain" ? `6px solid ${C.ink}` : undefined, position: "relative" }}>
        <div style={{ width: w, height: h, overflow: "hidden", borderRadius: frame === "plain" ? 10 : 2, background: "#222" }}>
          <Img src={staticFile(`btsindo/foto/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(z) }} />
        </div>
        {caption ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: HAND, fontSize: 40, color: C.ink }}>{caption}</div> : null}
        {credit ? <div style={{ position: "absolute", right: pad + 6, bottom: frame === "polaroid" ? 8 : pad + 6, fontFamily: FONT, fontWeight: 700, fontSize: 18, color: frame === "polaroid" ? "#6B6B6B" : "#fff", background: frame === "polaroid" ? undefined : "rgba(0,0,0,0.6)", padding: frame === "polaroid" ? 0 : "2px 8px", borderRadius: 6 }}>foto: {credit}</div> : null}
      </div>
    </div>
  );
};

/* foto full-screen (blur/gelap) */
export const FotoBg: React.FC<{ src: string; blur?: number; dark?: number; pos?: string; credit?: string }> = ({ src, blur = 0, dark = 0.4, pos = "50% 35%", credit }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img src={staticFile(`btsindo/foto/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(1.04 + f * 0.0004), filter: blur ? `blur(${blur}px)` : undefined }} />
      <AbsoluteFill style={{ background: `rgba(10,5,30,${dark})` }} />
      {credit ? <div style={{ position: "absolute", left: 30, bottom: 24, fontFamily: FONT, fontWeight: 700, fontSize: 20, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "3px 12px", borderRadius: 8 }}>📷 {credit}</div> : null}
    </AbsoluteFill>
  );
};

/* angka naik */
export const Count: React.FC<{ at: number; to: number; from?: number; dur?: number; dec?: number; prefix?: string; suffix?: string; x?: number; y?: number; size?: number; color?: string; label?: string }> = ({ at, to, from = 0, dur = 30, dec = 0, prefix = "", suffix = "", x = 960, y = 420, size = 150, color = C.yellow, label }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: easeOut });
  const v = from + (to - from) * k;
  const s = v.toLocaleString("id-ID", { maximumFractionDigits: dec, minimumFractionDigits: dec });
  return (
    <div style={{ position: "absolute", left: x - 900, width: 1800, top: y - size / 2, textAlign: "center", scale: String(pop(f, at, 10)) }}>
      <div style={{ fontFamily: DISPLAY, fontSize: size, color, WebkitTextStroke: `${size / 18}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size / 16}px 0 ${C.ink}`, lineHeight: 1 }}>{prefix}{s}{suffix}</div>
      {label ? <div style={{ display: "inline-block", marginTop: 14, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 22, padding: "4px 22px", fontFamily: DISPLAY, fontSize: 46, color: C.ink }}>{label}</div> : null}
    </div>
  );
};

/* kartu teks */
export const Kartu: React.FC<{ at: number; x: number; y: number; w?: number; head?: string; text: string; e?: string; color?: string; rot?: number; size?: number }> = ({ at, x, y, w = 760, head, text, e, color = "#fff", rot = -1.5, size = 46 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, scale: String(pop(f, at, 11)), rotate: `${rot}deg` }}>
      {head ? <div style={{ display: "inline-block", marginLeft: 26, background: C.yellow, border: `5px solid ${C.ink}`, borderBottom: "none", borderRadius: "16px 16px 0 0", padding: "4px 18px", fontFamily: DISPLAY, fontSize: 34, color: C.ink }}>{head}</div> : null}
      <div style={{ background: color, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "22px 28px", boxShadow: `0 10px 0 ${C.ink}`, display: "flex", gap: 20, alignItems: "center" }}>
        {e ? <div style={{ fontSize: size * 2 }}>{e}</div> : null}
        <div style={{ fontFamily: DISPLAY, fontSize: size, color: C.ink, lineHeight: 1.12, letterSpacing: 1 }}>{text}</div>
      </div>
    </div>
  );
};

/* latar */
export const Grad: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 40%, ${a}, ${b} 80%)` }} />;
export const Skyline: React.FC<{ night?: boolean; purple?: boolean }> = ({ night, purple }) => {
  const f = useCurrentFrame();
  const sky = purple ? ["#4C1D95", "#C026D3"] : night ? ["#0B1026", "#312E81"] : ["#7DD3FC", "#FDE68A"];
  const B = Array.from({ length: 22 }, (_, i) => ({ x: i * 92 - 20, w: 70 + random(`w${i}`) * 50, h: 180 + random(`h${i}`) * 380 }));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]})` }} />
      {night || purple ? Array.from({ length: 40 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * 1920, top: random(`sy${i}`) * 500, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i)) }} />) : null}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* Monas */}
        <g transform="translate(1380,0)">
          <rect x={-14} y={330} width={28} height={520} fill={night || purple ? "#1E1B4B" : "#E5E7EB"} stroke={C.ink} strokeWidth={6} />
          <path d="M -26 330 Q 0 270 26 330 Z" fill="#FBBF24" stroke={C.ink} strokeWidth={6} />
          <rect x={-90} y={830} width={180} height={40} fill={night || purple ? "#1E1B4B" : "#D1D5DB"} stroke={C.ink} strokeWidth={6} />
        </g>
        {B.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={1080 - 180 - b.h} width={b.w} height={b.h + 10} fill={night || purple ? "#1E1B4B" : ["#94A3B8", "#64748B", "#CBD5E1"][i % 3]} stroke={C.ink} strokeWidth={5} />
            {Array.from({ length: Math.floor(b.h / 60) }, (_, k) => <rect key={k} x={b.x + 14} y={1080 - 160 - b.h + k * 60} width={b.w - 28} height={20} fill={night || purple ? (random(`l${i}${k}`) > 0.4 ? "#FDE68A" : "#312E81") : "#E0F2FE"} opacity={0.9} />)}
          </g>
        ))}
        <rect x={0} y={900} width={1920} height={180} fill="#374151" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={((i * 180 - f * 6) % 2160) - 120} y={985} width={90} height={12} fill="#FDE68A" />)}
      </svg>
    </AbsoluteFill>
  );
};
export const Stadium: React.FC<{ lights?: boolean }> = ({ lights = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#1E1B4B,#581C87 60%,#0F0A1F)" }} />
      {lights ? [300, 760, 1160, 1620].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x - 40, top: -60, width: 80, height: 900, background: "linear-gradient(180deg, rgba(216,180,254,0.55), transparent)", transformOrigin: "50% 0%", rotate: `${Math.sin(f / 25 + i) * 22}deg`, filter: "blur(6px)" }} />
      )) : null}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={960} cy={1250} rx={1300} ry={620} fill="#2E1065" stroke={C.ink} strokeWidth={8} />
        <rect x={660} y={380} width={600} height={260} rx={16} fill="#0F0A1F" stroke={C.ink} strokeWidth={8} />
        <rect x={680} y={400} width={560} height={220} rx={10} fill={`hsl(${270 + Math.sin(f / 10) * 20},80%,${45 + Math.sin(f / 5) * 8}%)`} />
        <text x={960} y={540} textAnchor="middle" fontFamily={DISPLAY} fontSize={110} fill="#fff" stroke={C.ink} strokeWidth={4}>💜 ARMY 💜</text>
        <rect x={560} y={640} width={800} height={50} fill="#1F2937" stroke={C.ink} strokeWidth={6} />
      </svg>
      {/* lautan lightstick */}
      {Array.from({ length: 170 }, (_, i) => {
        const x = (i % 34) * 58 + (Math.floor(i / 34) % 2) * 29;
        const y = 760 + Math.floor(i / 34) * 62;
        const on = 0.5 + 0.5 * Math.sin(f / 6 + i * 0.7);
        return <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f / 7 + i) * 6, width: 22, height: 22, borderRadius: 11, background: `rgba(${200 + on * 55},${150 + on * 60},255,${0.6 + on * 0.4})`, boxShadow: `0 0 ${10 + on * 14}px #E9D5FF` }} />;
      })}
    </AbsoluteFill>
  );
};
