import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, clamp, pop, Seg } from "../ep04/lib";
import { Mascot, Expr, Act } from "../ep04/Mascot";
import { Person, JALI, LU, PERAWAT, PersonStyle, Eyes, Mouth } from "../ep04/People";
import { ENGKONG } from "../s25/Kebun";
import timeline from "./timeline.json";
import { Shadow, Caustics, Refract, Reflect, Fog, Noise } from "./fx";

export const TLS = timeline as unknown as { fps: number; total: number; frames: number; segments: (Seg & { who?: string; label?: string; sub?: string; color?: string })[]; mouth: number[]; mouthJ: number[]; mouthK: number[]; mouthD: number[] };
export type SP = { seg: Seg; g: number };

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame (relatif seg) kata t pertama setelah frame `after` */
export const useW = (seg: Seg) => (t: string, after = 0, fb?: number) => {
  for (const w of seg.words ?? []) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return fb ?? after;
};

/** Narator tahu */
export const PN: React.FC<{ g: number; expr?: Expr | ((f: number) => Expr); at?: number; x?: number; y?: number; size?: number; flip?: boolean; acts?: [Act, number][]; talk?: boolean }> = ({ g, expr = "normal", at = 0, x = 1730, y = 1090, size = 380, flip, acts, talk = true }) => {
  const f = useCurrentFrame();
  const e = typeof expr === "function" ? expr(f) : expr;
  return (
    <>
      {f >= at ? <Shadow x={x} y={Math.min(1075, y - size * 0.02)} w={size * 0.75} /> : null}
      <AbsoluteFill style={{ filter: "url(#fx-sss) drop-shadow(8px 14px 12px rgba(25,12,4,0.3))" }}>
        <Mascot gStart={g} x={x} y={y} size={size} expr={e} enterAt={at} flip={flip} acts={acts} mouthArr={TLS.mouth} talk={talk} />
      </AbsoluteFill>
    </>
  );
};

const DOKTER: PersonStyle = { ...PERAWAT, hair: "short", hairColor: "#1F1F1F", shirt: "#FFFFFF", shirtShade: "#DDE6EA", glasses: true, collar: "#7DD3FC" };
const STY = { jali: JALI, engkong: ENGKONG, dokter: DOKTER, lu: LU } as const;
const TRK: Record<string, keyof typeof TLS> = { jali: "mouthJ", engkong: "mouthK", dokter: "mouthD" };

/** Tokoh manusia. Mulut ngikut track suaranya (lu = bisu). */
export const Orang: React.FC<{ who: keyof typeof STY; g: number; x: number; y: number; h?: number; eyes?: Eyes; mouth?: Mouth; armL?: number; armR?: number; holdR?: React.ReactNode; holdL?: React.ReactNode; flip?: boolean; at?: number; shake?: number; sitting?: boolean; belly?: number; blush?: boolean }> = ({ who, g, x, y, h = 560, eyes = "open", mouth = "smile", armL = 12, armR = -12, holdR, holdL, flip, at = 0, shake = 0, sitting, belly, blush }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const arr = TRK[who] ? (TLS[TRK[who]] as number[]) : null;
  const m = arr ? arr[g + f] ?? 0 : 0;
  const bob = Math.sin(f / 8) * 4;
  const sx = shake ? Math.sin(f * 2.3) * shake : 0;
  const s = pop(f, at, 10);
  return (
    <>
    {!sitting ? <Shadow x={x} y={y} w={h * 0.5} /> : null}
    <div style={{ position: "absolute", inset: 0, translate: `${sx}px ${bob}px`, scale: String(s), transformOrigin: `${x}px ${y}px`, filter: "url(#fx-sss) drop-shadow(8px 14px 12px rgba(25,12,4,0.28))" }}>
      <Person p={STY[who]} x={x} y={y} h={h} eyes={eyes} mouth={m > 0 ? "open" : mouth} talking={m > 0} armL={armL + Math.sin(f / 6) * 5} armR={armR + (m ? Math.sin(f / 4) * 12 : 0)} holdR={holdR} holdL={holdL} flip={flip} sitting={sitting} belly={belly} blush={blush} />
    </div>
    </>
  );
};

