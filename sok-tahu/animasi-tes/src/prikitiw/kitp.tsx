import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { useCurrentFrame, useRealFrame } from "../ep04/frame";
import { C, DISPLAY, FONT, HAND, clamp, pop, appear, easeOut, Seg } from "../ep04/lib";
import { Mascot, Expr, Act } from "../ep04/Mascot";
import timeline from "./timeline.json";

export const TLP = timeline as unknown as { fps: number; total: number; frames: number; segments: Seg[]; mouth: number[] };
export type SP = { seg: Seg; g: number };

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame of first occurrence of word t at/after frame `after` */
export const useW = (seg: Seg) => (t: string, after = 0, fb?: number) => {
  for (const w of seg.words ?? []) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return fb ?? after;
};

/** HUD narrator bottom-right, lip-synced to this episode's mouth track */
export const PN: React.FC<{ g: number; expr?: Expr | ((f: number) => Expr); at?: number; x?: number; y?: number; size?: number; flip?: boolean; out?: number; acts?: [Act, number][]; bounce?: boolean; tilt?: number; talk?: boolean }> = ({ g, expr = "normal", at = 0, x = 1730, y = 1090, size = 400, flip, out, acts, bounce, tilt, talk = true }) => {
  const f = useCurrentFrame();
  if (out !== undefined && f > out + 12) return null;
  const slide = out !== undefined ? interpolate(f, [out, out + 12], [0, 600], clamp) : 0;
  const e = typeof expr === "function" ? expr(f) : expr;
  return (
    <AbsoluteFill style={{ translate: `${slide}px 0px`, pointerEvents: "none" }}>
      <Mascot gStart={g} x={x} y={y} size={size} expr={e} enterAt={at} flip={flip} acts={acts} bounce={bounce} tilt={tilt} mouthArr={TLP.mouth} talk={talk} />
    </AbsoluteFill>
  );
};
/** non-HUD mascot (actor) */
export const Tahu: React.FC<{ g: number; x: number; y: number; size?: number; expr?: Expr; acts?: [Act, number][]; flip?: boolean; talk?: boolean; enterAt?: number; tilt?: number; bounce?: boolean }> = (p) => (
  <Mascot gStart={p.g} x={p.x} y={p.y} size={p.size ?? 420} expr={p.expr ?? "normal"} acts={p.acts} flip={p.flip} talk={p.talk ?? true} enterAt={p.enterAt ?? 0} tilt={p.tilt} bounce={p.bounce} mouthArr={TLP.mouth} />
);

/* ---------- label fakta / katanya / khayalan ---------- */
const BADGE = { fakta: ["#16A34A", "FAKTA"], katanya: ["#CA8A04", "KATANYA"], khayalan: ["#2563EB", "KHAYALAN"] } as const;
export const Badge: React.FC<{ kind: keyof typeof BADGE; at?: number; out?: number; src?: string }> = ({ kind, at = 0, out, src }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const [col, txt] = BADGE[kind];
  return (
    <div style={{ position: "absolute", right: 40, top: 36, scale: String(pop(f, at, 12)), transformOrigin: "right top", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.95)", border: `5px solid ${C.ink}`, borderRadius: 40, padding: "6px 22px 6px 12px", boxShadow: `0 6px 0 ${C.ink}` }}>
        <div style={{ width: 30, height: 30, borderRadius: 15, background: col, border: `3px solid ${C.ink}` }} />
        <div style={{ fontFamily: DISPLAY, fontSize: 44, color: C.ink, letterSpacing: 2 }}>{txt}</div>
      </div>
      {src ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "3px 12px", borderRadius: 10 }}>sumber: {src}</div> : null}
    </div>
  );
};

