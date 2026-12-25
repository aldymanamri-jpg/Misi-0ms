import React from "react";
import { AbsoluteFill, interpolate, random, Easing } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, clamp, pop } from "../ep04/lib";
import type { PersonStyle } from "../ep04/People";
import { Ojek } from "../ep04/Ojol";
import { Monas } from "../ep04/World";

const INK = "#1B1B1B";

/* ---------- people ---------- */
export const ODIN: PersonStyle = { skin: "#D7A47C", skinShade: "#B5825A", hair: "short", hairColor: "#141414", shirt: "#3B82F6", shirtShade: "#1D4ED8", collar: "#BFDBFE" };
export const JUPRI2: PersonStyle = { skin: "#C98E63", skinShade: "#A8744E", hair: "short", hairColor: "#141414", shirt: "#F59E0B", shirtShade: "#B45309", mustache: true };
export const BOS: PersonStyle = { skin: "#E2AE84", skinShade: "#C48C62", hair: "short", hairColor: "#3A3A3A", shirt: "#1F2937", shirtShade: "#111827", collar: "#FFFFFF", tie: "#DC2626", glasses: true, belly: 0.6 };
export const PEGAWAI: PersonStyle[] = [
  { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#F8FAFC", shirtShade: "#CBD5E1", tie: "#2563EB" },
  { skin: "#C98E63", skinShade: "#A8744E", hair: "short", hairColor: "#111", shirt: "#A7F3D0", shirtShade: "#6EE7B7", collar: "#fff" },
  { skin: "#F0C29C", skinShade: "#D39A70", hair: "long", hairColor: "#3B2416", shirt: "#FBCFE8", shirtShade: "#F9A8D4" },
  { skin: "#B97A4E", skinShade: "#965B34", hair: "peci", hairColor: "#141414", shirt: "#FDE68A", shirtShade: "#FBBF24", mustache: true },
];
export const WARGA: PersonStyle[] = [
  { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#EF4444", shirtShade: "#B91C1C" },
  { skin: "#C98E63", skinShade: "#A8744E", hair: "peci", hairColor: "#141414", shirt: "#F2F2F2", shirtShade: "#CFCFCF", sarung: "#1E5631", mustache: true },
  { skin: "#D9A57E", skinShade: "#B9845D", hair: "long", hairColor: "#1F1A17", shirt: "#8B5CF6", shirtShade: "#6D28D9" },
  { skin: "#B97A4E", skinShade: "#965B34", hair: "short", hairColor: "#0B0B0B", shirt: "#14B8A6", shirtShade: "#0F766E" },
];

/* ---------- lips + shine, reusable in any svg space ---------- */
export const Lips: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x + Math.sin(f / 3) * 2 * s} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={30} ry={23} fill="#2B2328" stroke="#0B0B0E" strokeWidth={5} />
      <ellipse cx={-4} cy={-8} rx={17} ry={6} fill="#6B6268" opacity={0.8} />
      <ellipse cx={3} cy={4} rx={7} ry={6} fill="#0B0B0E" />
    </g>
  );
};
export const Shine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={42} ry={16} fill="#fff" opacity={0.78} transform="rotate(-18)" />
      <circle cx={60} cy={-12} r={9} fill="#fff" opacity={0.9} />
      <path d={`M 98 ${-30 - (f % 20) / 4} l 6 16 l 16 6 l -16 6 l -6 16 l -6 -16 l -16 -6 l 16 -6 Z`} fill="#fff" />
    </g>
  );
};

/** floating music notes (scene space, absolute div) */
export const Notes: React.FC<{ x: number; y: number; at?: number; s?: number; color?: string }> = ({ x, y, at = 0, s = 1, color = "#fff" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const k = ((f - at + i * 14) % 42) / 42;
        return (
          <div key={i} style={{ position: "absolute", left: x + i * 34 * s + Math.sin((f + i * 9) / 6) * 14 * s, top: y - k * 150 * s, fontSize: 64 * s, color, opacity: interpolate(k, [0, 0.2, 0.8, 1], [0, 1, 1, 0]), fontFamily: FONT, fontWeight: 900, textShadow: `0 0 6px ${INK}, 3px 3px 0 ${INK}` }}>
            {i % 2 ? "♪" : "♫"}
          </div>
        );
      })}
    </>
  );
};