/* ============ PROPS ============ */

/** Mangkok seblak. lvl = jumlah cabe; sehat = versi sayur */
export const Mangkok: React.FC<{ x: number; y: number; s?: number; lvl?: number; sehat?: boolean; at?: number; steam?: boolean }> = ({ x, y, s = 1, lvl = 3, sehat, at = 0, steam = true }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = pop(f, at, 10);
  return (
    <div style={{ position: "absolute", left: x - 180 * s, top: y - 170 * s, width: 360 * s, height: 260 * s, scale: String(k) }}>
      <Shadow x={180 * s} y={258 * s} w={380 * s} />
      {steam ? <div style={{ position: "absolute", inset: 0, filter: "url(#fx-heat)" }}>{[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: (90 + i * 80) * s, top: (-10 - ((f * 1.4 + i * 30) % 90)) * s, width: 30 * s, height: 70 * s, borderRadius: 30, background: "rgba(255,255,255,0.55)", filter: `blur(${8 * s}px)`, opacity: 1 - ((f * 1.4 + i * 30) % 90) / 90 }} />
      ))}</div> : null}
      <svg viewBox="0 0 360 260" width={360 * s} height={260 * s} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "url(#fx-gloss)" }}>
        <ellipse cx={180} cy={90} rx={170} ry={44} fill={sehat ? "#F59E0B" : "#C2410C"} stroke={C.ink} strokeWidth={8} />
        <ellipse cx={180} cy={88} rx={150} ry={34} fill={sehat ? "#FBBF24" : "#DC2626"} />
        {/* isi */}
        {(sehat ? ["#FDE68A", "#22C55E", "#F97316", "#FFF7ED", "#16A34A"] : ["#FDE68A", "#FEF3C7", "#F87171", "#FDE68A", "#FCD34D"]).map((col, i) => (
          <ellipse key={i} cx={95 + i * 42} cy={78 + (i % 2) * 14} rx={sehat && i === 3 ? 26 : 20} ry={10} fill={col} stroke={C.ink} strokeWidth={3} rotate={i * 20} />
        ))}
        {Array.from({ length: Math.min(10, lvl) }, (_, i) => (
          <path key={i} d={`M ${110 + i * 16} ${70 + (i % 3) * 8} q 8 -14 14 0 q -6 10 -14 0`} fill="#B91C1C" stroke={C.ink} strokeWidth={2} />
        ))}
        <path d="M 10 92 Q 30 250 180 252 Q 330 250 350 92" fill="#F8FAFC" stroke={C.ink} strokeWidth={8} />
        <path d="M 40 140 Q 180 175 320 140" fill="none" stroke="#E11D48" strokeWidth={10} strokeDasharray="20 14" />
        <text x={180} y={215} textAnchor="middle" fontFamily={DISPLAY} fontSize={40} fill={C.ink}>{sehat ? "LEVEL 1 + SAYUR" : `LEVEL ${lvl}`}</text>
      </svg>
    </div>
  );
};

