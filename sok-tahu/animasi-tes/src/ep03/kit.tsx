import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, Layer, Bokeh, Dust, LightLeak, clamp, easeOut, pop, appear } from "./lib";
import { Mascot, Expr, Act } from "./Mascot";
import { City, Desk, OfficeWall, Plant, Sky, SkyMode, Street, Warkop, Bench, House, Tree, Fence, Ground, Bedroom, Bed, Clinic, Motor } from "./Sets";

/** Shot: renders children only in [from,to) with an entrance move. Frames are scene-local. */
export const Shot: React.FC<{ from: number; to: number; type?: "cut" | "zoom" | "whip" | "flash" | "up" | "fade"; children: React.ReactNode }> = ({ from, to, type = "zoom", children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = interpolate(f - from, [0, 10], [0, 1], { ...clamp, easing: easeOut });
  let st: React.CSSProperties = {};
  if (type === "zoom") st = { scale: String(1.18 - 0.18 * p), filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined };
  if (type === "whip") st = { translate: `${(1 - p) * 1500}px 0px`, filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined };
  if (type === "up") st = { translate: `0px ${(1 - p) * 900}px` };
  if (type === "fade") st = { opacity: p };
  const flash = type === "flash" || type === "zoom" ? interpolate(f - from, [0, 6], [0.6, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={st}>{children}</AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

export const DayTag: React.FC<{ text: string; at: number; color?: string; x?: number; y?: number }> = ({ text, at, color = C.orange, x = 70, y = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, at, 12);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, scale: String(s), transformOrigin: "left top", background: color, color: "#fff", fontFamily: DISPLAY, fontSize: 64, padding: "6px 30px", borderRadius: 18, border: `6px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, letterSpacing: 3, rotate: "-3deg" }}>
      {text}
    </div>
  );
};

/** Speech bubble; tail points to (tx,ty) relative to the bubble's bottom-left area */
export const Bubble: React.FC<{ at: number; out?: number; x: number; y: number; w?: number; text: string; size?: number; tail?: "left" | "right"; color?: string }> = ({ at, out, x, y, w = 560, text, size = 52, tail = "left", color = "#fff" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 8)) return null;
  const s = pop(f, at, 10);
  const o = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, scale: String(s), opacity: o, transformOrigin: tail === "left" ? "10% 110%" : "90% 110%" }}>
      <div style={{ background: color, border: `6px solid ${C.ink}`, borderRadius: 40, padding: "22px 30px", fontFamily: HAND, fontSize: size, color: C.ink, lineHeight: 1.15, textAlign: "center", boxShadow: "0 12px 0 rgba(0,0,0,0.25)" }}>{text}</div>
      <svg width={80} height={60} style={{ position: "absolute", top: "100%", marginTop: -8, left: tail === "left" ? 60 : undefined, right: tail === "right" ? 60 : undefined }}>
        <path d={tail === "left" ? "M 0 0 L 60 0 L 6 56 Z" : "M 20 0 L 80 0 L 74 56 Z"} fill={color} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <rect x={tail === "left" ? 4 : 24} y={0} width={52} height={8} fill={color} />
      </svg>
    </div>
  );
};

/** HUD narrator (bottom-right by default), outside the camera */
export const Narrator: React.FC<{ g: number; expr?: Expr | ((f: number) => Expr); hand?: "tunjuk" | "gelas" | null; at?: number; x?: number; y?: number; size?: number; flip?: boolean; out?: number; acts?: [Act, number][]; bounce?: boolean; tilt?: number }> = ({ g, expr = "normal", hand = null, at = 0, x = 1730, y = 1090, size = 400, flip, out, acts, bounce, tilt }) => {
  const f = useCurrentFrame();
  if (out !== undefined && f > out + 12) return null;
  const slide = out !== undefined ? interpolate(f, [out, out + 12], [0, 500], clamp) : 0;
  const e = typeof expr === "function" ? expr(f) : expr;
  return (
    <AbsoluteFill style={{ translate: `${slide}px ${slide * 0.2}px`, pointerEvents: "none" }}>
      <Mascot gStart={g} x={x} y={y} size={size} expr={e} hand={hand} enterAt={at} flip={flip} acts={acts} bounce={bounce} tilt={tilt} />
    </AbsoluteFill>
  );
};

/** dark spotlight overlay with a lit circle */
export const Spotlight: React.FC<{ x: number; y: number; r: number; dark?: number }> = ({ x, y, r, dark = 0.85 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}px ${y}px, rgba(0,0,0,0) ${r * 0.6}px, rgba(0,0,0,${dark}) ${r}px)` }} />
);

export const BigNum: React.FC<{ at: number; from?: number; to: number; dur?: number; suffix?: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ at, from = 0, to, dur = 30, suffix = "", size = 260, color = C.yellow, style }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = Math.round(interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: easeOut }));
  const s = pop(f, at, 9);
  return (
    <div style={{ fontFamily: DISPLAY, fontSize: size, color, scale: String(s), WebkitTextStroke: `${size / 22}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size / 16}px 0 ${C.ink}`, lineHeight: 1, ...style }}>
      {v}
      {suffix}
    </div>
  );
};

