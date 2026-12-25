import React from "react";
import {  } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";

export type PersonStyle = {
  skin: string;
  skinShade: string;
  hair: "short" | "hijab" | "peci" | "long" | "bald";
  hairColor: string;
  shirt: string;
  shirtShade: string;
  collar?: string;
  mustache?: boolean;
  glasses?: boolean;
  belly?: number; // 0..1 extra belly
  tie?: string;
  apron?: string;
};

export const LO: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#3D7DD8", shirtShade: "#2C5FAE", collar: "#fff", tie: "#E4572E" };
export const DINDA: PersonStyle = { skin: "#F0C29C", skinShade: "#D39A70", hair: "hijab", hairColor: "#E86A92", shirt: "#F6E7D2", shirtShade: "#DCC6A8" };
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
}> = ({ p, x, y, h = 560, eyes = "open", mouth = "smile", armL = 10, armR = 10, holdR, holdL, lookX = 0, headTilt = 0, talking = false, flip = false, belly, sitting = false, blush = true, bob = true, style }) => {
  const frame = useCurrentFrame();
  const w = (h * 400) / 620;
  const blink = (frame + Math.round(x)) % 110 < 4;
  const ey = eyes === "open" && blink ? "closed" : eyes;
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
        {!sitting ? (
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
          {p.hair === "short" ? (
            <path d="M 82 180 Q 70 60 200 58 Q 336 60 318 182 Q 300 120 250 112 Q 210 140 150 118 Q 100 130 82 180 Z" fill={p.hairColor} />
          ) : null}
          {p.hair === "long" ? (
            <path d="M 78 200 Q 60 60 200 56 Q 340 60 322 200 L 330 330 L 290 330 L 300 180 Q 240 110 200 110 Q 150 120 100 180 L 110 330 L 70 330 Z" fill={p.hairColor} />
          ) : null}
          {p.hair === "peci" ? (
            <g>
              <path d="M 96 120 L 304 120 L 290 50 Q 200 30 110 50 Z" fill={p.hairColor} />
              <rect x={96} y={112} width={208} height={16} rx={6} fill="#333" />
            </g>
          ) : null}
          {p.hair === "hijab" ? <path d="M 82 150 Q 110 70 200 66 Q 290 70 318 150 Q 260 110 200 112 Q 140 110 82 150 Z" fill={p.hairColor} /> : null}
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
                  <ellipse cx={cx} cy={198} rx={ey === "wide" ? 26 : 21} ry={ey === "wide" ? 30 : ey === "sleepy" ? 12 : 25} fill="#fff" />
                  <circle cx={cx + (ey === "side" ? 8 : 2)} cy={ey === "sleepy" ? 202 : 200} r={ey === "wide" ? 11 : 13} fill="#2A1A12" />
                  <circle cx={cx + 7} cy={192} r={4.5} fill="#fff" />
                  {ey === "sleepy" ? <rect x={cx - 26} y={170} width={52} height={22} fill={p.skin} /> : null}
                </g>
              ))
            )}
          </g>
          {/* brows */}
          <path d={ey === "wide" ? "M 130 150 Q 155 135 180 150" : "M 132 162 Q 155 152 178 162"} stroke="#2A1A12" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={ey === "wide" ? "M 220 150 Q 245 135 270 150" : "M 222 162 Q 245 152 268 162"} stroke="#2A1A12" strokeWidth={8} fill="none" strokeLinecap="round" />
          {p.glasses ? (
            <g fill="none" stroke="#222" strokeWidth={6}>
              <circle cx={155} cy={200} r={34} />
              <circle cx={245} cy={200} r={34} />
              <path d="M 189 200 L 211 200" />
            </g>
          ) : null}
          {/* nose */}
          <path d="M 198 220 Q 206 238 194 242" stroke={p.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
          {blush ? (
            <>
              <ellipse cx={128} cy={240} rx={22} ry={12} fill="#FF8A8A" opacity={0.45} />
              <ellipse cx={272} cy={240} rx={22} ry={12} fill="#FF8A8A" opacity={0.45} />
            </>
          ) : null}
          {p.mustache ? <path d="M 160 262 Q 200 244 240 262 Q 220 272 200 262 Q 180 272 160 262 Z" fill="#1B1B1B" /> : null}
          {/* mouth */}
          {talking ? (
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
