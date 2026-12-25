import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, clamp, pop } from "../ep04/lib";
import type { PersonStyle } from "../ep04/People";

const INK = "#2B1D14";
export const DOKTER: PersonStyle = { skin: "#E2AE84", skinShade: "#C48C62", hair: "short", hairColor: "#1F1A17", shirt: "#F8FAFC", shirtShade: "#D5DCE4", collar: "#2BC4B6", glasses: true };
export const PENELITI: PersonStyle = { skin: "#D7A47C", skinShade: "#B5825A", hair: "hijab", hairColor: "#3D7DD8", shirt: "#F8FAFC", shirtShade: "#D5DCE4", glasses: true };
export const EMAK: PersonStyle = { skin: "#D9A57E", skinShade: "#B9845D", hair: "hijab", hairColor: "#E86A92", shirt: "#7B4FA0", shirtShade: "#5E3A7E" };
export const ENCANG: PersonStyle = { skin: "#C98E63", skinShade: "#A8744E", hair: "peci", hairColor: "#141414", shirt: "#F2F2F2", shirtShade: "#CFCFCF", mustache: true, sarung: "#1E5631", belly: 0.4 };
export const ABANG: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#10B981", shirtShade: "#059669" };

/* ---------------- hospital ---------------- */
export const DeliveryRoom: React.FC<{ lamp?: number }> = ({ lamp = 1 }) => {
  const f = useCurrentFrame();
  const ecg = Array.from({ length: 40 }).map((_, i) => {
    const k = (i + Math.floor(f / 2)) % 20;
    const yy = k === 8 ? -40 : k === 9 ? 30 : k === 10 ? -10 : 0;
    return `${i * 7},${yy}`;
  });
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="drw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E4F6F1" />
            <stop offset="1" stopColor="#BFE3DA" />
          </linearGradient>
          <radialGradient id="drl" cx="50%" cy="0%" r="70%">
            <stop offset="0" stopColor="rgba(255,255,240,0.95)" />
            <stop offset="1" stopColor="rgba(255,255,240,0)" />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#drw)" />
        <rect y={640} width={1920} height={40} fill="#8FC9BC" />
        <rect y={680} width={1920} height={400} fill="#D8EEF2" />
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M ${i * 130 - 400} 1080 L ${960 + (i - 8) * 60} 680`} stroke="#B9D9E0" strokeWidth={4} />
        ))}
        {[760, 840, 940].map((yy, i) => <rect key={i} y={yy} width={1920} height={4} fill="#B9D9E0" />)}
        {/* window */}
        <rect x={1180} y={200} width={300} height={330} rx={14} fill="#9FD8F5" stroke="#7FB3BD" strokeWidth={12} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={1200 + i * 70} y={380 - (i % 2) * 60} width={56} height={150 + (i % 2) * 60} fill="#7EA6C4" />)}
        <path d="M 1330 200 L 1330 530 M 1180 365 L 1480 365" stroke="#7FB3BD" strokeWidth={10} />
        {/* monitor */}
        <rect x={560} y={300} width={250} height={180} rx={16} fill="#1F2937" stroke="#4B5563" strokeWidth={10} />
        <polyline points={ecg.join(" ")} transform="translate(580 400)" fill="none" stroke="#4ADE80" strokeWidth={5} />
        <text x={700} y={460} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#4ADE80" textAnchor="middle">♥ 140</text>
        <rect x={675} y={480} width={20} height={160} fill="#9CA3AF" />
        {/* sign */}
        <rect x={830} y={560} width={260} height={56} rx={12} fill="#2BC4B6" />
        <text x={960} y={600} fontFamily={FONT} fontWeight={900} fontSize={32} fill="#fff" textAnchor="middle">RUANG BAYI</text>
        {/* lamp */}
        <rect x={950} y={0} width={20} height={70} fill="#9CA3AF" />
        <ellipse cx={960} cy={95} rx={190} ry={44} fill="#E5E7EB" stroke="#6B7280" strokeWidth={10} />
        <ellipse cx={960} cy={108} rx={150} ry={22} fill={lamp > 0.5 ? "#FFFDE7" : "#D1D5DB"} />
        {lamp > 0 ? <path d="M 810 110 L 560 1080 L 1360 1080 L 1110 110 Z" fill="url(#drl)" opacity={0.55 * lamp} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** hospital bassinet; children = baby, drawn between tub back and translucent tub front. (x,y) floor. Baby floor point = y - 175*s */
export const Bassinet: React.FC<{ x: number; y: number; s?: number; name?: string; flag?: string; children?: React.ReactNode }> = ({ x, y, s = 1, name, flag, children }) => (
  <>
    <svg width={360 * s} height={280 * s} viewBox="0 0 360 280" style={{ position: "absolute", left: x - 180 * s, top: y - 280 * s, overflow: "visible" }}>
      <rect x={60} y={120} width={14} height={140} fill="#9CA3AF" />
      <rect x={286} y={120} width={14} height={140} fill="#9CA3AF" />
      <rect x={40} y={230} width={280} height={16} rx={8} fill="#6B7280" />
      <circle cx={60} cy={262} r={14} fill={INK} />
      <circle cx={300} cy={262} r={14} fill={INK} />
      <path d="M 20 0 L 340 0 L 320 120 L 40 120 Z" fill="#CDE9F6" stroke={INK} strokeWidth={6} />
      <ellipse cx={180} cy={4} rx={160} ry={14} fill="#A9D6EA" />
    </svg>
    {children}
    <svg width={360 * s} height={280 * s} viewBox="0 0 360 280" style={{ position: "absolute", left: x - 180 * s, top: y - 280 * s, overflow: "visible", pointerEvents: "none" }}>
      <path d="M 20 60 L 340 60 L 320 120 L 40 120 Z" fill="rgba(210,238,250,0.85)" stroke={INK} strokeWidth={6} />
      <path d="M 50 70 L 120 70" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      {name ? (
        <g>
          <rect x={110} y={74} width={140} height={38} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
          <text x={180} y={102} fontFamily={FONT} fontWeight={900} fontSize={24} textAnchor="middle" fill={INK}>{name}</text>
        </g>
      ) : null}
      {flag ? <text x={300} y={108} fontSize={34} textAnchor="middle">{flag}</text> : null}
    </svg>
  </>
);

/* ---------------- kitchen ---------------- */
export const Kitchen: React.FC<{ dark?: number }> = ({ dark = 0 }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#F3EBDD" />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={i * 64} y={0} width={2} height={640} fill="#DCCFB8" />)}
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={0} y={i * 64} width={1920} height={2} fill="#DCCFB8" />)}
      {/* upper cabinets */}
      <rect x={260} y={90} width={640} height={240} rx={10} fill="#B5713A" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <rect key={i} x={280 + i * 210} y={110} width={190} height={200} rx={8} fill="#C98A50" stroke="#8A5226" strokeWidth={4} />)}
      {/* window */}
      <rect x={950} y={150} width={340} height={330} rx={10} fill="#1E3A8A" stroke="#8A5226" strokeWidth={14} />
      <circle cx={1200} cy={240} r={36} fill="#F1F5F9" opacity={0.9} />
      <path d="M 1120 150 L 1120 480 M 950 315 L 1290 315" stroke="#8A5226" strokeWidth={10} />
      {/* counter */}
      <rect x={150} y={620} width={1200} height={40} fill="#E5E7EB" stroke={INK} strokeWidth={6} />
      <rect x={170} y={660} width={1160} height={300} fill="#A8622F" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={190 + i * 285} y={680} width={265} height={260} rx={8} fill="#BD7640" stroke="#8A5226" strokeWidth={4} />
          <rect x={300 + i * 285} y={700} width={45} height={12} rx={6} fill="#E5E7EB" />
        </g>
      ))}
      {/* stove + pan */}
      <rect x={330} y={600} width={300} height={24} rx={6} fill="#374151" />
      <ellipse cx={440} cy={590} rx={90} ry={20} fill="#1F2937" />
      <rect x={520} y={582} width={110} height={12} rx={6} fill="#1F2937" />
      {/* sink */}
      <rect x={950} y={606} width={260} height={18} rx={6} fill="#9CA3AF" />
      <path d="M 1080 606 L 1080 540 Q 1080 520 1110 520 L 1130 520" stroke="#9CA3AF" strokeWidth={14} fill="none" />
      {/* fridge */}
      <rect x={1380} y={180} width={300} height={770} rx={26} fill="#E2E8F0" stroke={INK} strokeWidth={7} />
      <path d="M 1380 440 L 1680 440" stroke={INK} strokeWidth={6} />
      <rect x={1410} y={300} width={16} height={100} rx={8} fill="#94A3B8" />
      <rect x={1410} y={480} width={16} height={160} rx={8} fill="#94A3B8" />
      <rect x={1500} y={240} width={70} height={50} fill="#FDE68A" transform="rotate(6 1535 265)" />
      <rect x={1395} y={950} width={270} height={22} fill="#111" />
      {/* light switch */}
      <rect x={120} y={430} width={50} height={80} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
      {/* floor */}
      <rect y={960} width={1920} height={120} fill="#D9C7A7" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={i * 120} y={960 + (i % 2) * 60} width={120} height={60} fill="#C2AD88" />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={`b${i}`} x={i * 120} y={1020 - (i % 2) * 60} width={120} height={60} fill="#E3D3B4" />
      ))}
    </svg>
    {dark > 0 ? <AbsoluteFill style={{ background: `rgba(15,20,50,${0.72 * dark})` }} /> : null}
  </AbsoluteFill>
);

/* ---------------- living room ---------------- */
export const LivingRoom: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#F4E3C3" />
      {Array.from({ length: 24 }).map((_, i) => <rect key={i} x={i * 80 + 30} y={0} width={18} height={880} fill="#ECD6AE" />)}
      <rect y={860} width={1920} height={24} fill="#A0703C" />
      <rect y={884} width={1920} height={196} fill="#B98B55" />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 170} y={884} width={4} height={196} fill="#9A6E3A" />)}
      {/* window */}
      <rect x={1340} y={170} width={330} height={400} rx={10} fill="#BFE6FA" stroke="#8A5226" strokeWidth={14} />
      <path d="M 1505 170 L 1505 570" stroke="#8A5226" strokeWidth={10} />
      <path d="M 1320 150 C 1360 300 1330 460 1360 620 L 1300 620 L 1300 150 Z" fill="#E86A92" />
      <path d="M 1690 150 C 1650 300 1680 460 1650 620 L 1710 620 L 1710 150 Z" fill="#E86A92" />
      {/* picture */}
      <rect x={300} y={240} width={260} height={190} rx={8} fill="#fff" stroke="#8A5226" strokeWidth={12} />
      <path d="M 320 410 L 400 320 L 460 380 L 500 340 L 540 410 Z" fill="#7CC46B" />
      <circle cx={500} cy={290} r={22} fill="#FFD23F" />
      {/* sofa */}
      <rect x={140} y={640} width={560} height={240} rx={40} fill="#3D7DD8" stroke={INK} strokeWidth={6} />
      <rect x={180} y={600} width={480} height={140} rx={30} fill="#5B93E3" stroke={INK} strokeWidth={6} />
      {/* lamp */}
      <rect x={760} y={380} width={10} height={490} fill="#6B7280" />
      <path d="M 700 380 L 830 380 L 800 290 L 730 290 Z" fill="#FDE68A" stroke={INK} strokeWidth={5} />
    </svg>
  </AbsoluteFill>
);

/** low wooden cabinet the tank sits on; (x,y) floor, top at y-h */
export const Cabinet: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 560, h = 260 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, background: "linear-gradient(#A8622F, #8A4E22)", border: `6px solid ${INK}`, borderRadius: 10 }}>
    <div style={{ position: "absolute", left: 20, right: w / 2 + 6, top: 30, bottom: 20, border: "5px solid #6E3C18", borderRadius: 8 }} />
    <div style={{ position: "absolute", right: 20, left: w / 2 + 6, top: 30, bottom: 20, border: "5px solid #6E3C18", borderRadius: 8 }} />
  </div>
);

/** wall calendar with a circled date */
export const Calendar: React.FC<{ x: number; y: number; s?: number; day: number; circle?: boolean; mark?: string; month?: string }> = ({ x, y, s = 1, day, circle = true, mark, month = "DESEMBER" }) => (
  <div style={{ position: "absolute", left: x - 130 * s, top: y - 160 * s, width: 260 * s, height: 320 * s, background: "#fff", border: `${6 * s}px solid ${INK}`, borderRadius: 14 * s, overflow: "hidden", boxShadow: "0 10px 18px rgba(0,0,0,0.25)" }}>
    <div style={{ background: C.red, color: "#fff", fontFamily: DISPLAY, fontSize: 40 * s, textAlign: "center", padding: `${4 * s}px 0` }}>{month}</div>
    <div style={{ fontFamily: DISPLAY, fontSize: 170 * s, lineHeight: 1.25, textAlign: "center", color: INK, position: "relative" }}>
      {day}
      {circle ? <div style={{ position: "absolute", left: "12%", right: "12%", top: "8%", bottom: "8%", border: `${9 * s}px solid #E11D48`, borderRadius: "50%", rotate: "-6deg" }} /> : null}
    </div>
    {mark ? <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 24 * s, textAlign: "center", color: "#E11D48", marginTop: -10 * s }}>{mark}</div> : null}
  </div>
);