export const Bar: React.FC<{ at: number; x: number; y: number; w: number; h?: number; value: number; max: number; color: string; label: string; dur?: number; mark?: number }> = ({ at, x, y, w, h = 90, value, max, color, label, dur = 30, mark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: easeOut });
  const fw = (w * value * p) / max;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: appear(f, at, 8) }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", marginBottom: 8, textShadow: "0 3px 0 rgba(0,0,0,0.5)" }}>{label}</div>
      <div style={{ position: "relative", width: w, height: h, background: "rgba(255,255,255,0.15)", borderRadius: h / 2, border: "5px solid rgba(255,255,255,0.6)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: fw, background: color, borderRadius: h / 2, boxShadow: `0 0 30px ${color}` }} />
        <div style={{ position: "absolute", right: 24, top: 0, lineHeight: `${h}px`, fontFamily: DISPLAY, fontSize: h * 0.7, color: "#fff" }}>{Math.round(value * p)} g</div>
        {mark !== undefined ? <div style={{ position: "absolute", left: (w * mark) / max - 4, top: -30, width: 8, height: h + 60, background: "#fff", borderRadius: 4 }} /> : null}
      </div>
    </div>
  );
};

/* ---------- Environments (use inside a <Camera>) ---------- */
export const OfficeEnv: React.FC<{ mode?: SkyMode; children?: React.ReactNode; desk?: boolean; fg?: React.ReactNode; tint?: string }> = ({ mode = "day", children, desk = true, fg, tint }) => (
  <>
    <Layer depth={0.15}>
      <Sky mode={mode} />
    </Layer>
    <Layer depth={0.3}>
      <City mode={mode} row={0} base={760} />
    </Layer>
    <Layer depth={0.42}>
      <City mode={mode} row={1} base={800} />
    </Layer>
    <Layer depth={0.75}>
      <OfficeWall night={mode === "night"} />
      <Plant x={150} y={880} s={1.1} />
      <Plant x={1790} y={880} s={0.9} />
    </Layer>
    <Layer depth={1}>{children}</Layer>
    {desk ? (
      <Layer depth={1.12}>
        <Desk topY={800} />
      </Layer>
    ) : null}
    {fg ? <Layer depth={1.12}>{fg}</Layer> : null}
    {tint ? <AbsoluteFill style={{ background: tint, mixBlendMode: "multiply" }} /> : null}
  </>
);

export const WarkopEnv: React.FC<{ mode?: SkyMode; children?: React.ReactNode; fg?: React.ReactNode; sign?: string; newSign?: number }> = ({ mode = "sunset", children, fg, sign, newSign }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer depth={0.12}>
        <Sky mode={mode} />
      </Layer>
      <Layer depth={0.3}>
        <City mode={mode} row={0} base={720} />
      </Layer>
      <Layer depth={0.45}>
        <City mode={mode} row={1} base={770} />
      </Layer>
      <Layer depth={0.85}>
        <Street mode={mode} />
        {/* passing motors */}
        <Motor x={((f * 9) % 2900) - 500} y={1000} s={0.9} />
        <Motor x={2200 - ((f * 6 + 900) % 2900)} y={960} s={0.75} color="#1D7AE0" />
      </Layer>
      <Layer depth={1}>
        <Warkop x={960} y={900} s={1.05} sign={sign} lights={mode !== "day"} newSign={newSign} />
        {children}
      </Layer>
      {fg ? <Layer depth={1.25}>{fg}</Layer> : null}
      {mode === "sunset" ? <LightLeak color="#FF9F43" strength={0.3} /> : null}
      {mode === "sunset" || mode === "night" ? <Bokeh n={14} color="#FFD27A" seed="wk" y={[100, 600]} opacity={0.35} /> : null}
    </>
  );
};

