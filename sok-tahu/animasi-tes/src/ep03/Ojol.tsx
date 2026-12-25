import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, FONT, DISPLAY, clamp, pop, appear } from "./lib";
import { PersonStyle } from "./People";
import { PhoneUI } from "./World";

/** Fictional app brand (no real logos) */
export const APP = "OJEKIN";
export const APPC = "#16A34A";
export const APPC2 = "#0E7A36";

export const BAYU: PersonStyle = { skin: "#C98B5E", skinShade: "#A86E45", hair: "short", hairColor: "#1B120C", shirt: APPC, shirtShade: APPC2 };
export const DINDA2: PersonStyle = { skin: "#F0C29C", skinShade: "#D39A70", hair: "hijab", hairColor: "#E86A92", shirt: "#F6E7D2", shirtShade: "#DCC6A8" };
export const KID: PersonStyle = { skin: "#E7B48A", skinShade: "#C98E63", hair: "short", hairColor: "#2A1A12", shirt: "#FFFFFF", shirtShade: "#DADADA", collar: "#C0392B" };
export const NENEK: PersonStyle = { skin: "#D9A57E", skinShade: "#B9845D", hair: "hijab", hairColor: "#9A9AA5", shirt: "#7B4FA0", shirtShade: "#5E3A7E" };

/* ---------------- Ojek rider on scooter ---------------- */
export const Ojek: React.FC<{ x: number; y: number; s?: number; flip?: boolean; moving?: boolean; jacket?: string; passenger?: boolean; helmetOff?: boolean }> = ({ x, y, s = 1, flip, moving = true, jacket = APPC, passenger, helmetOff }) => {
  const f = useCurrentFrame();
  const bob = moving ? Math.sin(f / 2.2 + x) * 2.5 : 0;
  const spin = moving ? (f * 24) % 360 : 0;
  return (
    <svg viewBox="0 0 360 320" width={360 * s} height={320 * s} style={{ position: "absolute", left: x - 180 * s, top: y - 320 * s, overflow: "visible", scale: flip ? "-1 1" : undefined }}>
      <ellipse cx={180} cy={312} rx={150} ry={10} fill="rgba(0,0,0,0.25)" />
      {/* wheels */}
      {[70, 285].map((cx) => (
        <g key={cx} transform={`rotate(${spin} ${cx} 268)`}>
          <circle cx={cx} cy={268} r={40} fill="#1E1E24" />
          <circle cx={cx} cy={268} r={18} fill="#B8B8C0" />
          <rect x={cx - 3} y={232} width={6} height={72} fill="#8E8E96" />
        </g>
      ))}
      <g transform={`translate(0 ${bob})`}>
        {/* scooter body */}
        <path d="M 60 262 Q 70 200 140 196 L 232 196 Q 250 160 262 130 L 280 130 L 300 262 Z" fill="#E8E8EE" stroke={C.ink} strokeWidth={5} />
        <path d="M 120 196 L 240 196 L 232 176 L 128 176 Z" fill="#2B2B33" />
        <rect x={262} y={92} width={14} height={50} rx={6} fill="#555" />
        <rect x={244} y={86} width={60} height={12} rx={6} fill="#333" />
        <circle cx={300} cy={150} r={10} fill="#FFE27A" stroke={C.ink} strokeWidth={3} />
        {/* passenger */}
        {passenger ? (
          <g>
            <path d="M 80 176 Q 76 110 112 100 L 140 100 L 148 176 Z" fill="#3D7DD8" stroke={C.ink} strokeWidth={4} />
            <circle cx={118} cy={74} r={34} fill="#E7B48A" stroke={C.ink} strokeWidth={4} />
            <path d="M 82 70 Q 84 30 120 30 Q 156 30 156 70 Z" fill="#F4C430" stroke={C.ink} strokeWidth={4} />
          </g>
        ) : null}
        {/* rider torso (jacket) */}
        <path d="M 140 180 Q 132 100 176 88 L 212 88 Q 236 100 236 140 L 226 180 Z" fill={jacket} stroke={C.ink} strokeWidth={5} />
        <path d="M 176 92 L 186 180" stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
        {/* arm to handlebar */}
        <path d="M 210 110 Q 240 120 262 96" stroke={jacket} strokeWidth={26} strokeLinecap="round" fill="none" />
        <circle cx={264} cy={96} r={12} fill="#C98B5E" stroke={C.ink} strokeWidth={3} />
        {/* leg */}
        <path d="M 160 176 L 214 200 L 224 252" stroke="#2A2B35" strokeWidth={30} strokeLinecap="round" fill="none" />
        <ellipse cx={232} cy={256} rx={22} ry={10} fill="#1E1E24" />
        {/* head + helmet */}
        <circle cx={196} cy={58} r={36} fill="#C98B5E" stroke={C.ink} strokeWidth={4} />
        <circle cx={212} cy={56} r={4} fill={C.ink} />
        <path d="M 200 74 Q 212 82 224 74" stroke={C.ink} strokeWidth={3} fill="none" />
        {!helmetOff ? (
          <g>
            <path d="M 156 60 Q 156 14 198 12 Q 240 14 240 58 L 232 60 Q 230 36 198 34 Q 168 36 164 64 Z" fill={jacket} stroke={C.ink} strokeWidth={5} />
            <path d="M 164 40 Q 198 22 236 44" stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />
          </g>
        ) : (
          <path d="M 162 50 Q 168 20 198 20 Q 228 20 232 46 Q 200 34 162 50 Z" fill="#1B120C" />
        )}
      </g>
    </svg>
  );
};