/* ---------- photo frame (polaroid / plain), crop + ken burns ---------- */
export const Photo: React.FC<{
  src: string; at: number; out?: number; x: number; y: number; w: number; h: number; rot?: number;
  credit?: string; pos?: string; frame?: "polaroid" | "plain" | "none"; zoom?: [number, number]; origin?: string; caption?: string; enter?: "drop" | "pop" | "slide";
}> = ({ src, at, out, x, y, w, h, rot = -3, credit, pos = "50% 50%", frame = "polaroid", zoom = [1, 1.08], origin = "50% 50%", caption, enter = "drop" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 8)) return null;
  const p = interpolate(f - at, [0, 14], [0, 1], { ...clamp, easing: easeOut });
  const o = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
  const z = interpolate(f - at, [0, 240], zoom, clamp);
  const ent = enter === "drop" ? { translate: `0px ${(1 - p) * -500}px`, rotate: `${rot + (1 - p) * 14}deg` } : enter === "slide" ? { translate: `${(1 - p) * 900}px 0px`, rotate: `${rot}deg` } : { scale: String(pop(f, at, 11)), rotate: `${rot}deg` };
  const pad = frame === "polaroid" ? 22 : frame === "plain" ? 10 : 0;
  const bottom = frame === "polaroid" ? (caption ? 92 : 60) : pad;
  return (
    <div style={{ position: "absolute", left: x - w / 2 - pad, top: y - h / 2 - pad, opacity: o, ...ent }}>
      <div style={{ background: frame === "none" ? "transparent" : "#FDFBF5", padding: `${pad}px ${pad}px ${bottom}px ${pad}px`, borderRadius: frame === "plain" ? 18 : 6, boxShadow: frame === "none" ? undefined : "0 24px 50px rgba(0,0,0,0.45)", border: frame === "plain" ? `6px solid ${C.ink}` : undefined, position: "relative" }}>
        <div style={{ width: w, height: h, overflow: "hidden", borderRadius: frame === "plain" ? 10 : 2, background: "#222" }}>
          <Img src={staticFile(`prikitiw/foto/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(z), transformOrigin: origin }} />
        </div>
        {caption ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: HAND, fontSize: 40, color: C.ink }}>{caption}</div> : null}
        {credit ? <div style={{ position: "absolute", right: pad + 6, bottom: frame === "polaroid" ? 6 : pad + 6, fontFamily: FONT, fontWeight: 700, fontSize: 18, color: frame === "polaroid" ? "#6B6B6B" : "#fff", background: frame === "polaroid" ? undefined : "rgba(0,0,0,0.6)", padding: frame === "polaroid" ? 0 : "2px 8px", borderRadius: 6 }}>foto: {credit}</div> : null}
      </div>
    </div>
  );
};

/* ---------- retro CRT TV ---------- */
export const RetroTV: React.FC<{ x: number; y: number; w: number; at?: number; label?: string; children: React.ReactNode; color?: string }> = ({ x, y, w, at = 0, label, children, color = "#8B5E3C" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const h = w * 0.72;
  const on = interpolate(f - at, [4, 12], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(pop(f, at, 11)) }}>
      {/* antenna */}
      <svg width={w} height={h * 0.3} style={{ position: "absolute", top: -h * 0.27, left: 0 }}>
        <line x1={w * 0.5} y1={h * 0.3} x2={w * 0.33} y2={4} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={w * 0.5} y1={h * 0.3} x2={w * 0.68} y2={10} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: color, borderRadius: w * 0.07, border: `8px solid ${C.ink}`, boxShadow: `0 18px 0 ${C.ink}` }} />
      <div style={{ position: "absolute", left: w * 0.06, top: h * 0.08, width: w * 0.72, height: h * 0.8, borderRadius: w * 0.05, overflow: "hidden", background: "#111", border: `6px solid ${C.ink}` }}>
        <div style={{ position: "absolute", inset: 0, scale: `1 ${on}` }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55))", pointerEvents: "none" }} />
      </div>
      {[0.3, 0.52].map((k, i) => (
        <div key={i} style={{ position: "absolute", left: w * 0.84, top: h * k, width: w * 0.09, height: w * 0.09, borderRadius: "50%", background: "#D6B38A", border: `5px solid ${C.ink}`, rotate: `${f * (i ? 2 : -1)}deg` }}>
          <div style={{ position: "absolute", left: "45%", top: 2, width: "10%", height: "45%", background: C.ink }} />
        </div>
      ))}
      {label ? <div style={{ position: "absolute", left: w * 0.8, top: h * 0.76, width: w * 0.16, textAlign: "center", fontFamily: DISPLAY, fontSize: w * 0.045, color: "#fff", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div> : null}
    </div>
  );
};

/* ---------- BlackBerry with BBM chat ---------- */
export type Msg = { at: number; me?: boolean; name?: string; text: string; big?: boolean };
export const BBM: React.FC<{ x: number; y: number; h?: number; at?: number; msgs: Msg[]; rot?: number; ping?: number }> = ({ x, y, h = 760, at = 0, msgs, rot = 0, ping }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const w = h * 0.62;
  const shake = ping !== undefined && f >= ping && f < ping + 24 ? Math.sin((f - ping) * 2.6) * (24 - (f - ping)) * 0.9 : 0;
  const shown = msgs.filter((m) => f >= m.at).slice(-5);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot + shake * 0.3}deg`, translate: `${shake}px 0`, scale: String(pop(f, at, 11)) }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#3A3A40,#151518)", borderRadius: w * 0.12, border: `7px solid ${C.ink}`, boxShadow: "0 26px 50px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: w * 0.38, top: h * 0.025, width: w * 0.24, height: 10, borderRadius: 5, background: "#555" }} />
      {/* screen */}
      <div style={{ position: "absolute", left: w * 0.08, top: h * 0.06, width: w * 0.84, height: h * 0.5, background: "#E8EEF6", borderRadius: 10, overflow: "hidden", border: "4px solid #000" }}>
        <div style={{ background: "linear-gradient(#2A4D7A,#1C3557)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: h * 0.03, padding: "8px 12px" }}>BBM ● Chat</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10 }}>
          {shown.map((m, i) => (
            <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "88%", background: m.me ? "#C8E6FF" : "#fff", border: "2px solid #9AA9BC", borderRadius: 10, padding: "6px 10px", scale: String(pop(f, m.at, 12)), transformOrigin: m.me ? "right" : "left" }}>
              {m.name ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: h * 0.022, color: "#2A4D7A" }}>{m.name}</div> : null}
              <div style={{ fontFamily: m.big ? DISPLAY : FONT, fontWeight: 700, fontSize: m.big ? h * 0.07 : h * 0.03, color: m.big ? "#D61F69" : "#111", letterSpacing: m.big ? 2 : 0 }}>{m.text}</div>
            </div>
          ))}
        </div>
      </div>
      {/* trackpad row */}
      <div style={{ position: "absolute", left: w * 0.1, top: h * 0.59, width: w * 0.8, height: h * 0.06, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ width: w * 0.12, height: h * 0.035, background: "#1E7D32", borderRadius: 6 }} />
        <div style={{ width: w * 0.12, height: h * 0.035, background: "#222", borderRadius: 6 }} />
        <div style={{ width: w * 0.14, height: h * 0.05, background: "#000", borderRadius: 10, border: "3px solid #777" }} />
        <div style={{ width: w * 0.12, height: h * 0.035, background: "#222", borderRadius: 6 }} />
        <div style={{ width: w * 0.12, height: h * 0.035, background: "#B71C1C", borderRadius: 6 }} />
      </div>
      {/* qwerty keys */}
      <div style={{ position: "absolute", left: w * 0.09, top: h * 0.68, width: w * 0.82, height: h * 0.27, display: "grid", gridTemplateColumns: "repeat(10,1fr)", gap: 5 }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} style={{ background: "#2C2C31", borderRadius: 6, border: "1px solid #4A4A52", boxShadow: "inset 0 -3px 0 #111", filter: random(`k${i}${Math.floor(f / 3)}`) > 0.93 ? "brightness(2)" : undefined }} />
        ))}
      </div>
    </div>
  );
};