/** transform flash: white ring + sparkles, scene space */
export const Poof: React.FC<{ at: number; x: number; y: number; r?: number }> = ({ at, x, y, r = 220 }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0 || k > 18) return null;
  const p = k / 18;
  return (
    <svg style={{ position: "absolute", left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4, overflow: "visible", pointerEvents: "none" }}>
      <circle cx={r * 2} cy={r * 2} r={r * (0.3 + p * 1.3)} fill="none" stroke="#fff" strokeWidth={30 * (1 - p)} opacity={1 - p} />
      <circle cx={r * 2} cy={r * 2} r={r * 0.9 * (1 - p)} fill="#FFF7C2" opacity={0.85 * (1 - p)} />
      {new Array(10).fill(0).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const d = r * (0.4 + p * 1.5);
        return <path key={i} transform={`translate(${r * 2 + Math.cos(a) * d} ${r * 2 + Math.sin(a) * d}) scale(${1.6 * (1 - p)})`} d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#FFE14D" stroke={INK} strokeWidth={2} />;
      })}
    </svg>
  );
};

/** screen-space white flash */
export const Flash: React.FC<{ at: number; dur?: number; op?: number }> = ({ at, dur = 8, op = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + dur], [0, op, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} />;
};

/** big screen-space shout "FREEKITIW!" */
export const KitiwWord: React.FC<{ at: number; out: number; y?: number; size?: number }> = ({ at, out, y = 470, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < at || f > out) return null;
  const s = pop(f, at, 7);
  const wob = Math.sin((f - at) / 2.2) * 3;
  return (
    <div style={{ position: "absolute", left: 540, top: y, translate: "-50% -50%", scale: String(s), rotate: `${-5 + wob}deg`, fontFamily: DISPLAY, fontSize: size, color: "#FFE14D", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", whiteSpace: "nowrap", textShadow: "0 10px 0 rgba(0,0,0,0.35)", letterSpacing: 2 }}>
      FREEKITIW!
    </div>
  );
};

/* ---------- chat message card (screen space) ---------- */
export const Chat: React.FC<{ at: number; out?: number; from: string; avatar: string; text: string; y?: number; color?: string }> = ({ at, out = 99999, from, avatar, text, y = 330, color = "#DCF8C6" }) => {
  const f = useCurrentFrame();
  if (f < at || f > out) return null;
  const s = pop(f, at, 9);
  return (
    <div style={{ position: "absolute", left: 50, top: y, scale: String(s), transformOrigin: "0 0", width: 780, background: "#fff", border: `6px solid ${INK}`, borderRadius: 34, padding: "18px 24px", boxShadow: "0 14px 0 rgba(0,0,0,0.3)", display: "flex", gap: 20, alignItems: "center", fontFamily: FONT }}>
      <div style={{ width: 96, height: 96, borderRadius: 48, background: "#E5E7EB", border: `4px solid ${INK}`, display: "grid", placeItems: "center", fontSize: 58, flexShrink: 0 }}>{avatar}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: "#16A34A" }}>{from}</div>
        <div style={{ marginTop: 6, display: "inline-block", background: color, borderRadius: 20, padding: "10px 20px", fontWeight: 800, fontSize: 46, color: INK }}>{text}</div>
      </div>
    </div>
  );
};

