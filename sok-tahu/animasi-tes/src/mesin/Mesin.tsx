/* Mesin Short: one data-driven engine for every Short format (Bayangin, Mitos/Fakta, Gimana Kalau, Top 3, Interaktif).
   A Short = data.json (from short-lib/buat.sh) + a Spec of beats. Each beat = background + items, timed by word anchors. */
import { FotoKepala } from "../s25/FotoKepala";
import { WallClock, Cups, Rambu } from "../s25/Melek";
import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing, random, Img } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../ep04/frame";
import { Stamp, Grain, clamp, pop, appear, C, DISPLAY } from "../ep04/lib";
import { Person, PersonStyle, OPPA, JALI } from "../ep04/People";
import { Shot, Burst } from "../ep04/kit";
import { Emo } from "../ep04/Ojol";
import { VCaptions, VNarrator, VChrome, GiveFront } from "../ep04/shorts/VKit";
import { Expr } from "../ep04/Mascot";
import { makeData, Speaker, Tag, Meong, Win, Speed, Impact, Source, ReadGrad, LightMode, Vis, norm } from "./../s25/Kit";
import { Kitchen, LivingRoom, PetShop, Lab, Prehistoric, DeliveryRoom, DOKTER, PENELITI, EMAK, ENCANG, ABANG, PitchChart } from "../s25/Sets25";
import { Kampung, ENGKONG, JUPRI } from "../s25/Kebun";
import { Cat } from "../kucing/Cat";
import { Fish, Roach, Baby } from "../s25/Critters";
import { Mosquito, Bedroom, Sleeper, Co2, Flower, Hole } from "../s25/Nyamuk";

/* ---------------- spec types ---------------- */
export type Anchor = number | string; // 120 | "l03" | "l03.end" | "l03:kata" | "l03:kata#2" | any of those + "+6" / "-4"
type Base = { at?: Anchor; out?: Anchor; scene?: boolean; anim?: [string, Anchor, Anchor, number, number][]; move?: [Anchor, Anchor, number, number] };
export type Item = Base &
  (
    | { k: "toon"; e: string; x: number; y: number; h?: number; who?: string; eyes?: "open" | "wide" | "half" | "happy" | "angry" | "side" | "dead"; brow?: "angry" | "worry" | "up"; flip?: boolean; face?: "full" | "mouth" | "none"; fy?: number; fs?: number; shades?: boolean; sweat?: boolean; enter?: "pop" | "drop" | "slide"; rot?: number; wobble?: boolean; moveTo?: [number, number]; moveAt?: [Anchor, Anchor] }
    | { k: "person"; p: string; x: number; y: number; h?: number; who?: string; eyes?: "open" | "wide" | "happy" | "sleepy" | "side" | "closed"; mouth?: "smile" | "grin" | "o" | "flat" | "sad" | "open"; armL?: number; armR?: number; flip?: boolean; sitting?: boolean; kitiw?: boolean }
    | { k: "char"; c: "cat" | "fish" | "roach" | "baby" | "mosquito"; who?: string; props: Record<string, unknown> }
    | { k: "prop"; p: "sleeper" | "co2" | "flower" | "hole" | "clock" | "cups" | "rambu"; props: Record<string, unknown> }
    | { k: "fotokepala"; src: string; x: number; y: number; h?: number; suit?: string; wave?: boolean; eat?: boolean; seed?: number; flip?: boolean; from?: Anchor }
    | { k: "photo"; src: string; x?: number; y?: number; w?: number; h?: number; rot?: number; frame?: "polaroid" | "plain" | "circle"; label?: string; credit?: string; kb?: number }
    | { k: "emo"; e: string; x: number; y: number; size?: number; rot?: number; bob?: boolean }
    | { k: "bubble"; text: string; x: number; y: number; size?: number; rot?: number }
    | { k: "stamp"; text: string; y?: number; size?: number; color?: string; rot?: number }
    | { k: "title"; text: string; y?: number; size?: number; color?: string }
    | { k: "card"; head?: string; text: string; y?: number; size?: number; color?: string; e?: string }
    | { k: "count"; to: Anchor; n?: number; y?: number; label?: string }
    | { k: "verdict"; v: "MITOS" | "FAKTA" | "SETENGAH"; y?: number }
    | { k: "num"; from?: number; to: number; dur?: number; suffix?: string; prefix?: string; y?: number; size?: number; label?: string; color?: string }
    | { k: "rank"; n: number; label: string; e: string; color?: string }
    | { k: "timer"; to: Anchor; from?: number; y?: number; label?: string; after?: string }
    | { k: "notes"; seq: (number | null)[]; step?: number; lead?: number; y?: number; label?: string; you?: Anchor }
    | { k: "crowd"; e: string; n: number; cols?: number; y?: number; size?: number; stagger?: number }
    | { k: "rain"; e: string; n?: number }
    | { k: "chart"; dir: "up" | "down"; label: string; x?: number; y?: number; color?: string }
    | { k: "speed"; cy?: number }
    | { k: "impact"; x?: number; y?: number; r?: number }
  );
