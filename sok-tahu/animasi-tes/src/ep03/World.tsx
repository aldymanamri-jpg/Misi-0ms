import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, DISPLAY, FONT, clamp, pop } from "./lib";

const r = (s: string, a: number, b: number) => a + random(s) * (b - a);

/* ================= INDONESIA MAP (viewBox 1600x560) ================= */
export type Zone = "WIB" | "WITA" | "WIT";
export const ZCOL: Record<Zone, string> = { WIB: "#FF6B6B", WITA: "#FFD23F", WIT: "#3DDC97" };
const ISL: { d: string; z: Zone }[] = [
  { z: "WIB", d: "M60,70 L120,50 L230,150 L330,240 L392,318 L352,348 L262,302 L150,212 L80,132 Z" },
  { z: "WIB", d: "M400,382 L560,386 L700,398 L722,420 L560,416 L420,406 Z" },
  { z: "WIB", d: "M480,140 L560,60 L640,42 L640,292 L620,300 L540,282 L490,222 Z" },
  { z: "WITA", d: "M640,42 L660,40 L720,80 L732,160 L702,260 L640,292 Z" },
  { z: "WITA", d: "M800,140 L880,110 L900,130 L842,160 L832,198 L880,188 L902,210 L852,230 L862,300 L836,312 L815,242 L790,282 L778,240 L800,200 Z" },
  { z: "WITA", d: "M735,420 a14,9 0 1,0 28,0 a14,9 0 1,0 -28,0 M775,428 a22,9 0 1,0 44,0 a22,9 0 1,0 -44,0 M830,432 a30,10 0 1,0 60,0 a30,10 0 1,0 -60,0 M905,438 a36,11 0 1,0 72,0 a36,11 0 1,0 -72,0 M1010,452 a40,12 0 1,0 80,0 a40,12 0 1,0 -80,0" },
  { z: "WIT", d: "M985,170 a18,30 0 1,0 36,0 a18,30 0 1,0 -36,0 M1020,262 a30,12 0 1,0 60,0 a30,12 0 1,0 -60,0 M950,282 a22,10 0 1,0 44,0 a22,10 0 1,0 -44,0" },
  { z: "WIT", d: "M1120,190 L1200,168 L1300,200 L1400,230 L1522,250 L1542,420 L1442,402 L1382,342 L1300,302 L1200,290 L1150,250 L1110,232 Z" },
];
export const PLACES: Record<string, [number, number]> = { Sabang: [72, 62], Medan: [150, 140], Jakarta: [450, 392], Surabaya: [640, 405], Makassar: [820, 285], Papua: [1330, 280], Merauke: [1500, 410] };