/* ---------------- App screen ---------------- */
export type AppState = "search" | "found" | "food" | "home";
export const AppScreen: React.FC<{ x: number; y: number; h?: number; state: AppState; at?: number; rot?: number; driver?: string }> = ({ x, y, h = 760, state, at = 0, rot = 0, driver = "Mas Bayu" }) => {
  const f = useCurrentFrame();
  const w = h * 0.5;
  const k = w / 380;
  const dots = ".".repeat(1 + (Math.floor(Math.max(0, f - at) / 10) % 3));
  return (
    <PhoneUI x={x} y={y} h={h} rot={rot} bg="#EEF5EF">
      {/* header */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120 * k, background: APPC, display: "flex", alignItems: "flex-end", padding: `0 ${22 * k}px ${16 * k}px`, fontFamily: DISPLAY, fontSize: 52 * k, color: "#fff", letterSpacing: 2 }}>{APP}</div>
      {/* map */}
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 120 * k }}>
        {new Array(9).fill(0).map((_, i) => (
          <line key={i} x1={0} y1={i * 70 * k} x2={w} y2={i * 70 * k + 40 * k} stroke="#D3E2D5" strokeWidth={14 * k} />
        ))}
        {new Array(5).fill(0).map((_, i) => (
          <line key={`v${i}`} x1={i * 90 * k + 20} y1={0} x2={i * 90 * k} y2={h} stroke="#D3E2D5" strokeWidth={12 * k} />
        ))}
        <circle cx={w / 2} cy={260 * k} r={14 * k} fill={C.red} stroke="#fff" strokeWidth={4 * k} />
        {state === "search"
          ? [0, 1, 2].map((i) => {
              const p = ((f - at + i * 20) % 60) / 60;
              return <circle key={i} cx={w / 2} cy={260 * k} r={(20 + p * 140) * k} fill="none" stroke={APPC} strokeWidth={5 * k} opacity={1 - p} />;
            })
          : null}
      </svg>
      {/* bottom sheet */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300 * k, background: "#fff", borderRadius: `${30 * k}px ${30 * k}px 0 0`, boxShadow: "0 -6px 20px rgba(0,0,0,0.15)", padding: 26 * k, fontFamily: FONT, color: C.ink }}>
        {state === "search" ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 18 * k }}>
              <div style={{ width: 54 * k, height: 54 * k, borderRadius: "50%", border: `${8 * k}px solid #D7EAD9`, borderTopColor: APPC, rotate: `${(f - at) * 14}deg` }} />
              <div style={{ fontWeight: 900, fontSize: 40 * k }}>Mencari driver{dots}</div>
            </div>
            <div style={{ marginTop: 22 * k, fontSize: 26 * k, opacity: 0.6 }}>Mohon tunggu sebentar</div>
            <div style={{ marginTop: 30 * k, height: 70 * k, borderRadius: 18 * k, border: `3px solid ${C.red}`, color: C.red, fontWeight: 800, fontSize: 30 * k, display: "flex", alignItems: "center", justifyContent: "center" }}>Batalkan</div>
          </>
        ) : state === "found" ? (
          <div style={{ scale: String(pop(f, at, 10)) }}>
            <div style={{ fontWeight: 900, fontSize: 40 * k, color: APPC }}>Driver ditemukan!</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 * k, marginTop: 20 * k }}>
              <div style={{ width: 90 * k, height: 90 * k, borderRadius: "50%", background: APPC, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50 * k }}>🧑🏽</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 36 * k }}>{driver}</div>
                <div style={{ fontSize: 26 * k }}>⭐ 4,9 • B 1234 OJK</div>
              </div>
            </div>
            <div style={{ marginTop: 20 * k, fontSize: 26 * k, fontWeight: 700 }}>Tiba dalam 2 menit</div>
          </div>
        ) : state === "food" ? (
          <>
            <div style={{ fontWeight: 900, fontSize: 36 * k }}>🍛 Nasi Ayam Bang Jali</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18 * k, marginTop: 20 * k }}>
              <div style={{ width: 50 * k, height: 50 * k, borderRadius: "50%", border: `${8 * k}px solid #D7EAD9`, borderTopColor: APPC, rotate: `${(f - at) * 14}deg` }} />
              <div style={{ fontWeight: 900, fontSize: 36 * k }}>Mencari driver{dots}</div>
            </div>
          </>
        ) : (
          <div style={{ fontWeight: 900, fontSize: 38 * k }}>Mau ke mana hari ini?</div>
        )}
      </div>
    </PhoneUI>
  );
};

