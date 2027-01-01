import React from "react";
import { AbsoluteFill, interpolate, random, Img, staticFile } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, clamp, pop, Seg } from "../ep04/lib";
import { Mascot, Expr, Act } from "../ep04/Mascot";
import { Person, JALI, LU, PERAWAT, PersonStyle, Eyes, Mouth } from "../ep04/People";
import { ENGKONG } from "../s25/Kebun";
import timeline from "./timeline.json";
import { Shadow, Caustics, Refract, Reflect, Fog } from "./fx";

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
      <AbsoluteFill style={{ filter: "drop-shadow(0 0 2px rgba(255,106,61,0.45)) drop-shadow(8px 14px 12px rgba(25,12,4,0.3))" }}>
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
    <div style={{ position: "absolute", inset: 0, translate: `${sx}px ${bob}px`, scale: String(s), transformOrigin: `${x}px ${y}px`, filter: "drop-shadow(0 0 2px rgba(255,106,61,0.45)) drop-shadow(8px 14px 12px rgba(25,12,4,0.3))" }}>
      <Person p={STY[who]} x={x} y={y} h={h} eyes={eyes} mouth={m > 0 ? "open" : mouth} talking={m > 0} armL={armL + Math.sin(f / 6) * 5} armR={armR + (m ? Math.sin(f / 4) * 12 : 0)} holdR={holdR} holdL={holdL} flip={flip} sitting={sitting} belly={belly} blush={blush} />
    </div>
    </>
  );
};

/* ============ PROPS ============ */

/* ============ ASET GAMBAR (latar & properti) ============ */
export const A = (n: string) => staticFile(`seblak/aset/${n}`);
/** properti PNG: muncul pop, bayangan kontak, sedikit napas */
export const Prop: React.FC<{ n: string; x: number; y: number; w: number; at?: number; rot?: number; flip?: boolean; shadow?: boolean; bob?: number; z?: number }> = ({ n, x, y, w, at = 0, rot = 0, flip, shadow = true, bob = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = pop(f, at, 10);
  return (
    <>
      {shadow ? <Shadow x={x} y={y} w={w * 0.9} /> : null}
      <Img src={A(n)} style={{ position: "absolute", left: x - w / 2, bottom: 1080 - y + Math.sin(f / 9) * bob, width: w, scale: `${flip ? -k : k} ${k}`, rotate: `${rot}deg`, transformOrigin: "50% 100%", filter: "drop-shadow(6px 12px 10px rgba(25,12,4,0.3))" }} />
    </>
  );
};
/** plane latar: foto ilustrasi soft-focus + pan pelan */
export const Bg: React.FC<{ n: string; blur?: number; children?: React.ReactNode }> = ({ n, blur = 2, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: "1.06", translate: `${Math.sin(f / 90) * 14 - Math.min(f, 900) * 0.04}px ${Math.cos(f / 120) * 4}px` }}>
        <Img src={A(blur ? n.replace(".jpg", "-soft.jpg") : n)} style={{ width: 1920, height: 1080 }} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Mangkok seblak (ilustrasi). lvl ditampilin di label; sehat = versi sayur */
export const Mangkok: React.FC<{ x: number; y: number; s?: number; lvl?: number; sehat?: boolean; at?: number; steam?: boolean }> = ({ x, y, s = 1, lvl = 3, sehat, at = 0, steam = true }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = pop(f, at, 10);
  const w = 360 * s;
  const bottom = y + 90 * s;
  return (
    <>
      <Shadow x={x} y={bottom} w={w * 0.85} />
      {steam ? <div style={{ position: "absolute", left: x - w / 2, top: bottom - w * 1.25, width: w, height: w * 0.6, filter: "url(#fx-heat)" }}>{[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: w * (0.3 + i * 0.18), top: w * 0.4 - ((f * 1.4 + i * 30) % 90) * s, width: 30 * s, height: 70 * s, borderRadius: 30, background: "rgba(255,255,255,0.5)", filter: `blur(${8 * s}px)`, opacity: 1 - ((f * 1.4 + i * 30) % 90) / 90 }} />
      ))}</div> : null}
      <Img src={A(sehat ? "mangkok-sehat.png" : "seblak.png")} style={{ position: "absolute", left: x - w / 2, bottom: 1080 - bottom, width: w, scale: String(k), transformOrigin: "50% 100%", filter: "url(#fx-gloss) drop-shadow(6px 12px 10px rgba(25,12,4,0.3))" }} />
      {k > 0.9 ? <div style={{ position: "absolute", left: x - 90 * s, top: bottom + 6 * s, width: 180 * s, textAlign: "center", background: sehat ? "#16A34A" : "#DC2626", color: "#fff", border: `${4 * s}px solid ${C.ink}`, borderRadius: 14 * s, fontFamily: DISPLAY, fontSize: 30 * s, lineHeight: 1.3 }}>{sehat ? "LEVEL 1 + SAYUR" : `LEVEL ${lvl}`}</div> : null}
    </>
  );
};

/** Tumpukan kerupuk Bang Jali (di depan gerobak; latar gerobak ada di Jalan warung) */
export const Gerobak: React.FC<{ x?: number; y?: number; s?: number; tumpuk?: number }> = ({ tumpuk = 0 }) => {
  const f = useCurrentFrame();
  const n = Math.min(10, Math.ceil(tumpuk / 2));
  const pos = [[820, 1040], [960, 1040], [1100, 1040], [890, 930], [1030, 930], [960, 820], [1240, 1040], [1170, 930], [1100, 820], [1030, 710]];
  return (
    <>
      {pos.slice(0, n).map(([px, py], i) => (
        <Img key={i} src={A("kerupuk-1.png")} style={{ position: "absolute", left: px - 80, bottom: 1080 - py + Math.abs(Math.sin(f / 10 + i)) * 2, width: 160, rotate: `${(i % 3 - 1) * 7}deg`, filter: "drop-shadow(5px 10px 8px rgba(25,12,4,0.35))" }} />
      ))}
    </>
  );
};