/* ---------------- pet shop ---------------- */
export const PetShop: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#1E3A5F" />
      {[160, 430, 700].map((yy, r) =>
        Array.from({ length: 9 }).map((_, i) => (
          <g key={`${r}${i}`}>
            <rect x={60 + i * 210} y={yy} width={180} height={200} rx={8} fill={["#38BDF8", "#22D3EE", "#60A5FA"][(i + r) % 3]} opacity={0.8} />
            <ellipse cx={150 + i * 210} cy={yy + 100} rx={28} ry={16} fill={["#FB923C", "#F472B6", "#FACC15", "#A78BFA"][(i * 3 + r) % 4]} />
          </g>
        )),
      )}
      {[370, 640, 910].map((yy, i) => <rect key={i} y={yy} width={1920} height={20} fill="#0F172A" />)}
      <rect y={930} width={1920} height={150} fill="#334155" />
    </svg>
  </AbsoluteFill>
);

/* ---------------- lab ---------------- */
export const Lab: React.FC<{ board?: string }> = ({ board = "" }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#DCE8F5" />
      <rect y={880} width={1920} height={200} fill="#94A3B8" />
      <rect x={620} y={140} width={680} height={380} rx={14} fill="#1F3B2D" stroke="#8A5226" strokeWidth={16} />
      <text x={960} y={260} fontFamily={DISPLAY} fontSize={64} fill="#E5F4EA" textAnchor="middle">{board}</text>
      <path d="M 680 380 Q 760 300 840 380 T 1000 380 T 1160 380" stroke="#E5F4EA" strokeWidth={5} fill="none" opacity={0.6} />
      {/* shelves with flasks */}
      {[260, 1460].map((sx2, k) => (
        <g key={k}>
          <rect x={sx2} y={420} width={260} height={14} fill="#8A5226" />
          <rect x={sx2} y={600} width={260} height={14} fill="#8A5226" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M ${sx2 + 30 + i * 80} 340 L ${sx2 + 30 + i * 80} 370 L ${sx2 + 10 + i * 80} 418 L ${sx2 + 70 + i * 80} 418 L ${sx2 + 50 + i * 80} 370 L ${sx2 + 50 + i * 80} 340 Z`} fill={["#A7F3D0", "#FBCFE8", "#BFDBFE"][(i + k) % 3]} stroke={INK} strokeWidth={4} />
              <rect x={sx2 + 18 + i * 80} y={520} width={44} height={78} rx={8} fill={["#FDE68A", "#C4B5FD", "#FCA5A5"][(i + k) % 3]} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
      ))}
      <rect x={300} y={720} width={1320} height={30} fill="#E5E7EB" stroke={INK} strokeWidth={5} />
      <rect x={330} y={750} width={30} height={160} fill="#9CA3AF" />
      <rect x={1560} y={750} width={30} height={160} fill="#9CA3AF" />
    </svg>
  </AbsoluteFill>
);

/* ---------------- prehistoric ---------------- */
export const Prehistoric: React.FC<{ dino?: number }> = ({ dino = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="phs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FDBA74" />
            <stop offset="1" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#phs)" />
        <path d="M 1100 700 L 1330 260 L 1400 260 L 1640 700 Z" fill="#7C2D12" />
        <path d="M 1330 260 C 1300 180 1380 120 1360 40 C 1420 110 1440 190 1400 260 Z" fill="#9CA3AF" opacity={0.7} transform={`translate(0 ${-(f % 60) * 0.5})`} />
        <path d="M 1320 270 L 1300 360 L 1350 330 L 1360 420 L 1400 300 Z" fill="#F59E0B" />
        <rect y={760} width={1920} height={320} fill="#65A30D" />
        <path d="M 0 760 Q 480 700 960 760 T 1920 760 L 1920 800 L 0 800 Z" fill="#4D7C0F" />
        {[180, 520, 1500, 1760].map((fx, i) => (
          <g key={i} transform={`translate(${fx} 800) rotate(${Math.sin(f / 20 + i) * 3})`}>
            {[-50, -20, 10, 40].map((a, j) => <path key={j} d={`M 0 0 Q ${a * 2} -120 ${a * 3.4} -220`} stroke="#166534" strokeWidth={22} fill="none" strokeLinecap="round" />)}
          </g>
        ))}
        {/* silhouette dino walking in from left */}
        <g transform={`translate(${interpolate(dino, [0, 1], [500, 1250])} 800) scale(0.55)`} fill="#1C1917" opacity={0.6}>
          <ellipse cx={0} cy={-160} rx={170} ry={90} />
          <path d="M 120 -200 C 200 -330 260 -380 300 -400 C 330 -410 350 -390 330 -370 C 290 -340 230 -260 170 -170 Z" />
          <path d="M -160 -160 C -260 -150 -360 -110 -440 -40 C -330 -100 -240 -110 -150 -110 Z" />
          <rect x={-90} y={-90} width={46} height={90} rx={16} />
          <rect x={50} y={-90} width={46} height={90} rx={16} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- womb ---------------- */
export const Womb: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #FFB4C6 0%, #F472B6 45%, #9D174D 100%)" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={960} cy={720} r={300 + ((f * 3 + i * 120) % 360)} fill="none" stroke="#FFE4EC" strokeWidth={6} opacity={0.5 - ((f * 3 + i * 120) % 360) / 800} />
        ))}
        <circle cx={960} cy={760} r={300} fill="rgba(255,230,238,0.5)" stroke="#FFE4EC" strokeWidth={10} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- small props ---------------- */
export const Phone: React.FC<{ text?: string; color?: string; w?: number }> = ({ text = "📵", color = "#111827", w = 90 }) => (
  <div style={{ position: "absolute", left: -w / 2, top: -w * 1.7, width: w, height: w * 1.7, background: color, border: `5px solid ${INK}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: w * 0.5, fontFamily: DISPLAY, color: "#fff", textAlign: "center", lineHeight: 1 }}>
    <div style={{ position: "absolute", inset: 8, background: "#93C5FD", borderRadius: 8 }} />
    <span style={{ position: "relative" }}>{text}</span>
  </div>
);
/** handheld sign on a stick; draw inside an svg-free context (HTML) via foreign wrapper */
export const SignSvg: React.FC<{ text: string; w?: number; color?: string }> = ({ text, w = 220, color = "#FFF4DE" }) => (
  <g>
    <rect x={-6} y={-150} width={12} height={150} fill="#8A5226" />
    <rect x={-w / 2} y={-260} width={w} height={120} rx={10} fill={color} stroke={INK} strokeWidth={6} />
    <text x={0} y={-212} fontFamily={DISPLAY} fontSize={40} textAnchor="middle" fill={INK}>{text.split("|")[0]}</text>
    <text x={0} y={-166} fontFamily={DISPLAY} fontSize={40} textAnchor="middle" fill="#E11D48">{text.split("|")[1] ?? ""}</text>
  </g>
);
export const PhoneSvg: React.FC<{ text?: string; bad?: boolean }> = ({ text = "", bad }) => (
  <g>
    <rect x={-34} y={-120} width={68} height={120} rx={12} fill="#111827" stroke={INK} strokeWidth={5} />
    <rect x={-27} y={-112} width={54} height={100} rx={6} fill={bad ? "#FCA5A5" : "#93C5FD"} />
    <text x={0} y={-52} fontSize={34} textAnchor="middle">{text}</text>
  </g>
);
export const NoteSvg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g transform="rotate(-10)">
      <rect x={-40} y={-80} width={80} height={96} rx={6} fill="#FEF3C7" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-30} y={-66 + i * 20} width={i === 3 ? (f % 30) * 2 : 60} height={5} fill="#64748B" />)}
      <rect x={20} y={-110 + Math.sin(f / 2) * 4} width={10} height={70} rx={3} fill="#2563EB" transform="rotate(25)" />
    </g>
  );
};
export const ClipSvg: React.FC<{ title?: string }> = ({ title = "SEWA" }) => (
  <g transform="rotate(-8)">
    <rect x={-60} y={-150} width={120} height={150} rx={8} fill="#B5713A" stroke={INK} strokeWidth={5} />
    <rect x={-50} y={-134} width={100} height={124} fill="#fff" />
    <text x={0} y={-104} fontFamily={DISPLAY} fontSize={26} textAnchor="middle" fill={INK}>{title}</text>
    {[0, 1, 2].map((i) => <rect key={i} x={-40} y={-90 + i * 22} width={80} height={6} fill="#94A3B8" />)}
  </g>
);
export const FrameSvg: React.FC = () => (
  <g transform="rotate(6)">
    <rect x={-70} y={-150} width={140} height={120} rx={6} fill="#FDE68A" stroke={INK} strokeWidth={6} />
    <text x={0} y={-70} fontSize={56} textAnchor="middle">🪳🪳</text>
  </g>
);
export const SandalSvg: React.FC = () => (
  <g transform="rotate(-20)">
    <rect x={-40} y={-160} width={80} height={170} rx={36} fill="#2563EB" stroke={INK} strokeWidth={6} />
    <path d="M -34 -110 Q 0 -60 34 -110" stroke="#F8FAFC" strokeWidth={12} fill="none" />
  </g>
);
export const CupSvg: React.FC = () => (
  <g>
    <path d="M -26 -50 L 26 -50 L 20 0 L -20 0 Z" fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={-22} y={-44} width={44} height={14} fill="#B45309" />
  </g>
);