/* ---------- virus "lagi free ga?" ---------- */
export const Virus: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 1 }) => {
  const f = useCurrentFrame();
  const bx = Math.sin(f / 20 + seed) * 18, by = Math.cos(f / 17 + seed * 2) * 14;
  return (
    <svg style={{ position: "absolute", left: x - 90 * s + bx, top: y - 90 * s + by, width: 180 * s, height: 180 * s, overflow: "visible" }} viewBox="-90 -90 180 180">
      <g transform={`rotate(${f * 1.5 + seed * 40})`}>
        {new Array(10).fill(0).map((_, i) => (
          <g key={i} transform={`rotate(${i * 36})`}>
            <rect x={-6} y={-80} width={12} height={30} fill="#16A34A" stroke={INK} strokeWidth={3} />
            <circle cx={0} cy={-80} r={11} fill="#F472B6" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
      <circle r={56} fill="#F1DCC8" stroke={INK} strokeWidth={5} />
      <path d="M -54 -6 Q -58 -56 0 -57 Q 58 -56 54 -6 Q 30 -18 0 -16 Q -30 -18 -54 -6 Z" fill="#DCCBA0" stroke="#B49F6E" strokeWidth={3} />
      <ellipse cx={-18} cy={-40} rx={14} ry={5} fill="#fff" opacity={0.6} transform="rotate(-18 -18 -40)" />
      <path d="M -58 6 Q -60 -66 0 -66 Q 60 -66 58 6" stroke="#1F1F23" strokeWidth={8} fill="none" />
      <rect x={-68} y={-6} width={18} height={34} rx={7} fill="#2A2A30" stroke={INK} strokeWidth={2} />
      <rect x={50} y={-6} width={18} height={34} rx={7} fill="#2A2A30" stroke={INK} strokeWidth={2} />
      <path d="M -32 -12 Q -20 -22 -8 -14 M 8 -14 Q 20 -22 32 -12" stroke="#2A1A22" strokeWidth={2.5} fill="none" />
      {[-20, 20].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={2} rx={14} ry={10} fill="#4A3C44" />
          <ellipse cx={ex} cy={4} rx={9} ry={5} fill="#fff" />
          <circle cx={ex + 1} cy={5} r={4} fill={INK} />
          <path d={`M ${ex - 9} 1 L ${ex + 10} 1`} stroke="#141014" strokeWidth={3} />
        </g>
      ))}
      <ellipse cx={2} cy={30} rx={12} ry={9} fill="#2B2328" stroke="#0B0B0E" strokeWidth={2.5} />
      <ellipse cx={3} cy={32} rx={3.5} ry={3} fill="#0B0B0E" />
    </svg>
  );
};

/* ---------- backgrounds ---------- */
export const NewsRoom: React.FC<{ alert?: number }> = ({ alert = 1 }) => {
  const f = useCurrentFrame();
  const blink = alert && Math.floor(f / 10) % 2 === 0;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="nrbg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0B1E4A" />
            <stop offset="1" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#nrbg)" />
        {new Array(12).fill(0).map((_, i) => <rect key={i} x={i * 170} y={0} width={6} height={1080} fill="#fff" opacity={0.05} />)}
        <rect x={560} y={160} width={800} height={520} rx={26} fill="#020617" stroke="#60A5FA" strokeWidth={10} />
        <rect x={560} y={160} width={800} height={520} rx={26} fill={blink ? "#DC2626" : "#7F1D1D"} opacity={0.25} />
        <rect x={0} y={760} width={1920} height={60} fill={blink ? "#DC2626" : "#B91C1C"} />
        <rect x={0} y={820} width={1920} height={260} fill="#0F172A" />
        <path d="M 300 1080 L 420 840 L 1500 840 L 1620 1080 Z" fill="#1E293B" stroke="#334155" strokeWidth={6} />
      </svg>
    </AbsoluteFill>
  );
};

export const Space: React.FC<{ tint?: string }> = ({ tint = "#1E1B4B" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${tint}, #020617 75%)` }}>
      {new Array(110).fill(0).map((_, i) => {
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 12 + i));
        return <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * 1920, top: random(`sy${i}`) * 1080, width: 3 + random(`ss${i}`) * 4, height: 3 + random(`ss${i}`) * 4, borderRadius: 4, background: "#fff", opacity: tw }} />;
      })}
    </AbsoluteFill>
  );
};

