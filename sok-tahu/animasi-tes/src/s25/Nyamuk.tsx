/* Karakter & properti 2,5D buatan sendiri: nyamuk, kamar tidur, orang tidur, CO2, bunga, lubang galian. */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { DISPLAY, clamp } from "../ep04/lib";
import { VolDefs, VMouth, Eyes, BEyes } from "./Critters";
import type { Vis } from "./Kit";

const INK = "#2B1D14";

/* ============================ MOSQUITO ============================
   (x,y) = titik di bawah badan (bayangan). Melayang naik-turun, sayap getar. */
export const Mosquito: React.FC<{
  x: number; y: number; h?: number; mouth?: number; vis?: Vis; eyes?: BEyes; lookX?: number; lookY?: number;
  flip?: boolean; lean?: number; seed?: number; male?: boolean; belly?: number; angry?: boolean; sweat?: boolean;
  hover?: number; hold?: "flower" | "none"; closed?: "smile" | "flat" | "frown" | "smirk"; alt?: number; opacity?: number; dead?: boolean;
}> = ({ x, y, h = 380, mouth = 0, vis = "A", eyes = "open", lookX = 0, lookY = 0, flip, lean = 0, seed = 0, male, belly = 0, angry, sweat, hover = 1, hold = "none", closed = "smirk", alt = 120, opacity = 1, dead }) => {
  const f = useCurrentFrame() + seed * 37;
  const body = male ? "#4B5563" : "#374151";
  const sh = "#111827";
  const gid = `mq${seed}${male ? "m" : "f"}`;
  const bob = dead ? 0 : Math.sin(f / 9) * 14 * hover;
  const sway = dead ? 0 : Math.sin(f / 17) * 4 * hover;
  const flap = dead ? 0 : (f % 2 === 0 ? 1 : -1);
  const lvl = Math.max(0, Math.min(3, mouth));
  const hb = lvl > 0 ? -lvl * 1.4 : 0;
  const ab = 1 + belly * 0.6;
  const leg = (sx: number, sy: number, kx: number, ky: number, fx: number, fy: number, i: number) => {
    const w = dead ? 0 : Math.sin(f / 7 + i) * 6;
    const d = `M ${sx} ${sy} L ${kx + w * 0.4} ${ky} L ${fx + w} ${fy}`;
    return (
      <g key={i}>
        <path d={d} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#F8FAFC" strokeWidth={3.5} fill="none" strokeDasharray="10 14" strokeLinecap="round" />
      </g>
    );
  };
  const groundY = y;
  const top = y - alt - h + (dead ? alt : 0);
  return (
    <>
      <svg width={h} height={h * 0.15} viewBox="0 0 400 60" style={{ position: "absolute", left: x - h / 2, top: groundY - h * 0.07, overflow: "visible", opacity: opacity * (dead ? 0.5 : 0.35 - bob / 200) }}>
        <ellipse cx={200} cy={30} rx={110 - bob} ry={12} fill="rgba(20,20,40,0.6)" />
      </svg>
      <svg viewBox="0 0 400 400" width={h} height={h} style={{ position: "absolute", left: x - h / 2, top: top + bob, overflow: "visible", opacity, transform: `${flip ? "scaleX(-1)" : ""} rotate(${lean + sway + (dead ? 90 : 0)}deg)`, transformOrigin: "50% 70%" }}>
        <VolDefs id={gid} base={body} shade={sh} />
        <defs>
          <radialGradient id={`${gid}b`} cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="#FCA5A5" /><stop offset="0.6" stopColor="#DC2626" /><stop offset="1" stopColor="#7F1D1D" />
          </radialGradient>
        </defs>
        {/* sayap belakang */}
        <g opacity={0.55}>
          <ellipse cx={250} cy={150} rx={120} ry={36} fill="#E0F2FE" stroke="#93C5FD" strokeWidth={4} transform={`rotate(${-30 + flap * 22} 205 205)`} />
          <ellipse cx={250} cy={150} rx={120} ry={36} fill="#E0F2FE" opacity={0.5} transform={`rotate(${-30 - flap * 22} 205 205)`} />
        </g>
        {/* kaki */}
        {leg(185, 250, 120, 300, 90, 380, 0)}
        {leg(205, 256, 190, 320, 170, 396, 1)}
        {leg(225, 250, 280, 310, 320, 390, 2)}
        {/* perut (abdomen) */}
        <g transform={`rotate(-28 230 235)`}>
          <ellipse cx={300} cy={235} rx={92 * ab} ry={40 * ab} fill={belly > 0.3 ? `url(#${gid}b)` : `url(#${gid}g)`} stroke={INK} strokeWidth={6} />
          {belly <= 0.3 ? [250, 285, 320, 352].map((bx, i) => <path key={i} d={`M ${bx} ${200} Q ${bx + 6} 235 ${bx} 270`} stroke="#F8FAFC" strokeWidth={7} fill="none" opacity={0.9} />) : <ellipse cx={280} cy={218} rx={30} ry={10} fill="#fff" opacity={0.45} />}
        </g>
        {/* dada */}
        <ellipse cx={205} cy={215} rx={58} ry={52} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={6} />
        <path d="M 180 180 Q 205 205 190 245 M 230 180 Q 215 205 228 245" stroke="#F8FAFC" strokeWidth={6} fill="none" opacity={0.85} />
        {/* sayap depan */}
        <g opacity={0.75}>
          <ellipse cx={265} cy={135} rx={130} ry={40} fill="#F0F9FF" stroke="#7DD3FC" strokeWidth={5} transform={`rotate(${-38 + flap * 26} 210 190)`} />
          <path d="M 160 150 L 380 130" stroke="#7DD3FC" strokeWidth={3} transform={`rotate(${-38 + flap * 26} 210 190)`} />
        </g>
        {/* kepala */}
        <g transform={`translate(0 ${hb})`}>
          {/* antena */}
          {male ? (
            [[-1, 0], [1, 1]].map(([sd, i]) => (
              <g key={i}>
                <path d={`M ${125 + sd * 14} 100 Q ${105 + sd * 30} 50 ${85 + sd * 40} 20`} stroke={INK} strokeWidth={6} fill="none" />
                {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${120 + sd * 18 - k * (4 - sd * 4)} ${88 - k * 15} l ${-14} ${-6} M ${120 + sd * 18 - k * (4 - sd * 4)} ${88 - k * 15} l 14 -8`} stroke={INK} strokeWidth={3} />)}
              </g>
            ))
          ) : (
            <>
              <path d={`M 112 102 Q 95 60 ${70 + Math.sin(f / 6) * 6} 32`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M 142 98 Q 150 55 ${168 + Math.cos(f / 7) * 6} 28`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            </>
          )}
          <circle cx={130} cy={150} r={62} fill={`url(#${gid}g)`} stroke={INK} strokeWidth={6} />
          <ellipse cx={108} cy={118} rx={22} ry={10} fill="#fff" opacity={0.3} />
          <Eyes xs={[106, 154]} y={140} r={19} eyes={eyes} f={f} lookX={lookX} lookY={lookY} />
          {!male && ["open", "wide", "half", "side"].includes(eyes) ? (
            <path d="M 88 122 l -10 -10 M 96 118 l -6 -13 M 172 122 l 10 -10 M 164 118 l 6 -13" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          ) : null}
          {angry ? <path d="M 84 112 L 122 124 M 176 112 L 138 124" stroke={INK} strokeWidth={8} strokeLinecap="round" /> : null}
          <VMouth cx={130} cy={180} mouth={mouth} vis={vis} k={0.75} closed={closed} />
          {/* belalai */}
          <path d="M 110 196 L 30 262" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M 110 196 L 30 262" stroke="#9CA3AF" strokeWidth={3.5} strokeLinecap="round" />
          {sweat ? <path transform={`translate(190 ${96 + ((f * 2) % 26)})`} d="M 0 -18 C 10 -3 12 5 0 10 C -12 5 -10 -3 0 -18 Z" fill="#8FD3FF" stroke={INK} strokeWidth={3} /> : null}
          {hold === "flower" ? (
            <g transform="translate(40 300)">
              <path d="M 0 0 L 10 -70" stroke="#16A34A" strokeWidth={7} />
              {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={10} cy={-92} rx={12} ry={22} fill="#F472B6" stroke={INK} strokeWidth={3} transform={`rotate(${r} 10 -78)`} />)}
              <circle cx={10} cy={-78} r={11} fill="#FDE047" stroke={INK} strokeWidth={3} />
            </g>
          ) : null}
        </g>
      </svg>
    </>
  );
};

/* ============================ KAMAR TIDUR ============================ */
export const Bedroom: React.FC<{ dark?: number }> = ({ dark = 0.6 }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#C7D2FE" />
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={i * 100 + 20} y={0} width={46} height={900} fill="#BAC6FB" />)}
      {/* jendela + bulan */}
      <rect x={1180} y={140} width={400} height={360} rx={12} fill="#0F172A" stroke="#6B4423" strokeWidth={16} />
      <circle cx={1470} cy={240} r={46} fill="#F8FAFC" />
      {[[1240, 200], [1320, 300], [1400, 180], [1520, 400]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={4} fill="#FDE68A" />)}
      <path d="M 1380 140 L 1380 500 M 1180 320 L 1580 320" stroke="#6B4423" strokeWidth={10} />
      <path d="M 1150 120 C 1190 300 1160 450 1190 560 L 1130 560 L 1130 120 Z" fill="#7C3AED" />
      <path d="M 1610 120 C 1570 300 1600 450 1570 560 L 1630 560 L 1630 120 Z" fill="#7C3AED" />
      {/* poster & jam dinding */}
      <circle cx={300} cy={260} r={80} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d="M 300 260 L 300 205 M 300 260 L 335 280" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <text x={300} y={225} textAnchor="middle" fontFamily={DISPLAY} fontSize={26} fill={INK}>12</text>
      {/* meja kecil + obat nyamuk bakar */}
      <rect x={1560} y={700} width={220} height={24} rx={6} fill="#A0703C" stroke={INK} strokeWidth={5} />
      <rect x={1580} y={724} width={22} height={196} fill="#8A5A2B" stroke={INK} strokeWidth={4} />
      <rect x={1738} y={724} width={22} height={196} fill="#8A5A2B" stroke={INK} strokeWidth={4} />
      <rect x={1620} y={660} width={60} height={40} rx={8} fill="#FDE68A" stroke={INK} strokeWidth={4} />
      <path d="M 1650 660 L 1650 600" stroke="#F59E0B" strokeWidth={6} />
      <circle cx={1650} cy={590} r={14} fill="#FEF3C7" stroke={INK} strokeWidth={4} />
      {/* ranjang */}
      <rect x={300} y={560} width={60} height={380} rx={10} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
      <rect x={300} y={760} width={1160} height={120} rx={16} fill="#F8FAFC" stroke={INK} strokeWidth={6} />
      <rect x={300} y={860} width={1160} height={60} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
      <rect x={1420} y={680} width={50} height={260} rx={10} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
      {/* lantai */}
      <rect y={920} width={1920} height={160} fill="#A16207" />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 170} y={920} width={4} height={160} fill="#854D0E" />)}
    </svg>
    {dark > 0 ? <AbsoluteFill style={{ background: `rgba(15,20,60,${0.68 * dark})` }} /> : null}
  </AbsoluteFill>
);