/** Gerobak seblak Bang Jali */
export const Gerobak: React.FC<{ x: number; y: number; s?: number; tumpuk?: number }> = ({ x, y, s = 1, tumpuk = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x - 300 * s, top: y - 520 * s, width: 600 * s, height: 560 * s }}>
      <Shadow x={300 * s} y={548 * s} w={640 * s} o={0.45} />
      <svg viewBox="0 0 600 560" width={600 * s} height={560 * s} style={{ overflow: "visible", filter: "url(#fx-rough)" }}>
        <rect x={20} y={40} width={560} height={90} rx={14} fill="#DC2626" stroke={C.ink} strokeWidth={8} />
        <text x={300} y={110} textAnchor="middle" fontFamily={DISPLAY} fontSize={66} fill="#FFF7ED" stroke={C.ink} strokeWidth={3}>SEBLAK BANG JALI</text>
        <rect x={50} y={130} width={14} height={180} fill="#78350F" /><rect x={536} y={130} width={14} height={180} fill="#78350F" />
        <rect x={20} y={300} width={560} height={170} rx={14} fill="#FDE68A" stroke={C.ink} strokeWidth={8} />
        <rect x={50} y={330} width={500} height={60} rx={10} fill="rgba(255,255,255,0.7)" stroke={C.ink} strokeWidth={5} />
        {["#FDE68A", "#FCA5A5", "#FEF3C7", "#F87171", "#FDBA74"].map((c, i) => <circle key={i} cx={100 + i * 100} cy={360} r={22} fill={c} stroke={C.ink} strokeWidth={4} />)}
        <circle cx={130} cy={500} r={46} fill="#374151" stroke={C.ink} strokeWidth={8} />
        <circle cx={470} cy={500} r={46} fill="#374151" stroke={C.ink} strokeWidth={8} />
        <circle cx={130} cy={500} r={14} fill="#9CA3AF" /><circle cx={470} cy={500} r={14} fill="#9CA3AF" />
        {/* panci */}
        <rect x={380} y={230} width={140} height={74} rx={10} fill="#94A3B8" stroke={C.ink} strokeWidth={6} />
        <ellipse cx={450} cy={230} rx={72} ry={14} fill="#DC2626" stroke={C.ink} strokeWidth={5} />
      </svg>
      {/* tumpukan kerupuk */}
      {Array.from({ length: tumpuk }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (60 + (i % 6) * 80) * s, top: (230 - Math.floor(i / 6) * 46) * s - Math.abs(Math.sin(f / 10 + i)) * 2, width: 76 * s, height: 44 * s, background: "#FDE68A", border: `${4 * s}px solid ${C.ink}`, borderRadius: 8 * s, fontFamily: DISPLAY, fontSize: 18 * s, textAlign: "center", lineHeight: `${38 * s}px`, color: C.ink }}>KRPK</div>
      ))}
    </div>
  );
};