/* ---------- Instagram post card (redrawn) ---------- */
export const IGPost: React.FC<{ x: number; y: number; w?: number; at: number; img: string; pos?: string; caption: string; likes: number; likesAt: number; comments: string; date: string; rot?: number }> = ({ x, y, w = 560, at, img, pos = "50% 20%", caption, likes, likesAt, comments, date, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const n = interpolate(f, [likesAt, likesAt + 45], [0, likes], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const heart = f >= likesAt ? pop(f, likesAt, 8) : 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, background: "#fff", borderRadius: 22, border: `6px solid ${C.ink}`, boxShadow: `0 16px 0 ${C.ink}`, overflow: "hidden", rotate: `${rot}deg`, scale: String(pop(f, at, 11)), transformOrigin: "50% 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px" }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", background: "conic-gradient(#F58529,#DD2A7B,#8134AF,#515BD4,#F58529)", padding: 4 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#E9D5B5", border: "3px solid #fff" }} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#111" }}>ferdinan_sule <span style={{ color: "#3897F0" }}>✔</span></div>
        <div style={{ marginLeft: "auto", fontFamily: FONT, fontSize: 22, color: "#888" }}>{date}</div>
      </div>
      <div style={{ width: w, height: w * 0.9, overflow: "hidden", background: "#222", position: "relative" }}>
        <Img src={staticFile(`prikitiw/foto/${img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
        {heart > 0.01 ? <div style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", fontSize: 190, scale: String(heart * interpolate(f, [likesAt + 10, likesAt + 26], [1, 0], clamp)) }}>❤️</div> : null}
      </div>
      <div style={{ padding: "12px 18px 18px" }}>
        <div style={{ fontFamily: FONT, fontSize: 40, letterSpacing: 6 }}>❤️ 💬 ✈️</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#111", marginTop: 4 }}>{Math.round(n).toLocaleString("id-ID")} suka · {comments} komentar</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "#111", lineHeight: 1.3, marginTop: 6 }}>
          <b>ferdinan_sule</b> {caption}
        </div>
      </div>
    </div>
  );
};

/* ---------- Mesin Waktu Prikitiw: gerobak tahu bulat terbang ---------- */
export const TimeCart: React.FC<{ g: number; x: number; y: number; s?: number; lift?: number; sputter?: boolean; expr?: Expr; talk?: boolean; year?: string; acts?: [Act, number][] }> = ({ g, x, y, s = 1, lift = 0, sputter = false, expr = "semangat", talk = true, year, acts }) => {
  const f = useCurrentFrame();
  const bob = lift > 0 ? Math.sin(f / 7) * 10 * lift : 0;
  const sp = sputter ? Math.sin(f * 1.3) * 12 + (Math.floor(f / 9) % 3 === 0 ? 18 : 0) : 0;
  const W = 520 * s;
  const yy = y - lift * 120 + bob + sp;
  const flame = lift > 0.05 ? 0.7 + random(`fl${f}`) * 0.5 : 0;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: yy - 300 * s, width: W, height: 420 * s, rotate: `${sputter ? Math.sin(f / 3) * 4 : Math.sin(f / 18) * 2}deg` }}>
      {/* mascot sits in the cart */}
      <div style={{ position: "absolute", inset: 0 }}>
        <Mascot gStart={g} x={W * 0.46} y={210 * s} size={300 * s} expr={expr} mouthArr={TLP.mouth} talk={talk} shadow={false} acts={acts} />
      </div>
      <svg width={W} height={420 * s} viewBox="0 0 520 420" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* exhaust flame */}
        {flame > 0 ? <path d={`M 20 300 Q ${-60 * flame} 320 ${-120 * flame} 310 Q ${-60 * flame} 300 20 280 Z`} fill="#FF9F1C" opacity={0.9} /> : null}
        {flame > 0 ? <path d={`M 20 296 Q ${-30 * flame} 306 ${-70 * flame} 302 Q ${-30 * flame} 292 20 286 Z`} fill="#FFE66D" /> : null}
        {/* smoke puffs when sputtering */}
        {sputter ? [0, 1, 2].map((i) => { const t = ((f + i * 10) % 30) / 30; return <circle key={i} cx={10 - t * 120} cy={270 - t * 60} r={14 + t * 30} fill="#6B6B6B" opacity={0.6 * (1 - t)} />; }) : null}
        {/* glass cabinet with tahu bulat */}
        <rect x={60} y={190} width={400} height={120} rx={14} fill="#F4E3C1" stroke={C.ink} strokeWidth={8} />
        <rect x={80} y={205} width={360} height={60} rx={8} fill="#BFE6FF" opacity={0.8} stroke={C.ink} strokeWidth={4} />
        {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={105 + i * 39} cy={248} r={16} fill="#E9A43A" stroke="#9A5B16" strokeWidth={3} />)}
        <rect x={60} y={270} width={400} height={40} fill="#E4572E" stroke={C.ink} strokeWidth={6} />
        <text x={260} y={300} textAnchor="middle" fontFamily={DISPLAY} fontSize={30} fill="#fff" letterSpacing={2}>MESIN WAKTU PRIKITIW</text>
        {/* handle */}
        <path d="M 460 230 L 520 200" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        {/* propeller */}
        {/* wheels */}
        {[130, 390].map((cx, i) => (
          <g key={i} transform={`rotate(${f * 12} ${cx} 330)`}>
            <circle cx={cx} cy={330} r={42} fill="#2B2B2B" stroke={C.ink} strokeWidth={6} />
            <circle cx={cx} cy={330} r={16} fill="#BDBDBD" />
            <line x1={cx - 30} y1={330} x2={cx + 30} y2={330} stroke="#BDBDBD" strokeWidth={5} />
          </g>
        ))}
      </svg>
      {year ? (
        <div style={{ position: "absolute", left: W * 0.62, top: 70 * s, background: "#111", color: "#39FF14", fontFamily: "monospace", fontWeight: 900, fontSize: 46 * s, padding: "4px 14px", borderRadius: 10, border: `5px solid ${C.ink}`, textShadow: "0 0 10px #39FF14" }}>{year}</div>
      ) : null}
    </div>
  );
};

/** rolling year counter */
export const yearAt = (f: number, at: number, dur: number, from: number, to: number) =>
  String(Math.round(interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: (t) => t * t * (3 - 2 * t) })));
export const YearBig: React.FC<{ f: number; at: number; dur: number; from: number; to: number; x?: number; y?: number; size?: number }> = ({ f, at, dur, from, to, x = 960, y = 300, size = 260 }) => {
  if (f < at) return null;
  const done = f >= at + dur;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", fontFamily: "monospace", fontWeight: 900, fontSize: size, color: done ? C.yellow : "#39FF14", textShadow: `0 0 30px ${done ? C.yellow : "#39FF14"}`, scale: done ? String(pop(f, at + dur, 8)) : "1", background: "rgba(0,0,0,0.7)", padding: "0 40px", borderRadius: 30, border: `8px solid ${C.ink}` }}>
      {yearAt(f, at, dur, from, to)}
    </div>
  );
};

/* ---------- warp tunnel bg for time travel ---------- */
export const Warp: React.FC<{ hue?: number; speed?: number }> = ({ hue = 280, speed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, hsl(${hue},80%,30%), #05010F 70%)`, overflow: "hidden" }}>
      {Array.from({ length: 60 }).map((_, i) => {
        const a = random(`wa${i}`) * Math.PI * 2;
        const t = ((f * 0.02 * speed + random(`wt${i}`)) % 1);
        const r = t * t * 1300;
        const len = 40 + t * 220;
        return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r, top: 540 + Math.sin(a) * r, width: len, height: 4 + t * 6, background: `hsl(${hue + random(`wh${i}`) * 80},100%,75%)`, opacity: t, rotate: `${(a * 180) / Math.PI}deg`, transformOrigin: "0 50%", borderRadius: 4 }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- stage (panggung) ---------- */
export const Stage: React.FC<{ color?: string; spot?: number; floor?: string }> = ({ color = "#7F1D1D", spot = 1, floor = "#5B3A21" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(${color}, #1A0606)` }} />
      {Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i * 140, top: 0, width: 140, height: 860, background: `linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.06) 50%, rgba(0,0,0,0.35))` }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: `repeating-linear-gradient(90deg, #B91C1C 0 90px, #991B1B 90px 180px)`, borderBottom: `10px solid #FBBF24`, borderRadius: "0 0 50% 50% / 0 0 40px 40px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, bottom: 0, background: `linear-gradient(${floor}, #2B1A0E)`, borderTop: `8px solid ${C.ink}` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 420px 620px at ${960 + Math.sin(f / 40) * 40}px 720px, rgba(255,240,200,${0.35 * spot}), transparent 70%)` }} />
    </AbsoluteFill>
  );
};

/* ---------- talk show studio ---------- */
export const Studio: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#1E1B4B,#312E81)" }} />
      {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 210, top: 80, width: 160, height: 600, background: `linear-gradient(rgba(255,255,255,0.08), rgba(255,255,255,0.02))`, borderRadius: 20, border: "3px solid rgba(255,255,255,0.12)" }} />)}
      {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 80 + i * 160, top: 40, width: 22, height: 22, borderRadius: 11, background: (i + Math.floor(f / 8)) % 3 ? "#FDE68A" : "#F472B6", boxShadow: "0 0 18px #FDE68A" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: "linear-gradient(#4C1D95,#1E1B4B)", borderTop: `8px solid ${C.ink}` }} />
      <div style={{ position: "absolute", left: 1180, top: 700, width: 560, height: 160, background: "#B45309", borderRadius: "60px 60px 20px 20px", border: `7px solid ${C.ink}` }} />
    </AbsoluteFill>
  );
};