export const HouseEnv: React.FC<{ mode?: SkyMode; children?: React.ReactNode; doorOpen?: number }> = ({ mode = "morning", children, doorOpen = 0.6 }) => (
  <>
    <Layer depth={0.12}>
      <Sky mode={mode} />
    </Layer>
    <Layer depth={0.4}>
      <Tree x={1500} y={860} s={1.1} />
      <Tree x={1780} y={870} s={0.9} />
    </Layer>
    <Layer depth={0.8}>
      <Ground y={840} />
    </Layer>
    <Layer depth={0.9}>
      <House x={760} y={900} s={0.95} doorOpen={doorOpen} night={mode === "night"} />
    </Layer>
    <Layer depth={1}>{children}</Layer>
    <Layer depth={1.35}>
      <Fence y={1100} />
    </Layer>
    <Layer depth={1.7}>
      <Tree x={-60} y={1250} s={1.6} />
    </Layer>
    <Dust n={25} color="#FFF6D0" />
  </>
);

export const BedroomEnv: React.FC<{ children?: React.ReactNode; fg?: React.ReactNode }> = ({ children, fg }) => (
  <>
    <Layer depth={0.2}>
      <Sky mode="night" />
    </Layer>
    <Layer depth={0.35}>
      <City mode="night" row={1} base={720} />
    </Layer>
    <Layer depth={0.85}>
      <Bedroom />
    </Layer>
    <Layer depth={1}>
      <Bed x={900} y={980} />
      {children}
    </Layer>
    {fg ? <Layer depth={1.2}>{fg}</Layer> : null}
  </>
);

export const ClinicEnv: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <Layer depth={0.8}>
      <Clinic />
    </Layer>
    <Layer depth={1}>{children}</Layer>
  </>
);

/** Colourful radial burst background */
export const Burst: React.FC<{ a?: string; b?: string; speed?: number }> = ({ a = C.orange, b = "#FF9F1C", speed = 0.15 }) => {
  const f = useCurrentFrame();
  const rays = new Array(16).fill(0).map((_, i) => `${b} ${i * 22.5}deg ${i * 22.5 + 11.25}deg, ${a} ${i * 22.5 + 11.25}deg ${(i + 1) * 22.5}deg`).join(",");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -1040, top: -1460, width: 4000, height: 4000, background: `conic-gradient(${rays})`, rotate: `${f * speed}deg` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle, rgba(255,255,255,0.25), rgba(0,0,0,0.35) 80%)" }} />
    </AbsoluteFill>
  );
};

/** Envelope (adenosine letter) */
export const Envelope: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <svg viewBox="0 0 120 80" width={120 * s} height={80 * s} style={{ position: "absolute", left: x - 60 * s, top: y - 40 * s, rotate: `${r}deg`, overflow: "visible" }}>
    <rect x={2} y={2} width={116} height={76} rx={8} fill="#FFF8E7" stroke={C.ink} strokeWidth={4} />
    <path d="M 4 6 L 60 46 L 116 6" fill="none" stroke={C.ink} strokeWidth={4} />
    <circle cx={60} cy={50} r={13} fill={C.red} />
    <text x={60} y={57} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">
      A
    </text>
  </svg>
);

