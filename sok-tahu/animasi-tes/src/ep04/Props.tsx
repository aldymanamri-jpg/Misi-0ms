import React from "react";
import { random } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, FONT, DISPLAY } from "./lib";

/** Iced palm-sugar coffee in a plastic cup. Bottom-center at (x,y). */
export const IcedCoffee: React.FC<{ x: number; y: number; h?: number; level?: number; label?: string; glow?: number; rot?: number; size?: "S" | "M" | "L" | "XL" }> = ({
  x,
  y,
  h = 300,
  level = 1,
  label = "AREN",
  glow = 0,
  rot = 0,
}) => {
  const frame = useCurrentFrame();
  const w = h * 0.62;
  const fill = 70 + (1 - level) * 230;
  return (
    <svg viewBox="0 0 200 330" width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible", rotate: `${rot}deg`, filter: glow ? `drop-shadow(0 0 ${glow}px #FFD23F)` : undefined }}>
      <defs>
        <linearGradient id="kopi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D9B08C" />
          <stop offset="55%" stopColor="#B07A4F" />
          <stop offset="80%" stopColor="#7A3E14" />
          <stop offset="100%" stopColor="#5A2A0A" />
        </linearGradient>
        <linearGradient id="cupshine" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.0)" />
          <stop offset="25%" stopColor="rgba(255,255,255,0.45)" />
          <stop offset="40%" stopColor="rgba(255,255,255,0.0)" />
          <stop offset="85%" stopColor="rgba(255,255,255,0.2)" />
        </linearGradient>
        <clipPath id="cupclip">
          <path d="M 30 60 L 170 60 L 152 320 L 48 320 Z" />
        </clipPath>
      </defs>
      {/* straw */}
      <rect x={118} y={-30} width={12} height={200} rx={5} fill="#222" transform="rotate(12 124 60)" />
      {/* liquid */}
      <g clipPath="url(#cupclip)">
        <rect x={0} y={fill} width={200} height={330} fill="url(#kopi)" />
        {/* milk swirl */}
        <path d={`M 30 ${fill + 60} Q 100 ${fill + 30 + Math.sin(frame / 10) * 8} 170 ${fill + 70}`} stroke="#EBD3B4" strokeWidth={10} fill="none" opacity={0.6} />
        {/* ice */}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={50 + (i % 2) * 52 + Math.sin(frame / 20 + i) * 3}
            y={fill + 6 + Math.floor(i / 2) * 46 + Math.cos(frame / 25 + i) * 3}
            width={44}
            height={40}
            rx={8}
            fill="rgba(255,255,255,0.45)"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth={2}
            transform={`rotate(${i * 13 - 10} ${72 + (i % 2) * 52} ${fill + 26})`}
          />
        ))}
      </g>
      {/* cup */}
      <path d="M 30 60 L 170 60 L 152 320 L 48 320 Z" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.9)" strokeWidth={4} />
      <path d="M 30 60 L 170 60 L 152 320 L 48 320 Z" fill="url(#cupshine)" />
      {/* condensation */}
      {new Array(14).fill(0).map((_, i) => (
        <ellipse key={i} cx={45 + random(`cd${i}`) * 110} cy={120 + random(`ce${i}`) * 180} rx={3} ry={4.5} fill="rgba(255,255,255,0.7)" />
      ))}
      {/* dome lid */}
      <path d="M 22 62 Q 100 -10 178 62 Z" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.95)" strokeWidth={4} />
      <rect x={18} y={56} width={164} height={12} rx={6} fill="rgba(255,255,255,0.9)" />
      {/* label */}
      {label ? (
        <g>
          <rect x={58} y={185} width={84} height={46} rx={10} fill={C.cream} stroke={C.aren} strokeWidth={3} />
          <text x={100} y={217} textAnchor="middle" fontFamily={DISPLAY} fontSize={28} fill={C.aren}>
            {label}
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** Steam wisps */
export const Steam: React.FC<{ x: number; y: number; scale?: number; n?: number }> = ({ x, y, scale = 1, n = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={160 * scale} height={220 * scale} viewBox="0 0 160 220" style={{ position: "absolute", left: x - 80 * scale, top: y - 220 * scale, overflow: "visible" }}>
      {new Array(n).fill(0).map((_, i) => {
        const p = ((frame + i * 20) % 60) / 60;
        const o = Math.sin(p * Math.PI) * 0.7;
        return (
          <path
            key={i}
            d={`M ${50 + i * 30} 220 C ${20 + i * 30} 170, ${90 + i * 30} 130, ${50 + i * 30} 80`}
            stroke="#fff"
            strokeWidth={10}
            strokeLinecap="round"
            fill="none"
            opacity={o}
            transform={`translate(${Math.sin(frame / 15 + i) * 8} ${-p * 60})`}
            style={{ filter: "blur(3px)" }}
          />
        );
      })}
    </svg>
  );
};

/** Warkop glass of black coffee on a saucer */
export const HotGlass: React.FC<{ x: number; y: number; h?: number; steam?: boolean }> = ({ x, y, h = 170, steam = true }) => {
  const w = h * 0.75;
  return (
    <>
      {steam ? <Steam x={x} y={y - h * 0.85} scale={h / 220} /> : null}
      <svg viewBox="0 0 150 200" width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible" }}>
        <ellipse cx={75} cy={190} rx={74} ry={12} fill="#E8E2D6" stroke="#B9B1A2" strokeWidth={3} />
        <path d="M 22 30 L 128 30 L 118 185 L 32 185 Z" fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={4} />
        <path d="M 26 60 L 124 60 L 118 185 L 32 185 Z" fill="#2B140A" />
        <ellipse cx={75} cy={60} rx={49} ry={8} fill="#6B3A1E" />
        <path d="M 36 40 L 44 175" stroke="rgba(255,255,255,0.55)" strokeWidth={6} strokeLinecap="round" />
      </svg>
    </>
  );
};

/** Sachet strip (rentengan) hanging */
export const Sachets: React.FC<{ x: number; y: number; n?: number; colors?: string[] }> = ({ x, y, n = 6, colors = ["#C62828", "#6D4C41", "#F9A825", "#2E7D32", "#1565C0", "#AD1457"] }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: "top center", rotate: `${Math.sin(frame / 25 + x) * 3}deg` }}>
      {new Array(n).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            width: 54,
            height: 70,
            marginBottom: 3,
            background: `linear-gradient(135deg, ${colors[i % colors.length]}, ${colors[i % colors.length]}cc)`,
            border: "2px solid rgba(255,255,255,0.6)",
            borderRadius: 4,
            boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.15)",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 12,
            color: "#fff",
            textAlign: "center",
            paddingTop: 22,
          }}
        >
          KOPI
        </div>
      ))}
    </div>
  );
};