export const IndoMap: React.FC<{ w?: number; x?: number; y?: number; zones?: number; light?: Partial<Record<Zone, number>>; pins?: string[]; pinAt?: number; land?: string }> = ({ w = 1600, x = 160, y = 260, zones = 0, light = {}, pins = [], pinAt = 0, land = "#7BC67B" }) => {
  const f = useCurrentFrame();
  const s = w / 1600;
  return (
    <svg viewBox="0 0 1600 560" width={w} height={560 * s} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <defs>
        <filter id="isl" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="10" stdDeviation="0" floodColor="rgba(0,0,0,0.25)" />
        </filter>
      </defs>
      <path d="M480,140 L560,60 L660,40 L720,80 L732,160 L702,260 L620,300 L540,282 L490,222 Z" fill={land} stroke="#1F3B2A" strokeWidth={5} strokeLinejoin="round" filter="url(#isl)" />
      {ISL.map((i, k) => {
        const lz = light[i.z] ?? 0;
        const col = zones > 0 ? interpolate(zones, [0, 1], [0, 1]) : 0;
        return (
          <path key={k} d={i.d} fill={col > 0.5 ? ZCOL[i.z] : land} stroke={k === 2 || k === 3 ? "none" : "#1F3B2A"} strokeWidth={5} strokeLinejoin="round" filter="url(#isl)" style={{ filter: lz > 0 ? `drop-shadow(0 0 ${20 * lz}px ${ZCOL[i.z]}) brightness(${1 + lz * 0.3})` : undefined }} />
        );
      })}
      {pins.map((p, i) => {
        const [px, py] = PLACES[p];
        const sc = pop(f, pinAt + i * 8, 10);
        return (
          <g key={p} transform={`translate(${px} ${py}) scale(${sc})`}>
            <path d="M0,0 C-18,-26 -22,-44 0,-56 C22,-44 18,-26 0,0 Z" fill={C.red} stroke="#fff" strokeWidth={4} />
            <circle cx={0} cy={-38} r={7} fill="#fff" />
            <text x={0} y={-66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" stroke={C.ink} strokeWidth={7} paintOrder="stroke">
              {p}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const SeaBg: React.FC<{ night?: boolean }> = ({ night }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: night ? "radial-gradient(circle at 50% 40%, #1C3A6B, #0A1630 80%)" : "radial-gradient(circle at 50% 40%, #4FB3E8, #1E6FB0 85%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.25 }}>
        {new Array(14).fill(0).map((_, i) => (
          <path key={i} d={`M ${-200 + ((f * 0.8 + i * 137) % 400)} ${60 + i * 78} q 40 -16 80 0 t 80 0 t 80 0`} stroke="#fff" strokeWidth={4} fill="none" transform={`translate(${(i * 311) % 1700} 0)`} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ================= GLOBE ================= */
export const Globe: React.FC<{ x: number; y: number; R: number; spin?: number; face?: boolean; glow?: string; shiftY?: number }> = ({ x, y, R, spin = 0.6, face = false, glow = "#7FD1FF", shiftY = 0 }) => {
  const f = useCurrentFrame();
  const off = ((f * spin) % (R * 4)) - R * 2;
  const blobs = [
    [0.1, 0.35, 0.5, 0.28],
    [0.45, 0.55, 0.32, 0.4],
    [0.9, 0.3, 0.6, 0.3],
    [1.3, 0.6, 0.35, 0.22],
    [1.7, 0.4, 0.4, 0.33],
    [0.7, 0.85, 0.3, 0.12],
  ];
  const id = `gl${Math.round(x)}${Math.round(y)}`;
  return (
    <svg width={R * 2 + 200} height={R * 2 + 200} style={{ position: "absolute", left: x - R - 100, top: y - R - 100 + shiftY, overflow: "visible" }}>
      <defs>
        <clipPath id={id}>
          <circle cx={R + 100} cy={R + 100} r={R} />
        </clipPath>
        <radialGradient id={`${id}s`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#5EC8FF" />
          <stop offset="100%" stopColor="#1557A8" />
        </radialGradient>
        <radialGradient id={`${id}h`} cx="70%" cy="70%" r="70%">
          <stop offset="40%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,10,40,0.55)" />
        </radialGradient>
      </defs>
      <circle cx={R + 100} cy={R + 100} r={R + 26} fill={glow} opacity={0.25} filter="blur(18px)" />
      <circle cx={R + 100} cy={R + 100} r={R} fill={`url(#${id}s)`} />
      <g clipPath={`url(#${id})`}>
        {[-1, 0, 1].map((rep) =>
          blobs.map(([bx, by, bw, bh], i) => (
            <ellipse key={`${rep}${i}`} cx={100 + off + rep * R * 4 + bx * R * 2} cy={100 + by * R * 2} rx={bw * R} ry={bh * R} fill={i % 2 ? "#6CC56C" : "#8BD36A"} stroke="#3E8E41" strokeWidth={R * 0.02} />
          )),
        )}
        <ellipse cx={R + 100} cy={100 + R * 0.06} rx={R * 0.8} ry={R * 0.12} fill="#fff" opacity={0.85} />
        <ellipse cx={R + 100} cy={100 + R * 1.96} rx={R * 0.7} ry={R * 0.1} fill="#fff" opacity={0.85} />
      </g>
      <circle cx={R + 100} cy={R + 100} r={R} fill={`url(#${id}h)`} />
      <ellipse cx={R * 0.68 + 100} cy={R * 0.55 + 100} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.28} transform={`rotate(-30 ${R * 0.68 + 100} ${R * 0.55 + 100})`} />
      <circle cx={R + 100} cy={R + 100} r={R} fill="none" stroke={C.ink} strokeWidth={R * 0.03} />
      {face ? (
        <g>
          <ellipse cx={R + 100 - R * 0.3} cy={R + 100 - R * 0.1} rx={R * 0.09} ry={R * 0.13} fill="#fff" stroke={C.ink} strokeWidth={R * 0.02} />
          <ellipse cx={R + 100 + R * 0.3} cy={R + 100 - R * 0.1} rx={R * 0.09} ry={R * 0.13} fill="#fff" stroke={C.ink} strokeWidth={R * 0.02} />
          <circle cx={R + 100 - R * 0.28} cy={R + 100 - R * 0.08} r={R * 0.045} fill={C.ink} />
          <circle cx={R + 100 + R * 0.32} cy={R + 100 - R * 0.08} r={R * 0.045} fill={C.ink} />
          <path d={`M ${R + 100 - R * 0.22} ${R + 100 + R * 0.25} Q ${R + 100} ${R + 100 + R * 0.4} ${R + 100 + R * 0.22} ${R + 100 + R * 0.25}`} stroke={C.ink} strokeWidth={R * 0.035} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

/* ================= CROWD ================= */
const SHIRTS = ["#E63946", "#F4A261", "#2A9D8F", "#457B9D", "#E9C46A", "#F7F7F7", "#8E44AD", "#FF6F91", "#3D7DD8", "#27AE60", "#D35400"];
const SKINS = ["#E7B48A", "#C98E63", "#B97A4E", "#F0C29C", "#8D5B3A"];
/**
 * A dense crowd in perspective. jumps: frames when everybody jumps. spread = random start delay (frames).
 * zoneDelay: if set, people are split in 3 groups left->right that jump at jump + zoneDelay*k.
 */
export const Crowd: React.FC<{
  rows?: number;
  perRow?: number;
  top?: number;
  bottom?: number;
  jumps?: number[];
  spread?: number;
  zoneDelay?: number;
  seed?: string;
  cheer?: boolean;
  phones?: boolean;
  hands?: boolean;
  width?: number;
}> = ({ rows = 9, perRow = 26, top = 520, bottom = 1120, jumps = [], spread = 0, zoneDelay, seed = "c", cheer = false, phones = false, hands = false, width = 1920 }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let rI = 0; rI < rows; rI++) {
    const t = rI / Math.max(1, rows - 1);
    const yy = top + (bottom - top) * Math.pow(t, 1.25);
    const sc = 0.32 + t * 1.0;
    const n = Math.round(perRow * (1.25 - t * 0.45));
    for (let i = 0; i < n; i++) {
      const k = `${seed}${rI}_${i}`;
      const xx = ((i + 0.5 + (rI % 2) * 0.5) / n) * (width + 120) - 60 + r(k + "x", -14, 14);
      let dy = Math.sin(f / r(k + "b", 7, 11) + r(k + "p", 0, 6)) * 2 * sc;
      const grp = zoneDelay !== undefined ? Math.min(2, Math.floor((xx / width) * 3)) : 0;
      for (const j of jumps) {
        const st = j + r(k + "d", 0, spread) + (zoneDelay !== undefined ? (2 - grp) * zoneDelay : 0);
        const p = (f - st) / 24;
        if (p > 0 && p < 1) dy -= Math.sin(p * Math.PI) * 120 * sc;
      }
      if (cheer) dy -= Math.abs(Math.sin(f / 5 + r(k, 0, 6))) * 16 * sc;
      const shirt = SHIRTS[Math.floor(r(k + "s", 0, SHIRTS.length))];
      const skin = SKINS[Math.floor(r(k + "k", 0, SKINS.length))];
      const hijab = r(k + "h", 0, 1) < 0.3;
      const armUp = hands || cheer || dy < -20 * sc;
      out.push(
        <g key={k} transform={`translate(${xx} ${yy + dy}) scale(${sc})`}>
          <rect x={-26} y={-70} width={52} height={80} rx={22} fill={shirt} stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
          {armUp ? (
            <>
              <path d="M -22 -60 L -38 -112" stroke={shirt} strokeWidth={14} strokeLinecap="round" />
              <path d="M 22 -60 L 38 -112" stroke={shirt} strokeWidth={14} strokeLinecap="round" />
              <circle cx={-39} cy={-116} r={8} fill={skin} />
              <circle cx={39} cy={-116} r={8} fill={skin} />
            </>
          ) : null}
          {phones && r(k + "ph", 0, 1) < 0.35 ? <rect x={30} y={-150} width={20} height={34} rx={4} fill="#111" stroke="#7FD1FF" strokeWidth={3} /> : null}
          <circle cx={0} cy={-92} r={28} fill={skin} />
          {hijab ? <path d="M -32 -88 Q -32 -128 0 -128 Q 32 -128 32 -88 L 34 -66 Q 0 -54 -34 -66 Z" fill={SHIRTS[Math.floor(r(k + "hc", 0, SHIRTS.length))]} /> : <path d="M -28 -98 Q -26 -124 0 -124 Q 26 -124 28 -98 Q 10 -108 -28 -98 Z" fill="#1E140E" />}
          {hijab ? <circle cx={0} cy={-90} r={20} fill={skin} /> : null}
          <circle cx={-9} cy={-92} r={3.5} fill={C.ink} />
          <circle cx={9} cy={-92} r={3.5} fill={C.ink} />
          <path d={cheer || dy < -20 * sc ? "M -9 -80 Q 0 -68 9 -80 Z" : "M -7 -80 Q 0 -75 7 -80"} stroke={C.ink} strokeWidth={3} fill={cheer || dy < -20 * sc ? "#B5342B" : "none"} />
        </g>,
      );
    }
  }
  return (
    <svg width={width} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {out}
    </svg>
  );
};

/* ================= SEISMOGRAPH ================= */
export const Seismo: React.FC<{ x: number; y: number; w?: number; h?: number; amp: (frame: number) => number; label?: string }> = ({ x, y, w = 900, h = 360, amp, label = "SEISMOMETER" }) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  const N = 180;
  for (let i = 0; i <= N; i++) {
    const fr = f - (N - i) * 0.6;
    const a = amp(fr);
    const v = Math.sin(fr * 1.9) * 0.6 + Math.sin(fr * 3.3 + 1) * 0.4;
    pts.push(`${(i / N) * (w - 120)},${h / 2 + v * a * (h * 0.42) + Math.sin(fr * 0.7) * 1.5}`);
  }
  const last = pts[pts.length - 1].split(",").map(Number);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h + 70 }}>
      <div style={{ position: "absolute", inset: 0, top: 0, background: "#2E3440", borderRadius: 28, border: `6px solid ${C.ink}`, boxShadow: "0 16px 0 rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", left: 30, top: 24, width: w - 60, height: h - 10, background: "#FDF6E3", borderRadius: 10, overflow: "hidden", backgroundImage: "linear-gradient(#e8dcc0 2px, transparent 2px), linear-gradient(90deg, #e8dcc0 2px, transparent 2px)", backgroundSize: `40px 40px`, backgroundPosition: `${-f * 3}px 0` }}>
        <svg width={w - 60} height={h - 10} style={{ position: "absolute", left: 0, top: -5 }}>
          <polyline points={pts.join(" ")} fill="none" stroke="#C0392B" strokeWidth={4} strokeLinejoin="round" />
          <line x1={last[0]} y1={last[1]} x2={w - 60} y2={h / 2 - 60} stroke="#222" strokeWidth={5} />
          <circle cx={last[0]} cy={last[1]} r={8} fill="#222" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#E5E9F0", letterSpacing: 4 }}>{label}</div>
    </div>
  );
};

/* ================= ATOM ================= */
export const Atom: React.FC<{ x: number; y: number; s?: number; nucleusGlow?: number }> = ({ x, y, s = 1, nucleusGlow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={600 * s} height={600 * s} viewBox="-300 -300 600 600" style={{ position: "absolute", left: x - 300 * s, top: y - 300 * s, overflow: "visible" }}>
      {[0, 60, 120].map((a, i) => {
        const t = f / 12 + i * 2;
        return (
          <g key={a} transform={`rotate(${a})`}>
            <ellipse rx={260} ry={90} fill="none" stroke="#7FD1FF" strokeWidth={6} opacity={0.8} />
            <circle cx={Math.cos(t) * 260} cy={Math.sin(t) * 90} r={18} fill="#7FD1FF" style={{ filter: "drop-shadow(0 0 10px #7FD1FF)" }} />
          </g>
        );
      })}
      <g style={{ filter: `drop-shadow(0 0 ${10 + nucleusGlow * 30}px #FFD23F)` }}>
        {[
          [-14, -10, "#FF6B6B"],
          [12, -12, "#FFD23F"],
          [-4, 12, "#FFD23F"],
          [16, 10, "#FF6B6B"],
          [-18, 12, "#FF6B6B"],
          [2, -2, "#FF6B6B"],
        ].map(([cx, cy, c], i) => (
          <circle key={i} cx={cx as number} cy={cy as number} r={16} fill={c as string} stroke={C.ink} strokeWidth={3} />
        ))}
      </g>
    </svg>
  );
};

/* ================= MONAS ================= */
export const Monas: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 620 }) => {
  const f = useCurrentFrame();
  const s = h / 620;
  return (
    <svg width={300 * s} height={h} viewBox="0 0 300 620" style={{ position: "absolute", left: x - 150 * s, top: y - h, overflow: "visible" }}>
      <path d={`M 136 60 Q 150 ${18 + Math.sin(f / 4) * 6} 164 60 Q 172 34 150 8 Q 128 34 136 60 Z`} fill="#FFC531" stroke="#C88A00" strokeWidth={3} />
      <rect x={138} y={58} width={24} height={26} fill="#C9A14A" />
      <path d="M 120 84 L 180 84 L 166 96 L 134 96 Z" fill="#B89236" />
      <path d="M 136 96 L 164 96 L 172 470 L 128 470 Z" fill="#F4F1EA" stroke="#BDB6A6" strokeWidth={4} />
      <path d="M 150 96 L 164 96 L 172 470 L 150 470 Z" fill="#DDD7C8" />
      <path d="M 40 470 L 260 470 L 290 520 L 10 520 Z" fill="#F4F1EA" stroke="#BDB6A6" strokeWidth={4} />
      <rect x={0} y={520} width={300} height={100} fill="#E5DFD0" stroke="#BDB6A6" strokeWidth={4} />
    </svg>
  );
};

/* ================= PHONE UI ================= */
export const PhoneUI: React.FC<{ x: number; y: number; h?: number; rot?: number; children?: React.ReactNode; bg?: string }> = ({ x, y, h = 760, rot = 0, children, bg = "#101318" }) => {
  const w = h * 0.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, background: "#0B0B0E", borderRadius: w * 0.14, padding: w * 0.04, boxShadow: "0 30px 60px rgba(0,0,0,0.45)", border: "4px solid #2B2B33" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", background: bg, borderRadius: w * 0.11, overflow: "hidden" }}>
        {children}
        <div style={{ position: "absolute", left: "50%", top: 12, translate: "-50% 0", width: w * 0.3, height: 22, background: "#000", borderRadius: 12 }} />
      </div>
    </div>
  );
};

export const Notif: React.FC<{ at: number; x: number; y: number; text: string; icon?: string; color?: string; w?: number }> = ({ at, x, y, text, icon = "🔔", color = "#fff", w = 520 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f, at, 12);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, scale: String(s), translate: `${(1 - s) * 60}px 0`, background: color, borderRadius: 26, padding: "18px 24px", display: "flex", gap: 18, alignItems: "center", boxShadow: "0 12px 30px rgba(0,0,0,0.35)", fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.ink }}>
      <div style={{ fontSize: 44 }}>{icon}</div>
      <div style={{ lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

/* ================= VEHICLES / ROAD ================= */
export const Car: React.FC<{ x: number; y: number; s?: number; color?: string; flip?: boolean; brake?: boolean }> = ({ x, y, s = 1, color = "#E63946", flip, brake }) => (
  <svg width={260 * s} height={130 * s} viewBox="0 0 260 130" style={{ position: "absolute", left: x - 130 * s, top: y - 120 * s, scale: flip ? "-1 1" : undefined, overflow: "visible" }}>
    <ellipse cx={130} cy={122} rx={120} ry={9} fill="rgba(0,0,0,0.3)" />
    <path d="M 14 92 L 20 64 Q 26 54 44 52 L 70 50 L 96 18 Q 104 10 120 10 L 178 10 Q 194 10 204 22 L 228 52 Q 250 56 252 74 L 252 96 Q 252 104 242 104 L 20 104 Q 12 104 14 92 Z" fill={color} stroke={C.ink} strokeWidth={5} />
    <path d="M 104 24 L 146 24 L 146 50 L 82 50 Z" fill="#BFE6FF" stroke={C.ink} strokeWidth={4} />
    <path d="M 156 24 L 194 24 L 214 50 L 156 50 Z" fill="#BFE6FF" stroke={C.ink} strokeWidth={4} />
    <rect x={244} y={66} width={10} height={16} rx={3} fill={brake ? "#FF2D2D" : "#FFE08A"} style={{ filter: brake ? "drop-shadow(0 0 8px #FF2D2D)" : undefined }} />
    <rect x={10} y={66} width={10} height={14} rx={3} fill="#FFF7D6" />
    <circle cx={66} cy={104} r={22} fill="#222" stroke={C.ink} strokeWidth={4} />
    <circle cx={66} cy={104} r={9} fill="#aaa" />
    <circle cx={196} cy={104} r={22} fill="#222" stroke={C.ink} strokeWidth={4} />
    <circle cx={196} cy={104} r={9} fill="#aaa" />
  </svg>
);

const CARC = ["#E63946", "#F1FAEE", "#457B9D", "#2A9D8F", "#E9C46A", "#6D6875", "#F4A261", "#1D3557", "#D9D9D9"];
/** Toll road jam seen from slightly above, perspective rows of cars. */
export const TollJam: React.FC<{ rows?: number; moving?: number; night?: boolean }> = ({ rows = 7, moving = 0, night }) => {
  const f = useCurrentFrame();
  const items: React.ReactNode[] = [];
  for (let rI = 0; rI < rows; rI++) {
    const t = rI / (rows - 1);
    const y = 470 + t * 560;
    const s = 0.35 + t * 0.9;
    const n = Math.round(9 - t * 4);
    for (let i = 0; i < n; i++) {
      const k = `car${rI}_${i}`;
      const x = ((i + 0.5 + r(k, -0.15, 0.15)) / n) * 2100 - 90 + ((f * moving * s) % 300);
      items.push(<Car key={k} x={x} y={y} s={s} color={CARC[Math.floor(r(k + "c", 0, CARC.length))]} brake={night || (f + rI * 7 + i * 13) % 60 < 40} />);
    }
  }
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: -200, right: -200, top: 430, bottom: 0, background: night ? "#2B2F3A" : "#5C6370", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
      {[0.25, 0.5, 0.75].map((p) => (
        <div key={p} style={{ position: "absolute", left: `${50 + (p - 0.5) * 30}%`, top: 430, width: 8, height: 650, background: "repeating-linear-gradient(#fff 0 40px, transparent 40px 80px)", transform: `skewX(${(p - 0.5) * -60}deg)`, transformOrigin: "top", opacity: 0.6 }} />
      ))}
      {items}
    </AbsoluteFill>
  );
};

export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg width={300 * s} height={120 * s} viewBox="0 0 300 120" style={{ position: "absolute", left: x - 150 * s, top: y - 60 * s, rotate: `${rot}deg`, overflow: "visible" }}>
    <path d="M 20 60 Q 20 44 50 44 L 250 44 Q 290 48 292 60 Q 290 72 250 76 L 50 76 Q 20 76 20 60 Z" fill="#F7F7F7" stroke={C.ink} strokeWidth={5} />
    <path d="M 130 50 L 90 0 L 120 0 L 180 50 Z" fill="#3D7DD8" stroke={C.ink} strokeWidth={4} />
    <path d="M 130 70 L 90 120 L 120 120 L 180 70 Z" fill="#3D7DD8" stroke={C.ink} strokeWidth={4} />
    <path d="M 30 48 L 14 14 L 36 14 L 60 46 Z" fill="#E63946" stroke={C.ink} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={180 + i * 14} cy={56} r={4} fill="#7FD1FF" />
    ))}
  </svg>
);

export const Ship: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={360 * s} height={200 * s} viewBox="0 0 360 200" style={{ position: "absolute", left: x - 180 * s, top: y - 170 * s, rotate: `${Math.sin(f / 14) * 3}deg`, overflow: "visible" }}>
      <path d="M 10 120 L 350 120 L 310 180 L 50 180 Z" fill="#E63946" stroke={C.ink} strokeWidth={5} />
      <rect x={70} y={70} width={210} height={50} fill="#F7F7F7" stroke={C.ink} strokeWidth={5} />
      <rect x={120} y={30} width={110} height={40} fill="#F7F7F7" stroke={C.ink} strokeWidth={5} />
      <rect x={200} y={0} width={26} height={32} fill="#F4A261" stroke={C.ink} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={92 + i * 28} cy={94} r={7} fill="#7FD1FF" />
      ))}
    </svg>
  );
};

