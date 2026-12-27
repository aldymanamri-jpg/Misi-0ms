import React from "react";
import { useCurrentFrame } from "../ep04/frame";
import type { Vis } from "./Kit";

const INK = "#2B1D14";
export const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * k);
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
};
const MS: Record<Vis, [number, number]> = { A: [20, 7], E: [24, 4.5], I: [26, 3], O: [14, 6.5], U: [9, 4.5], M: [0, 0] };

/** shared 2.5D volume defs: radial body gradient + blur filter */
export const VolDefs: React.FC<{ id: string; base: string; shade: string }> = ({ id, base, shade }) => (
  <defs>
    <radialGradient id={`${id}g`} cx="34%" cy="26%" r="85%">
      <stop offset="0" stopColor={lighten(base, 0.4)} />
      <stop offset="0.5" stopColor={base} />
      <stop offset="1" stopColor={shade} />
    </radialGradient>
    <filter id={`${id}bl`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>
);

/** viseme mouth at (cx, cy) */
export const VMouth: React.FC<{ cx: number; cy: number; mouth: number; vis: Vis; k?: number; closed?: "smile" | "flat" | "frown" | "smirk" }> = ({ cx, cy, mouth, vis, k = 1, closed = "smile" }) => {
  const lvl = Math.max(0, Math.min(3, mouth));
  const [mrx0, mry0] = MS[vis];
  const mrx = mrx0 * k;
  const mry = lvl > 0 && vis !== "M" ? (3 + mry0 * lvl) * k : 0;
  if (mry <= 0) {
    const d =
      closed === "flat" ? `M ${cx - 16 * k} ${cy} L ${cx + 16 * k} ${cy}` :
      closed === "frown" ? `M ${cx - 18 * k} ${cy + 6 * k} Q ${cx} ${cy - 8 * k} ${cx + 18 * k} ${cy + 6 * k}` :
      closed === "smirk" ? `M ${cx - 18 * k} ${cy} Q ${cx + 4 * k} ${cy + 6 * k} ${cx + 20 * k} ${cy - 8 * k}` :
      `M ${cx - 18 * k} ${cy - 2 * k} Q ${cx} ${cy + 14 * k} ${cx + 18 * k} ${cy - 2 * k}`;
    return <path d={d} stroke={INK} strokeWidth={6 * Math.min(1.2, k)} fill="none" strokeLinecap="round" />;
  }
  return (
    <g>
      <ellipse cx={cx} cy={cy + mry * 0.4} rx={mrx} ry={mry} fill="#7A1C2C" stroke={INK} strokeWidth={5} />
      {mry > 9 * k ? <ellipse cx={cx} cy={cy + mry * 1.05} rx={mrx * 0.55} ry={mry * 0.35} fill="#F27A8E" /> : null}
      {vis === "I" || vis === "E" ? <rect x={cx - mrx * 0.7} y={cy + mry * 0.4 - mry} width={mrx * 1.4} height={Math.max(2, mry * 0.5)} fill="#fff" /> : null}
    </g>
  );
};

export type BEyes = "open" | "half" | "wide" | "happy" | "closed" | "side" | "cry" | "star" | "heart";
export const Eyes: React.FC<{ xs: [number, number]; y: number; r: number; eyes: BEyes; f: number; lookX?: number; lookY?: number; iris?: string; white?: string }> = ({ xs, y, r, eyes, f, lookX = 0, lookY = 0, iris = INK, white = "#fff" }) => {
  const blink = (f % 103) < 4 && ["open", "wide", "side", "half"].includes(eyes);
  const ry = blink ? 2 : eyes === "wide" ? r * 1.3 : eyes === "half" ? r * 0.55 : r * 1.1;
  const px = Math.max(-r * 0.4, Math.min(r * 0.4, lookX)) + (eyes === "side" ? r * 0.4 : 0);
  const py = Math.max(-r * 0.35, Math.min(r * 0.35, lookY));
  return (
    <>
      {xs.map((ex, i) => {
        if (eyes === "happy" || eyes === "closed")
          return <path key={i} d={eyes === "happy" ? `M ${ex - r} ${y + 4} Q ${ex} ${y - r} ${ex + r} ${y + 4}` : `M ${ex - r} ${y} Q ${ex} ${y + r * 0.6} ${ex + r} ${y}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
        if (eyes === "cry")
          return <path key={i} d={i === 0 ? `M ${ex - r} ${y - r * 0.6} L ${ex + r * 0.7} ${y} L ${ex - r} ${y + r * 0.6}` : `M ${ex + r} ${y - r * 0.6} L ${ex - r * 0.7} ${y} L ${ex + r} ${y + r * 0.6}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        if (eyes === "heart")
          return <path key={i} transform={`translate(${ex} ${y}) scale(${(r / 22) * (1 + Math.sin(f / 4) * 0.08)})`} d="M 0 18 C -30 -2 -22 -26 0 -12 C 22 -26 30 -2 0 18 Z" fill="#FF4D6D" stroke={INK} strokeWidth={5} />;
        if (eyes === "star")
          return <path key={i} transform={`translate(${ex} ${y}) rotate(${f * 3}) scale(${r / 22})`} d="M 0 -24 L 7 -7 L 24 -6 L 10 5 L 15 22 L 0 12 L -15 22 L -10 5 L -24 -6 L -7 -7 Z" fill="#FFD43B" stroke={INK} strokeWidth={4} />;
        return (
          <g key={i}>
            <ellipse cx={ex} cy={y} rx={r} ry={ry} fill={white} stroke={INK} strokeWidth={6} />
            {!blink ? (
              <>
                <ellipse cx={ex + px} cy={y + py + 2} rx={r * 0.55} ry={Math.max(2, Math.min(ry - 4, r * 0.75))} fill={iris} />
                <circle cx={ex + px - r * 0.22} cy={y + py - r * 0.25} r={r * 0.22} fill="#fff" />
                <circle cx={ex + px + r * 0.2} cy={y + py + r * 0.25} r={r * 0.1} fill="#fff" />
              </>
            ) : null}
            {eyes === "half" ? <path d={`M ${ex - r - 4} ${y - ry + 2} L ${ex + r + 4} ${y - ry + 2}`} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </>
  );
};

/* ============================ BABY ============================ */
type CommonPose = {
  x: number;
  y: number;
  h?: number;
  mouth?: number;
  vis?: Vis;
  lookX?: number;
  lookY?: number;
  flip?: boolean;
  dy?: number;
  sx?: number;
  sy?: number;
  lean?: number;
  headTilt?: number;
  seed?: number;
  opacity?: number;
};

/** Original chubby newborn sitting up. (x,y) = floor point; armR/armL in degrees (0 = down, 90 = out, 160 = up). */
export const Baby: React.FC<
  CommonPose & {
    eyes?: BEyes;
    brow?: "none" | "angry" | "worry" | "up";
    armL?: number;
    armR?: number;
    skin?: string;
    diaper?: string;
    wrap?: string; // swaddle blanket colour (hides arms+body)
    cap?: "none" | "beret" | "topi" | "kupluk";
    capColor?: string;
    hold?: React.ReactNode; // drawn at right hand, upright
    tears?: boolean;
    sweat?: boolean;
    vein?: boolean;
    closed?: "smile" | "flat" | "frown" | "smirk";
    wail?: boolean; // big crying mouth
  }
> = ({ x, y, h = 360, mouth = 0, vis = "A", eyes = "open", brow = "none", armL = 10, armR = 10, lookX = 0, lookY = 0, flip, dy = 0, sx = 1, sy = 1, lean = 0, headTilt = 0, seed = 0, opacity = 1, skin = "#F4C7A1", diaper = "#FFFFFF", wrap, cap = "none", capColor, hold, tears, sweat, vein, closed = "smile", wail }) => {
  const f = useCurrentFrame() + seed * 41;
  const shade = "#D9987A";
  const gid = `baby${seed}${skin.slice(1)}`;
  const breathe = 1 + Math.sin(f / 12) * 0.014;
  const lvl = Math.max(0, Math.min(3, mouth));
  const hb = lvl > 0 ? -lvl * 1.8 : 0;
  const wob = Math.sin(f / 9) * 1.5;
  const Arm: React.FC<{ side: 1 | -1; a: number; children?: React.ReactNode }> = ({ side, a, children }) => {
    const sxp = 200 + side * 62;
    return (
      <g transform={`rotate(${-a * side} ${sxp} 278)`}>
        <rect x={sxp - 21} y={270} width={42} height={84} rx={21} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={6} />
        <circle cx={sxp} cy={358} r={23} fill={skin} stroke={INK} strokeWidth={6} />
        <path d={`M ${sxp - 8} 345 Q ${sxp} 352 ${sxp + 8} 345`} stroke={shade} strokeWidth={4} fill="none" />
        {children ? <g transform={`translate(${sxp} 368) rotate(${a * side})`}>{children}</g> : null}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 400 400" width={h} height={h} style={{ position: "absolute", left: x - h / 2, top: y - h + dy, overflow: "visible", opacity, transform: `${flip ? "scaleX(-1)" : ""} rotate(${lean}deg) scale(${sx}, ${sy * breathe})`, transformOrigin: "50% 100%" }}>
      <VolDefs id={gid} base={skin} shade={shade} />
      <ellipse cx={200} cy={396 - dy * (400 / h)} rx={130} ry={15} fill="rgba(40,20,10,0.38)" filter={`url(#${gid}bl)`} />
      {wrap ? (
        <>
          <path d="M 105 395 C 85 320 105 240 200 232 C 295 240 315 320 295 395 Z" fill={wrap} stroke={INK} strokeWidth={7} />
          <path d="M 120 300 C 170 330 240 280 290 330" stroke={lighten(wrap.startsWith("#") ? wrap : "#88CCEE", 0.5)} strokeWidth={14} fill="none" opacity={0.6} />
          <path d="M 110 360 C 170 380 240 340 292 375" stroke="rgba(0,0,0,0.15)" strokeWidth={8} fill="none" />
        </>
      ) : (
        <>
          {/* legs */}
          <ellipse cx={158} cy={382} rx={38} ry={20} fill={skin} stroke={INK} strokeWidth={6} />
          <ellipse cx={242} cy={382} rx={38} ry={20} fill={skin} stroke={INK} strokeWidth={6} />
          {/* body */}
          <path d="M 128 385 C 108 320 128 252 200 246 C 272 252 292 320 272 385 Z" fill={`url(#${gid}g)`} stroke={INK} strokeWidth={7} />
          <path d="M 258 300 C 276 330 278 360 270 382 L 256 382 C 262 355 262 330 248 300 Z" fill={shade} opacity={0.45} />
          <ellipse cx={200} cy={312} rx={7} ry={5} fill={shade} />
          {/* diaper */}
          <path d="M 124 335 C 160 324 240 324 276 335 L 272 388 C 230 398 170 398 128 388 Z" fill={diaper} stroke={INK} strokeWidth={6} />
          <rect x={134} y={338} width={24} height={16} rx={4} fill="#9AD0F5" stroke={INK} strokeWidth={3} />
          <rect x={242} y={338} width={24} height={16} rx={4} fill="#9AD0F5" stroke={INK} strokeWidth={3} />
          <Arm side={-1} a={armL} />
        </>
      )}
      {/* head */}
      <g transform={`translate(0 ${hb}) rotate(${headTilt + wob * 0.3} 200 250)`}>
        <ellipse cx={200} cy={258} rx={96} ry={18} fill="rgba(40,20,10,0.3)" filter={`url(#${gid}bl)`} />
        <circle cx={74} cy={160} r={26} fill={skin} stroke={INK} strokeWidth={6} />
        <circle cx={326} cy={160} r={26} fill={skin} stroke={INK} strokeWidth={6} />
        <ellipse cx={200} cy={150} rx={128} ry={116} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={7} />
        <ellipse cx={150} cy={78} rx={46} ry={20} fill="#fff" opacity={0.35} filter={`url(#${gid}bl)`} />
        {/* hair curl */}
        <path d="M 196 40 C 178 18 214 4 224 24 C 232 42 206 50 200 36" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 176 42 C 180 30 186 28 190 34" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cheeks */}
        <ellipse cx={116} cy={196} rx={26} ry={14} fill="#FF8FA3" opacity={0.55} />
        <ellipse cx={284} cy={196} rx={26} ry={14} fill="#FF8FA3" opacity={0.55} />
        <Eyes xs={[148, 252]} y={152} r={22} eyes={eyes} f={f} lookX={lookX} lookY={lookY} iris="#3B2416" />
        {brow === "angry" ? (
          <g stroke={INK} strokeWidth={9} strokeLinecap="round">
            <path d="M 118 108 L 172 122" />
            <path d="M 282 108 L 228 122" />
          </g>
        ) : brow === "worry" ? (
          <g stroke={INK} strokeWidth={8} strokeLinecap="round">
            <path d="M 120 120 L 170 106" />
            <path d="M 280 120 L 230 106" />
          </g>
        ) : brow === "up" ? (
          <g stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none">
            <path d="M 124 106 Q 148 92 172 104" />
            <path d="M 228 104 Q 252 92 276 106" />
          </g>
        ) : null}
        <ellipse cx={200} cy={186} rx={11} ry={7} fill={shade} />
        {wail ? (
          <g>
            <path d={`M 160 206 Q 200 ${262 + Math.sin(f / 2) * 6} 240 206 Z`} fill="#7A1C2C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={200} cy={236} rx={18} ry={8} fill="#F27A8E" />
          </g>
        ) : (
          <VMouth cx={200} cy={214} mouth={mouth} vis={vis} k={1.05} closed={closed} />
        )}
        {tears ? (
          <g fill="#8FD3FF" stroke={INK} strokeWidth={3}>
            {[0, 1].map((i) => {
              const k = ((f * 3 + i * 17) % 40) / 40;
              return (
                <g key={i}>
                  <path transform={`translate(${i ? 270 : 130} ${170 + k * 70})`} d="M 0 -14 C 8 -2 9 5 0 9 C -9 5 -8 -2 0 -14 Z" opacity={1 - k * 0.6} />
                </g>
              );
            })}
          </g>
        ) : null}
        {sweat ? <path transform={`translate(318 ${88 + ((f * 2) % 30)})`} d="M 0 -22 C 12 -4 14 6 0 12 C -14 6 -12 -4 0 -22 Z" fill="#8FD3FF" stroke={INK} strokeWidth={4} /> : null}
        {vein ? (
          <g transform={`translate(292 70) scale(${1 + Math.abs(Math.sin(f / 3)) * 0.15})`} stroke="#E11D48" strokeWidth={7} strokeLinecap="round" fill="none">
            <path d="M -18 -4 Q -6 -6 -4 -18" />
            <path d="M 4 -18 Q 6 -6 18 -4" />
            <path d="M 18 4 Q 6 6 4 18" />
            <path d="M -4 18 Q -6 6 -18 4" />
          </g>
        ) : null}
        {cap === "beret" ? (
          <g>
            <ellipse cx={210} cy={50} rx={110} ry={34} fill={capColor ?? "#1F2A44"} stroke={INK} strokeWidth={6} transform="rotate(-8 210 50)" />
            <rect x={206} y={8} width={8} height={18} rx={3} fill={INK} />
          </g>
        ) : cap === "topi" ? (
          <g>
            <path d="M 96 70 Q 200 40 304 70 L 290 80 Q 200 60 110 80 Z" fill={capColor ?? "#3F6B3A"} stroke={INK} strokeWidth={6} />
            <path d="M 130 70 C 140 10 260 10 270 70 Z" fill={capColor ?? "#3F6B3A"} stroke={INK} strokeWidth={6} />
            <rect x={132} y={56} width={136} height={12} fill="#7A4A22" />
            <path d="M 262 60 C 290 20 300 0 296 -12" stroke="#E5E7EB" strokeWidth={8} strokeLinecap="round" fill="none" />
          </g>
        ) : cap === "kupluk" ? (
          <g>
            <path d="M 84 110 C 84 10 316 10 316 110 Z" fill={capColor ?? "#F9A8D4"} stroke={INK} strokeWidth={6} />
            <rect x={80} y={98} width={240} height={26} rx={13} fill={lighten(capColor ?? "#F9A8D4", 0.4)} stroke={INK} strokeWidth={6} />
            <circle cx={200} cy={22} r={18} fill="#fff" stroke={INK} strokeWidth={5} />
          </g>
        ) : null}
      </g>
      {!wrap ? <Arm side={1} a={armR}>{hold}</Arm> : null}
    </svg>
  );
};

/* ============================ ROACH ============================ */
/** Original cartoon cockroach standing upright. (x,y) floor point. */
export const Roach: React.FC<
  CommonPose & {
    eyes?: BEyes;
    angry?: boolean;
    armL?: number;
    armR?: number;
    walk?: number; // walk cycle speed (0 = stand)
    headless?: boolean;
    spiracles?: number; // glow 0..1
    hold?: React.ReactNode;
    sweat?: boolean;
    closed?: "smile" | "flat" | "frown" | "smirk";
    peci?: boolean;
    shell?: string;
    antWave?: number;
  }
> = ({ x, y, h = 360, mouth = 0, vis = "A", eyes = "open", angry, armL = 20, armR = 20, lookX = 0, lookY = 0, flip, dy = 0, sx = 1, sy = 1, lean = 0, headTilt = 0, seed = 0, opacity = 1, walk = 0, headless, spiracles = 0, hold, sweat, closed = "smirk", peci, shell = "#8A4A1C", antWave = 1 }) => {
  const f = useCurrentFrame() + seed * 29;
  const sh = "#4E240A";
  const gid = `roach${seed}${shell.slice(1)}`;
  const lvl = Math.max(0, Math.min(3, mouth));
  const hb = lvl > 0 ? -lvl * 1.5 : 0;
  const ph = walk ? (f * walk) / 3 : 0;
  const legSw = (i: number) => (walk ? Math.sin(ph + i * Math.PI) * 14 : 0);
  const lift = (i: number) => (walk ? Math.max(0, Math.sin(ph + i * Math.PI)) * 10 : 0);
  const bob = walk ? Math.abs(Math.sin(ph)) * -6 : Math.sin(f / 14) * 1.5;
  const Leg: React.FC<{ x0: number; y0: number; kx: number; ky: number; fx: number; i: number }> = ({ x0, y0, kx, ky, fx, i }) => (
    <path d={`M ${x0} ${y0} L ${kx + legSw(i) * 0.5} ${ky} L ${fx + legSw(i)} ${394 - lift(i)}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const LegC: React.FC<{ x0: number; y0: number; kx: number; ky: number; fx: number; i: number }> = ({ x0, y0, kx, ky, fx, i }) => (
    <path d={`M ${x0} ${y0} L ${kx + legSw(i) * 0.5} ${ky} L ${fx + legSw(i)} ${394 - lift(i)}`} stroke={sh} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const Arm: React.FC<{ side: 1 | -1; a: number; children?: React.ReactNode }> = ({ side, a, children }) => {
    const sxp = 200 + side * 58;
    return (
      <g transform={`rotate(${-a * side} ${sxp} 222)`}>
        <path d={`M ${sxp} 222 L ${sxp + side * 10} 280 L ${sxp + side * 2} 330`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${sxp} 222 L ${sxp + side * 10} 280 L ${sxp + side * 2} 330`} stroke={sh} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${sxp + side * 8} 262 l ${side * 12} -6 M ${sxp + side * 6} 300 l ${side * 12} -4`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M ${sxp + side * 2} 330 l -10 14 M ${sxp + side * 2} 330 l 10 14`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {children ? <g transform={`translate(${sxp + side * 2} 342) rotate(${a * side})`}>{children}</g> : null}
      </g>
    );
  };
  const aw = Math.sin(f / 6) * 12 * antWave;
  const aw2 = Math.cos(f / 7) * 12 * antWave;
  return (
    <svg viewBox="0 0 400 400" width={h} height={h} style={{ position: "absolute", left: x - h / 2, top: y - h + dy, overflow: "visible", opacity, transform: `${flip ? "scaleX(-1)" : ""} rotate(${lean}deg) scale(${sx}, ${sy})`, transformOrigin: "50% 100%" }}>
      <VolDefs id={gid} base={shell} shade={sh} />
      <ellipse cx={200} cy={396 - dy * (400 / h)} rx={140} ry={14} fill="rgba(40,20,10,0.38)" filter={`url(#${gid}bl)`} />
      <g transform={`translate(0 ${bob})`}>
        {/* hind + mid legs */}
        <Leg x0={160} y0={330} kx={118} ky={350} fx={112} i={0} />
        <Leg x0={240} y0={330} kx={282} ky={350} fx={288} i={1} />
        <Leg x0={150} y0={290} kx={84} ky={300} fx={70} i={1} />
        <Leg x0={250} y0={290} kx={316} ky={300} fx={330} i={0} />
        <LegC x0={160} y0={330} kx={118} ky={350} fx={112} i={0} />
        <LegC x0={240} y0={330} kx={282} ky={350} fx={288} i={1} />
        <LegC x0={150} y0={290} kx={84} ky={300} fx={70} i={1} />
        <LegC x0={250} y0={290} kx={316} ky={300} fx={330} i={0} />
        {/* wing shells behind */}
        <path d="M 200 200 C 100 205 92 330 150 372 C 170 380 190 360 200 340 Z" fill={sh} stroke={INK} strokeWidth={6} />
        <path d="M 200 200 C 300 205 308 330 250 372 C 230 380 210 360 200 340 Z" fill={sh} stroke={INK} strokeWidth={6} />
        {/* abdomen */}
        <ellipse cx={200} cy={290} rx={78} ry={92} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={7} />
        {[245, 272, 300, 328, 352].map((yy, i) => (
          <path key={i} d={`M ${200 - Math.sqrt(Math.max(0, 1 - ((yy - 290) / 92) ** 2)) * 74} ${yy} Q 200 ${yy + 10} ${200 + Math.sqrt(Math.max(0, 1 - ((yy - 290) / 92) ** 2)) * 74} ${yy}`} stroke={sh} strokeWidth={4} fill="none" opacity={0.7} />
        ))}
        <path d="M 150 230 C 160 214 186 208 206 210" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.35} />
        {spiracles > 0 ? (
          <g>
            {[250, 278, 306, 334].map((yy, i) =>
              [-1, 1].map((sd) => {
                const xx = 200 + sd * (Math.sqrt(Math.max(0, 1 - ((yy - 290) / 92) ** 2)) * 62);
                const pulse = 0.6 + 0.4 * Math.sin(f / 4 + i);
                return (
                  <g key={`${i}${sd}`}>
                    <circle cx={xx} cy={yy} r={16 * pulse} fill="#7DF9FF" opacity={0.35 * spiracles} />
                    <circle cx={xx} cy={yy} r={6} fill={INK} stroke="#7DF9FF" strokeWidth={3 * spiracles} />
                  </g>
                );
              }),
            )}
          </g>
        ) : null}
        <Arm side={-1} a={armL} />
        {/* head */}
        {headless ? (
          <g>
            <ellipse cx={200} cy={204} rx={58} ry={18} fill={sh} stroke={INK} strokeWidth={6} />
            <rect x={160} y={190} width={80} height={22} rx={8} fill="#F5D5B0" stroke={INK} strokeWidth={5} transform="rotate(-6 200 200)" />
            <path d="M 176 196 l 0 10 M 192 194 l 0 10 M 208 192 l 0 10 M 224 190 l 0 10" stroke="#C9A27A" strokeWidth={3} transform="rotate(-6 200 200)" />
          </g>
        ) : (
          <g transform={`translate(0 ${hb}) rotate(${headTilt} 200 210)`}>
            {/* antennae */}
            <path d={`M 178 92 C 150 40 ${120 + aw} -10 ${70 + aw} -40`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M 222 92 C 250 40 ${280 + aw2} -10 ${330 + aw2} -40`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            {/* pronotum shield */}
            <path d="M 104 208 C 96 150 140 120 200 120 C 260 120 304 150 296 208 C 260 222 140 222 104 208 Z" fill="#D9A866" stroke={INK} strokeWidth={6} />
            <path d="M 126 204 C 124 160 160 140 200 140 C 240 140 276 160 274 204 C 240 214 160 214 126 204 Z" fill={sh} />
            <ellipse cx={200} cy={226} rx={84} ry={14} fill="rgba(30,10,0,0.35)" filter={`url(#${gid}bl)`} />
            <ellipse cx={200} cy={146} rx={82} ry={66} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={7} />
            <ellipse cx={160} cy={108} rx={30} ry={13} fill="#fff" opacity={0.35} filter={`url(#${gid}bl)`} />
            <Eyes xs={[166, 234]} y={136} r={21} eyes={eyes} f={f} lookX={lookX} lookY={lookY} />
            {angry ? (
              <g stroke={INK} strokeWidth={8} strokeLinecap="round">
                <path d="M 138 102 L 184 114" />
                <path d="M 262 102 L 216 114" />
              </g>
            ) : null}
            {/* mandibles */}
            <path d="M 176 192 q -6 14 6 18 M 224 192 q 6 14 -6 18" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <VMouth cx={200} cy={180} mouth={mouth} vis={vis} k={0.9} closed={closed} />
            {sweat ? <path transform={`translate(282 ${92 + ((f * 2) % 30)})`} d="M 0 -22 C 12 -4 14 6 0 12 C -14 6 -12 -4 0 -22 Z" fill="#8FD3FF" stroke={INK} strokeWidth={4} /> : null}
            {peci ? (
              <g>
                <path d="M 140 92 L 146 60 C 180 50 220 50 254 60 L 260 92 Z" fill="#141414" stroke={INK} strokeWidth={5} />
                <rect x={144} y={82} width={112} height={8} fill="#B8860B" />
              </g>
            ) : null}
          </g>
        )}
        <Arm side={1} a={armR}>{hold}</Arm>
      </g>
    </svg>
  );
};

/* ============================ FISH ============================ */
export type FishKind = "mas" | "cupang" | "arwana";
const FK: Record<FishKind, { base: string; shade: string; belly: string; fin: string }> = {
  mas: { base: "#FF8A1F", shade: "#D9590B", belly: "#FFD9A0", fin: "#FFB066" },
  cupang: { base: "#7C3AED", shade: "#4C1D95", belly: "#C4B5FD", fin: "#E11D74" },
  arwana: { base: "#D7DDE6", shade: "#8C98A8", belly: "#F4F6FA", fin: "#E8B44C" },
};
/** Original cartoon fish, side view, facing LEFT (flip = facing right). (x,y) = body centre; h = body height-ish. */
export const Fish: React.FC<
  CommonPose & {
    kind?: FishKind;
    eyes?: BEyes;
    angry?: boolean;
    fin?: number; // pectoral fin raise (deg)
    swim?: number; // tail speed
    crown?: boolean;
    hold?: React.ReactNode;
    dirt?: number; // algae on head 0..1
    sweat?: boolean;
    closed?: "smile" | "flat" | "frown" | "smirk";
    press?: boolean; // squashed against glass
  }
> = ({ x, y, h = 240, kind = "mas", mouth = 0, vis = "O", eyes = "open", angry, fin = 0, swim = 1, lookX = 0, lookY = 0, flip, dy = 0, sx = 1, sy = 1, lean = 0, seed = 0, opacity = 1, crown, hold, dirt = 0, sweat, closed = "frown", press }) => {
  const f = useCurrentFrame() + seed * 23;
  const c = FK[kind];
  const gid = `fish${kind}${seed}`;
  const long = kind === "arwana";
  const w = h * (long ? 2.2 : 1.6);
  const t = Math.sin((f * swim) / 3);
  const lvl = Math.max(0, Math.min(3, mouth));
  const mo = lvl > 0 ? 4 + lvl * 5 : 0;
  const bodyRx = long ? 190 : 125, bodyRy = long ? 62 : 92;
  const cx0 = long ? 230 : 200;
  const tailX = cx0 + bodyRx - 14;
  const bigFin = kind === "cupang";
  const hover = Math.sin(f / 10) * 4;
  const VB = long ? "0 0 560 260" : "0 0 400 260";
  const vbw = long ? 560 : 400;
  return (
    <svg viewBox={VB} width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + dy + hover, overflow: "visible", opacity, transform: `${flip ? "scaleX(-1)" : ""} rotate(${lean}deg) scale(${sx * (press ? 0.92 : 1)}, ${sy * (press ? 1.06 : 1)})`, transformOrigin: "50% 50%" }}>
      <VolDefs id={gid} base={c.base} shade={c.shade} />
      {/* tail */}
      <g transform={`rotate(${t * 14} ${tailX} 130)`}>
        {bigFin ? (
          <path d={`M ${tailX} 130 C ${tailX + 80} 20 ${tailX + 190} ${10 + t * 20} ${tailX + 170} 130 C ${tailX + 190} ${250 - t * 20} ${tailX + 80} 240 ${tailX} 130 Z`} fill={c.fin} stroke={INK} strokeWidth={6} opacity={0.92} />
        ) : (
          <path d={`M ${tailX} 130 C ${tailX + 40} 80 ${tailX + 90} ${40 + t * 10} ${tailX + 110} 50 C ${tailX + 90} 100 ${tailX + 90} 160 ${tailX + 110} 210 C ${tailX + 90} ${220 - t * 10} ${tailX + 40} 180 ${tailX} 130 Z`} fill={c.fin} stroke={INK} strokeWidth={6} />
        )}
        <path d={`M ${tailX + 20} 130 L ${tailX + 80} 90 M ${tailX + 20} 130 L ${tailX + 85} 130 M ${tailX + 20} 130 L ${tailX + 80} 170`} stroke={c.shade} strokeWidth={4} opacity={0.6} />
      </g>
      {/* dorsal + bottom fins */}
      <path d={bigFin ? `M ${cx0 - 50} ${130 - bodyRy + 10} C ${cx0 - 20} ${-40 + t * 8} ${cx0 + 120} ${-30 - t * 8} ${cx0 + 100} ${130 - bodyRy + 30} Z` : `M ${cx0 - 40} ${130 - bodyRy + 8} C ${cx0 - 10} ${130 - bodyRy - 50 + t * 4} ${cx0 + 60} ${130 - bodyRy - 40} ${cx0 + 70} ${130 - bodyRy + 20} Z`} fill={c.fin} stroke={INK} strokeWidth={6} />
      <path d={bigFin ? `M ${cx0 - 20} ${130 + bodyRy - 10} C ${cx0} ${300 - t * 8} ${cx0 + 110} ${300 + t * 8} ${cx0 + 90} ${130 + bodyRy - 25} Z` : `M ${cx0 + 10} ${130 + bodyRy - 8} C ${cx0 + 20} ${130 + bodyRy + 30} ${cx0 + 60} ${130 + bodyRy + 26} ${cx0 + 66} ${130 + bodyRy - 22} Z`} fill={c.fin} stroke={INK} strokeWidth={6} />
      {/* body */}
      <ellipse cx={cx0} cy={130} rx={bodyRx} ry={bodyRy} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={7} />
      <path d={`M ${cx0 - bodyRx + 40} ${150} C ${cx0 - 20} ${130 + bodyRy - 4} ${cx0 + 80} ${130 + bodyRy - 4} ${cx0 + bodyRx - 30} ${150}`} fill={c.belly} opacity={0.7} />
      {/* scales */}
      <g stroke={c.shade} strokeWidth={4} fill="none" opacity={0.55}>
        {Array.from({ length: long ? 12 : 6 }).map((_, i) => {
          const sx2 = cx0 - bodyRx * 0.35 + (i % (long ? 6 : 3)) * (long ? 48 : 46) + (i >= (long ? 6 : 3) ? 22 : 0);
          const sy2 = i >= (long ? 6 : 3) ? 150 : 108;
          return <path key={i} d={`M ${sx2} ${sy2 - 16} Q ${sx2 + 18} ${sy2} ${sx2} ${sy2 + 16}`} />;
        })}
      </g>
      <ellipse cx={cx0 - bodyRx * 0.3} cy={130 - bodyRy * 0.55} rx={bodyRx * 0.35} ry={bodyRy * 0.18} fill="#fff" opacity={0.4} filter={`url(#${gid}bl)`} />
      {/* gill */}
      <path d={`M ${cx0 - bodyRx * 0.45} ${130 - bodyRy * 0.6} Q ${cx0 - bodyRx * 0.25} 130 ${cx0 - bodyRx * 0.45} ${130 + bodyRy * 0.6}`} stroke={c.shade} strokeWidth={6} fill="none" />
      {dirt > 0 ? (
        <g opacity={dirt}>
          <path d={`M ${cx0 - 60} ${130 - bodyRy + 4} C ${cx0 - 30} ${130 - bodyRy - 30} ${cx0 + 10} ${130 - bodyRy - 10} ${cx0 + 30} ${130 - bodyRy + 10}`} stroke="#4D7C0F" strokeWidth={16} fill="none" strokeLinecap="round" />
          <circle cx={cx0 - 10} cy={130 - bodyRy - 14} r={10} fill="#65A30D" />
        </g>
      ) : null}
      {/* eye */}
      <Eyes xs={[cx0 - bodyRx * 0.62, -999]} y={110} r={26} eyes={eyes} f={f} lookX={-6 + lookX} lookY={lookY} />
      {angry ? <path d={`M ${cx0 - bodyRx * 0.62 - 30} ${72} L ${cx0 - bodyRx * 0.62 + 26} ${86}`} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
      {/* mouth at the front */}
      {mo > 0 ? (
        <g>
          <ellipse cx={cx0 - bodyRx + 12} cy={150} rx={(vis === "I" || vis === "E" ? 9 : 13) + lvl} ry={mo} fill="#7A1C2C" stroke={INK} strokeWidth={5} />
          <ellipse cx={cx0 - bodyRx + 12} cy={150 + mo * 0.4} rx={6} ry={mo * 0.3} fill="#F27A8E" />
        </g>
      ) : (
        <path d={closed === "smile" || closed === "smirk" ? `M ${cx0 - bodyRx + 2} 146 Q ${cx0 - bodyRx + 18} 160 ${cx0 - bodyRx + 34} 146` : `M ${cx0 - bodyRx + 2} 156 Q ${cx0 - bodyRx + 18} 142 ${cx0 - bodyRx + 34} 156`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
      {long ? <path d={`M ${cx0 - bodyRx + 10} 162 q -16 20 -6 34 M ${cx0 - bodyRx + 22} 164 q -10 22 2 32`} stroke={INK} strokeWidth={4} fill="none" /> : null}
      {/* pectoral fin (arm) */}
      <g transform={`rotate(${-fin + Math.sin(f / 4) * 8} ${cx0 - 20} 150)`}>
        <path d={`M ${cx0 - 20} 150 C ${cx0 + 10} 176 ${cx0 + 40} 196 ${cx0 + 52} 184 C ${cx0 + 40} 168 ${cx0 + 20} 152 ${cx0 - 20} 150 Z`} fill={c.fin} stroke={INK} strokeWidth={5} />
        {hold ? <g transform={`translate(${cx0 + 50} 186) rotate(${fin})`}>{hold}</g> : null}
      </g>
      {sweat ? <path transform={`translate(${cx0 - 30} ${40 + ((f * 2) % 30)})`} d="M 0 -22 C 12 -4 14 6 0 12 C -14 6 -12 -4 0 -22 Z" fill="#8FD3FF" stroke={INK} strokeWidth={4} /> : null}
      {crown ? (
        <g transform={`translate(${cx0 - bodyRx * 0.5} ${130 - bodyRy - 4}) rotate(-12)`}>
          <path d="M -40 0 L -46 -50 L -20 -26 L 0 -60 L 20 -26 L 46 -50 L 40 0 Z" fill="#FACC15" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={0} cy={-14} r={7} fill="#E11D48" />
        </g>
      ) : null}
      <rect x={0} y={0} width={vbw} height={1} fill="none" />
    </svg>
  );
};

/** glass fish tank. Children are positioned in tank-local px (0..w, 0..h). (x,y) = bottom centre. */
export const Aquarium: React.FC<{ x: number; y: number; w?: number; h?: number; dirty?: number; seed?: number; children?: React.ReactNode; tint?: string; tally?: number }> = ({ x, y, w = 520, h = 360, dirty = 0, seed = 0, children, tint, tally = 0 }) => {
  const f = useCurrentFrame() + seed * 13;
  const id = `aq${seed}${w}`;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, overflow: "hidden", background: tint ?? "linear-gradient(#A7E6F6, #49A8D4 70%, #2E7FB0)", border: `8px solid ${INK}` }}>
        <svg width={w} height={h} style={{ position: "absolute", left: -8, top: -8 }}>
          <defs>
            <linearGradient id={`${id}gr`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#D9B27C" />
              <stop offset="1" stopColor="#A07843" />
            </linearGradient>
          </defs>
          <path d={`M 0 ${h * 0.08} ${Array.from({ length: 12 }).map((_, i) => `Q ${(i + 0.5) * (w / 12)} ${h * 0.08 + Math.sin(f / 6 + i) * 5} ${(i + 1) * (w / 12)} ${h * 0.08}`).join(" ")} L ${w} 0 L 0 0 Z`} fill="rgba(255,255,255,0.55)" />
          {[0.15, 0.82].map((px, i) => (
            <g key={i} transform={`translate(${w * px} ${h - 34})`}>
              {[-18, 0, 18].map((o, j) => (
                <path key={j} d={`M ${o} 0 C ${o - 20 + Math.sin(f / 15 + j + i) * 14} ${-h * 0.25} ${o + 20 + Math.sin(f / 12 + j) * 18} ${-h * 0.4} ${o + Math.sin(f / 10 + j) * 20} ${-h * (0.5 - j * 0.06)}`} stroke={j % 2 ? "#2F9E44" : "#40C057"} strokeWidth={14} fill="none" strokeLinecap="round" />
              ))}
            </g>
          ))}
          <path d={`M 0 ${h - 40} Q ${w * 0.3} ${h - 58} ${w * 0.6} ${h - 44} T ${w} ${h - 46} L ${w} ${h} L 0 ${h} Z`} fill={`url(#${id}gr)`} />
          {Array.from({ length: 26 }).map((_, i) => (
            <circle key={i} cx={(i * 47) % w} cy={h - 18 - (i % 3) * 8} r={6 + (i % 4) * 2} fill={["#E8C79A", "#B88A55", "#F2D9B0", "#8C6239"][i % 4]} />
          ))}
          {/* air stone bubbles */}
          {Array.from({ length: 8 }).map((_, i) => {
            const k = ((f * 2.4 + i * 37) % (h - 60)) / (h - 60);
            return <circle key={i} cx={w * 0.9 + Math.sin(f / 5 + i) * 8} cy={h - 50 - k * (h - 70)} r={5 + (i % 3) * 3} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={3} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: -8, top: -8, width: w, height: h }}>{children}</div>
        {dirty > 0 ? (
          <>
            <div style={{ position: "absolute", inset: 0, background: `rgba(90,120,30,${0.55 * dirty})`, mixBlendMode: "multiply" }} />
            <svg width={w} height={h} style={{ position: "absolute", left: -8, top: -8, opacity: dirty }}>
              {Array.from({ length: 40 }).map((_, i) => (
                <circle key={i} cx={(i * 97) % w} cy={((i * 53 + f * 0.4) % (h - 40)) + 20} r={2 + (i % 3)} fill="#3F5212" />
              ))}
              <path d={`M 0 ${h * 0.3} Q 30 ${h * 0.5} 10 ${h * 0.8}`} stroke="#4D7C0F" strokeWidth={22} opacity={0.6} fill="none" />
              <path d={`M ${w} ${h * 0.2} Q ${w - 40} ${h * 0.45} ${w - 14} ${h * 0.7}`} stroke="#4D7C0F" strokeWidth={22} opacity={0.6} fill="none" />
            </svg>
          </>
        ) : null}
        {/* glass reflections */}
        <div style={{ position: "absolute", left: w * 0.08, top: -20, width: 34, height: h + 40, background: "rgba(255,255,255,0.28)", rotate: "14deg" }} />
        <div style={{ position: "absolute", left: w * 0.15, top: -20, width: 12, height: h + 40, background: "rgba(255,255,255,0.22)", rotate: "14deg" }} />
        {tally > 0 ? (
          <svg width={w} height={h} style={{ position: "absolute", left: -8, top: -8 }}>
            {Array.from({ length: Math.min(4, Math.floor(tally)) }).map((_, i) => (
              <path key={i} d={`M ${w * 0.7 + i * 26} ${h * 0.22} l -4 70`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
            ))}
            {tally >= 5 ? <path d={`M ${w * 0.68} ${h * 0.36} l 112 -20`} stroke="#fff" strokeWidth={10} strokeLinecap="round" /> : null}
          </svg>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: -16, right: -16, top: -18, height: 26, borderRadius: 8, background: "#1F2937", border: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: -16, right: -16, bottom: -14, height: 26, borderRadius: 8, background: "#1F2937", border: `6px solid ${INK}` }} />
    </div>
  );
};