/** Kamar mandi (ilustrasi) + kuah di bak & ember, keran, kaustik, pantulan lantai basah */
export const WC: React.FC<{ kuah?: boolean; keranOn?: number; dark?: number; children?: React.ReactNode }> = ({ kuah = true, keranOn = -1, dark = 0, children }) => {
  const f = useCurrentFrame();
  const on = keranOn >= 0 && f >= keranOn;
  return (
    <AbsoluteFill>
      <Bg n="bg-wc.jpg" blur={1.5}>
        <Refract x={1200} y={576} w={400} h={70} r={4} tint={kuah ? "rgba(150,20,20,0.35)" : "rgba(56,189,248,0.12)"}><Img src={A("bg-wc.jpg")} style={{ width: 1920, height: 1080 }} /></Refract>
        {kuah ? (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <defs><linearGradient id="kuahG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0461F" /><stop offset="1" stopColor="#9F1414" /></linearGradient></defs>
            <polygon points="1192,580 1606,574 1606,651 1200,589" fill="url(#kuahG)" opacity={0.92} />
            {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={1280 + i * 55 + Math.sin(f / 20 + i) * 6} cy={584 + (i % 3) * 5 + i * 5} rx={12} ry={4} fill="#FBBF24" opacity={0.75} />)}
          </svg>
        ) : null}
        <Caustics x={1200} y={576} w={400} h={70} opacity={kuah ? 0.18 : 0.55} />
        <Caustics x={760} y={880} w={900} h={200} opacity={0.28} />
        {/* ember: hijau di gambar → ganti ember kuah kalau mode kuah */}
        {kuah ? <Img src={A("ember-kuah.png")} style={{ position: "absolute", left: 1074, top: 700, width: 346 }} /> : null}
        {on ? <div style={{ position: "absolute", left: 1561, top: 498, width: 18 + Math.sin(f) * 3, height: 110, background: "linear-gradient(180deg,rgba(186,230,253,0.95),rgba(56,189,248,0.8))", borderRadius: 10 }} /> : null}
      </Bg>
      {kuah ? <Fog color="255,140,120" n={4} y={480} beams={false} o={0.6} seed="wcfog" /> : <Fog color="255,245,225" n={3} y={500} beams o={0.45} seed="wcfog2" />}
      {children ? <Reflect floor={900} o={0.26}>{children}</Reflect> : null}
      {children}
      {dark ? <AbsoluteFill style={{ background: `rgba(0,0,0,${dark})` }} /> : null}
    </AbsoluteFill>
  );
};

/** Gayung (ilustrasi) */
export const Gayung: React.FC<{ x: number; y: number; s?: number; rot?: number; isi?: string }> = ({ x, y, s = 1, rot = 0 }) => (
  <Img src={A("gayung-biru.png")} style={{ position: "absolute", left: x - 110 * s, top: y - 90 * s, width: 230 * s, rotate: `${rot}deg`, filter: "drop-shadow(6px 12px 10px rgba(25,12,4,0.3))" }} />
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
    <>
      {Array.from({ length: Math.max(0, n) }, (_, i) => (
        <Img key={i} src={A("garam.png")} style={{ position: "absolute", left: x + (i % 4) * 230 - 40, top: y + Math.floor(i / 4) * 170, width: 200, scale: String(pop(f, at + i * 5, 8)), filter: "drop-shadow(5px 10px 8px rgba(25,12,4,0.3))" }} />
      ))}
    </>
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

/** Set latar buat adegan fakta: ruangan asli di-blur berat (depth-of-field) + tint warna bab + bokeh & sapuan cahaya.
 *  Ganti gradasi polos biar tetap kerasa "di suatu tempat". */
const SETS = ["bg-puskesmas", "bg-gang", "bg-wc", "bg-gerobak", "bg-gang-malam"];
export const SetBg: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const f = useCurrentFrame();
  let h = 0; for (const ch of a + b) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const lum = parseInt(b.slice(1, 3), 16) + parseInt(b.slice(3, 5), 16) + parseInt(b.slice(5, 7), 16);
  const n = lum < 120 ? "bg-gang-malam" : SETS[h % 4];
  const sweep = ((f * 3) % 2600) - 700;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: b }}>
      <AbsoluteFill style={{ scale: "1.12", translate: `${Math.sin(f / 80) * 18}px ${Math.cos(f / 110) * 6}px` }}>
        <Img src={A(n + "-blur.jpg")} style={{ width: 1920, height: 1080 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 38% 40%, ${a}cc, ${b}e6 78%)`, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 38% 40%, ${a}66, transparent 60%)` }} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = ((i * 397) % 1920) + Math.sin(f / 60 + i) * 30, y = ((i * 251) % 1000) + Math.cos(f / 70 + i) * 20, r = 40 + ((i * 53) % 90);
        return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,255,255,${0.16 + (i % 3) * 0.05}), transparent 70%)` }} />;
      })}
      <div style={{ position: "absolute", left: sweep, top: -200, width: 260, height: 1500, rotate: "18deg", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent)" }} />
    </AbsoluteFill>
  );
};