/** Analog body scale seen from above-front. needle: kg value shown */
export const BodyScale: React.FC<{ x: number; y: number; w?: number; kg: number }> = ({ x, y, w = 520, kg }) => {
  const ang = -120 + ((kg - 40) / 80) * 240;
  const h = w * 0.75;
  return (
    <svg viewBox="0 0 400 300" width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible" }}>
      <defs>
        <linearGradient id="scl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4F6F8" />
          <stop offset="100%" stopColor="#C9D1D8" />
        </linearGradient>
      </defs>
      <ellipse cx={200} cy={285} rx={190} ry={16} fill="rgba(0,0,0,0.25)" />
      <rect x={20} y={20} width={360} height={262} rx={60} fill="url(#scl)" stroke="#9AA6B0" strokeWidth={5} />
      <rect x={40} y={170} width={320} height={95} rx={40} fill="#3A4048" />
      <circle cx={200} cy={110} r={78} fill="#fff" stroke="#3A4048" strokeWidth={8} />
      {new Array(17).fill(0).map((_, i) => {
        const a = ((-120 + i * 15) * Math.PI) / 180;
        return <line key={i} x1={200 + Math.sin(a) * 60} y1={110 - Math.cos(a) * 60} x2={200 + Math.sin(a) * 70} y2={110 - Math.cos(a) * 70} stroke="#3A4048" strokeWidth={i % 4 === 0 ? 5 : 2} />;
      })}
      <g transform={`rotate(${ang} 200 110)`}>
        <path d="M 197 110 L 200 44 L 203 110 Z" fill={C.red} />
      </g>
      <circle cx={200} cy={110} r={9} fill="#3A4048" />
      <text x={200} y={155} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#3A4048">
        {kg.toFixed(1)} kg
      </text>
    </svg>
  );
};