/* ================= STADIUM ================= */
export const Stadium: React.FC<{ jumpAt?: number[] }> = ({ jumpAt = [] }) => {
  const f = useCurrentFrame();
  const dots: React.ReactNode[] = [];
  for (let ring = 0; ring < 7; ring++) {
    const rx = 520 + ring * 70,
      ry = 160 + ring * 30;
    const n = 50 + ring * 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = `st${ring}_${i}`;
      let dy = 0;
      for (const j of jumpAt) {
        const p = (f - j - r(k, 0, 4)) / 20;
        if (p > 0 && p < 1) dy -= Math.sin(p * Math.PI) * 14;
      }
      dots.push(<circle key={k} cx={960 + Math.cos(a) * rx} cy={600 + Math.sin(a) * ry + dy} r={7 + ring} fill={SHIRTS[Math.floor(r(k + "c", 0, SHIRTS.length))]} />);
    }
  }
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <ellipse cx={960} cy={610} rx={1010} ry={400} fill="#3A3F4B" />
        <ellipse cx={960} cy={600} rx={940} ry={370} fill="#565C6B" />
        {dots}
        <ellipse cx={960} cy={600} rx={470} ry={140} fill="#3FA34D" stroke="#fff" strokeWidth={6} />
        <line x1={960} y1={460} x2={960} y2={740} stroke="#fff" strokeWidth={5} />
        <ellipse cx={960} cy={600} rx={70} ry={22} fill="none" stroke="#fff" strokeWidth={5} />
      </svg>
    </AbsoluteFill>
  );
};