export const Office: React.FC<{ glare?: number }> = ({ glare = 0 }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#E7E2D6" />
      <rect y={880} width={1920} height={200} fill="#9CA3AF" />
      <rect x={140} y={170} width={520} height={360} fill="#93C5FD" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={170 + i * 120} y={330 - i * 30} width={90} height={200 + i * 30} fill="#475569" opacity={0.7} />)}
      <path d="M 400 170 L 400 530 M 140 350 L 660 350" stroke={INK} strokeWidth={8} />
      <rect x={800} y={190} width={620} height={330} rx={10} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d="M 860 440 L 960 380 L 1060 410 L 1160 300 L 1260 330 L 1360 250" stroke="#16A34A" strokeWidth={12} fill="none" strokeLinecap="round" />
      <rect x={1560} y={260} width={180} height={600} rx={8} fill="#A16207" stroke={INK} strokeWidth={6} />
      <circle cx={1710} cy={560} r={12} fill="#FDE047" />
    </svg>
    {glare > 0 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,255,240,0.95), rgba(255,255,220,0.4) 50%, rgba(255,255,255,0) 80%)", opacity: glare }} /> : null}
  </AbsoluteFill>
);

/** meeting table (put in front of people) */
export const Table: React.FC<{ y?: number }> = ({ y = 860 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible" }} viewBox="0 0 1920 1080">
    <path d={`M 260 ${y} L 1660 ${y} L 1760 ${y + 70} L 160 ${y + 70} Z`} fill="#92400E" stroke={INK} strokeWidth={8} />
    <rect x={160} y={y + 70} width={1600} height={40} fill="#78350F" stroke={INK} strokeWidth={8} />
    <rect x={260} y={y + 110} width={40} height={140} fill="#78350F" />
    <rect x={1620} y={y + 110} width={40} height={140} fill="#78350F" />
    {[480, 820, 1160, 1460].map((x) => <rect key={x} x={x} y={y + 14} width={120} height={36} rx={6} fill="#F8FAFC" stroke={INK} strokeWidth={4} />)}
  </svg>
);

export const Jalan: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="jlsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#jlsky)" />
      {[[0, 380, 260, "#FCA5A5"], [300, 300, 300, "#FDE68A"], [660, 420, 240, "#A7F3D0"], [960, 340, 280, "#C4B5FD"], [1300, 400, 260, "#FDBA74"], [1600, 320, 320, "#93C5FD"]].map(([x, y, w, c], i) => (
        <g key={i}>
          <rect x={x as number} y={y as number} width={w as number} height={900 - (y as number)} fill={c as string} stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => [0, 1].map((k) => <rect key={`${r}${k}`} x={(x as number) + 40 + k * ((w as number) / 2)} y={(y as number) + 50 + r * 150} width={(w as number) / 2 - 80} height={90} fill="#E0F2FE" stroke={INK} strokeWidth={4} />))}
        </g>
      ))}
      <rect y={860} width={1920} height={60} fill="#C9C3B6" />
      <rect y={920} width={1920} height={160} fill="#6E6E78" />
      {new Array(8).fill(0).map((_, i) => <rect key={i} x={i * 280 + 40} y={990} width={150} height={14} rx={6} fill="rgba(255,255,255,0.6)" />)}
    </svg>
  </AbsoluteFill>
);

/* ---------- ojek with kitiw overlay ---------- */
export const OjekK: React.FC<{ x: number; y: number; s?: number; kitiw?: boolean; moving?: boolean; flip?: boolean }> = ({ x, y, s = 1, kitiw, moving = false, flip }) => {
  const f = useCurrentFrame();
  const bob = moving ? Math.sin(f / 2.2 + x) * 2.5 : 0;
  return (
    <>
      <Ojek x={x} y={y} s={s} moving={moving} helmetOff={kitiw} flip={flip} />
      {kitiw ? (
        <svg viewBox="0 0 360 320" width={360 * s} height={320 * s} style={{ position: "absolute", left: x - 180 * s, top: y - 320 * s, overflow: "visible", scale: flip ? "-1 1" : undefined }}>
          <g transform={`translate(0 ${bob})`}>
            <circle cx={196} cy={58} r={37} fill="#E8D2BE" stroke={INK} strokeWidth={4} />
            <path d="M 160 52 Q 162 20 196 20 Q 232 20 233 52 Q 214 44 196 46 Q 176 44 160 52 Z" fill="#DCCBA0" stroke="#B49F6E" strokeWidth={3} />
            <ellipse cx={206} cy={58} rx={12} ry={8} fill="#4A3C44" />
            <path d="M 204 54 Q 212 60 220 54" stroke={INK} strokeWidth={4} fill="none" />
            <Lips x={224} y={76} s={0.42} />
            <Shine x={186} y={36} s={0.35} />
          </g>
          <Lips x={304} y={152} s={0.5} />
        </svg>
      ) : null}
    </>
  );
};

