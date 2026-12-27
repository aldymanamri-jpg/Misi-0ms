/* Aset "Nggak Tidur 11 Hari": jam dinding ngebut, tumpukan gelas kopi, rambu yang jadi "orang" (halusinasi). Gambar sendiri. */
import React from "react";
import { useCurrentFrame } from "../ep04/frame";
import { DISPLAY } from "../ep04/lib";

const INK = "#2B1D14";

export const WallClock: React.FC<{ x: number; y: number; r?: number; speed?: number; day?: number; shake?: number }> = ({ x, y, r = 110, speed = 6, day, shake = 0 }) => {
  const f = useCurrentFrame();
  const m = f * speed, h = m / 12;
  const sx = Math.sin(f * 1.7) * 4 * shake;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: sx, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x + 10} cy={y + r + 30} rx={r * 0.8} ry={12} fill="rgba(0,0,0,0)" />
      <circle cx={x + 8} cy={y + 10} r={r + 14} fill="rgba(0,0,0,0.25)" />
      <circle cx={x} cy={y} r={r + 14} fill="#EF4444" stroke={INK} strokeWidth={7} />
      <circle cx={x} cy={y} r={r} fill="#FFFBEB" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + Math.sin(a) * r * 0.82} y1={y - Math.cos(a) * r * 0.82} x2={x + Math.sin(a) * r * 0.94} y2={y - Math.cos(a) * r * 0.94} stroke={INK} strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin((h * Math.PI) / 30) * r * 0.5} y2={y - Math.cos((h * Math.PI) / 30) * r * 0.5} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((m * Math.PI) / 30) * r * 0.78} y2={y - Math.cos((m * Math.PI) / 30) * r * 0.78} stroke="#DC2626" strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill={INK} />
      {/* garis gerak */}
      {speed > 10 ? [0, 1, 2].map((i) => <path key={i} d={`M ${x + r + 30} ${y - 40 + i * 40} q 20 -10 40 0`} stroke={INK} strokeWidth={5} fill="none" opacity={0.5 + 0.5 * Math.sin(f / 2 + i)} />) : null}
      {day !== undefined ? (
        <g>
          <rect x={x - 95} y={y + r + 28} width={190} height={74} rx={14} fill="#1F2937" stroke={INK} strokeWidth={5} />
          <text x={x} y={y + r + 80} textAnchor="middle" fontFamily={DISPLAY} fontSize={48} fill="#FDE047">HARI {Math.max(1, Math.round(day))}</text>
        </g>
      ) : null}
    </svg>
  );
};

export const Cups: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 3 }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, Math.round(n));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x + 60} cy={y + 6} rx={140} ry={16} fill="rgba(0,0,0,0.25)" />
      {Array.from({ length: k }).map((_, i) => {
        const row = Math.floor(i / 3), col = i % 3;
        const cx = x + col * 62 - row * 0 + (row % 2) * 31, cy = y - row * 78;
        const wob = Math.sin(f / 8 + i) * row * 1.5;
        return (
          <g key={i} transform={`rotate(${wob} ${cx} ${cy})`}>
            <path d={`M ${cx - 26} ${cy - 70} L ${cx + 26} ${cy - 70} L ${cx + 20} ${cy} L ${cx - 20} ${cy} Z`} fill="#F8FAFC" stroke={INK} strokeWidth={5} />
            <rect x={cx - 25} y={cy - 48} width={50} height={20} fill="#B45309" />
            <rect x={cx - 29} y={cy - 80} width={58} height={13} rx={5} fill="#7C2D12" stroke={INK} strokeWidth={4} />
            {row === Math.floor((k - 1) / 3) ? <path d={`M ${cx} ${cy - 88} q -10 -18 0 -34 q 10 -16 0 -32`} stroke="#E5E7EB" strokeWidth={6} fill="none" opacity={0.5 + 0.3 * Math.sin(f / 6 + i)} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </svg>
  );
};

/* rambu jalan; halu 0..1 = makin keliatan kayak orang (mata, mulut, tangan melambai) */
export const Rambu: React.FC<{ x: number; y: number; h?: number; halu?: number; text?: string }> = ({ x, y, h = 420, halu = 0, text = "STOP" }) => {
  const f = useCurrentFrame();
  const top = y - h;
  const wob = Math.sin(f / 5) * 6 * halu;
  const wave = Math.sin(f / 3) * 25 * halu;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <radialGradient id="haluglow"><stop offset="0%" stopColor="#C084FC" stopOpacity={0.6} /><stop offset="100%" stopColor="#C084FC" stopOpacity={0} /></radialGradient>
      </defs>
      {halu > 0 ? <circle cx={x} cy={top + 60} r={220} fill="url(#haluglow)" opacity={halu} /> : null}
      <ellipse cx={x} cy={y + 4} rx={70} ry={14} fill="rgba(0,0,0,0.3)" />
      <g transform={`rotate(${wob} ${x} ${y})`}>
        <rect x={x - 11} y={top + 60} width={22} height={h - 60} fill="#9CA3AF" stroke={INK} strokeWidth={5} />
        {/* tangan dari tiang */}
        {halu > 0.05 ? (
          <g opacity={Math.min(1, halu * 2)}>
            <path d={`M ${x - 10} ${top + 200} q -70 ${-20 - wave} -100 ${-90 - wave}`} stroke="#9CA3AF" strokeWidth={18} fill="none" strokeLinecap="round" />
            <circle cx={x - 110} cy={top + 105 - wave} r={20} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
            <path d={`M ${x + 10} ${top + 200} q 60 40 80 110`} stroke="#9CA3AF" strokeWidth={18} fill="none" strokeLinecap="round" />
            <circle cx={x + 92} cy={top + 318} r={20} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        {/* papan segi delapan */}
        <polygon points={Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return `${x + Math.cos(a) * 90},${top + 60 + Math.sin(a) * 90}`; }).join(" ")} fill="#DC2626" stroke={INK} strokeWidth={7} />
        <polygon points={Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return `${x + Math.cos(a) * 76},${top + 60 + Math.sin(a) * 76}`; }).join(" ")} fill="none" stroke="#F8FAFC" strokeWidth={5} />
        {halu < 0.5 ? (
          <text x={x} y={top + 78} textAnchor="middle" fontFamily={DISPLAY} fontSize={50} fill="#F8FAFC" opacity={1 - halu * 2}>{text}</text>
        ) : null}
        {halu > 0.3 ? (
          <g opacity={Math.min(1, (halu - 0.3) * 2)}>
            <circle cx={x - 30} cy={top + 40} r={18} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
            <circle cx={x + 30} cy={top + 40} r={18} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
            <circle cx={x - 26 + Math.sin(f / 9) * 4} cy={top + 42} r={8} fill={INK} />
            <circle cx={x + 34 + Math.sin(f / 9) * 4} cy={top + 42} r={8} fill={INK} />
            <path d={`M ${x - 34} ${top + 92} q 34 ${26 + Math.sin(f / 3) * 8} 68 0`} stroke={INK} strokeWidth={6} fill="#7F1D1D" strokeLinejoin="round" />
          </g>
        ) : null}
      </g>
    </svg>
  );
};