/* orang tidur di ranjang; (x,y) = tengah bantal. */
export const Sleeper: React.FC<{ x: number; y: number; awake?: number; snore?: boolean; bump?: number; slap?: number; mouth?: number; scratch?: boolean }> = ({ x, y, awake = 0, snore = true, bump = 0, slap = 0, mouth = 0, scratch }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f / 14) * 6;
  const skin = "#D7A47C";
  return (
    <svg viewBox="0 0 900 300" width={900} height={300} style={{ position: "absolute", left: x - 160, top: y - 170, overflow: "visible" }}>
      {/* bantal */}
      <ellipse cx={160} cy={190} rx={150} ry={60} fill="#FDF2F8" stroke={INK} strokeWidth={6} />
      {/* selimut */}
      <path d={`M 230 ${170 - br} C 400 ${120 - br} 650 ${130 - br} 860 ${200} L 860 270 L 230 270 Z`} fill="#F59E0B" stroke={INK} strokeWidth={6} />
      {[330, 460, 590, 720].map((sx, i) => <path key={i} d={`M ${sx} ${150 - br} L ${sx + 30} 270`} stroke="#D97706" strokeWidth={10} opacity={0.6} />)}
      {/* kepala */}
      <g transform={`rotate(${awake > 0.5 ? -8 : 0} 170 140)`}>
        <circle cx={170} cy={140} r={78} fill={skin} stroke={INK} strokeWidth={6} />
        <path d="M 96 120 C 100 50 240 40 250 120 C 220 90 140 85 96 120 Z" fill="#1F1A17" stroke={INK} strokeWidth={5} />
        <ellipse cx={243} cy={150} rx={14} ry={22} fill={skin} stroke={INK} strokeWidth={5} />
        {awake > 0.5 ? (
          <>
            <ellipse cx={145} cy={140} rx={14} ry={17} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={148} cy={142} r={7} fill={INK} />
            <ellipse cx={195} cy={140} rx={14} ry={17} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={198} cy={142} r={7} fill={INK} />
            <path d="M 128 116 L 160 126 M 212 116 L 180 126" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </>
        ) : (
          <path d="M 132 142 Q 145 152 158 142 M 182 142 Q 195 152 208 142" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
        {mouth > 0 || (snore && awake < 0.5) ? <ellipse cx={170} cy={185} rx={14} ry={6 + (mouth > 0 ? mouth * 4 : Math.abs(Math.sin(f / 14)) * 8)} fill="#7A1C2C" stroke={INK} strokeWidth={4} /> : <path d="M 152 186 L 190 182" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        {bump > 0 ? <g><circle cx={110} cy={170} r={16 * bump} fill="#F87171" stroke={INK} strokeWidth={3} /><circle cx={106} cy={166} r={5 * bump} fill="#FECACA" /></g> : null}
      </g>
      {/* tangan nepok / garuk */}
      {slap > 0 || scratch ? (
        <g transform={`translate(${scratch ? 90 + Math.sin(f / 1.5) * 10 : 60} ${scratch ? 160 : 200 - slap * 160}) rotate(${scratch ? -20 : -40})`}>
          <rect x={-20} y={0} width={40} height={130} rx={20} fill={skin} stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-6} rx={34} ry={28} fill={skin} stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {snore && awake < 0.5 ? [0, 1, 2].map((i) => {
        const t = ((f + i * 20) % 60) / 60;
        return <text key={i} x={260 + t * 90} y={70 - t * 120} fontFamily={DISPLAY} fontSize={40 + i * 10} fill="#E0E7FF" stroke={INK} strokeWidth={3} opacity={1 - t}>z</text>;
      }) : null}
    </svg>
  );
};

/* awan CO2 dari (x,y) ngalir ke (tx,ty) */
export const Co2: React.FC<{ x: number; y: number; tx: number; ty: number; n?: number }> = ({ x, y, tx, ty, n = 6 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((f / 50 + i / n) % 1);
        const px = x + (tx - x) * t + Math.sin(t * 9 + i) * 30;
        const py = y + (ty - y) * t + Math.cos(t * 7 + i) * 20;
        const r = 34 + t * 30;
        return (
          <g key={i} opacity={Math.sin(t * Math.PI) * 0.9}>
            <circle cx={px} cy={py} r={r} fill="#E0F2FE" stroke="#60A5FA" strokeWidth={4} />
            <text x={px} y={py + 12} textAnchor="middle" fontFamily={DISPLAY} fontSize={r * 0.75} fill="#1D4ED8">CO₂</text>
          </g>
        );
      })}
    </svg>
  );
};

