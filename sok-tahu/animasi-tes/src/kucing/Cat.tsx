import React from "react";
import { useCurrentFrame } from "../ep04/frame";

export type Coat = "oren" | "belang" | "abu" | "item";
const COATS: Record<Coat, { base: string; shade: string; stripe: string; belly: string; eye: string }> = {
  oren: { base: "#F59E3B", shade: "#D97A1E", stripe: "#B85E10", belly: "#FFE8C8", eye: "#7CC94A" },
  belang: { base: "#FFFDF8", shade: "#E7E0D4", stripe: "#2B2B2B", belly: "#FFFFFF", eye: "#E9B730" },
  abu: { base: "#A3A8B3", shade: "#7A808C", stripe: "#5B616C", belly: "#E8EAEE", eye: "#5BC0E8" },
  item: { base: "#2F2C35", shade: "#1C1A20", stripe: "#1C1A20", belly: "#45414D", eye: "#F2C94C" },
};
const INK = "#2B1D14";
const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * k);
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
};

export type CatEyes = "open" | "half" | "wide" | "happy" | "side" | "closed" | "heart" | "star";
export type Ears = "up" | "back" | "perk";
export type Tail = "wag" | "swish" | "up" | "puff" | "down";
export type Vis = "A" | "E" | "I" | "O" | "U" | "M";

/* ---------- motion helpers ---------- */
/** squash & stretch around an event: anticipation before `at`, wobble after it */
export const squash = (f: number, at: number, amt = 1) => {
  const k = f - at;
  if (k < -5 || k > 30) return { sx: 1, sy: 1 };
  if (k < 0) {
    const p = (k + 5) / 5;
    return { sx: 1 + 0.1 * p * amt, sy: 1 - 0.14 * p * amt };
  }
  const a = 0.2 * amt * Math.exp(-k / 5) * Math.cos(k * 0.85);
  return { sx: 1 - a * 0.6, sy: 1 + a };
};
/** parabolic jump: returns negative y offset */
export const jump = (f: number, at: number, len = 12, h = 140) => {
  const p = (f - at) / len;
  return p <= 0 || p >= 1 ? 0 : -h * 4 * p * (1 - p);
};
/** land after a jump: squash on landing */
export const hopPose = (f: number, at: number, len = 12, h = 140) => {
  const dy = jump(f, at, len, h);
  const air = f >= at && f < at + len;
  const s = air ? { sx: 0.9, sy: 1.12 } : squash(f, f < at ? at : at + len, 1);
  return { dy, ...s };
};