/* ---------------- Money note ---------------- */
export const Note: React.FC<{ x: number; y: number; w?: number; rot?: number; value?: string }> = ({ x, y, w = 300, rot = 0, value = "20.000" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.25, width: w, height: w * 0.5, rotate: `${rot}deg`, background: "linear-gradient(135deg,#7FD69A,#3FA866)", border: `${w / 60}px solid ${C.ink}`, borderRadius: w / 30, boxShadow: "0 10px 20px rgba(0,0,0,0.3)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: w / 30, border: `${w / 120}px dashed rgba(255,255,255,0.7)`, borderRadius: w / 40 }} />
    <div style={{ position: "absolute", left: w * 0.06, top: w * 0.05, fontFamily: DISPLAY, fontSize: w * 0.14, color: "#0B4A24" }}>Rp</div>
    <div style={{ position: "absolute", right: w * 0.06, bottom: w * 0.04, fontFamily: DISPLAY, fontSize: w * 0.17, color: "#0B4A24" }}>{value}</div>
    <div style={{ position: "absolute", left: "38%", top: "22%", width: w * 0.22, height: w * 0.22, borderRadius: "50%", background: "rgba(255,255,255,0.35)" }} />
  </div>
);

/* ---------------- Rain ---------------- */
export const Rain: React.FC<{ n?: number; opacity?: number }> = ({ n = 140, opacity = 0.6 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width={1920} height={1080}>
        {new Array(n).fill(0).map((_, i) => {
          const x0 = random(`rx${i}`) * 2100 - 90;
          const sp = 38 + random(`rs${i}`) * 20;
          const y = ((random(`ry${i}`) * 1200 + f * sp) % 1200) - 100;
          const x = x0 - (y + 100) * 0.18;
          return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 46} stroke="#CFE8FF" strokeWidth={3} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- Domino row ---------------- */
export const Dominoes: React.FC<{ x: number; y: number; at: number; labels: string[]; gap?: number; every?: number }> = ({ x, y, at, labels, gap = 300, every = 14 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {labels.map((l, i) => {
        const t0 = at + i * every;
        const ang = interpolate(f, [t0, t0 + 10], [0, 62], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: x + i * gap, top: y - 300, width: 130, height: 300, transformOrigin: "100% 100%", rotate: `${ang}deg` }}>
            <div style={{ width: "100%", height: "100%", background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", boxShadow: "6px 10px 0 rgba(0,0,0,0.25)" }}>
              <div style={{ fontSize: 64 }}>{l.split(" ")[0]}</div>
              <div style={{ writingMode: "vertical-rl", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: C.ink, marginTop: 6 }}>{l.split(" ").slice(1).join(" ")}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------------- Rice mound / food ---------------- */
export const RiceMound: React.FC<{ x: number; y: number; s?: number; steam?: boolean }> = ({ x, y, s = 1, steam = true }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 400 300" width={400 * s} height={300 * s} style={{ position: "absolute", left: x - 200 * s, top: y - 300 * s, overflow: "visible" }}>
      <ellipse cx={200} cy={270} rx={190} ry={26} fill="#C9D3DA" stroke={C.ink} strokeWidth={5} />
      <path d="M 40 266 Q 70 60 200 50 Q 330 60 360 266 Z" fill="#FFFDF6" stroke={C.ink} strokeWidth={5} />
      {new Array(40).fill(0).map((_, i) => (
        <ellipse key={i} cx={70 + random(`rc${i}`) * 260} cy={90 + random(`rd${i}`) * 170} rx={7} ry={4} fill="#EDE6D4" transform={`rotate(${random(`rr${i}`) * 180} ${70 + random(`rc${i}`) * 260} ${90 + random(`rd${i}`) * 170})`} />
      ))}
      {steam
        ? [0, 1, 2].map((i) => (
            <path key={i} d={`M ${150 + i * 50} 40 q -20 -30 0 -60 q 20 -30 0 -60`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5 + 0.3 * Math.sin(f / 10 + i)} transform={`translate(0 ${-((f + i * 15) % 30)})`} />
          ))
        : null}
    </svg>
  );
};

/* ---------------- small icons ---------------- */
export const Emo: React.FC<{ e: string; x: number; y: number; size?: number; at?: number; rot?: number }> = ({ e, x, y, size = 120, at = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, fontSize: size, lineHeight: 1, scale: String(pop(f, at, 10)), rotate: `${rot}deg` }}>{e}</div>;
};

export const Thread: React.FC<{ x: number; y: number; at: number; w?: number; items: { at: number; name: string; text: string; icon?: string }[]; title?: string }> = ({ x, y, at, w = 620, items, title = "#SehariTanpaOjol" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, scale: String(pop(f, at, 12)), transformOrigin: "50% 0" }}>
      <div style={{ background: "#fff", borderRadius: 26, padding: "20px 26px", boxShadow: "0 16px 40px rgba(0,0,0,0.35)", fontFamily: FONT, color: C.ink }}>
        <div style={{ fontWeight: 900, fontSize: 38, color: "#1D9BF0" }}>{title}</div>
        {items.map((it, i) =>
          f >= it.at ? (
            <div key={i} style={{ display: "flex", gap: 14, marginTop: 16, opacity: appear(f, it.at, 8), alignItems: "flex-start" }}>
              <div style={{ fontSize: 40 }}>{it.icon ?? "🙂"}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 24 }}>{it.name}</div>
                <div style={{ fontWeight: 600, fontSize: 28, lineHeight: 1.2 }}>{it.text}</div>
              </div>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
};

export const Halte: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg viewBox="0 0 520 360" width={520 * s} height={360 * s} style={{ position: "absolute", left: x - 260 * s, top: y - 360 * s, overflow: "visible" }}>
    <rect x={20} y={30} width={480} height={40} rx={10} fill="#2C5FAE" stroke={C.ink} strokeWidth={5} />
    <rect x={40} y={70} width={16} height={290} fill="#555" />
    <rect x={464} y={70} width={16} height={290} fill="#555" />
    <rect x={70} y={90} width={380} height={170} fill="rgba(190,230,255,0.35)" stroke="#9BB" strokeWidth={4} />
    <rect x={120} y={290} width={280} height={18} rx={6} fill="#8D5B3A" />
    <text x={260} y={60} textAnchor="middle" fontFamily="Bangers" fontSize={34} fill="#fff">HALTE</text>
  </svg>
);
