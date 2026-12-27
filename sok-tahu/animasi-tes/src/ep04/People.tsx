import React from "react";
import {  } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";

export type PersonStyle = {
  skin: string;
  skinShade: string;
  hair: "short" | "hijab" | "peci" | "long" | "bald" | "idol";
  hairColor: string;
  shirt: string;
  shirtShade: string;
  collar?: string;
  mustache?: boolean;
  glasses?: boolean;
  belly?: number; // 0..1 extra belly
  tie?: string;
  apron?: string;
  sarung?: string;
  shades?: boolean;
  earpiece?: boolean;
  peciOver?: boolean;
};

export const LO: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#3D7DD8", shirtShade: "#2C5FAE", collar: "#fff", tie: "#E4572E" };
export const DINDA: PersonStyle = { skin: "#F0C29C", skinShade: "#D39A70", hair: "hijab", hairColor: "#E86A92", shirt: "#F6E7D2", shirtShade: "#DCC6A8" };
export const OPPA: PersonStyle = { skin: "#F3CFAE", skinShade: "#D9AE88", hair: "idol", hairColor: "#F472B6", shirt: "#1E1B4B", shirtShade: "#111033", collar: "#E5E7EB" };
export const JALI: PersonStyle = { skin: "#B97A4E", skinShade: "#965B34", hair: "peci", hairColor: "#1B1B1B", shirt: "#F2F2F2", shirtShade: "#CFCFCF", mustache: true, apron: "#8A4B1C", belly: 0.5 };
export const NYAK: PersonStyle = { skin: "#E2AE84", skinShade: "#C48C62", hair: "hijab", hairColor: "#3E9E7A", shirt: "#7B4FA0", shirtShade: "#5E3A7E" };
export const PERAWAT: PersonStyle = { skin: "#EDBE95", skinShade: "#CF966C", hair: "hijab", hairColor: "#FFFFFF", shirt: "#DFF3F7", shirtShade: "#B9DDE6" };

export type Eyes = "open" | "closed" | "wide" | "sleepy" | "happy" | "side";
export type Mouth = "smile" | "open" | "flat" | "yawn" | "sad" | "grin" | "o" | "sip";

/**
 * Chibi person, viewBox 0 0 400 620. Feet at bottom (y≈620). Origin for placement: bottom-center.
 * armL / armR: angle in degrees (0 = hanging down, 90 = forward/horizontal, 160 = raised)
 */