export type Bg =
  | { set: "kitchen" | "living" | "petshop" | "lab" | "prehistoric" | "kampung" | "malam" | "delivery" | "kamar" | "foto"; src?: string; cx?: number; cx2?: number; z?: number; z2?: number; ay?: number; sy?: number; light?: LightMode; dark?: number; punch?: Anchor[]; shake?: Anchor[] }
  | { photo: string; blur?: number; dark?: number; kb?: number; credit?: string; pos?: string }
  | { burst: [string, string] }
  | { grad: [string, string] }
  | { solid: string };
export type Beat = { from: Anchor; type?: "cut" | "zoom" | "whip" | "flash" | "fade" | "up"; bg: Bg; items: Item[] };
export type Spec = {
  audio: string; // e.g. "mesin/kambing/short.wav"
  beats: Beat[];
  names?: Record<string, [string, string]>;
  tags?: [Anchor, string][]; // [from, text]  default "cerita khayalan"
  sources?: [Anchor, Anchor, string][];
  expr?: [Anchor, Expr][];
  giveaway?: boolean;
};

const PEOPLE: Record<string, PersonStyle> = { DOKTER, PENELITI, EMAK, ENCANG, ABANG, ENGKONG, JUPRI, OPPA, JALI };
const INK = "#2B1D14";

/* ---------------- universal talking toon (googly face on any emoji) ---------------- */
type TalkFn = (f: number, who: string) => { mouth: number; vis: Vis };
const Face: React.FC<{ s: number; mouth: number; vis: Vis; eyes: string; brow?: string; look: number; f: number; mode: "full" | "mouth"; shades?: boolean; sweat?: boolean }> = ({ s, mouth, vis, eyes, brow, look, f, mode, shades, sweat }) => {
  const blink = (f % 97) < 4 && eyes !== "dead";
  const er = 0.13 * s, ex = 0.2 * s;
  const lvl = Math.max(0, Math.min(3, mouth));
  const round = vis === "O" || vis === "U";
  const wide = vis === "E" || vis === "I";
  const mw = (round ? 0.11 : wide ? 0.2 : 0.17) * s * (lvl ? 1 : 1);
  const mh = lvl ? (0.05 + lvl * 0.045) * s * (wide ? 0.7 : 1) : 0;
  const my = 0.3 * s;
  return (
    <g>
      {mode === "full" ? (
        <>
          {[-1, 1].map((side) => {
            const cx = side * ex;
            if (shades) return null;
            if (eyes === "happy") return <path key={side} d={`M ${cx - er} 0 Q ${cx} ${-er * 1.2} ${cx + er} 0`} stroke={INK} strokeWidth={0.035 * s} fill="none" strokeLinecap="round" />;
            if (eyes === "dead") return <path key={side} d={`M ${cx - er * 0.7} ${-er * 0.7} L ${cx + er * 0.7} ${er * 0.7} M ${cx + er * 0.7} ${-er * 0.7} L ${cx - er * 0.7} ${er * 0.7}`} stroke={INK} strokeWidth={0.04 * s} strokeLinecap="round" />;
            const ry = blink ? er * 0.12 : eyes === "half" ? er * 0.55 : eyes === "wide" ? er * 1.25 : er;
            const pr = er * (eyes === "wide" ? 0.38 : 0.5);
            return (
              <g key={side}>
                <ellipse cx={cx} cy={0} rx={er * (eyes === "wide" ? 1.15 : 1)} ry={ry} fill="#fff" stroke={INK} strokeWidth={0.03 * s} />
                {!blink ? <circle cx={cx + look * er * 0.4 + (eyes === "side" ? er * 0.45 : 0)} cy={eyes === "half" ? er * 0.15 : 0} r={pr} fill={INK} /> : null}
                {!blink ? <circle cx={cx + look * er * 0.4 - pr * 0.35} cy={-pr * 0.4} r={pr * 0.3} fill="#fff" /> : null}
              </g>
            );
          })}
          {shades ? (
            <g>
              <path d={`M ${-ex - er * 1.5} ${-er * 0.8} L ${ex + er * 1.5} ${-er * 0.8} L ${ex + er * 1.3} ${er * 0.9} Q ${ex} ${er * 1.4} ${er * 0.4} ${er * 0.3} L ${-er * 0.4} ${er * 0.3} Q ${-ex} ${er * 1.4} ${-ex - er * 1.3} ${er * 0.9} Z`} fill="#111" stroke={INK} strokeWidth={0.03 * s} />
              <path d={`M ${-ex - er * 0.9} ${-er * 0.4} L ${-ex - er * 0.3} ${-er * 0.4}`} stroke="#fff" strokeWidth={0.02 * s} opacity={0.6} />
            </g>
          ) : null}
          {brow === "angry" ? <path d={`M ${-ex - er} ${-er * 1.6} L ${-ex + er} ${-er * 1.0} M ${ex + er} ${-er * 1.6} L ${ex - er} ${-er * 1.0}`} stroke={INK} strokeWidth={0.045 * s} strokeLinecap="round" /> : null}
          {brow === "worry" ? <path d={`M ${-ex - er} ${-er * 1.0} L ${-ex + er} ${-er * 1.6} M ${ex + er} ${-er * 1.0} L ${ex - er} ${-er * 1.6}`} stroke={INK} strokeWidth={0.045 * s} strokeLinecap="round" /> : null}
          {brow === "up" ? <path d={`M ${-ex - er} ${-er * 1.7} Q ${-ex} ${-er * 2.1} ${-ex + er} ${-er * 1.7} M ${ex - er} ${-er * 1.7} Q ${ex} ${-er * 2.1} ${ex + er} ${-er * 1.7}`} stroke={INK} strokeWidth={0.04 * s} fill="none" strokeLinecap="round" /> : null}
        </>
      ) : null}
      {lvl ? (
        <g>
          <ellipse cx={0} cy={my} rx={mw} ry={mh} fill="#7A1C2C" stroke={INK} strokeWidth={0.03 * s} />
          <ellipse cx={0} cy={my + mh * 0.5} rx={mw * 0.6} ry={mh * 0.4} fill="#F87171" />
        </g>
      ) : (
        <path d={eyes === "dead" ? `M ${-mw} ${my} L ${mw} ${my}` : brow === "worry" ? `M ${-mw} ${my + 0.03 * s} Q 0 ${my - 0.04 * s} ${mw} ${my + 0.03 * s}` : `M ${-mw} ${my - 0.02 * s} Q 0 ${my + 0.07 * s} ${mw} ${my - 0.02 * s}`} stroke={INK} strokeWidth={0.035 * s} fill="none" strokeLinecap="round" />
      )}
      {sweat ? <path d={`M ${0.42 * s} ${-0.2 * s} C ${0.47 * s} ${-0.12 * s} ${0.48 * s} ${-0.06 * s} ${0.42 * s} ${-0.04 * s} C ${0.36 * s} ${-0.06 * s} ${0.37 * s} ${-0.12 * s} ${0.42 * s} ${-0.2 * s} Z`} fill="#7DD3FC" stroke={INK} strokeWidth={0.015 * s} /> : null}
    </g>
  );
};