/** Kamar mandi kampung: keramik, ember, gayung, keran */
export const WC: React.FC<{ kuah?: boolean; keranOn?: number; dark?: number; children?: React.ReactNode }> = ({ kuah = true, keranOn = -1, dark = 0, children }) => {
  const f = useCurrentFrame();
  const on = keranOn >= 0 && f >= keranOn;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#CFE9EE" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "url(#fx-normal)" }}>
        {Array.from({ length: 13 }, (_, i) => Array.from({ length: 8 }, (_, j) => <rect key={`${i}-${j}`} x={i * 150} y={j * 150 - 60} width={146} height={146} fill={(i + j) % 2 ? "#E0F2F1" : "#B2DFDB"} />))}
      </svg>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "url(#fx-gloss)" }}>
        <rect x={0} y={880} width={1920} height={200} fill="#64748B" />
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 122} y={880} width={118} height={200} fill={i % 2 ? "#6B7A8F" : "#5B6B80"} />)}
        {/* bak */}
        <rect x={1180} y={560} width={560} height={330} rx={16} fill="#38BDF8" stroke={C.ink} strokeWidth={10} />
        <rect x={1200} y={580} width={520} height={60} rx={8} fill={kuah ? "#7F1D1D" : "#0EA5E9"} opacity={0.6} />
        {/* keran */}
        <g transform="translate(1460,330)">
          <rect x={-16} y={0} width={32} height={120} fill="#9CA3AF" stroke={C.ink} strokeWidth={6} />
          <rect x={-16} y={100} width={130} height={32} rx={8} fill="#9CA3AF" stroke={C.ink} strokeWidth={6} />
          <rect x={-46} y={14} width={92} height={22} rx={8} fill="#EF4444" stroke={C.ink} strokeWidth={5} transform={`rotate(${on ? 90 : 0} 0 25)`} />
        </g>
      </svg>
      <Refract x={1200} y={600} w={520} h={270} tint={kuah ? "rgba(127,29,29,0.55)" : "rgba(14,165,233,0.35)"}>
        <svg width={1920} height={1080}>{Array.from({ length: 13 }, (_, i) => Array.from({ length: 8 }, (_, j) => <rect key={`${i}-${j}`} x={i * 150} y={j * 150 - 60} width={146} height={146} fill={(i + j) % 2 ? "#E0F2F1" : "#B2DFDB"} />))}</svg>
      </Refract>
      <Caustics x={1200} y={600} w={520} h={270} opacity={kuah ? 0.25 : 0.6} r={10} />
      <Caustics x={1100} y={880} w={760} h={200} opacity={0.35} />
      <Noise id="wcfloor" freq={0.9} opacity={0.12} style={{ top: 880, height: 200 }} />
      {on ? <div style={{ position: "absolute", left: 1556, top: 462, width: 26 + Math.sin(f) * 3, height: 300, background: "linear-gradient(180deg,#BAE6FD,#38BDF8)", borderRadius: 12, opacity: 0.9 }} /> : null}
      {/* ember kuah */}
      <Shadow x={450} y={962} w={320} o={0.45} />
      <svg viewBox="0 0 300 330" width={300} height={330} style={{ position: "absolute", left: 300, top: 640, overflow: "visible", filter: "url(#fx-gloss)" }}>
        <path d="M 40 60 Q 150 -40 260 60" fill="none" stroke="#888" strokeWidth={10} />
        <path d="M 20 60 L 280 60 L 250 320 L 50 320 Z" fill="#2E86DE" stroke={C.ink} strokeWidth={8} />
        <ellipse cx={150} cy={62} rx={128} ry={18} fill={kuah ? "#DC2626" : "#7DD3FC"} stroke={C.ink} strokeWidth={6} />
        {kuah ? [0, 1, 2, 3].map((i) => <circle key={i} cx={90 + i * 40} cy={60 + (i % 2) * 6} r={8} fill="#FBBF24" opacity={0.8} />) : null}
      </svg>
      {kuah ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 380 + i * 60, top: 600 - ((f * 1.5 + i * 25) % 80), width: 26, height: 60, borderRadius: 26, background: "rgba(255,120,120,0.45)", filter: "blur(8px)" }} />) : null}
      {kuah ? <Fog color="255,140,120" n={4} y={480} beams={false} o={0.7} seed="wcfog" /> : <Fog color="225,245,255" n={3} y={500} beams={false} o={0.5} seed="wcfog2" />}
      {children ? <Reflect floor={885} o={0.28}>{children}</Reflect> : null}
      {children}
      {dark ? <AbsoluteFill style={{ background: `rgba(0,0,0,${dark})` }} /> : null}
    </AbsoluteFill>
  );
};

/** Gayung */
export const Gayung: React.FC<{ x: number; y: number; s?: number; rot?: number; isi?: string }> = ({ x, y, s = 1, rot = 0, isi = "#DC2626" }) => (
  <svg viewBox="0 0 260 140" width={260 * s} height={140 * s} style={{ position: "absolute", left: x - 90 * s, top: y - 60 * s, rotate: `${rot}deg`, overflow: "visible" }}>
    <rect x={150} y={52} width={110} height={24} rx={10} fill="#22C55E" stroke={C.ink} strokeWidth={6} />
    <path d="M 10 30 L 170 30 L 150 130 L 30 130 Z" fill="#22C55E" stroke={C.ink} strokeWidth={7} />
    <ellipse cx={90} cy={32} rx={78} ry={12} fill={isi} stroke={C.ink} strokeWidth={5} />
  </svg>
);