/* bunga; (x,y) = tanah */
export const Flower: React.FC<{ x: number; y: number; s?: number; color?: string; seed?: number }> = ({ x, y, s = 1, color = "#F472B6", seed = 0 }) => {
  const f = useCurrentFrame() + seed * 20;
  const sw = Math.sin(f / 20) * 4;
  return (
    <svg viewBox="0 0 200 400" width={200 * s} height={400 * s} style={{ position: "absolute", left: x - 100 * s, top: y - 400 * s, overflow: "visible", transform: `rotate(${sw}deg)`, transformOrigin: "50% 100%" }}>
      <path d="M 100 400 C 90 300 110 220 100 130" stroke="#15803D" strokeWidth={12} fill="none" />
      <ellipse cx={70} cy={300} rx={40} ry={16} fill="#22C55E" stroke={INK} strokeWidth={4} transform="rotate(-30 70 300)" />
      <ellipse cx={132} cy={250} rx={40} ry={16} fill="#22C55E" stroke={INK} strokeWidth={4} transform="rotate(30 132 250)" />
      {[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx={100} cy={70} rx={28} ry={50} fill={color} stroke={INK} strokeWidth={5} transform={`rotate(${r} 100 120)`} />)}
      <circle cx={100} cy={120} r={32} fill="#FDE047" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <circle key={i} cx={90 + i * 10} cy={112 + (i % 2) * 10} r={4} fill="#CA8A04" />)}
    </svg>
  );
};