/** Original sitting cartoon cat. (x,y) = floor point between the paws; h = total height in px. */
export const Cat: React.FC<{
  x: number;
  y: number;
  h?: number;
  coat?: Coat;
  mouth?: number; // 0..3 open level
  vis?: Vis; // mouth shape
  eyes?: CatEyes;
  angry?: boolean;
  lookX?: number;
  lookY?: number;
  flip?: boolean;
  tilt?: number;
  kid?: boolean;
  apron?: string;
  blush?: boolean;
  seed?: number;
  bounce?: boolean;
  ears?: Ears;
  tail?: Tail;
  paw?: number; // right front paw raise angle (deg, 0 = resting, 90 = straight out, 150 = up)
  pawL?: number; // left front paw
  dy?: number;
  sx?: number;
  sy?: number;
  lean?: number;
  headTilt?: number;
  vein?: boolean;
  sweat?: boolean;
  opacity?: number;
  vol?: boolean; // 2.5D volume shading
  rim?: string;
}> = ({ x, y, h = 360, coat = "oren", mouth = 0, vis = "A", eyes = "open", angry, lookX = 0, lookY = 0, flip, tilt = 0, kid, apron, blush, seed = 0, bounce = true, ears = "up", tail = "wag", paw = 0, pawL = 0, dy = 0, sx = 1, sy = 1, lean = 0, headTilt = 0, vein, sweat, opacity = 1, vol = true, rim = "#CFEFFF" }) => {
  const f = useCurrentFrame() + seed * 37;
  const c = COATS[coat];
  const w = h;
  const patch = coat === "belang";
  const gid = `cat${coat}${seed}${kid ? "k" : ""}`;
  const tailCol = patch ? "#F59E3B" : c.base;
  // tail shapes
  let tailD: string;
  let tailW = 28;
  if (tail === "up" || tail === "puff") {
    const s = Math.sin(f / 7) * 6;
    tailD = `M 280 370 C 340 360 345 260 ${330 + s} 170 C ${325 + s} 140 ${300 + s} 140 ${300 + s} 160`;
    if (tail === "puff") tailW = 48;
  } else if (tail === "down") {
    const s = Math.sin(f / 16) * 6;
    tailD = `M 290 385 C 340 392 ${370 + s} 392 ${395 + s} 380`;
  } else {
    const amp = tail === "swish" ? 34 : 14;
    const sp = tail === "swish" ? 3.2 : 9;
    const t = Math.sin(f / sp) * amp;
    tailD = `M 290 380 C 380 370 ${380 + t} 290 ${345 + t} 230`;
  }
  // ears
  const twitch = (f % 97) < 4 ? -8 : 0;
  const earRot = ears === "back" ? 38 : ears === "perk" ? -8 : twitch;
  const earDrop = ears === "back" ? 16 : ears === "perk" ? -6 : 0;
  const blink = (f % 113) < 4 && !["closed", "happy", "heart", "star"].includes(eyes);
  const breathe = bounce ? 1 + Math.sin(f / 14) * 0.012 : 1;
  const hs = kid ? 1.18 : 1;
  const lvl = Math.max(0, Math.min(3, mouth));
  const eyeRy = blink ? 2 : eyes === "wide" ? 30 : eyes === "half" ? 13 : 24;
  const px = Math.max(-10, Math.min(10, lookX)) + (eyes === "side" ? 9 : 0);
  const py = Math.max(-8, Math.min(8, lookY));
  // talking head bob
  const hb = lvl > 0 ? -lvl * 1.6 : 0;
  // mouth shape
  const MS: Record<Vis, [number, number]> = { A: [20, 7], E: [24, 4.5], I: [26, 3], O: [14, 6.5], U: [9, 4.5], M: [0, 0] };
  const [mrx, mry0] = MS[vis];
  const mry = lvl > 0 && vis !== "M" ? 3 + mry0 * lvl : 0;
  const Arm: React.FC<{ side: 1 | -1; a: number }> = ({ side, a }) => {
    const sxp = 200 + side * 48;
    return (
      <g transform={`rotate(${-a * side} ${sxp} 262)`}>
        <rect x={sxp - 17} y={262} width={34} height={112} rx={17} fill={c.base} stroke={INK} strokeWidth={6} />
        <ellipse cx={sxp} cy={376} rx={24} ry={17} fill={c.belly} stroke={INK} strokeWidth={6} />
        <g stroke={INK} strokeWidth={3}>
          <path d={`M ${sxp - 8} 384 L ${sxp - 8} 392`} />
          <path d={`M ${sxp + 8} 384 L ${sxp + 8} 392`} />
        </g>
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 400 400"
      width={w}
      height={h}
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h + dy,
        overflow: "visible",
        opacity,
        transform: `${flip ? "scaleX(-1)" : ""} rotate(${tilt + lean}deg) scale(${sx}, ${sy * breathe})`,
        transformOrigin: "50% 100%",
      }}
    >
      {vol ? (
        <defs>
          <radialGradient id={`${gid}g`} cx="34%" cy="26%" r="85%">
            <stop offset="0" stopColor={lighten(c.base, 0.38)} />
            <stop offset="0.5" stopColor={c.base} />
            <stop offset="1" stopColor={c.shade} />
          </radialGradient>
          <mask id={`${gid}mh`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="500">
            <ellipse cx={200} cy={150} rx={122} ry={98} fill="#fff" />
            <ellipse cx={193} cy={144} rx={122} ry={98} fill="#000" />
          </mask>
          <mask id={`${gid}mb`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="500">
            <path d="M 120 395 C 95 330 110 230 200 215 C 290 230 305 330 280 395 Z" fill="#fff" />
            <path d="M 120 395 C 95 330 110 230 200 215 C 290 230 305 330 280 395 Z" fill="#000" transform="translate(-7 -5)" />
          </mask>
          <filter id={`${gid}bl`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
      ) : null}
      <ellipse cx={200} cy={396 - dy * (400 / h)} rx={130 * Math.max(0.4, 1 + (dy * 400) / h / 400)} ry={vol ? 16 : 12} fill={vol ? "rgba(40,20,10,0.4)" : "rgba(0,0,0,0.22)"} filter={vol ? `url(#${gid}bl)` : undefined} />
      {/* tail */}
      <path d={tailD} stroke={INK} strokeWidth={tailW + 12} fill="none" strokeLinecap="round" />
      <path d={tailD} stroke={tailCol} strokeWidth={tailW} fill="none" strokeLinecap="round" strokeDasharray={tail === "puff" ? "6 3" : undefined} />
      {/* body */}
      <path d="M 120 395 C 95 330 110 230 200 215 C 290 230 305 330 280 395 Z" fill={vol ? `url(#${gid}g)` : c.base} stroke={INK} strokeWidth={7} />
      {vol ? <rect x={0} y={0} width={400} height={400} fill={rim} opacity={0.5} mask={`url(#${gid}mb)`} /> : null}
      <path d="M 268 300 C 285 340 285 370 278 392 L 262 392 C 270 360 268 330 255 300 Z" fill={c.shade} opacity={0.55} />
      {patch ? <path d="M 230 250 C 290 260 300 330 285 385 L 240 390 C 250 330 230 300 230 250 Z" fill={c.stripe} /> : null}
      {coat === "oren" || coat === "abu" ? (
        <g stroke={c.stripe} strokeWidth={9} strokeLinecap="round" fill="none">
          <path d="M 128 300 Q 145 305 150 318" />
          <path d="M 272 300 Q 255 305 250 318" />
          <path d="M 122 340 Q 140 345 146 358" />
          <path d="M 278 340 Q 260 345 254 358" />
        </g>
      ) : null}
      <path d="M 160 240 C 175 300 225 300 240 240 C 235 330 220 380 200 385 C 180 380 165 330 160 240 Z" fill={c.belly} />
      {apron ? (
        <g>
          <path d="M 150 290 L 250 290 L 262 390 L 138 390 Z" fill={apron} stroke={INK} strokeWidth={6} />
          <rect x={180} y={320} width={40} height={26} rx={5} fill="rgba(255,255,255,0.5)" />
        </g>
      ) : null}
      {/* front legs */}
      {pawL > 3 ? <Arm side={-1} a={pawL} /> : <ellipse cx={168} cy={388} rx={30} ry={16} fill={c.belly} stroke={INK} strokeWidth={6} />}
      {paw > 3 ? null : <ellipse cx={232} cy={388} rx={30} ry={16} fill={c.belly} stroke={INK} strokeWidth={6} />}
      {/* head */}
      <g transform={`translate(0 ${hb}) rotate(${headTilt} 200 230) translate(200 150) scale(${hs}) translate(-200 -150)`}>
        <g transform={`translate(0 ${earDrop}) rotate(${-earRot} 125 100)`}>
          <path d="M 98 112 L 92 18 L 172 70 Z" fill={patch ? "#F59E3B" : c.base} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 108 92 L 104 42 L 150 72 Z" fill="#F7A8B8" />
        </g>
        <g transform={`translate(0 ${earDrop}) rotate(${earRot} 275 100)`}>
          <path d="M 302 112 L 308 18 L 228 70 Z" fill={patch ? c.stripe : c.base} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 292 92 L 296 42 L 250 72 Z" fill="#F7A8B8" />
        </g>
        {vol ? <ellipse cx={200} cy={236} rx={95} ry={22} fill="rgba(40,20,10,0.35)" filter={`url(#${gid}bl)`} /> : null}
        <ellipse cx={200} cy={150} rx={122} ry={98} fill={vol ? `url(#${gid}g)` : c.base} stroke={INK} strokeWidth={7} />
        {vol ? (
          <>
            <rect x={0} y={0} width={400} height={300} fill={rim} opacity={0.55} mask={`url(#${gid}mh)`} />
            <ellipse cx={150} cy={92} rx={42} ry={20} fill="#fff" opacity={0.35} filter={`url(#${gid}bl)`} />
          </>
        ) : null}
        <path d="M 96 170 C 110 225 160 246 200 246 C 240 246 290 225 304 170 C 290 215 240 236 200 236 C 160 236 110 215 96 170 Z" fill={c.shade} opacity={0.5} />
        {patch ? (
          <>
            <path d="M 95 120 C 100 70 160 55 190 62 C 170 90 150 120 140 160 C 120 165 100 150 95 120 Z" fill="#F59E3B" />
            <path d="M 300 118 C 295 75 250 58 220 62 C 240 88 262 115 268 150 C 285 150 300 140 300 118 Z" fill={c.stripe} />
          </>
        ) : null}
        {coat === "oren" || coat === "abu" ? (
          <g stroke={c.stripe} strokeWidth={9} strokeLinecap="round" fill="none">
            <path d="M 200 58 L 200 88" />
            <path d="M 178 62 L 183 86" />
            <path d="M 222 62 L 217 86" />
            <path d="M 80 140 L 104 146" />
            <path d="M 320 140 L 296 146" />
          </g>
        ) : null}
        <ellipse cx={200} cy={188} rx={58} ry={40} fill={c.belly} />
        {/* eyes */}
        {[150, 250].map((ex, i) => {
          if (eyes === "happy" || eyes === "closed")
            return <path key={i} d={eyes === "happy" ? `M ${ex - 22} 140 Q ${ex} 118 ${ex + 22} 140` : `M ${ex - 22} 136 Q ${ex} 148 ${ex + 22} 136`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
          if (eyes === "heart")
            return <path key={i} transform={`translate(${ex} 136) scale(${1 + Math.sin(f / 4) * 0.08})`} d="M 0 18 C -30 -2 -22 -26 0 -12 C 22 -26 30 -2 0 18 Z" fill="#FF4D6D" stroke={INK} strokeWidth={5} />;
          if (eyes === "star")
            return <path key={i} transform={`translate(${ex} 136) rotate(${f * 3})`} d="M 0 -24 L 7 -7 L 24 -6 L 10 5 L 15 22 L 0 12 L -15 22 L -10 5 L -24 -6 L -7 -7 Z" fill="#FFD43B" stroke={INK} strokeWidth={4} />;
          return (
            <g key={i}>
              <ellipse cx={ex} cy={135} rx={22} ry={eyeRy} fill={c.eye} stroke={INK} strokeWidth={6} />
              {!blink ? (
                <>
                  <ellipse cx={ex + px} cy={136 + py} rx={eyes === "wide" ? 7 : 9} ry={Math.max(2, eyeRy - 6)} fill={INK} />
                  <circle cx={ex + px - 6} cy={128 + py - (eyes === "half" ? 0 : 6)} r={5} fill="#fff" />
                </>
              ) : null}
              {eyes === "half" ? <path d={`M ${ex - 26} 123 L ${ex + 26} 123`} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
            </g>
          );
        })}
        {angry ? (
          <g stroke={INK} strokeWidth={9} strokeLinecap="round">
            <path d="M 122 100 L 172 114" />
            <path d="M 278 100 L 228 114" />
          </g>
        ) : null}
        {blush ? (
          <>
            <ellipse cx={128} cy={180} rx={20} ry={10} fill="#FF8FA3" opacity={0.6} />
            <ellipse cx={272} cy={180} rx={20} ry={10} fill="#FF8FA3" opacity={0.6} />
          </>
        ) : null}
        {/* nose + mouth */}
        <path d="M 188 168 L 212 168 L 200 182 Z" fill="#E86A8A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {mry > 0 ? (
          <g>
            <ellipse cx={200} cy={196 + mry * 0.6} rx={mrx} ry={mry} fill="#7A1C2C" stroke={INK} strokeWidth={5} />
            {mry > 9 ? <ellipse cx={200} cy={196 + mry * 1.25} rx={mrx * 0.55} ry={mry * 0.35} fill="#F27A8E" /> : null}
            {vis === "I" || vis === "E" ? <rect x={200 - mrx * 0.7} y={196 + mry * 0.6 - mry} width={mrx * 1.4} height={Math.max(2, mry * 0.5)} fill="#fff" /> : null}
          </g>
        ) : null}
        <path d="M 200 182 L 200 192 M 200 192 Q 188 204 176 194 M 200 192 Q 212 204 224 194" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
          <path d="M 150 186 L 70 176" />
          <path d="M 150 196 L 72 204" />
          <path d="M 250 186 L 330 176" />
          <path d="M 250 196 L 328 204" />
        </g>
        {vein ? (
          <g transform={`translate(285 70) scale(${1 + Math.abs(Math.sin(f / 3)) * 0.15})`} stroke="#E11D48" strokeWidth={7} strokeLinecap="round" fill="none">
            <path d="M -18 -4 Q -6 -6 -4 -18" />
            <path d="M 4 -18 Q 6 -6 18 -4" />
            <path d="M 18 4 Q 6 6 4 18" />
            <path d="M -4 18 Q -6 6 -18 4" />
          </g>
        ) : null}
        {sweat ? <path transform={`translate(95 ${70 + ((f * 2) % 30)})`} d="M 0 -22 C 12 -4 14 6 0 12 C -14 6 -12 -4 0 -22 Z" fill="#8FD3FF" stroke={INK} strokeWidth={4} /> : null}
      </g>
      {/* raised paw drawn over body/head */}
      {paw > 3 ? <Arm side={1} a={paw} /> : null}
    </svg>
  );
};

/** Simple food bowl */
export const Bowl: React.FC<{ x: number; y: number; s?: number; full?: "salmon" | "kibble" | null; label?: string }> = ({ x, y, s = 1, full = null, label }) => (
  <svg viewBox="0 0 200 100" width={200 * s} height={100 * s} style={{ position: "absolute", left: x - 100 * s, top: y - 100 * s, overflow: "visible" }}>
    {full === "salmon" ? <path d="M 40 40 Q 100 -10 160 40 Z" fill="#FF8A65" stroke={INK} strokeWidth={5} /> : null}
    {full === "kibble" ? <path d="M 40 40 Q 100 5 160 40 Z" fill="#A0703C" stroke={INK} strokeWidth={5} /> : null}
    <path d="M 20 38 L 180 38 L 160 96 L 40 96 Z" fill="#E4572E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={14} y={30} width={172} height={14} rx={7} fill="#FF7A50" stroke={INK} strokeWidth={6} />
    {label ? (
      <text x={100} y={80} textAnchor="middle" fontSize={26} fontWeight={900} fill="#fff" fontFamily="sans-serif">
        {label}
      </text>
    ) : null}
  </svg>
);

/** Wall clock showing h:m */
export const Clock: React.FC<{ x: number; y: number; r?: number; hh: number; mm: number }> = ({ x, y, r = 80, hh, mm }) => {
  const ma = (mm / 60) * 360, ha = ((hh % 12) / 12) * 360 + (mm / 60) * 30;
  return (
    <svg viewBox="-100 -100 200 200" width={r * 2} height={r * 2} style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible" }}>
      <circle r={92} fill="#fff" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-3} y={-82} width={6} height={14} fill={INK} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-5} y={-50} width={10} height={54} rx={5} fill={INK} transform={`rotate(${ha})`} />
      <rect x={-3.5} y={-74} width={7} height={78} rx={4} fill="#E4572E" transform={`rotate(${ma})`} />
      <circle r={8} fill={INK} />
    </svg>
  );
};