export const WallClock: React.FC<{ x: number; y: number; r?: number; hour: number; minute?: number; dark?: boolean }> = ({ x, y, r = 110, hour, minute = 0, dark }) => {
  const ha = ((hour % 12) + minute / 60) * 30;
  const ma = minute * 6;
  return (
    <svg width={r * 2} height={r * 2} viewBox="-110 -110 220 220" style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible" }}>
      <circle r={104} fill={dark ? "#1E2340" : "#fff"} stroke={dark ? "#9FB0FF" : C.ink} strokeWidth={10} />
      {new Array(12).fill(0).map((_, i) => (
        <line key={i} x1={0} y1={-84} x2={0} y2={-94} stroke={dark ? "#9FB0FF" : C.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-50} stroke={dark ? "#fff" : C.ink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-78} stroke={dark ? "#fff" : C.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={8} fill={C.red} />
    </svg>
  );
};

export const Phone: React.FC<{ x: number; y: number; h?: number; rot?: number; glow?: boolean }> = ({ x, y, h = 240, rot = 0, glow = true }) => {
  const frame = useCurrentFrame();
  const w = h * 0.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, borderRadius: w * 0.16, background: "#111", padding: w * 0.06, boxShadow: glow ? "0 0 80px 30px rgba(120,180,255,0.45)" : undefined }}>
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.11, background: "linear-gradient(160deg,#5EC8FF,#8A5CFF)", overflow: "hidden", position: "relative" }}>
        {new Array(5).fill(0).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: "10%", width: "80%", height: "16%", borderRadius: 8, background: "rgba(255,255,255,0.55)", top: `${((i * 22 - frame * 1.5) % 110 + 110) % 110 - 10}%` }} />
        ))}
      </div>
    </div>
  );
};

/** CSS 3D sugar cube */
export const SugarCube: React.FC<{ x: number; y: number; s?: number; rx?: number; ry?: number; color?: string }> = ({ x, y, s = 90, rx = -25, ry = 35, color = "#FFFFFF" }) => {
  const face = (t: string, shade: number): React.CSSProperties => ({
    position: "absolute",
    width: s,
    height: s,
    transform: t,
    background: `linear-gradient(135deg, ${color}, rgb(${235 - shade},${232 - shade},${225 - shade}))`,
    border: "2px solid rgba(180,170,150,0.5)",
    backgroundImage: `radial-gradient(rgba(0,0,0,0.07) 1.5px, transparent 1.5px), linear-gradient(135deg, ${color}, rgb(${235 - shade},${232 - shade},${225 - shade}))`,
    backgroundSize: "9px 9px, 100% 100%",
  });
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, perspective: 800 }}>
      <div style={{ position: "relative", width: s, height: s, transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        <div style={face(`translateZ(${s / 2}px)`, 10)} />
        <div style={face(`rotateY(180deg) translateZ(${s / 2}px)`, 40)} />
        <div style={face(`rotateY(90deg) translateZ(${s / 2}px)`, 35)} />
        <div style={face(`rotateY(-90deg) translateZ(${s / 2}px)`, 25)} />
        <div style={face(`rotateX(90deg) translateZ(${s / 2}px)`, 0)} />
        <div style={face(`rotateX(-90deg) translateZ(${s / 2}px)`, 50)} />
      </div>
    </div>
  );
};

export const Laptop: React.FC<{ x: number; y: number; w?: number; screen?: string }> = ({ x, y, w = 420, screen = "#9EE6FF" }) => {
  const frame = useCurrentFrame();
  const h = w * 0.72;
  return (
    <svg viewBox="0 0 420 300" width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible" }}>
      <path d="M 60 20 L 360 20 Q 372 20 372 32 L 372 222 L 48 222 L 48 32 Q 48 20 60 20 Z" fill="#3B4252" />
      <rect x={64} y={36} width={292} height={172} rx={6} fill={screen} />
      {new Array(6).fill(0).map((_, i) => (
        <rect key={i} x={84} y={56 + i * 24} width={(80 + ((i * 53 + frame) % 160)) % 250} height={10} rx={5} fill="rgba(0,40,80,0.35)" />
      ))}
      <path d="M 10 222 L 410 222 L 390 262 Q 386 270 376 270 L 44 270 Q 34 270 30 262 Z" fill="#C8CED8" />
      <rect x={170} y={228} width={80} height={8} rx={4} fill="#9AA2AE" />
    </svg>
  );
};