/** small chip label with an arrow line to a point */
export const Pointer: React.FC<{ at: number; out?: number; x: number; y: number; tx: number; ty: number; text: string; color?: string }> = ({ at, out, x, y, tx, ty, text, color = C.yellow }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const p = interpolate(f - at, [0, 10], [0, 1], { ...clamp, easing: easeOut });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={x} y1={y} x2={x + (tx - x) * p} y2={y + (ty - y) * p} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x + (tx - x) * p} y2={y + (ty - y) * p} stroke={color} strokeWidth={5} strokeLinecap="round" />
        {p > 0.95 ? <circle cx={tx} cy={ty} r={12} fill={color} stroke={C.ink} strokeWidth={4} /> : null}
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(pop(f, at, 11)), background: color, border: `5px solid ${C.ink}`, borderRadius: 18, padding: "6px 20px", fontFamily: DISPLAY, fontSize: 46, color: C.ink, whiteSpace: "nowrap", boxShadow: `0 6px 0 ${C.ink}` }}>{text}</div>
    </>
  );
};

/** generic rounded card with lines */
export const Panel: React.FC<{ at: number; out?: number; x: number; y: number; w: number; title?: string; color?: string; children: React.ReactNode; rot?: number }> = ({ at, out, x, y, w, title, color = "#fff", children, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, scale: String(pop(f, at, 11)), rotate: `${rot}deg`, transformOrigin: "50% 0", background: color, border: `7px solid ${C.ink}`, borderRadius: 30, boxShadow: `0 14px 0 ${C.ink}`, overflow: "hidden" }}>
      {title ? <div style={{ background: C.ink, color: "#fff", fontFamily: DISPLAY, fontSize: 48, letterSpacing: 2, padding: "8px 26px" }}>{title}</div> : null}
      <div style={{ padding: "18px 26px" }}>{children}</div>
    </div>
  );
};
export const Line: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; font?: string }> = ({ at, children, size = 44, color = C.ink, font = FONT }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, color, lineHeight: 1.25, opacity: appear(f, at, 8), translate: `${(1 - appear(f, at, 8)) * 40}px 0` }}>{children}</div>;
};