/* ---------- Monas with kitiw ---------- */
export const MonasK: React.FC<{ x: number; y: number; h?: number; kitiw?: boolean }> = ({ x, y, h = 620, kitiw }) => {
  const s = h / 620;
  return (
    <>
      <Monas x={x} y={y} h={h} />
      {kitiw ? (
        <svg viewBox="0 0 300 620" width={300 * s} height={h} style={{ position: "absolute", left: x - 150 * s, top: y - h, overflow: "visible" }}>
          <path d="M 120 84 Q 150 -10 180 84 Z" fill="#FFD866" stroke="#C88A00" strokeWidth={4} />
          <Shine x={140} y={42} s={0.35} />
          <circle cx={142} cy={170} r={7} fill={INK} />
          <circle cx={160} cy={170} r={7} fill={INK} />
          <Lips x={152} y={210} s={0.45} />
        </svg>
      ) : null}
    </>
  );
};

/* ---------- planets with faces ---------- */
export const Planet: React.FC<{ x: number; y: number; R: number; kind: "bumi" | "mars" | "bulan"; mood?: "happy" | "shock" | "smug" | "flat"; kitiw?: boolean; talk?: number; lookX?: number }> = ({ x, y, R, kind, mood = "happy", kitiw, talk = 0, lookX = 0 }) => {
  const f = useCurrentFrame();
  const id = `pl${kind}${Math.round(x)}`;
  const base = kind === "bumi" ? ["#60A5FA", "#1D4ED8"] : kind === "mars" ? ["#F87171", "#991B1B"] : ["#E5E7EB", "#6B7280"];
  const spin = (f * 0.6) % 400;
  return (
    <svg viewBox="-150 -150 300 300" width={R * 2 * 1.5} height={R * 2 * 1.5} style={{ position: "absolute", left: x - R * 1.5, top: y - R * 1.5, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={base[0]} />
          <stop offset="1" stopColor={base[1]} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle r={100} />
        </clipPath>
      </defs>
      <circle r={118} fill={base[0]} opacity={0.2} />
      <circle r={100} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        {kind === "bumi"
          ? [[-60, -30, 40, 26], [20, 30, 46, 30], [70, -40, 30, 20], [-30, 60, 26, 16]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={((cx + spin + 200) % 400) - 200} cy={cy} rx={rx} ry={ry} fill="#4ADE80" stroke="#15803D" strokeWidth={3} />)
          : [[-50, -40, 16], [40, 40, 22], [60, -30, 12], [-30, 50, 10]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={kind === "mars" ? "#7F1D1D" : "#9CA3AF"} opacity={0.6} />)}
        {kind === "bumi" && !kitiw ? <ellipse cx={0} cy={-96} rx={70} ry={22} fill="#fff" opacity={0.9} /> : null}
      </g>
      <circle r={100} fill="none" stroke={INK} strokeWidth={5} />
      {/* face */}
      <g transform={`translate(${lookX} 0)`}>
        {kitiw || mood === "smug" ? (
          <>
            <path d="M -48 -6 Q -30 -16 -12 -6" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M 12 -6 Q 30 -16 48 -6" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          </>
        ) : (
          [-30, 30].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-10} rx={mood === "shock" ? 18 : 14} ry={mood === "shock" ? 22 : 18} fill="#fff" stroke={INK} strokeWidth={4} />
              <circle cx={ex + 3} cy={-8} r={mood === "shock" ? 6 : 8} fill={INK} />
            </g>
          ))
        )}
        {kitiw ? (
          <Lips x={4} y={36} s={0.75} />
        ) : talk > 0 ? (
          <ellipse cx={0} cy={38} rx={20} ry={6 + talk * 7} fill="#6B1F1F" />
        ) : mood === "shock" ? (
          <ellipse cx={0} cy={40} rx={14} ry={18} fill="#6B1F1F" />
        ) : mood === "flat" ? (
          <path d="M -20 38 L 20 38" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        ) : (
          <path d="M -28 30 Q 0 56 28 30" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
      </g>
      {kitiw ? <Shine x={-40} y={-66} s={0.7} /> : null}
      {kitiw ? (
        <g>
          <path d="M -112 10 Q -118 -138 0 -140 Q 118 -138 112 10" stroke="#1F1F23" strokeWidth={14} fill="none" />
          <rect x={-134} y={-24} width={34} height={64} rx={13} fill="#2A2A30" stroke="#0B0B0E" strokeWidth={4} />
          <rect x={100} y={-24} width={34} height={64} rx={13} fill="#2A2A30" stroke="#0B0B0E" strokeWidth={4} />
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- aliens ---------- */
const AlienHead: React.FC<{ kitiw?: boolean; talk?: number; cap?: boolean; mood?: "angry" | "shock" }> = ({ kitiw, talk = 0, cap, mood = "angry" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {!kitiw ? (
        <g>
          <path d="M -40 -70 Q -60 -130 -70 -150" stroke="#15803D" strokeWidth={8} fill="none" />
          <path d="M 40 -70 Q 60 -130 70 -150" stroke="#15803D" strokeWidth={8} fill="none" />
          <circle cx={-70} cy={-150 + Math.sin(f / 5) * 4} r={12} fill="#FDE047" stroke={INK} strokeWidth={4} />
          <circle cx={70} cy={-150 + Math.cos(f / 5) * 4} r={12} fill="#FDE047" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <ellipse cx={0} cy={0} rx={96} ry={88} fill="#4ADE80" stroke={INK} strokeWidth={6} />
      {kitiw ? (
        <>
          <path d="M -60 4 Q -36 -10 -12 4" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M 12 4 Q 36 -10 60 4" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Lips x={4} y={44} s={0.8} />
          <Shine x={-30} y={-60} s={0.7} />
        </>
      ) : (
        <>
          <ellipse cx={-36} cy={4} rx={28} ry={mood === "shock" ? 36 : 22} fill={INK} transform="rotate(-18 -36 4)" />
          <ellipse cx={36} cy={4} rx={28} ry={mood === "shock" ? 36 : 22} fill={INK} transform="rotate(18 36 4)" />
          <circle cx={-30} cy={-4} r={6} fill="#fff" />
          <circle cx={42} cy={-4} r={6} fill="#fff" />
          {mood === "angry" ? (
            <>
              <path d="M -66 -30 L -14 -18" stroke={INK} strokeWidth={8} strokeLinecap="round" />
              <path d="M 66 -30 L 14 -18" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            </>
          ) : null}
          {talk > 0 ? <ellipse cx={0} cy={52} rx={22} ry={5 + talk * 8} fill="#14532D" /> : <path d="M -22 52 L 22 52" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        </>
      )}
      {cap && !kitiw ? (
        <g>
          <path d="M -90 -56 Q 0 -150 90 -56 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} />
          <rect x={-100} y={-66} width={200} height={20} rx={8} fill="#111827" />
          <path d="M -14 -110 L 0 -124 L 14 -110 L 0 -96 Z" fill="#FDE047" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

/** alien general, bottom-center at (x,y), height h */
export const AlienGeneral: React.FC<{ x: number; y: number; h?: number; kitiw?: boolean; talk?: number; arm?: number; mood?: "angry" | "shock" }> = ({ x, y, h = 620, kitiw, talk = 0, arm = 30, mood }) => {
  const f = useCurrentFrame();
  const s = h / 620;
  const capOff = kitiw ? 1 : 0;
  return (
    <svg viewBox="-200 -460 400 620" width={400 * s} height={h} style={{ position: "absolute", left: x - 200 * s, top: y - h, overflow: "visible" }}>
      <ellipse cx={0} cy={152} rx={120} ry={12} fill="rgba(0,0,0,0.3)" />
      <rect x={-56} y={60} width={44} height={90} rx={18} fill="#14532D" />
      <rect x={12} y={60} width={44} height={90} rx={18} fill="#14532D" />
      <g transform={`rotate(${-arm + Math.sin(f / 4) * 3} 90 -100)`}>
        <path d="M 90 -100 L 110 10" stroke="#1E3A8A" strokeWidth={36} strokeLinecap="round" />
        <circle cx={112} cy={22} r={18} fill="#4ADE80" stroke={INK} strokeWidth={4} />
      </g>
      <path d="M -100 -120 Q 0 -150 100 -120 L 110 70 Q 0 90 -110 70 Z" fill="#1E3A8A" stroke={INK} strokeWidth={6} />
      {[-40, -10].map((yy) => <rect key={yy} x={-70} y={yy} width={40} height={14} fill={["#FDE047", "#F87171"][yy === -40 ? 0 : 1]} stroke={INK} strokeWidth={2} />)}
      <circle cx={50} cy={-60} r={14} fill="#FDE047" stroke={INK} strokeWidth={3} />
      <path d="M -90 -100 L -110 10" stroke="#1E3A8A" strokeWidth={36} strokeLinecap="round" />
      <circle cx={-112} cy={22} r={18} fill="#4ADE80" stroke={INK} strokeWidth={4} />
      <g transform="translate(0 -240)">
        <AlienHead kitiw={kitiw} talk={talk} cap mood={mood} />
      </g>
      {capOff ? (
        <g transform={`translate(${interpolate(f % 1000, [0, 1], [0, 0])} 0)`}>
          <path d="M 120 -380 Q 200 -460 280 -380 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} transform="rotate(25 200 -400)" />
        </g>
      ) : null}
    </svg>
  );
};

/** flying saucer with a little alien pilot */
export const UFO: React.FC<{ x: number; y: number; s?: number; kitiw?: boolean; tilt?: number; seed?: number }> = ({ x, y, s = 1, kitiw, tilt = 0, seed = 0 }) => {
  const f = useCurrentFrame();
  const hover = Math.sin(f / 9 + seed) * 8;
  return (
    <svg viewBox="-160 -150 320 220" width={320 * s} height={220 * s} style={{ position: "absolute", left: x - 160 * s, top: y - 150 * s + hover * s, overflow: "visible", rotate: `${tilt}deg` }}>
      <path d="M -60 40 L -110 110 L 110 110 L 60 40 Z" fill="#FDE68A" opacity={0.18 + 0.1 * Math.sin(f / 4 + seed)} />
      <ellipse cx={0} cy={-10} rx={70} ry={64} fill="#BAE6FD" opacity={0.55} stroke={INK} strokeWidth={5} />
      <g transform="translate(0 -12) scale(0.42)">
        <AlienHead kitiw={kitiw} />
      </g>
      <ellipse cx={0} cy={30} rx={150} ry={40} fill="#94A3B8" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={22} rx={150} ry={24} fill="#CBD5E1" />
      {[-100, -50, 0, 50, 100].map((lx, i) => <circle key={lx} cx={lx} cy={40} r={9} fill={(Math.floor(f / 5) + i) % 2 ? "#F472B6" : "#FDE047"} stroke={INK} strokeWidth={3} />)}
    </svg>
  );
};

/** cardboard box to hide in (scene space, bottom-center) */
export const Kardus: React.FC<{ x: number; y: number; w?: number; peek?: number }> = ({ x, y, w = 420, peek = 0 }) => (
  <svg style={{ position: "absolute", left: x - w / 2, top: y - w * 0.8, width: w, height: w * 0.8, overflow: "visible" }} viewBox="0 0 420 336">
    <path d={`M 0 60 L 420 60 L 420 336 L 0 336 Z`} fill="#C08A4E" stroke={INK} strokeWidth={8} />
    <path d={`M 0 60 L -40 ${10 - peek * 30} L 160 ${10 - peek * 30} L 200 60 Z`} fill="#D9A066" stroke={INK} strokeWidth={6} />
    <path d={`M 420 60 L 460 ${10 - peek * 30} L 260 ${10 - peek * 30} L 220 60 Z`} fill="#D9A066" stroke={INK} strokeWidth={6} />
    <path d="M 60 200 L 360 200" stroke="#7C4A1E" strokeWidth={10} opacity={0.5} />
  </svg>
);

export { Easing, C };