/** Api kartun (buat "kebakaran") */
export const Api: React.FC<{ x: number; y: number; s?: number; at?: number; n?: number }> = ({ x, y, s = 1, at = 0, n = 5 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, scale: String(k * s), transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: -n * 45 - 80, top: -300, width: n * 90 + 160, height: 340, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 80%, rgba(255,180,60,0.75), rgba(255,90,20,0.25) 45%, rgba(255,60,0,0) 70%)", filter: "blur(24px)", mixBlendMode: "screen" }} />
      {Array.from({ length: n }, (_, i) => {
        const h = 150 + Math.sin(f / 3 + i * 2) * 40 + random(`a${i}`) * 60;
        return <div key={i} style={{ position: "absolute", left: (i - n / 2) * 60 - 40, top: -h, width: 90, height: h, borderRadius: "50% 50% 40% 40% / 70% 70% 30% 30%", background: "radial-gradient(circle at 50% 80%, #FEF08A, #F97316 55%, #DC2626)", border: `5px solid ${C.ink}`, rotate: `${Math.sin(f / 4 + i) * 8}deg` }} />;
      })}
    </div>
  );
};

/** Kucing kartun */
export const Kucing: React.FC<{ x: number; y: number; s?: number; at?: number; col?: string; flip?: boolean }> = ({ x, y, s = 1, at = 0, col = "#F59E0B", flip }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const walk = Math.sin(f / 3) * 6;
  return (
    <svg viewBox="0 0 220 180" width={220 * s} height={180 * s} style={{ position: "absolute", left: x - 110 * s, top: y - 180 * s, scale: `${flip ? -1 : 1} 1`, overflow: "visible" }}>
      <path d={`M 190 90 Q 230 ${40 + walk} 205 20`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <path d={`M 190 90 Q 230 ${40 + walk} 205 20`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={130} cy={110} rx={70} ry={42} fill={col} stroke={C.ink} strokeWidth={6} />
      {[80, 110, 150, 180].map((lx, i) => <rect key={i} x={lx - 8} y={130 + (i % 2 ? walk : -walk) * 0.5} width={16} height={44} rx={8} fill={col} stroke={C.ink} strokeWidth={5} />)}
      <circle cx={62} cy={78} r={46} fill={col} stroke={C.ink} strokeWidth={6} />
      <path d="M 26 50 L 30 10 L 56 38 Z M 98 50 L 94 10 L 68 38 Z" fill={col} stroke={C.ink} strokeWidth={5} />
      <circle cx={46} cy={74} r={7} fill={C.ink} /><circle cx={78} cy={74} r={7} fill={C.ink} />
      <path d="M 54 92 Q 62 100 70 92" fill="none" stroke={C.ink} strokeWidth={4} />
    </svg>
  );
};

/** Kalender sobek */
export const Kalender: React.FC<{ x: number; y: number; hari: number; at?: number; s?: number }> = ({ x, y, hari, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 130 * s, top: y - 150 * s, width: 260 * s, scale: String(pop(f, at, 10)), rotate: "4deg" }}>
      <div style={{ background: "#DC2626", border: `${6 * s}px solid ${C.ink}`, borderBottom: "none", borderRadius: `${18 * s}px ${18 * s}px 0 0`, fontFamily: DISPLAY, fontSize: 44 * s, color: "#fff", textAlign: "center" }}>HARI KE</div>
      <div style={{ background: "#fff", border: `${6 * s}px solid ${C.ink}`, borderRadius: `0 0 ${18 * s}px ${18 * s}px`, fontFamily: DISPLAY, fontSize: 140 * s, color: C.ink, textAlign: "center", lineHeight: 1.1, boxShadow: `0 ${10 * s}px 0 ${C.ink}` }}>{hari}</div>
    </div>
  );
};