/** guitar-player silhouette */
export const Guitarist: React.FC<{ x: number; y: number; h?: number; strum?: boolean }> = ({ x, y, h = 560, strum = true }) => {
  const f = useCurrentFrame();
  const a = strum ? Math.sin(f / 3) * 10 : 0;
  const s = h / 560;
  return (
    <svg width={400 * s} height={600 * s} viewBox="0 0 400 600" style={{ position: "absolute", left: x - 200 * s, top: y - 560 * s }}>
      <g fill="#0B0B10">
        <circle cx={200} cy={80} r={58} />
        <path d="M 120 160 Q 200 130 280 160 L 300 400 L 100 400 Z" />
        <rect x={120} y={390} width={60} height={180} rx={20} />
        <rect x={220} y={390} width={60} height={180} rx={20} />
      </g>
      <g transform={`rotate(-28 200 320)`}>
        <ellipse cx={170} cy={330} rx={80} ry={60} fill="#7C2D12" stroke="#0B0B10" strokeWidth={8} />
        <rect x={230} y={318} width={170} height={22} fill="#3F1D0B" stroke="#0B0B10" strokeWidth={6} />
        <circle cx={170} cy={330} r={18} fill="#0B0B10" />
      </g>
      <path d={`M 270 200 Q 230 ${300 + a} 180 ${330 + a}`} stroke="#0B0B10" strokeWidth={36} strokeLinecap="round" fill="none" />
    </svg>
  );
};

/** flying note glyphs */
export const Notes2: React.FC<{ x: number; y: number; at?: number; color?: string; n?: number }> = ({ x, y, at = 0, color = "#FDE68A", n = 5 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((f - at + i * 13) % 60) / 60;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(t * 6 + i) * 60 + i * 30, top: y - t * 300, fontSize: 70, color, opacity: 1 - t, WebkitTextStroke: `3px ${C.ink}` }}>{i % 2 ? "♪" : "♫"}</div>;
      })}
    </>
  );
};

export { C, DISPLAY, FONT, HAND, clamp, pop, appear, easeOut, useRealFrame };