export const Bucket: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 420 }) => (
  <svg viewBox="0 0 300 330" width={(h * 300) / 330} height={h} style={{ position: "absolute", left: x - (h * 150) / 330, top: y - h, overflow: "visible" }}>
    <path d="M 40 60 Q 150 -40 260 60" fill="none" stroke="#888" strokeWidth={10} />
    <path d="M 20 60 L 280 60 L 250 320 L 50 320 Z" fill="#2E86DE" />
    <path d="M 20 60 L 280 60 L 276 90 L 24 90 Z" fill="#54A0FF" />
    <ellipse cx={150} cy={62} rx={128} ry={18} fill="#B07A4F" />
    <path d="M 60 100 L 75 300" stroke="rgba(255,255,255,0.4)" strokeWidth={14} strokeLinecap="round" />
    <rect x={210} y={-120} width={18} height={190} rx={6} fill="#222" transform="rotate(14 219 60)" />
  </svg>
);

/** Snack icons */
export const Snack: React.FC<{ kind: "gorengan" | "roti" | "biskuit"; x: number; y: number; s?: number; r?: number }> = ({ kind, x, y, s = 1, r = 0 }) => (
  <svg viewBox="0 0 200 140" width={200 * s} height={140 * s} style={{ position: "absolute", left: x - 100 * s, top: y - 70 * s, rotate: `${r}deg`, overflow: "visible" }}>
    {kind === "gorengan" ? (
      <g>
        <path d="M 20 90 Q 30 30 100 25 Q 175 30 182 90 Q 100 125 20 90 Z" fill="#D9932E" stroke="#8C5A14" strokeWidth={6} />
        {[40, 70, 100, 130, 155].map((cx, i) => (
          <circle key={i} cx={cx} cy={60 + (i % 2) * 15} r={8} fill="#F3C15B" />
        ))}
      </g>
    ) : kind === "roti" ? (
      <g>
        <path d="M 30 120 L 30 60 Q 30 15 100 15 Q 170 15 170 60 L 170 120 Z" fill="#F1C27D" stroke="#A8732E" strokeWidth={6} />
        <path d="M 45 115 L 45 65 Q 45 32 100 32 Q 155 32 155 65 L 155 115 Z" fill="#FFF1D0" />
      </g>
    ) : (
      <g>
        <circle cx={100} cy={70} r={62} fill="#C68642" stroke="#7A4A1C" strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={100 + Math.cos(i) * 32} cy={70 + Math.sin(i * 1.7) * 30} r={9} fill="#4A2A12" />
        ))}
      </g>
    )}
  </svg>
);

/** subscribe button + bell + cursor click at `at` */
export const SubscribeBtn: React.FC<{ at: number; x?: number; y?: number }> = ({ at, x = 960, y = 760 }) => {
  const f = useCurrentFrame();
  const s = pop(f, at - 20, 10);
  const clicked = f >= at + 14;
  const cur = interpolate(f, [at - 10, at + 10], [0, 1], { ...clamp, easing: easeOut });
  const press = f >= at + 10 && f < at + 16 ? 0.9 : 1;
  const bell = clicked ? Math.sin((f - at) / 2) * interpolate(f, [at + 14, at + 50], [25, 0], clamp) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s * press), display: "flex", gap: 30, alignItems: "center" }}>
      <div style={{ background: clicked ? "#9A9A9A" : "#E62117", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "20px 50px", borderRadius: 18, boxShadow: "0 12px 0 rgba(0,0,0,0.3)", letterSpacing: 2 }}>
        {clicked ? "SUBSCRIBED" : "SUBSCRIBE"}
      </div>
      <svg width={110} height={110} viewBox="0 0 100 100" style={{ rotate: `${bell}deg`, transformOrigin: "50% 10%" }}>
        <circle cx={50} cy={50} r={48} fill="#fff" />
        <path d="M 50 20 Q 28 22 28 48 L 28 64 L 20 72 L 80 72 L 72 64 L 72 48 Q 72 22 50 20 Z" fill={clicked ? C.yellow : C.ink} />
        <circle cx={50} cy={80} r={7} fill={clicked ? C.yellow : C.ink} />
      </svg>
      <svg width={90} height={110} viewBox="0 0 60 80" style={{ position: "absolute", left: 280 + (1 - cur) * 400, top: 60 + (1 - cur) * 300, opacity: cur > 0 ? 1 : 0 }}>
        <path d="M 5 5 L 5 60 L 18 48 L 28 72 L 38 67 L 28 44 L 46 44 Z" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** small helper: random float in range by seed */
export const rnd = (seed: string, a: number, b: number) => a + random(seed) * (b - a);
