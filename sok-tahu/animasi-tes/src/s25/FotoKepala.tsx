/* Badan kartun + kepala foto asli (bulat). Buat cerita "berandai-andai" — karakternya nggak ngomong. */
import React from "react";
import { Img, staticFile } from "remotion";
import { useCurrentFrame } from "../ep04/frame";

const INK = "#2B1D14";
export const FotoKepala: React.FC<{ src: string; x: number; y: number; h?: number; suit?: string; wave?: boolean; eat?: boolean; seed?: number; flip?: boolean }> = ({ src, x, y, h = 420, suit = "#1F2937", wave, eat, seed = 0, flip }) => {
  const f = useCurrentFrame();
  const s = h / 420;
  const bob = Math.sin(f / 9 + seed) * 4;
  const armR = wave ? -120 + Math.sin(f / 3 + seed) * 25 : eat ? -70 + Math.abs(Math.sin(f / 5 + seed)) * 40 : 10;
  return (
    <div style={{ position: "absolute", left: x - 150 * s, top: y - h + bob, width: 300 * s, height: h, transform: flip ? "scaleX(-1)" : undefined }}>
      <svg viewBox="0 0 300 420" width={300 * s} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <ellipse cx={150} cy={418} rx={95} ry={14} fill="rgba(0,0,0,0.25)" />
        {/* kaki */}
        <rect x={108} y={330} width={34} height={86} rx={12} fill="#111827" stroke={INK} strokeWidth={5} />
        <rect x={158} y={330} width={34} height={86} rx={12} fill="#111827" stroke={INK} strokeWidth={5} />
        {/* badan jas */}
        <path d="M 80 190 Q 150 165 220 190 L 232 345 Q 150 360 68 345 Z" fill={suit} stroke={INK} strokeWidth={6} />
        <path d="M 130 182 L 150 240 L 170 182 Z" fill="#F8FAFC" stroke={INK} strokeWidth={4} />
        <path d="M 146 200 L 154 200 L 158 250 L 150 262 L 142 250 Z" fill="#0F172A" />
        {/* tangan kiri */}
        <g transform="rotate(12 86 200)"><rect x={58} y={196} width={30} height={118} rx={14} fill={suit} stroke={INK} strokeWidth={5} /><circle cx={73} cy={320} r={16} fill="#F3CFAE" stroke={INK} strokeWidth={4} /></g>
        {/* tangan kanan */}
        <g transform={`rotate(${armR} 214 200)`}><rect x={212} y={196} width={30} height={118} rx={14} fill={suit} stroke={INK} strokeWidth={5} /><circle cx={227} cy={320} r={16} fill="#F3CFAE" stroke={INK} strokeWidth={4} />
          {eat ? <g><rect x={220} y={326} width={8} height={40} fill="#9CA3AF" /><circle cx={224} cy={330} r={10} fill="#3F2A1A" /></g> : null}
        </g>
      </svg>
      {/* kepala foto */}
      <div style={{ position: "absolute", left: 60 * s, top: -10 * s, width: 180 * s, height: 180 * s, borderRadius: "50%", border: `${6 * s}px solid #FFFFFF`, boxShadow: `0 0 0 ${4 * s}px ${INK}, 0 10px 20px rgba(0,0,0,0.35)`, overflow: "hidden", transform: `rotate(${Math.sin(f / 14 + seed) * 4}deg)${flip ? " scaleX(-1)" : ""}` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    </div>
  );
};