/* lubang galian + gundukan tanah + sekop. (x,y) = tengah mulut lubang. g = ukuran 0..1.4 */
export const Hole: React.FC<{ x: number; y: number; g?: number; shovel?: boolean; label?: string }> = ({ x, y, g = 0.2, shovel = true, label }) => {
  const f = useCurrentFrame();
  const rx = 60 + g * 260;
  const ry = 16 + g * 60;
  const pile = 20 + g * 140;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <radialGradient id="holeg" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#0B0603" /><stop offset="0.7" stopColor="#2A160A" /><stop offset="1" stopColor="#6B3F1D" />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rx + 18} ry={ry + 10} fill="#7C4A21" stroke={INK} strokeWidth={5} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#holeg)" stroke={INK} strokeWidth={5} />
      <path d={`M ${x - rx * 0.7} ${y + ry * 0.2} Q ${x} ${y + ry * 0.9} ${x + rx * 0.7} ${y + ry * 0.2}`} stroke="#3B2110" strokeWidth={4} fill="none" opacity={0.6} />
      {/* gundukan tanah */}
      <path d={`M ${x + rx + 30} ${y + 30} Q ${x + rx + 30 + pile * 0.9} ${y - pile * 1.3} ${x + rx + 30 + pile * 1.9} ${y + 30} Z`} fill="#92582A" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={x + rx + 50 + i * pile * 0.4} cy={y + 10 - (i % 2) * pile * 0.4} r={8} fill="#6B3F1D" />)}
      {shovel ? (
        <g transform={`translate(${x + rx + 30 + pile * 0.95} ${y - pile * 1.05}) rotate(${18 + Math.sin(f / 30) * 2})`}>
          <rect x={-7} y={-250} width={14} height={240} rx={6} fill="#A16207" stroke={INK} strokeWidth={4} />
          <rect x={-30} y={-270} width={60} height={22} rx={10} fill="#A16207" stroke={INK} strokeWidth={4} />
          <path d="M -40 -12 L 40 -12 L 30 60 Q 0 90 -30 60 Z" fill="#9CA3AF" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {label ? (
        <g>
          <rect x={x - 150} y={y - ry - 140} width={300} height={80} rx={14} fill="#FFF4DE" stroke={INK} strokeWidth={6} transform={`rotate(-4 ${x} ${y - ry - 100})`} />
          <text x={x} y={y - ry - 84} textAnchor="middle" fontFamily={DISPLAY} fontSize={52} fill={INK} transform={`rotate(-4 ${x} ${y - ry - 100})`}>{label}</text>
        </g>
      ) : null}
    </svg>
  );
};
export const growOf = (f: number, a: number, b: number, g0: number, g1: number) => interpolate(f, [a, b], [g0, g1], clamp);