export const Person: React.FC<{
  p: PersonStyle;
  x: number;
  y: number;
  h?: number;
  eyes?: Eyes;
  mouth?: Mouth;
  armL?: number;
  armR?: number;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  lookX?: number;
  headTilt?: number;
  talking?: boolean;
  flip?: boolean;
  belly?: number;
  sitting?: boolean;
  blush?: boolean;
  bob?: boolean;
  style?: React.CSSProperties;
  /** meme 'freekitiw': botak licin + bibir monyong siul */
  kitiw?: boolean;
}> = ({ p, x, y, h = 560, eyes = "open", mouth = "smile", armL = 10, armR = 10, holdR, holdL, lookX = 0, headTilt = 0, talking = false, flip = false, belly, sitting = false, blush = true, bob = true, style, kitiw = false }) => {
  const frame = useCurrentFrame();
  const w = (h * 400) / 620;
  const blink = (frame + Math.round(x)) % 110 < 4;
  const ey = kitiw ? "sleepy" : eyes === "open" && blink ? "closed" : eyes;
  const breathe = bob ? Math.sin(frame / 15 + x) * 3 : 0;
  const mouthOpen = talking ? Math.abs(Math.sin(frame / 2.6)) : 0;
  const b = belly ?? p.belly ?? 0;
  const id = `${p.hair}${Math.round(x)}${Math.round(y)}`;
  const arm = (side: -1 | 1, ang: number, hold?: React.ReactNode) => {
    const sx = 200 + side * (92 + b * 18);
    const sy = 352;
    return (
      <g transform={`rotate(${-side * ang} ${sx} ${sy})`}>
        <path d={`M ${sx} ${sy} L ${sx + side * 6} ${sy + 118}`} stroke={p.shirtShade} strokeWidth={46} strokeLinecap="round" />
        <path d={`M ${sx} ${sy} L ${sx + side * 6} ${sy + 110}`} stroke={p.shirt} strokeWidth={38} strokeLinecap="round" />
        <circle cx={sx + side * 6} cy={sy + 128} r={22} fill={p.skin} stroke={p.skinShade} strokeWidth={3} />
        {hold ? <g transform={`translate(${sx + side * 6} ${sy + 128}) rotate(${side * ang})`}>{hold}</g> : null}
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 400 620"
      width={w}
      height={h}
      style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible", scale: flip ? "-1 1" : undefined, ...style }}
    >
      <defs>
        <radialGradient id={`face${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor={p.skin} />
          <stop offset="100%" stopColor={p.skinShade} />
        </radialGradient>
        <linearGradient id={`shirt${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor={p.shirt} />
          <stop offset="100%" stopColor={p.shirtShade} />
        </linearGradient>
      </defs>
      {/* shadow */}
      {!sitting ? <ellipse cx={200} cy={612} rx={120} ry={14} fill="rgba(0,0,0,0.25)" /> : null}
      <g transform={`translate(0 ${breathe})`}>
        {/* legs */}
        {!sitting && p.sarung ? (
          <g>
            <path d="M 120 470 L 280 470 L 296 600 L 104 600 Z" fill={p.sarung} stroke="#1B1B1B" strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => <path key={`v${i}`} d={`M ${130 + i * 36} 472 L ${122 + i * 40} 598`} stroke="rgba(255,255,255,0.35)" strokeWidth={8} />)}
            {[0, 1, 2].map((i) => <path key={`h${i}`} d={`M ${112 - i * 2} ${505 + i * 34} L ${290 + i * 2} ${505 + i * 34}`} stroke="rgba(0,0,0,0.3)" strokeWidth={10} />)}
            <ellipse cx={160} cy={608} rx={30} ry={11} fill="#3A2A20" />
            <ellipse cx={240} cy={608} rx={30} ry={11} fill="#3A2A20" />
          </g>
        ) : !sitting ? (
          <g>
            <rect x={140} y={500} width={50} height={110} rx={22} fill="#33343F" />
            <rect x={210} y={500} width={50} height={110} rx={22} fill="#2A2B35" />
            <ellipse cx={162} cy={606} rx={36} ry={14} fill="#1E1E24" />
            <ellipse cx={238} cy={606} rx={36} ry={14} fill="#1E1E24" />
          </g>
        ) : null}
        {/* back arm */}
        {arm(1, armR, holdR)}
        {/* torso */}
        <path
          d={`M ${118 - b * 25} 360 Q 200 ${318} ${282 + b * 25} 360 L ${296 + b * 40} 515 Q 200 ${548 + b * 25} ${104 - b * 40} 515 Z`}
          fill={`url(#shirt${id})`}
        />
        {p.apron ? <path d={`M 150 400 L 250 400 L ${262 + b * 20} 520 Q 200 ${540 + b * 20} ${138 - b * 20} 520 Z`} fill={p.apron} opacity={0.95} /> : null}
        {p.collar ? <path d="M 170 345 L 200 380 L 230 345 L 215 340 L 200 360 L 185 340 Z" fill={p.collar} /> : null}
        {p.tie ? <path d="M 194 372 L 206 372 L 214 440 L 200 456 L 186 440 Z" fill={p.tie} /> : null}
        {/* neck */}
        <rect x={180} y={300} width={40} height={50} rx={12} fill={p.skinShade} />
        {kitiw ? (
          <g>
            <path d="M 140 326 Q 200 372 260 326 L 270 356 Q 200 404 130 356 Z" fill="#F472B6" stroke="#BE185D" strokeWidth={4} />
            <path d="M 196 360 L 238 452 L 206 462 L 186 372 Z" fill="#EC4899" stroke="#BE185D" strokeWidth={4} />
          </g>
        ) : null}
        {/* head */}
        <g transform={`rotate(${headTilt + Math.sin(frame / 30 + x) * 1.5} 200 300)`}>
          {p.hair === "hijab" ? (
            <path d="M 70 190 Q 70 40 200 40 Q 330 40 330 190 L 340 330 Q 200 380 60 330 Z" fill={p.hairColor} />
          ) : null}
          <ellipse cx={200} cy={195} rx={118} ry={128} fill={`url(#face${id})`} />
          {p.hair !== "hijab" ? (
            <>
              <ellipse cx={84} cy={205} rx={18} ry={26} fill={p.skinShade} />
              <ellipse cx={316} cy={205} rx={18} ry={26} fill={p.skinShade} />
            </>
          ) : null}
          {!kitiw && p.hair === "short" ? (
            <path d="M 82 180 Q 70 60 200 58 Q 336 60 318 182 Q 300 120 250 112 Q 210 140 150 118 Q 100 130 82 180 Z" fill={p.hairColor} />
          ) : null}
          {!kitiw && p.hair === "idol" ? (
            <g>
              <path d="M 76 196 Q 52 52 206 44 Q 352 50 326 196 Q 318 150 296 128 Q 280 168 238 150 Q 214 178 176 150 Q 140 176 112 136 Q 92 160 76 196 Z" fill={p.hairColor} />
              <path d="M 120 92 Q 190 60 290 104" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
              <path d="M 300 128 Q 330 170 318 214" stroke={p.hairColor} strokeWidth={22} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {!kitiw && p.hair === "long" ? (
            <path d="M 78 200 Q 60 60 200 56 Q 340 60 322 200 L 330 330 L 290 330 L 300 180 Q 240 110 200 110 Q 150 120 100 180 L 110 330 L 70 330 Z" fill={p.hairColor} />
          ) : null}
          {!kitiw && p.hair === "peci" ? (
            <g>
              <path d="M 96 120 L 304 120 L 290 50 Q 200 30 110 50 Z" fill={p.hairColor} />
              <rect x={96} y={112} width={208} height={16} rx={6} fill="#333" />
            </g>
          ) : null}
          {p.hair === "hijab" ? <path d="M 82 150 Q 110 70 200 66 Q 290 70 318 150 Q 260 110 200 112 Q 140 110 82 150 Z" fill={p.hairColor} /> : null}
          {kitiw ? (
            <g>
              <ellipse cx={200} cy={195} rx={118} ry={128} fill="#F3E4D6" opacity={0.6} />
              <path d="M 84 168 Q 74 58 200 56 Q 326 58 316 168 Q 290 146 250 148 Q 200 140 150 148 Q 110 146 84 168 Z" fill="#DCCBA0" stroke="#B49F6E" strokeWidth={4} />
              <path d="M 92 160 Q 120 140 150 146 M 250 146 Q 282 140 308 160" stroke="#B49F6E" strokeWidth={3} fill="none" opacity={0.8} />
              <path d="M 130 100 Q 160 92 186 100 M 214 96 Q 246 88 272 98" stroke="#C3B080" strokeWidth={3} fill="none" opacity={0.7} />
              <ellipse cx={158} cy={92} rx={36} ry={12} fill="#fff" opacity={0.55} transform="rotate(-18 158 92)" />
              <path d={`M 262 ${70 - (frame % 20) / 4} l 6 16 l 16 6 l -16 6 l -6 16 l -6 -16 l -16 -6 l 16 -6 Z`} fill="#fff" opacity={0.95} />
            </g>
          ) : null}
          {/* eyes */}
          <g transform={`translate(${lookX} 0)`}>
            {ey === "closed" || ey === "happy" ? (
              <>
                <path d={ey === "happy" ? "M 136 200 Q 155 180 174 200" : "M 136 200 Q 155 210 174 200"} stroke="#2A1A12" strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d={ey === "happy" ? "M 226 200 Q 245 180 264 200" : "M 226 200 Q 245 210 264 200"} stroke="#2A1A12" strokeWidth={7} fill="none" strokeLinecap="round" />
              </>
            ) : (
              [155, 245].map((cx) => (
                <g key={cx}>
                  {kitiw ? <ellipse cx={cx} cy={194} rx={36} ry={27} fill="#4A3C44" opacity={0.85} /> : null}
                  <ellipse cx={cx} cy={198} rx={ey === "wide" ? 26 : 21} ry={ey === "wide" ? 30 : ey === "sleepy" ? 12 : 25} fill="#fff" />
                  <circle cx={cx + (ey === "side" ? 8 : 2)} cy={ey === "sleepy" ? 202 : 200} r={ey === "wide" ? 11 : 13} fill="#2A1A12" />
                  <circle cx={cx + 7} cy={192} r={4.5} fill="#fff" />
                  {ey === "sleepy" ? <rect x={cx - 26} y={170} width={52} height={22} fill={kitiw ? "#4A3C44" : p.skin} /> : null}
                  {kitiw ? <path d={`M ${cx - 24} 192 Q ${cx} 186 ${cx + 26} 190`} stroke="#141014" strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
                </g>
              ))
            )}
          </g>
          {/* brows */}
          {kitiw ? (
            <g stroke="#2A1A22" strokeWidth={4} fill="none" strokeLinecap="round">
              <path d="M 124 152 Q 152 128 184 146" />
              <path d="M 216 146 Q 248 128 276 152" />
            </g>
          ) : null}
          {!kitiw ? <path d={ey === "wide" ? "M 130 150 Q 155 135 180 150" : "M 132 162 Q 155 152 178 162"} stroke="#2A1A12" strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
          {!kitiw ? <path d={ey === "wide" ? "M 220 150 Q 245 135 270 150" : "M 222 162 Q 245 152 268 162"} stroke="#2A1A12" strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
          {kitiw ? (
            <g>
              <path d="M 70 200 Q 66 26 200 24 Q 334 26 330 200" stroke="#1F1F23" strokeWidth={18} fill="none" />
              <rect x={52} y={168} width={44} height={84} rx={16} fill="#2A2A30" stroke="#0B0B0E" strokeWidth={4} />
              <rect x={304} y={168} width={44} height={84} rx={16} fill="#2A2A30" stroke="#0B0B0E" strokeWidth={4} />
            </g>
          ) : null}
          {p.glasses ? (
            <g fill="none" stroke="#222" strokeWidth={6}>
              <circle cx={155} cy={200} r={34} />
              <circle cx={245} cy={200} r={34} />
              <path d="M 189 200 L 211 200" />
            </g>
          ) : null}
          {p.shades ? (
            <g>
              <path d="M 118 184 L 190 184 Q 188 226 154 226 Q 120 226 118 184 Z" fill="#0B0B0E" />
              <path d="M 210 184 L 282 184 Q 280 226 246 226 Q 212 226 210 184 Z" fill="#0B0B0E" />
              <path d="M 186 190 L 214 190" stroke="#0B0B0E" strokeWidth={8} />
              <path d="M 132 192 L 160 192" stroke="rgba(255,255,255,0.35)" strokeWidth={5} />
            </g>
          ) : null}
          {p.earpiece ? <path d="M 312 200 Q 330 240 300 300" stroke="#C9CED6" strokeWidth={5} fill="none" /> : null}
          {/* nose */}
          <path d="M 198 220 Q 206 238 194 242" stroke={p.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
          {blush && !kitiw ? (
            <>
              <ellipse cx={128} cy={240} rx={22} ry={12} fill="#FF8A8A" opacity={0.45} />
              <ellipse cx={272} cy={240} rx={22} ry={12} fill="#FF8A8A" opacity={0.45} />
            </>
          ) : null}
          {p.mustache && !kitiw ? <path d="M 160 262 Q 200 244 240 262 Q 220 272 200 262 Q 180 272 160 262 Z" fill="#1B1B1B" /> : null}
          {/* mouth */}
          {kitiw ? (
            <g transform={`translate(${Math.sin(frame / 3) * 2} 0)`}>
              <ellipse cx={204} cy={276} rx={27} ry={21} fill="#2B2328" stroke="#0B0B0E" strokeWidth={5} />
              <ellipse cx={200} cy={269} rx={15} ry={5} fill="#6B6268" opacity={0.8} />
              <ellipse cx={207} cy={280} rx={6} ry={5} fill="#0B0B0E" />
            </g>
          ) : talking ? (
            <ellipse cx={200} cy={275} rx={22} ry={6 + mouthOpen * 16} fill="#6B1F1F" />
          ) : mouth === "smile" ? (
            <path d="M 168 266 Q 200 292 232 266" stroke="#6B1F1F" strokeWidth={7} fill="none" strokeLinecap="round" />
          ) : mouth === "grin" ? (
            <path d="M 162 262 Q 200 312 238 262 Z" fill="#6B1F1F" stroke="#6B1F1F" strokeWidth={4} />
          ) : mouth === "open" ? (
            <ellipse cx={200} cy={278} rx={24} ry={20} fill="#6B1F1F" />
          ) : mouth === "yawn" ? (
            <ellipse cx={200} cy={285} rx={30} ry={36} fill="#6B1F1F" />
          ) : mouth === "sad" ? (
            <path d="M 172 284 Q 200 262 228 284" stroke="#6B1F1F" strokeWidth={7} fill="none" strokeLinecap="round" />
          ) : mouth === "o" ? (
            <ellipse cx={200} cy={278} rx={14} ry={16} fill="#6B1F1F" />
          ) : mouth === "sip" ? (
            <ellipse cx={200} cy={272} rx={10} ry={6} fill="#6B1F1F" />
          ) : (
            <path d="M 176 272 L 224 272" stroke="#6B1F1F" strokeWidth={7} strokeLinecap="round" />
          )}
        </g>
        {/* front arm */}
        {arm(-1, armL, holdL)}
      </g>
    </svg>
  );
};

export const BAPAK: PersonStyle = { skin: "#C9926A", skinShade: "#A8744E", hair: "short", hairColor: "#4A4A4A", shirt: "#F4F1EA", shirtShade: "#D6D0C4", mustache: true, glasses: true, belly: 0.65, sarung: "#2E5E8C" };
export const BAPAK_RESMI: PersonStyle = { skin: "#C9926A", skinShade: "#A8744E", hair: "peci", hairColor: "#141414", shirt: "#1F2937", shirtShade: "#111827", collar: "#FFFFFF", tie: "#7A1E2C", mustache: true, glasses: true, belly: 0.65 };
export const RUDI: PersonStyle = { skin: "#D7A47C", skinShade: "#B5825A", hair: "short", hairColor: "#141414", shirt: "#4B5563", shirtShade: "#374151", collar: "#E5E7EB" };
export const PASPAM: PersonStyle = { skin: "#B98058", skinShade: "#96623E", hair: "short", hairColor: "#0B0B0B", shirt: "#111827", shirtShade: "#0B0F19", collar: "#F3F4F6", tie: "#111827", shades: true, earpiece: true };
export const IYAH: PersonStyle = { skin: "#D39C72", skinShade: "#B47D53", hair: "hijab", hairColor: "#F59E0B", shirt: "#0EA5E9", shirtShade: "#0284C7", apron: "#FDE68A" };
export const ADEK: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "long", hairColor: "#2A1A12", shirt: "#F472B6", shirtShade: "#DB2777" };
export const LU: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#10B981", shirtShade: "#059669" };