/* ================= SEESAW / BALANCE ================= */
export const Balance: React.FC<{ tilt: number; left: React.ReactNode; right: React.ReactNode }> = ({ tilt, left, right }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <path d="M 900 1000 L 1020 1000 L 960 760 Z" fill="#8D5B3A" stroke={C.ink} strokeWidth={6} />
    </svg>
    <div style={{ position: "absolute", left: 260, top: 740, width: 1400, height: 30, background: "#C68B59", border: `6px solid ${C.ink}`, borderRadius: 14, rotate: `${tilt}deg`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", left: 40, bottom: 30, width: 400, height: 500 }}>{left}</div>
      <div style={{ position: "absolute", right: 40, bottom: 30, width: 400, height: 500 }}>{right}</div>
    </div>
  </div>
);

export const Big: React.FC<{ text: string; at: number; size?: number; color?: string; x?: number; y?: number; rot?: number }> = ({ text, at, size = 160, color = C.yellow, x = 960, y = 200, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f, at, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), rotate: `${rot}deg`, fontFamily: DISPLAY, fontSize: size, color, WebkitTextStroke: `${size / 20}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size / 14}px 0 ${C.ink}`, whiteSpace: "nowrap", letterSpacing: 2 }}>{text}</div>
  );
};

/** simple "counter" that counts between values */
export const Count: React.FC<{ at: number; dur?: number; from?: number; to: number; fmt?: (n: number) => string; size?: number; color?: string; x?: number; y?: number }> = ({ at, dur = 40, from = 0, to, fmt = (n) => Math.round(n).toLocaleString("id-ID"), size = 150, color = "#fff", x = 960, y = 540 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(pop(f, at, 10)), fontFamily: DISPLAY, fontSize: size, color, WebkitTextStroke: `${size / 22}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size / 16}px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{fmt(v)}</div>
  );
};