/** pitch contour chart (screen space) */
export const PitchChart: React.FC<{ at: number; x: number; y: number; dir: "up" | "down"; label: string; color?: string; w?: number }> = ({ at, x, y, dir, label, color = "#16A34A", w = 420 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 20], [0, 1], clamp);
  const pts = Array.from({ length: 30 }).map((_, i) => {
    const t = i / 29;
    const base = Math.sin(t * Math.PI) * 50;
    const tr = dir === "up" ? t * t * 150 : (1 - t) * (1 - t) * 150 - 30;
    return `${t * (w - 60) + 30},${220 - base - tr}`;
  });
  const n = Math.max(2, Math.round(p * 30));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: 280, background: "rgba(255,255,255,0.94)", border: `6px solid ${INK}`, borderRadius: 22, scale: String(pop(f, at, 9)) }}>
      <svg width={w - 12} height={230}>
        {[60, 120, 180].map((yy) => <path key={yy} d={`M 20 ${yy} L ${w - 30} ${yy}`} stroke="#E5E7EB" strokeWidth={3} />)}
        <polyline points={pts.slice(0, n).join(" ")} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        {p > 0.95 ? <text x={dir === "up" ? w - 70 : w - 70} y={dir === "up" ? 60 : 210} fontSize={56}>{dir === "up" ? "↗" : "↘"}</text> : null}
      </svg>
      <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontSize: 40, color: INK }}>{label}</div>
    </div>
  );
};

/** lever + food chute inside a tank (tank-local px) */
export const Lever: React.FC<{ x: number; y: number; down?: number }> = ({ x, y, down = 0 }) => (
  <svg width={160} height={200} viewBox="-80 -180 160 200" style={{ position: "absolute", left: x - 80, top: y - 180, overflow: "visible" }}>
    <rect x={-50} y={-6} width={100} height={22} rx={6} fill="#475569" stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${-25 + down * 45})`}>
      <rect x={-6} y={-130} width={12} height={130} rx={6} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-134} r={20} fill="#E11D48" stroke={INK} strokeWidth={5} />
    </g>
  </svg>
);