/** Diagram sensor TRPV1: capsaicin (kunci) nempel ke sensor (gembok) → sinyal api ke otak */
export const Sensor: React.FC<{ x: number; y: number; at: number; s?: number; label?: string }> = ({ x, y, at, s = 1, label = "SENSOR PANAS (TRPV1)" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 24], [0, 1], { ...clamp });
  const fire = f - at > 24;
  return (
    <div style={{ position: "absolute", left: x - 320 * s, top: y - 220 * s, width: 640 * s, height: 440 * s, scale: String(pop(f, at, 10)) }}>
      <svg viewBox="0 0 640 440" width={640 * s} height={440 * s} style={{ overflow: "visible" }}>
        <rect x={0} y={260} width={640} height={120} rx={20} fill="#FDA4AF" stroke={C.ink} strokeWidth={8} />
        <path d="M 260 260 L 260 170 Q 320 120 380 170 L 380 260 Z" fill={fire ? "#F97316" : "#FB7185"} stroke={C.ink} strokeWidth={8} />
        <circle cx={320} cy={210} r={26} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <g transform={`translate(${-120 + k * 440},${40 + k * 130})`}>
          <circle cx={0} cy={0} r={34} fill="#DC2626" stroke={C.ink} strokeWidth={6} />
          <text x={0} y={12} textAnchor="middle" fontFamily={DISPLAY} fontSize={34} fill="#fff">C</text>
        </g>
        {fire ? [0, 1, 2].map((i) => <path key={i} d={`M ${300 + i * 20} 120 L ${290 + i * 20} ${40 - ((f * 6 + i * 20) % 60)}`} stroke="#F97316" strokeWidth={10} strokeLinecap="round" />) : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 390 * s, textAlign: "center", fontFamily: DISPLAY, fontSize: 40 * s, color: "#fff", WebkitTextStroke: `${3 * s}px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <div style={{ position: "absolute", left: 0, top: -10 * s, fontFamily: FONT, fontWeight: 800, fontSize: 26 * s, color: "#fff", background: "#DC2626", padding: "2px 12px", borderRadius: 10, opacity: k }}>capsaicin (zat pedes)</div>
    </div>
  );
};

/** Usus + bakteri baik (n = jumlah) */
export const Usus: React.FC<{ x: number; y: number; n: number; s?: number; at?: number }> = ({ x, y, n, s = 1, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 300 * s, top: y - 220 * s, width: 600 * s, height: 440 * s, scale: String(pop(f, at, 10)) }}>
      <svg viewBox="0 0 600 440" width={600 * s} height={440 * s} style={{ overflow: "visible" }}>
        <path d="M 60 80 Q 300 0 540 80 Q 600 200 480 220 Q 300 240 140 220 Q 20 240 80 340 Q 300 440 540 360" fill="none" stroke={C.ink} strokeWidth={84} strokeLinecap="round" />
        <path d="M 60 80 Q 300 0 540 80 Q 600 200 480 220 Q 300 240 140 220 Q 20 240 80 340 Q 300 440 540 360" fill="none" stroke="#FDA4AF" strokeWidth={70} strokeLinecap="round" />
      </svg>
      {Array.from({ length: 24 }, (_, i) => {
        const t = i / 24;
        const px = [60, 300, 540, 480, 140, 80, 300, 540];
        const py = [80, 40, 80, 220, 220, 340, 400, 360];
        const seg = Math.min(6, Math.floor(t * 7)); const u = t * 7 - seg;
        const xx = px[seg] + (px[seg + 1] - px[seg]) * u; const yy = py[seg] + (py[seg + 1] - py[seg]) * u;
        const alive = i < n;
        return <div key={i} style={{ position: "absolute", left: (xx - 16) * s + Math.sin(f / 5 + i) * 4, top: (yy - 16) * s, width: 32 * s, height: 22 * s, borderRadius: 12 * s, background: alive ? "#22C55E" : "rgba(0,0,0,0.15)", border: alive ? `${3 * s}px solid ${C.ink}` : "none", transition: "none" }} />;
      })}
    </div>
  );
};

/** Garam */
export const Garam: React.FC<{ x: number; y: number; n: number; at?: number }> = ({ x, y, n, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 18 }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: 110, height: 70, scale: String(pop(f, at + i * 4, 10)), background: "#fff", border: `6px solid ${C.ink}`, borderRadius: "0 0 50px 50px", position: "relative" }}>
          <div style={{ position: "absolute", left: 10, right: 10, top: 6, height: 30, background: "#F1F5F9", borderRadius: 20 }} />
        </div>
      ))}
    </div>
  );
};

/* ============ IKON GAMBAR (pengganti emoji) ============ */
export type IkonK = "sumpit" | "keringat" | "uang" | "salaman" | "zzz" | "seru" | "tanya" | "cabai" | "bakteri" | "jamur" | "kesel" | "endus" | "buku" | "papan" | "pusing" | "kursi" | "napas";
const INK = "#1E1B2E";
export const Ikon: React.FC<{ k: IkonK; x: number; y: number; s?: number; at?: number; rot?: number; col?: string }> = ({ k, x, y, s = 1, at = 0, rot = 0, col }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const sc = pop(f, at, 9) * s;
  const W8 = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const body = (() => {
    switch (k) {
      case "sumpit": return <g {...W8}><rect x={-60} y={-8} width={150} height={14} rx={7} fill="#D6A15A" transform="rotate(-18)" /><rect x={-60} y={14} width={150} height={14} rx={7} fill="#C08440" transform="rotate(-8)" /><path d="M 60 -40 q 30 10 20 40" fill="none" stroke="#FDE68A" strokeWidth={14} /></g>;
      case "keringat": return <path d="M 0 -50 C 28 -10 34 10 34 22 A 34 34 0 1 1 -34 22 C -34 10 -28 -10 0 -50 Z" fill="#7DD3FC" {...W8} />;
      case "uang": return <g {...W8}>{[0, 1, 2].map((i) => <g key={i} transform={`rotate(${-14 + i * 14}) translate(${i * 10} ${-i * 6})`}><rect x={-80} y={-40} width={160} height={80} rx={10} fill={i === 2 ? "#4ADE80" : "#22C55E"} /><circle cx={0} cy={0} r={22} fill="#BBF7D0" /></g>)}<text x={0} y={12} textAnchor="middle" fontFamily={DISPLAY} fontSize={34} fill={INK} stroke="none" transform="rotate(14) translate(20 -12)">Rp</text></g>;
      case "salaman": return <g {...W8}><path d="M -120 10 L -40 -20 L 20 -10 L 60 20 L 20 40 L -60 40 Z" fill="#E7B48A" /><path d="M 120 10 L 40 -20 L -10 0 L 10 20 L 60 40 L 100 40 Z" fill="#B97A4E" /><rect x={-170} y={-10} width={60} height={60} rx={10} fill="#3D7DD8" /><rect x={110} y={-10} width={60} height={60} rx={10} fill="#F2F2F2" /></g>;
      case "zzz": return <g fontFamily={DISPLAY} fill="#E0E7FF" stroke={INK} strokeWidth={4} style={{ paintOrder: "stroke" }}><text x={-40} y={40} fontSize={70}>Z</text><text x={10} y={-10} fontSize={54}>Z</text><text x={46} y={-50} fontSize={40}>Z</text></g>;
      case "seru": return <g {...W8}><path d="M -18 -80 L 18 -80 L 10 30 L -10 30 Z" fill={col ?? "#EF4444"} /><circle cx={0} cy={62} r={18} fill={col ?? "#EF4444"} /></g>;
      case "tanya": return <g {...W8}><path d="M -40 -40 Q -40 -90 0 -90 Q 44 -90 44 -48 Q 44 -16 12 -2 L 12 26" fill="none" stroke={INK} strokeWidth={34} /><path d="M -40 -40 Q -40 -90 0 -90 Q 44 -90 44 -48 Q 44 -16 12 -2 L 12 26" fill="none" stroke={col ?? "#FACC15"} strokeWidth={20} /><circle cx={12} cy={62} r={18} fill={col ?? "#FACC15"} /></g>;
      case "cabai": return <g {...W8}><path d="M -70 -30 C -20 -50 60 -30 80 40 C 90 70 60 70 50 50 C 30 10 -20 -10 -70 -10 Z" fill="#DC2626" /><path d="M -70 -20 q -20 -10 -24 -36" fill="none" stroke="#16A34A" strokeWidth={14} /><path d="M -40 -30 q 30 -8 60 4" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={6} /></g>;
      case "bakteri": return <g {...W8}><rect x={-46} y={-22} width={92} height={44} rx={22} fill="#84CC16" />{[-30, -10, 10, 30].map((xx) => <path key={xx} d={`M ${xx} -22 q 4 -16 ${xx > 0 ? 10 : -10} -22`} fill="none" strokeWidth={4} />)}<circle cx={-14} cy={-2} r={5} fill={INK} /><circle cx={12} cy={-2} r={5} fill={INK} /><path d="M -8 10 q 6 6 12 0" fill="none" strokeWidth={4} /></g>;
      case "jamur": return <g {...W8}><path d="M -50 0 Q -50 -50 0 -50 Q 50 -50 50 0 Z" fill="#F472B6" /><rect x={-16} y={0} width={32} height={40} rx={8} fill="#FDF2F8" /><circle cx={-20} cy={-26} r={8} fill="#FDF2F8" strokeWidth={3} /><circle cx={16} cy={-34} r={6} fill="#FDF2F8" strokeWidth={3} /></g>;
      case "kesel": return <g {...W8}>{[-1, 1].map((d) => <path key={d} d={`M ${d * 30} 20 q ${d * 30} -30 ${d * 10} -60 q ${d * -18} -24 ${d * 14} -46`} fill="none" stroke="#F1F5F9" strokeWidth={22} />)}</g>;
      case "endus": return <g fill="none" {...W8} stroke="#A3E635" strokeWidth={10}>{[0, 1, 2].map((i) => <path key={i} d={`M ${-60 + i * 4} ${-30 + i * 30} q 40 ${-20 + ((f / 3 + i) % 2) * 10} 80 0 t 60 0`} opacity={0.9 - i * 0.2} />)}</g>;
      case "buku": return <g {...W8}><rect x={-60} y={-46} width={120} height={92} rx={8} fill="#FDE68A" /><line x1={-40} y1={-20} x2={40} y2={-20} strokeWidth={4} /><line x1={-40} y1={0} x2={40} y2={0} strokeWidth={4} /><line x1={-40} y1={20} x2={20} y2={20} strokeWidth={4} /><rect x={-60} y={-46} width={18} height={92} fill="#B45309" /></g>;
      case "papan": return <g {...W8}><rect x={-52} y={-66} width={104} height={132} rx={8} fill="#A16207" /><rect x={-40} y={-46} width={80} height={102} fill="#fff" strokeWidth={4} /><rect x={-20} y={-76} width={40} height={22} rx={6} fill="#9CA3AF" />{[-24, -4, 16, 36].map((yy) => <line key={yy} x1={-28} y1={yy} x2={28} y2={yy} strokeWidth={4} />)}</g>;
      case "pusing": return <g>{[0, 1, 2].map((i) => { const a = f / 8 + (i * Math.PI * 2) / 3; return <path key={i} transform={`translate(${Math.cos(a) * 70} ${Math.sin(a) * 22})`} d="M 0 -22 L 6 -6 L 22 -6 L 9 4 L 14 20 L 0 10 L -14 20 L -9 4 L -22 -6 L -6 -6 Z" fill="#FACC15" stroke={INK} strokeWidth={4} />; })}</g>;
      case "kursi": return <g {...W8}><rect x={-40} y={-60} width={14} height={120} fill="#B45309" /><rect x={-40} y={0} width={80} height={14} fill="#B45309" /><rect x={26} y={0} width={14} height={60} fill="#B45309" /><line x1={-70} y1={-70} x2={70} y2={70} stroke="#EF4444" strokeWidth={16} /><circle cx={0} cy={0} r={90} fill="none" stroke="#EF4444" strokeWidth={14} /></g>;
      case "napas": return <g fill="#F1F5F9" {...W8} strokeWidth={5}>{[0, 1, 2].map((i) => <circle key={i} cx={i * 40} cy={-i * 6} r={22 - i * 4 + ((f / 4) % 3)} />)}</g>;
    }
  })();
  return (
    <svg width={400} height={400} viewBox="-200 -200 400 400" style={{ position: "absolute", left: x - 200, top: y - 200, overflow: "visible", scale: String(sc), rotate: `${rot}deg`, filter: "drop-shadow(4px 8px 6px rgba(0,0,0,0.3))" }}>
      {body}
    </svg>
  );
};