const Toon: React.FC<{ it: Extract<Item, { k: "toon" }>; at: number; talk: TalkFn; T: (a: Anchor) => number }> = ({ it, at, talk, T }) => {
  const f = useCurrentFrame();
  const h = it.h ?? 420;
  const m = it.who ? talk(f, it.who) : { mouth: 0, vis: "M" as Vis };
  const lvl = m.mouth;
  const enter = it.enter ?? "pop";
  const p = pop(f, at, 9);
  let x = it.x, y = it.y;
  if (it.moveTo && it.moveAt) {
    const q = interpolate(f, [T(it.moveAt[0]), T(it.moveAt[1])], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    x += (it.moveTo[0] - it.x) * q;
    y += (it.moveTo[1] - it.y) * q;
  }
  const dropY = enter === "drop" ? interpolate(f, [at, at + 10], [-900, 0], { ...clamp, easing: Easing.out(Easing.bounce) }) : 0;
  const slideX = enter === "slide" ? interpolate(f, [at, at + 12], [800, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) }) : 0;
  const sc = enter === "pop" ? p : 1;
  const sq = lvl ? 1 + Math.sin(f / 2.2) * 0.025 * lvl : 1 + Math.sin(f / 14) * 0.015;
  const rot = (it.rot ?? 0) + (it.wobble || lvl ? Math.sin(f / 6) * 3 : 0);
  const look = Math.sin(f / 40) * 0.6;
  return (
    <div style={{ position: "absolute", left: x + slideX - h / 2, top: y + dropY - h, width: h, height: h, scale: `${sc * (it.flip ? -1 : 1)} ${sc / sq}`, rotate: `${rot}deg`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, fontSize: h * 0.82, lineHeight: `${h}px`, textAlign: "center", filter: "drop-shadow(0 10px 8px rgba(0,0,0,0.3))" }}>{it.e}</div>
      {it.face !== "none" ? (
        <svg width={h} height={h} viewBox={`${-h / 2} ${-h / 2} ${h} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible", transform: it.flip ? "scaleX(-1)" : undefined }}>
          <g transform={`translate(0 ${(it.fy ?? -0.02) * h}) scale(${it.fs ?? 1})`}>
            <Face s={h * 0.62} mouth={lvl} vis={m.vis} eyes={it.eyes ?? "open"} brow={it.brow} look={look} f={f + Math.round(it.x)} mode={it.face === "mouth" ? "mouth" : "full"} shades={it.shades} sweat={it.sweat} />
          </g>
        </svg>
      ) : null}
    </div>
  );
};

/* ---------------- format blocks (screen space 1080x1920) ---------------- */
const Card: React.FC<{ at: number; head?: string; text: string; y?: number; size?: number; color?: string; e?: string }> = ({ at, head, text, y = 760, size = 74, color = C.yellow, e }) => {
  const f = useCurrentFrame();
  const sz = text.length > 60 ? size * 0.72 : text.length > 36 ? size * 0.86 : size;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, translate: "0 -50%", scale: String(pop(f, at, 10)), rotate: `${Math.sin(f / 30) * 0.8 - 1}deg` }}>
      {head ? (
        <div style={{ textAlign: "center", marginBottom: -26, position: "relative", zIndex: 2 }}>
          <span style={{ display: "inline-block", background: color, border: `6px solid ${INK}`, borderRadius: 40, padding: "4px 30px", fontFamily: DISPLAY, fontSize: 50, color: INK, rotate: "-3deg" }}>{head}</span>
        </div>
      ) : null}
      <div style={{ background: "#fff", border: `8px solid ${INK}`, borderRadius: 40, boxShadow: `0 16px 0 ${INK}`, padding: "48px 36px 34px", textAlign: "center", fontFamily: DISPLAY, fontSize: sz, lineHeight: 1.08, color: INK }}>
        {e ? <div style={{ fontSize: 130, lineHeight: 1.1, marginBottom: 6 }}>{e}</div> : null}
        {text}
      </div>
    </div>
  );
};
const Count: React.FC<{ at: number; to: number; n?: number; y?: number; label?: string }> = ({ at, to, n = 3, y = 1180, label }) => {
  const f = useCurrentFrame();
  if (f < at || f >= to) return null;
  const per = (to - at) / n;
  const k = Math.min(n - 1, Math.floor((f - at) / per));
  const lf = f - at - k * per;
  const s = interpolate(lf, [0, 6, per], [1.6, 1, 0.92], clamp);
  const ring = interpolate(lf, [0, per], [1, 0], clamp);
  const R = 150;
  return (
    <div style={{ position: "absolute", left: 540 - 190, top: y - 190, width: 380, height: 380 }}>
      <svg width={380} height={380} style={{ position: "absolute" }}>
        <circle cx={190} cy={190} r={R} fill={C.yellow} stroke={INK} strokeWidth={12} />
        <circle cx={190} cy={190} r={R + 16} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray={`${2 * Math.PI * (R + 16) * ring} 9999`} transform="rotate(-90 190 190)" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 230, color: INK, scale: String(s) }}>{n - k}</div>
      {label ? <div style={{ position: "absolute", top: 400, left: -200, right: -200, textAlign: "center", fontFamily: DISPLAY, fontSize: 56, color: "#fff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill" }}>{label}</div> : null}
    </div>
  );
};
const Verdict: React.FC<{ at: number; v: "MITOS" | "FAKTA" | "SETENGAH"; y?: number }> = ({ at, v, y = 760 }) => {
  const f = useCurrentFrame();
  const col = v === "MITOS" ? "#DC2626" : v === "FAKTA" ? "#16A34A" : "#F59E0B";
  const ic = v === "MITOS" ? "❌" : v === "FAKTA" ? "✅" : "🤏";
  const txt = v === "SETENGAH" ? "SETENGAH BENER" : v;
  const s = interpolate(f, [at, at + 6], [3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, translate: "0 -50%", textAlign: "center", opacity: appear(f, at, 3) }}>
      <span style={{ display: "inline-block", scale: String(s), rotate: "-8deg", border: `14px solid ${col}`, borderRadius: 30, padding: "10px 40px", background: "rgba(255,255,255,0.94)", fontFamily: DISPLAY, fontSize: v === "SETENGAH" ? 110 : 170, color: col, boxShadow: `0 14px 0 ${INK}` }}>
        {txt} {ic}
      </span>
    </div>
  );
};
const Num: React.FC<{ at: number; from?: number; to: number; dur?: number; suffix?: string; prefix?: string; y?: number; size?: number; label?: string; color?: string }> = ({ at, from = 0, to, dur = 24, suffix = "", prefix = "", y = 760, size = 190, label, color = C.yellow }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dec = Math.abs(to) < 10 && to % 1 !== 0 ? 1 : 0;
  const s = v.toLocaleString("id-ID", { maximumFractionDigits: dec, minimumFractionDigits: dec });
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, at, 9)) }}>
      <div style={{ fontFamily: DISPLAY, fontSize: (prefix + s + suffix).length > 9 ? size * 0.7 : size, lineHeight: 1, color, WebkitTextStroke: `${size / 14}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${size / 12}px 0 ${INK}` }}>{prefix}{s}{suffix}</div>
      {label ? <div style={{ display: "inline-block", marginTop: 18, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "6px 24px", fontFamily: DISPLAY, fontSize: 50, color: INK }}>{label}</div> : null}
    </div>
  );
};
const Rank: React.FC<{ at: number; n: number; label: string; e: string; color?: string }> = ({ at, n, label, e, color }) => {
  const f = useCurrentFrame();
  const col = color ?? (n === 1 ? "#FACC15" : n === 2 ? "#E5E7EB" : "#F59E0B");
  const x = interpolate(f, [at, at + 10], [-500, 0], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  return (
    <>
      <div style={{ position: "absolute", left: 40 + x, top: 560, width: 250, height: 250, borderRadius: "50%", background: col, border: `12px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 170, color: INK, rotate: "-8deg" }}>#{n}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, textAlign: "center", scale: String(pop(f, at + 6, 10)) }}>
        <span style={{ display: "inline-block", maxWidth: 940, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, padding: "10px 30px", fontFamily: DISPLAY, fontSize: label.length > 22 ? 62 : 78, lineHeight: 1.05, color: INK }}>{label}</span>
      </div>
      <div style={{ position: "absolute", left: 340, top: 540, width: 600, height: 420, fontSize: 330, lineHeight: "420px", textAlign: "center", scale: String(pop(f, at + 3, 8)), rotate: `${Math.sin(f / 10) * 4}deg` }}>{e}</div>
    </>
  );
};
const Timer: React.FC<{ at: number; to: number; from?: number; y?: number; label?: string; after?: string }> = ({ at, to, from = 3, y = 860, label = "PAUSE PAS 0,00!", after = "Dapet? Screenshot, kirim di komen! 📸" }) => {
  const f = useCurrentFrame();
  // value hits exactly 0.00 on frame at + from*30 (one frame only)
  const v = from - (f - at) / 30;
  const done = f >= to;
  const shown = Math.abs(v) < 0.005 ? "0,00" : (v < 0 ? "-" : "") + Math.abs(v).toFixed(2).replace(".", ",");
  const zero = Math.abs(v) < 0.005;
  const near = v < 0.6 && v > -0.2;
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: y - 200, height: 400, background: zero ? "#16A34A" : "#111827", border: `12px solid ${INK}`, borderRadius: 50, boxShadow: `0 18px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", scale: String(pop(f, at - 8, 10) * (near ? 1 + Math.sin(f) * 0.01 : 1)) }}>
        <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 230, color: v < 0 ? "#F87171" : near ? "#FDE047" : "#4ADE80", letterSpacing: 4 }}>{done ? "⏱️" : shown}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: y + 250, textAlign: "center", fontFamily: DISPLAY, fontSize: 70, color: C.yellow, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{done ? after : label}</div>
    </>
  );
};
const KEYS = [60, 62, 64, 65, 67, 69, 71, 72];
const KEYN = ["DO", "RE", "MI", "FA", "SOL", "LA", "SI", "DO'"];
const Notes: React.FC<{ at: number; seq: (number | null)[]; step?: number; lead?: number; y?: number; label?: string; you?: number }> = ({ at, seq, step = 0.45, lead = 0.25, y = 1080, label, you }) => {
  const f = useCurrentFrame();
  const t = (f - at) / 30 - lead;
  const i = Math.floor(t / step);
  const cur = t >= 0 && i < seq.length ? seq[i] : null;
  const yourTurn = you !== undefined && f >= you;
  const kw = 120;
  return (
    <>
      <div style={{ position: "absolute", left: 540 - (KEYS.length * kw) / 2, top: y, display: "flex", scale: String(pop(f, at - 10, 10)) }}>
        {KEYS.map((k, j) => {
          const on = cur === k && (t - i * step) < step * 0.8;
          return (
            <div key={k} style={{ width: kw, height: 430, marginLeft: j ? -6 : 0, background: on ? C.yellow : "#fff", border: `6px solid ${INK}`, borderRadius: "0 0 22px 22px", translate: `0 ${on ? 14 : 0}px`, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 18, fontFamily: DISPLAY, fontSize: 36, color: INK, boxShadow: on ? "0 0 40px #FDE047" : `0 10px 0 ${INK}` }}>{KEYN[j]}</div>
          );
        })}
      </div>
      {/* note trail */}
      <div style={{ position: "absolute", left: 60, right: 60, top: y - 170, display: "flex", justifyContent: "center", gap: 12 }}>
        {seq.map((n, j) => {
          const shown = t >= j * step;
          const kn = n === null ? "–" : KEYN[KEYS.indexOf(n)] ?? "?";
          return <div key={j} style={{ opacity: shown ? 1 : 0.25, scale: String(shown ? pop(f, at + Math.round((lead + j * step) * 30), 10) : 1), background: shown ? "#fff" : "rgba(255,255,255,0.5)", border: `5px solid ${INK}`, borderRadius: 18, padding: "4px 10px", fontFamily: DISPLAY, fontSize: 40, color: INK }}>{yourTurn ? "?" : kn}</div>;
        })}
      </div>
      {label || yourTurn ? <div style={{ position: "absolute", left: 0, right: 0, top: y + 470, textAlign: "center", fontFamily: DISPLAY, fontSize: 72, color: C.yellow, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", scale: String(yourTurn ? pop(f, you!, 9) : 1) }}>{yourTurn ? "GILIRAN LU! 🎤" : label}</div> : null}
    </>
  );
};
const Crowd: React.FC<{ at: number; e: string; n: number; cols?: number; y?: number; size?: number; stagger?: number }> = ({ at, e, n, cols = 8, y = 700, size = 110, stagger = 1.2 }) => {
  const f = useCurrentFrame();
  const w = 1080 / cols;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const a = at + Math.round(i * stagger);
        if (f < a) return null;
        return <div key={i} style={{ position: "absolute", left: c * w + w / 2 + (r % 2) * (w / 2) - size / 2 + (random(`cx${i}`) - 0.5) * 16, top: y + r * size * 0.95, fontSize: size * 0.9, lineHeight: 1, scale: String(pop(f, a, 9)), translate: `0 ${Math.sin(f / 5 + i) * 4}px` }}>{e}</div>;
      })}
    </>
  );
};
const Rain: React.FC<{ at: number; e: string; n?: number }> = ({ at, e, n = 16 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const t = f - at - i * 3;
        if (t < 0) return null;
        const x = 60 + random(`rx${i}`) * 960;
        const yy = -150 + t * (18 + random(`rv${i}`) * 10);
        return <div key={i} style={{ position: "absolute", left: x, top: yy, fontSize: 90 + random(`rs${i}`) * 50, rotate: `${t * (random(`rr${i}`) - 0.5) * 8}deg` }}>{e}</div>;
      })}
    </>
  );
};
const Title: React.FC<{ at: number; text: string; y?: number; size?: number; color?: string }> = ({ at, text, y = 330, size = 96, color = C.yellow }) => {
  const f = useCurrentFrame();
  const sz = text.length > 26 ? size * 0.7 : text.length > 16 ? size * 0.84 : size;
  return (
    <div style={{ position: "absolute", left: 30, right: 230, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, at, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: sz, lineHeight: 1.0, color, WebkitTextStroke: `${sz / 16}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${sz / 14}px 0 ${INK}` }}>{text}</div>
  );
};

/* ---------------- foto asli ---------------- */
export const Credit: React.FC<{ text: string; y?: number }> = ({ text, y = 1535 }) => (
  <div style={{ position: "absolute", left: 24, top: y, maxWidth: 760, padding: "4px 12px", borderRadius: 10, background: "rgba(0,0,0,0.45)", color: "#F8FAFC", fontFamily: "sans-serif", fontSize: 20, lineHeight: 1.2 }}>📷 {text}</div>
);
const PhotoBg: React.FC<{ src: string; blur?: number; dark?: number; kb?: number; bf: number; to: number; pos?: string }> = ({ src, blur = 0, dark = 0.15, kb = 0.08, bf, to, pos = "50% 50%" }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [bf, to], [1.04, 1.04 + kb], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(z), filter: `blur(${blur}px) saturate(1.08) contrast(1.04)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(rgba(0,0,0,${dark + 0.25}) 0%, rgba(0,0,0,${dark}) 35%, rgba(0,0,0,${dark}) 70%, rgba(0,0,0,${dark + 0.3}) 100%)` }} />
    </AbsoluteFill>
  );
};
/* foto sebagai set di dunia 2,5D (karakter berdiri di depannya) */
const PhotoSet: React.FC<{ src: string; dark?: number }> = ({ src, dark = 0.1 }) => (
  <AbsoluteFill>
    <Img src={staticFile(src)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />
    <AbsoluteFill style={{ background: `rgba(10,15,30,${dark})` }} />
  </AbsoluteFill>
);
const Photo: React.FC<{ at: number; it: Extract<Item, { k: "photo" }> }> = ({ at, it }) => {
  const f = useCurrentFrame();
  const w = it.w ?? 760, h = it.h ?? Math.round(w * 0.72);
  const sc = pop(f, at, 9);
  const kb = 1 + ((f - at) / 300) * (it.kb ?? 0.12);
  const fr = it.frame ?? "polaroid";
  const pad = fr === "polaroid" ? 22 : 0;
  return (
    <div style={{ position: "absolute", left: (it.x ?? 540) - w / 2 - pad, top: (it.y ?? 900) - h / 2 - pad, width: w + pad * 2, padding: pad, paddingBottom: fr === "polaroid" ? (it.label ? 84 : 40) : 0, background: fr === "polaroid" ? "#FBFAF5" : "transparent", borderRadius: fr === "circle" ? "50%" : 10, boxShadow: "0 22px 40px rgba(0,0,0,0.45)", rotate: `${it.rot ?? -3}deg`, scale: String(sc), boxSizing: "content-box" }}>
      <div style={{ width: w, height: h, overflow: "hidden", borderRadius: fr === "circle" ? "50%" : 4, border: fr === "plain" ? `6px solid ${INK}` : undefined }}>
        <Img src={staticFile(it.src)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(kb) }} />
      </div>
      {fr === "polaroid" && it.label ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: DISPLAY, fontSize: 46, color: INK }}>{it.label}</div> : null}
      {fr === "polaroid" ? <div style={{ position: "absolute", left: "50%", top: -18, width: 150, height: 40, translate: "-50% 0", rotate: "4deg", background: "rgba(253,230,138,0.85)" }} /> : null}
      {it.credit ? <div style={{ position: "absolute", left: 0, top: "100%", marginTop: 10, color: "#F8FAFC", fontFamily: "sans-serif", fontSize: 19, textShadow: "0 2px 4px #000", width: w + pad * 2, rotate: `${-(it.rot ?? -3)}deg` }}>📷 {it.credit}</div> : null}
    </div>
  );
};

/* ---------------- engine ---------------- */
export const makeShort = (raw: unknown, spec: Spec) => {
  const { K, L, D, talk } = makeData(raw);
  const T = (a: Anchor): number => {
    if (typeof a === "number") return a;
    const m = a.match(/^(l\d+)(\.end)?(?::([^#+-]+(?:-[a-zA-Z][^#+-]*)*)(?:#(\d+))?)?([+-]\d+)?$/);
    if (!m) throw new Error(`bad anchor ${a}`);
    const [, id, end, word, occ, off] = m;
    const l = L[id];
    if (!l) throw new Error(`no line ${id}`);
    let fr = end ? l.b : l.a;
    if (word) {
      const ws = K.words.filter((w) => w.s >= l.start - 0.02 && w.s <= l.end + 0.02 && norm(w.t) === norm(word));
      const w = ws[Number(occ ?? 0)];
      if (!w) throw new Error(`word ${word} not in ${id}`);
      fr = Math.round(w.s * 30);
    }
    return fr + (off ? Number(off) : 0);
  };
  const beats = spec.beats.map((b) => ({ ...b, f: T(b.from) }));
  const tags = (spec.tags ?? []).map(([a, t]) => [T(a), t] as [number, string]);
  const srcs = (spec.sources ?? []).map(([a, b, t]) => [T(a), T(b), t] as [number, number, string]);
  const exprs = (spec.expr ?? []).map(([a, e]) => [T(a), e] as [number, Expr]);

  const Itm: React.FC<{ it: Item; bf: number }> = ({ it, bf }) => {
    const f = useCurrentFrame();
    const at = it.at !== undefined ? T(it.at) : bf;
    if (f < at && !["toon", "person", "char", "fotokepala"].includes(it.k)) return null;
    if (f < at && it.k === "toon") return null;
    if (it.out !== undefined && f >= T(it.out)) return null;
    const animP: Record<string, number> = {};
    for (const [key, a0, a1, v0, v1] of it.anim ?? []) animP[key] = interpolate(f, [T(a0), Math.max(T(a0) + 1, T(a1))], [v0, v1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    const mv = (node: React.ReactNode) => {
      if (!it.move) return node;
      const [m0, m1, dx, dy] = it.move;
      const k = interpolate(f, [T(m0), Math.max(T(m0) + 1, T(m1))], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
      return <div style={{ position: "absolute", inset: 0, translate: `${dx * k}px ${dy * k}px` }}>{node}</div>;
    };
    switch (it.k) {
      case "toon": return <Toon it={it} at={at} talk={talk} T={T} />;
      case "person": {
        const tk = it.who ? talk(f, it.who).mouth > 0 : false;
        return <Person p={PEOPLE[it.p] ?? ABANG} x={it.x} y={it.y} h={it.h ?? 480} eyes={it.eyes ?? "open"} mouth={tk ? "open" : it.mouth ?? "smile"} talking={tk} armL={it.armL ?? 10} armR={it.armR ?? 10} flip={it.flip} sitting={it.sitting} kitiw={it.kitiw} />;
      }
      case "prop": {
        const P = { ...(it.props as Record<string, unknown>), ...animP } as never;
        const node = it.p === "clock" ? <WallClock {...(P as object as React.ComponentProps<typeof WallClock>)} /> : it.p === "cups" ? <Cups {...(P as object as React.ComponentProps<typeof Cups>)} /> : it.p === "rambu" ? <Rambu {...(P as object as React.ComponentProps<typeof Rambu>)} /> : it.p === "sleeper" ? <Sleeper {...(P as object as React.ComponentProps<typeof Sleeper>)} /> : it.p === "co2" ? <Co2 {...(P as object as React.ComponentProps<typeof Co2>)} /> : it.p === "flower" ? <Flower {...(P as object as React.ComponentProps<typeof Flower>)} /> : <Hole {...(P as object as React.ComponentProps<typeof Hole>)} />;
        return mv(node);
      }
      case "char": {
        const t = it.who ? talk(f, it.who) : { mouth: 0, vis: "M" as Vis };
        const P = { ...(it.props as Record<string, unknown>), ...animP, ...t } as never;
        if (it.c === "mosquito") return mv(<Mosquito {...(P as object as React.ComponentProps<typeof Mosquito>)} />);
        if (it.c === "cat") return <Cat {...(P as object as React.ComponentProps<typeof Cat>)} />;
        if (it.c === "fish") return <Fish {...(P as object as React.ComponentProps<typeof Fish>)} />;
        if (it.c === "roach") return <Roach {...(P as object as React.ComponentProps<typeof Roach>)} />;
        return <Baby {...(P as object as React.ComponentProps<typeof Baby>)} />;
      }
      case "photo": return <Photo at={at} it={it} />;
      case "fotokepala": return mv(<FotoKepala {...it} />);
      case "emo": return <div style={{ position: "absolute", left: 0, top: it.bob ? Math.sin(f / 6) * 8 : 0 }}><Emo e={it.e} x={it.x} y={it.y} size={it.size ?? 120} at={at} rot={it.rot ?? 0} /></div>;
      case "bubble": return <Meong at={at} x={it.x} y={it.y} text={it.text} size={it.size ?? 48} rot={it.rot ?? -4} />;
      case "stamp": return <Stamp text={it.text} at={at} x={540} y={it.y ?? 1775} rot={it.rot ?? -6} size={it.size ?? 80} color={it.color} />;
      case "title": return <Title at={at} text={it.text} y={it.y} size={it.size} color={it.color} />;
      case "card": return <Card at={at} head={it.head} text={it.text} y={it.y} size={it.size} color={it.color} e={it.e} />;
      case "count": return <Count at={at} to={T(it.to)} n={it.n} y={it.y} label={it.label} />;
      case "verdict": return <Verdict at={at} v={it.v} y={it.y} />;
      case "num": return <Num at={at} from={it.from} to={it.to} dur={it.dur} suffix={it.suffix} prefix={it.prefix} y={it.y} size={it.size} label={it.label} color={it.color} />;
      case "rank": return <Rank at={at} n={it.n} label={it.label} e={it.e} color={it.color} />;
      case "timer": return <Timer at={at} to={T(it.to)} from={it.from} y={it.y} label={it.label} after={it.after} />;
      case "notes": return <Notes at={at} seq={it.seq} step={it.step} lead={it.lead} y={it.y} label={it.label} you={it.you !== undefined ? T(it.you) : undefined} />;
      case "crowd": return <Crowd at={at} e={it.e} n={it.n} cols={it.cols} y={it.y} size={it.size} stagger={it.stagger} />;
      case "rain": return <Rain at={at} e={it.e} n={it.n} />;
      case "chart": return <PitchChart at={at} x={it.x ?? 540} y={it.y ?? 900} dir={it.dir} label={it.label} color={it.color} />;
      case "speed": return <Speed at={at} cy={it.cy ?? 1100} op={0.5} />;
      case "impact": return <Impact at={at} x={it.x ?? 540} y={it.y ?? 1000} r={it.r ?? 140} />;
    }
  };

  const BeatView: React.FC<{ b: (typeof beats)[number]; to: number }> = ({ b, to }) => {
    const f = useCurrentFrame();
    const bg = b.bg;
    const actor = (it: Item) => it.scene ?? ["toon", "person", "char", "prop", "fotokepala"].includes(it.k);
    if ("set" in bg) {
      const SetC = { kitchen: <Kitchen dark={bg.dark} />, living: <LivingRoom />, petshop: <PetShop />, lab: <Lab board="" />, prehistoric: <Prehistoric dino={1} />, kampung: <Kampung />, malam: <Kampung night />, delivery: <DeliveryRoom />, kamar: <Bedroom dark={bg.dark ?? 0.6} />, foto: <PhotoSet src={bg.src ?? ""} dark={bg.dark} /> }[bg.set];
      const cx = interpolate(f, [b.f, to], [bg.cx ?? 960, bg.cx2 ?? bg.cx ?? 960], { ...clamp, easing: Easing.inOut(Easing.quad) });
      const z = interpolate(f, [b.f, to], [bg.z ?? 1.1, bg.z2 ?? (bg.z ?? 1.1) * 1.06], clamp);
      return (
        <>
          <Win cx={cx} z={z} ay={bg.ay} sy={bg.sy} light={bg.light ?? "siang"} bg={SetC} punch={(bg.punch ?? []).map((a) => [T(a), 0.07] as [number, number])} shake={(bg.shake ?? []).map((a) => [T(a), 20] as [number, number])}>
            {b.items.filter(actor).map((it, i) => <Itm key={i} it={it} bf={b.f} />)}
          </Win>
          {b.items.filter((it) => !actor(it)).map((it, i) => <Itm key={`s${i}`} it={it} bf={b.f} />)}
        </>
      );
    }
    return (
      <>
        {"photo" in bg ? <PhotoBg src={bg.photo} blur={bg.blur} dark={bg.dark} kb={bg.kb} bf={b.f} to={to} pos={bg.pos} /> : "burst" in bg ? <AbsoluteFill><Burst a={bg.burst[0]} b={bg.burst[1]} /></AbsoluteFill> : "grad" in bg ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${bg.grad[0]}, ${bg.grad[1]})` }} /> : <AbsoluteFill style={{ background: bg.solid }} />}
        {b.items.map((it, i) => <Itm key={i} it={it} bf={b.f} />)}
        {"photo" in bg && bg.credit ? <Credit text={bg.credit} /> : null}
      </>
    );
  };

  const Comp: React.FC = () => {
    const f = useCurrentFrame();
    const tag = tags.filter(([a]) => f >= a).pop()?.[1] ?? "cerita khayalan";
    const src = srcs.find(([a, b]) => f >= a && f < b);
    const expr = (fr: number): Expr => exprs.filter(([a]) => fr >= a).pop()?.[1] ?? "normal";
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {beats.map((b, i) => {
          const to = i + 1 < beats.length ? beats[i + 1].f : K.frames + 1;
          return <Shot key={i} from={b.f} to={to} type={b.type ?? "cut"}><BeatView b={b} to={to} /></Shot>;
        })}
        {src ? <Source at={src[0] + 4} text={src[2]} /> : null}
        <ReadGrad />
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)" }} />
        <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
        <Tag text={tag} />
        {spec.names ? <Speaker k={K} names={spec.names} top={1440} /> : null}
        <VCaptions d={D} y={1610} />
        {spec.giveaway !== false ? <GiveFront /> : null}
        <VChrome d={D} />
        <Grain />
        <Audio src={staticFile(spec.audio)} />
      </AbsoluteFill>
    );
  };
  return { Comp, frames: K.frames, T };
};
