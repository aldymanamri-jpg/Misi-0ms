import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing, random } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame, WarpCtx } from "../ep04/frame";
import { C, DISPLAY, FONT, pop, appear, clamp, Stamp, Grain } from "../ep04/lib";
import { Person, LO } from "../ep04/People";
import { Shot, HouseEnv, WarkopEnv, BedroomEnv, Burst } from "../ep04/kit";
import { Emo } from "../ep04/Ojol";
import { Gang, MangoTree } from "../ep04/Wapres";
import { VCaptions, VNarrator, VChrome, GiveFront, SD } from "../ep04/shorts/VKit";
import { Expr } from "../ep04/Mascot";
import { Cat, Bowl, Clock, Vis, squash, jump, hopPose } from "./Cat";
import raw from "./data.json";

type Line = { id: string; who: string; start: number; end: number; text: string };
type KD = { fps: number; frames: number; lines: Line[]; words: { t: string; s: number; e: number; who: string }[]; mouthN: number[]; mouthC: number[] };
const K = raw as unknown as KD;
export const KUCING_FRAMES = K.frames;
const D: SD = { frames: K.frames, janji: 999999, mouth: K.mouthN, words: K.words };

const L = Object.fromEntries(K.lines.map((l) => [l.id, { ...l, a: Math.round(l.start * 30), b: Math.round(l.end * 30) }]));
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
const W = (t: string, after = 0) => {
  for (const w of K.words) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return after;
};

/** Full-bleed 9:16 camera onto the 1920x1080 scene. z>=1 zooms in, anchored at the floor (scene bottom = screen bottom). */
const Titles: React.FC<{ items: [number, string, string?][]; y?: number; size?: number }> = ({ items, y = 330, size = 84 }) => {
  const f = useCurrentFrame();
  let k = -1;
  items.forEach(([at], i) => {
    if (f >= at) k = i;
  });
  if (k < 0) return null;
  const [at, t, col] = items[k];
  const sz = t.length > 26 ? size * 0.72 : t.length > 16 ? size * 0.85 : size;
  return (
    <div style={{ position: "absolute", left: 30, right: 230, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, at, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: sz, lineHeight: 1.0, color: col ?? C.yellow, WebkitTextStroke: `${sz / 18}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${sz / 14}px 0 ${C.ink}`, letterSpacing: 1 }}>
      {t}
    </div>
  );
};

/** name tag above captions while a cat is talking */
const Speaker: React.FC = () => {
  const f = useCurrentFrame();
  const l = K.lines.find((q) => f >= q.start * 30 - 3 && f <= q.end * 30 + 6);
  if (!l || l.who === "nar") return null;
  const name = l.who === "oren" ? "🐱 SI OREN" : "🐱 SI BELANG";
  const col = l.who === "oren" ? "#F59E3B" : "#fff";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 808, textAlign: "center" }}>
      <span style={{ display: "inline-block", scale: String(pop(f, Math.round(l.start * 30) - 3, 10)), background: col, border: `5px solid ${C.ink}`, borderRadius: 30, padding: "4px 24px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>{name}</span>
    </div>
  );
};

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", right: 24, top: 1858, background: "rgba(0,0,0,0.55)", borderRadius: 12, padding: "4px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#fff" }}>{text}</div>
);

const Meong: React.FC<{ at: number; x: number; y: number; text?: string; size?: number; rot?: number; out?: number }> = ({ at, x, y, text = "MEONG!", size = 64, rot = -6, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(pop(f, at, 8)), rotate: `${rot}deg`, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 26, padding: "4px 18px", fontFamily: DISPLAY, fontSize: size, color: C.ink, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

const PAKRT = { skin: "#C98E63", skinShade: "#A8744E", hair: "peci" as const, hairColor: "#141414", shirt: "#8B5E34", shirtShade: "#6E4826", mustache: true, belly: 0.4 };

/* =================== camera + FX =================== */
type Punch = [number, number]; // [frame, extra zoom]
type LightMode = "pagi" | "siang" | "malam" | "warung" | "pink" | "none";
/** 2.5D light pass: beams, colour grade, dust, vignette (screen space) */
const Light: React.FC<{ mode: LightMode }> = ({ mode }) => {
  const f = useCurrentFrame();
  if (mode === "none") return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(30,10,0,0.35) 100%)", pointerEvents: "none" }} />;
  const beams = mode === "pagi" || mode === "warung";
  const grade = { pagi: "rgba(255,190,110,0.16)", siang: "rgba(255,230,170,0.10)", malam: "rgba(40,70,170,0.30)", warung: "rgba(255,170,90,0.14)", pink: "rgba(255,120,170,0.14)" }[mode];
  return (
    <>
      <AbsoluteFill style={{ background: grade, mixBlendMode: mode === "malam" ? "multiply" : "soft-light", pointerEvents: "none" }} />
      {mode === "malam" ? <div style={{ position: "absolute", right: -120, top: 120, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,225,255,0.45), rgba(200,225,255,0) 70%)", mixBlendMode: "screen" }} /> : null}
      {beams ? (
        <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
          <svg width={1080} height={1920}>
            <defs>
              <linearGradient id={`bm${mode}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgba(255,236,190,0.5)" />
                <stop offset="1" stopColor="rgba(255,236,190,0)" />
              </linearGradient>
            </defs>
            {[0, 1, 2].map((i) => (
              <polygon key={i} points={`${-60 + i * 150},0 ${30 + i * 150},0 ${820 + i * 190},1920 ${560 + i * 190},1920`} fill={`url(#bm${mode})`} opacity={0.45 + 0.15 * Math.sin(f / 20 + i)} />
            ))}
          </svg>
        </AbsoluteFill>
      ) : null}
      {Array.from({ length: mode === "malam" ? 12 : 22 }).map((_, i) => {
        const x = 60 + random(`dx${i}`) * 960 + Math.sin(f / 30 + i) * 30;
        const y = 300 + random(`dy${i}`) * 1500 - ((f * (0.6 + random(`ds${i}`))) % 300);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 7, height: 7, borderRadius: "50%", background: mode === "malam" ? "rgba(210,230,255,0.8)" : "rgba(255,248,220,0.85)", filter: "blur(1.5px)" }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 48%, rgba(30,10,0,0.42) 100%)", pointerEvents: "none" }} />
    </>
  );
};

/** Full-bleed 9:16 2.5D camera. Scene point (cx, ay) lands at screen (540, sy).
 *  `bg` = environment plane: soft focus + slower parallax; children = sharp subject plane with contact shading. */
const Win: React.FC<{ cx?: number; z?: number; ay?: number; sy?: number; punch?: Punch[]; shake?: Punch[]; bg?: React.ReactNode; bgBlur?: number; par?: number; light?: LightMode; children: React.ReactNode }> = ({ cx = 960, z = 1, ay = 1080, sy = 1920, punch = [], shake = [], bg, bgBlur = 3, par = 0.55, light = "none", children }) => {
  const f = useCurrentFrame();
  let zz = Math.max(1, z);
  for (const [at, amt] of punch) {
    const p = interpolate(f, [at, at + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
    zz *= 1 + amt * p;
  }
  let ox = 0, oy = 0;
  for (const [at, amp] of shake) {
    const k = f - at;
    if (k >= 0 && k < 22) {
      const d = amp * Math.exp(-k / 6);
      ox += d * Math.sin(k * 2.3);
      oy += d * Math.cos(k * 1.9);
    }
  }
  const sc = (1920 / 1080) * zz;
  const place = (x: number): React.CSSProperties => {
    let left = 540 - x * sc;
    let top = sy - ay * sc;
    left = Math.min(0, Math.max(1080 - 1920 * sc, left));
    top = Math.min(0, Math.max(1920 - 1080 * sc, top));
    return { position: "absolute", left: left + ox, top: top + oy, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" };
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bg ? (
        <AbsoluteFill style={{ filter: `blur(${bgBlur}px)`, scale: "1.04" }}>
          <div style={place(960 + (cx - 960) * par)}>{bg}</div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ filter: "drop-shadow(0 16px 14px rgba(30,15,5,0.35))" }}>
        <div style={place(cx)}>{children}</div>
      </AbsoluteFill>
      <Light mode={light} />
    </AbsoluteFill>
  );
};

/** anime speed lines (screen space) */
const Speed: React.FC<{ at: number; out?: number; cx?: number; cy?: number; color?: string; op?: number }> = ({ at, out = 99999, cx = 540, cy = 1250, color = "#fff", op = 0.55 }) => {
  const f = useCurrentFrame();
  if (f < at || f > out) return null;
  const k = Math.floor(f / 2);
  const o = op * appear(f, at, 4) * interpolate(f, [out - 6, out], [1, 0], clamp);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o, pointerEvents: "none" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const a = (i / 46) * Math.PI * 2 + random(`a${i}${k}`) * 0.1;
        const r0 = 430 + random(`r${i}${k}`) * 220;
        const wdt = 4 + random(`w${i}${k}`) * 12;
        return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * 1500} y2={cy + Math.sin(a) * 1500} stroke={color} strokeWidth={wdt} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** impact star (scene or screen space) */
const Impact: React.FC<{ at: number; x: number; y: number; r?: number; color?: string }> = ({ at, x, y, r = 120, color = "#FFE14D" }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0 || k > 12) return null;
  const s = interpolate(k, [0, 4, 12], [0.3, 1.15, 1.3]);
  const o = interpolate(k, [0, 8, 12], [1, 1, 0]);
  const pts = Array.from({ length: 16 }).map((_, i) => {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i / 16) * Math.PI * 2;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  });
  return (
    <svg width={r * 3} height={r * 3} viewBox={`${-r * 1.5} ${-r * 1.5} ${r * 3} ${r * 3}`} style={{ position: "absolute", left: x - r * 1.5, top: y - r * 1.5, opacity: o, scale: String(s), overflow: "visible", pointerEvents: "none" }}>
      <polygon points={pts.join(" ")} fill={color} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};

/** falling emoji rain (screen space) */
const Rain: React.FC<{ at: number; e: string; n?: number }> = ({ at, e, n = 14 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`fx${i}`) * 1000 + 40;
        const sp = 18 + random(`fs${i}`) * 14;
        const y = 420 + (f - at - random(`fd${i}`) * 20) * sp;
        if (y < 420) return null;
        return <div key={i} style={{ position: "absolute", left: x - 45, top: y, fontSize: 90, rotate: `${(f - at) * (i % 2 ? 9 : -7)}deg` }}>{e}</div>;
      })}
    </>
  );
};

/** grayscale freeze-frame of a scene component */
const Freeze: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return (
    <WarpCtx.Provider value={[[0, at], [100000, at]]}>
      <AbsoluteFill style={{ filter: `grayscale(${appear(f, T.t07, 4)}) contrast(1.1)`, scale: String(interpolate(f, [T.t07, T.tKenape], [1, 1.08], clamp)) }}>{children}</AbsoluteFill>
    </WarpCtx.Provider>
  );
};

const Lift: React.FC<{ dy: number; children: React.ReactNode }> = ({ dy, children }) => <div style={{ position: "absolute", inset: 0, translate: `0 ${dy}px` }}>{children}</div>;

/* =================== timing =================== */
const a = (id: string) => L[id].a;
const T = (() => {
  const t02 = a("l02"), t03 = a("l03"), t04 = a("l04"), t05 = a("l05"), t06 = a("l06"), t07 = a("l07"), t08 = a("l08"), t09 = a("l09"), t10 = a("l10");
  return {
    t02, t03, t04, t05, t06, t07, t08, t09, t10,
    tTujuh: W("tujuh"), tMane: W("mane"), tGue: W("gue?"),
    tKuc: W("kucing", t02), tNgomong: W("ngomong.", t02),
    tSalmon: W("salmon.", t03), tBukan: W("bukan", t03), tMurah: W("murahan.", t03),
    tLapor: W("ngelaporin", t04), tNyolong: W("nyolong", t05), tMangga: W("mangga", t05), tNomor: W("nomor", t05), tTujuh2: W("tujuh!", t05),
    tGaji: W("gaji.", t06), tBayar: W("bayarannye", t06), tAsin: W("asin.", t06),
    tTunggu: W("tunggu.", t07), tKenape: W("kenape", t07), tManusia: W("manusia?", t07),
    tJarang: W("jarang", t08), tSesama: W("sesama", t08),
    tInduk: W("induknye.", t09), tPas: W("pas", t09), tNgeong2: W("ngeong", W("pas", t09)), tKite: W("kite.", t09),
    tNgomong2: W("ngomong", t10), tLu: W("lu", W("dulu.", t10)), tNgarti: W("ngarti.", t10), tDan: W("dan", t10),
  };
})();

/** lip-sync for a talking cat: open level from the cat VO track, mouth shape from the vowel being spoken */
const talk = (f: number, who: string): { mouth: number; vis: Vis } => {
  const t = f / 30;
  const w = K.words.find((q) => q.who === who && t >= q.s - 0.02 && t <= q.e + 0.02);
  if (!w) return { mouth: 0, vis: "M" };
  const s = norm(w.t);
  const vs = s.match(/[aiueo]/g) ?? ["a"];
  const p = (t - w.s) / Math.max(0.05, w.e - w.s);
  if (/^[mbp]/.test(s) && p < 0.15) return { mouth: 0, vis: "M" };
  const v = vs[Math.min(vs.length - 1, Math.max(0, Math.floor(p * vs.length)))].toUpperCase() as Vis;
  return { mouth: K.mouthC[f] ?? 0, vis: v };
};
/** generic chatter for background cats */
const chatter = (f: number, i: number, on: boolean) => ({ mouth: on && (f + i * 5) % 12 < 6 ? 2 : 0, vis: (["A", "O", "E", "U"] as Vis[])[Math.floor(f / 6 + i) % 4] });

/* =================== shots =================== */
const HookCat: React.FC<{ talking?: boolean }> = ({ talking = true }) => {
  const f = useCurrentFrame();
  const m = talking ? talk(f, "oren") : { mouth: 0, vis: "M" as Vis };
  return <Cat x={900} y={1065} h={400} coat="oren" eyes="half" angry ears="back" tail="swish" paw={18 + 14 * Math.abs(Math.sin(f / 3.2))} {...m} />;
};
const HookBg: React.FC<{ clockShake?: number }> = ({ clockShake = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HouseEnv mode="morning" doorOpen={1} />
      <div style={{ position: "absolute", inset: 0, rotate: `${clockShake ? Math.sin(f * 2.5) * clockShake : 0}deg`, transformOrigin: "760px 470px" }}>
        <Clock x={760} y={470} r={55} hh={7} mm={7} />
      </div>
    </>
  );
};

const S1a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={940} z={interpolate(f, [0, T.tMane], [1.12, 1.18])} punch={[[T.tTujuh, 0.06]]} light="pagi" bg={<HookBg clockShake={f >= T.tTujuh && f < T.tTujuh + 15 ? 8 : 0} />}>
      <HookCat />
      <Bowl x={1130} y={1070} s={0.8} />
    </Win>
  );
};
const S1b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 65%, #FF9B3D, #C2410C)" }} />
      <Speed at={T.tMane} cy={1250} color="#FFE3B3" op={0.6} />
      <Win cx={900} z={2.1} ay={790} sy={1330} shake={[[T.tGue, 26]]} light="none">
        <Cat x={900} y={1065} h={400} coat="oren" eyes="half" angry ears="back" tail="swish" vein lean={interpolate(f, [T.tMane, T.tMane + 6], [0, 6], clamp)} {...talk(f, "oren")} />
      </Win>
    </>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const coats = ["abu", "belang", "item", "oren", "abu"] as const;
  return (
    <Win cx={interpolate(f, [T.t02, T.t03 - 6], [380, 1540], { ...clamp, easing: (t) => t * t * (3 - 2 * t) })} z={1.0} punch={[[T.tKuc, 0.12]]} light="pagi" bg={<Gang mode="morning" />}>
      <>
        {coats.map((coat, i) => {
          const at = T.t02 + 2 + i * 20;
          const enter = interpolate(f, [at - 8, at], [380, 0], { ...clamp, easing: Easing.out(Easing.quad) });
          const s = squash(f, at);
          return <Cat key={i} x={380 + i * 290} y={1060} h={260} coat={coat} seed={i} dy={enter} sx={s.sx} sy={s.sy} flip={i % 2 === 1} eyes={i === 2 ? "side" : i === 4 ? "wide" : "open"} ears={i === 3 ? "perk" : "up"} tail={i % 2 ? "up" : "wag"} paw={i === 0 ? 60 + Math.sin(f / 3) * 25 : 0} {...chatter(f, i, f > at + 4)} />;
        })}
      </>
      {["Woi!", "Gosip nih…", "Ngantuk.", "Lapar!", "Nyang bener?"].map((t, i) => (
        <Meong key={i} at={T.t02 + 8 + i * 20} x={380 + i * 290} y={720} text={t} size={44} rot={i % 2 ? 5 : -5} />
      ))}
    </Win>
  );
};

const S3a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={interpolate(f, [T.t03, T.tBukan], [1.0, 1.1])} punch={[[T.tSalmon, 0.12]]} light="siang" bgBlur={0} bg={<AbsoluteFill><Burst a="#FFB347" b="#FF8C42" /></AbsoluteFill>}>
      <Cat x={930} y={1080} h={430} coat="oren" eyes={f >= T.tSalmon ? "star" : "half"} ears="perk" tail="up" headTilt={-8} paw={interpolate(f, [T.t03 + 4, T.t03 + 12], [0, 150], { ...clamp, easing: Easing.out(Easing.back(2)) })} {...talk(f, "oren")} />
      <div style={{ position: "absolute", left: 1040, top: 330 + Math.sin(f / 5) * 14, fontSize: 120, scale: String(pop(f, T.tSalmon, 8)) }}>{f >= T.tSalmon ? "🐟" : ""}</div>
      <Emo e="✨" x={1180} y={360} size={70} at={T.tSalmon + 3} />
      <Emo e="✨" x={1010} y={300} size={50} at={T.tSalmon + 6} />
    </Win>
  );
};
const S3b: React.FC = () => {
  const f = useCurrentFrame();
  const hit = T.tMurah;
  const pawA = interpolate(f, [hit - 8, hit - 2, hit + 2, hit + 14], [0, 30, 115, 40], clamp);
  const bx = interpolate(f, [hit, hit + 14], [1130, 1800], { ...clamp, easing: Easing.out(Easing.quad) });
  const by = interpolate(f, [hit, hit + 7, hit + 14], [1070, 860, 1000], clamp);
  return (
    <>
      <Win cx={1000} z={1.55} shake={[[hit, 22]]} light="siang" bgBlur={0} bg={<AbsoluteFill><Burst a="#FFB347" b="#FF8C42" /></AbsoluteFill>}>
        <Cat x={880} y={1080} h={430} coat="oren" eyes="half" angry ears="back" tail="swish" paw={pawA} {...talk(f, "oren")} />
        <div style={{ position: "absolute", inset: 0, rotate: `${interpolate(f, [hit, hit + 14], [0, 260], clamp)}deg`, transformOrigin: `${bx}px ${by - 45}px` }}>
          <Bowl x={bx} y={by} s={0.9} full="kibble" label="MURAH" />
        </div>
        <Impact at={hit} x={1130} y={1010} r={90} />
      </Win>
      <Speed at={hit} out={hit + 16} cx={540} cy={1400} op={0.7} />
    </>
  );
};

const S4a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={950} z={interpolate(f, [T.t04, T.t05], [1.0, 1.08])} light="siang" bg={<Gang mode="day"><MangoTree x={1230} y={1000} s={0.9} /></Gang>}>
      <>
        <Person p={PAKRT} x={interpolate(f, [T.t04, T.t04 + 40], [560, 790], clamp)} y={1065} h={430} eyes="open" mouth="smile" bob armL={Math.sin(f / 4) * 25} armR={-Math.sin(f / 4) * 25} />
        <Cat x={1090} y={1065} h={270} coat="belang" eyes="side" ears="perk" tail="wag" flip lookX={-10} />
      </>
      <Meong at={T.tLapor - 4} x={1090} y={730} text="🕵️ psst…" size={38} />
    </Win>
  );
};
const S4b: React.FC = () => {
  const f = useCurrentFrame();
  const h = hopPose(f, T.t05 - 2, 10, 70);
  const cx = interpolate(f, [T.t05 - 2, T.t05 + 8], [1090, 960], clamp);
  return (
    <Win cx={890} z={1.45} ay={1065} sy={1880} light="siang" bgBlur={5} bg={<Gang mode="day"><MangoTree x={1230} y={1000} s={0.9} /></Gang>}>
      <>
        <Person p={PAKRT} x={790} y={1065} h={430} eyes="side" mouth="flat" lookX={14} headTilt={6} armL={10} armR={20} />
        <Cat x={cx} y={1065} h={270} coat="belang" eyes="side" ears="perk" tail="up" flip lookX={-10} lean={-8} pawL={150} dy={h.dy} sx={h.sx} sy={h.sy} {...talk(f, "belang")} />
      </>
    </Win>
  );
};
const S4c: React.FC = () => {
  const f = useCurrentFrame();
  const j = jump(f, T.tNomor + 1, 12, 60);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #FFE08A, #F2994A)" }} />
      <Speed at={T.tNomor} cy={1150} color="#fff" op={0.6} />
      <Win cx={800} z={2.0} ay={760} sy={1200} shake={[[T.tTujuh2, 24]]} punch={[[T.tTujuh2, 0.1]]}>
        <Lift dy={j}>
          <Person p={PAKRT} x={790} y={1065} h={430} eyes="wide" mouth="o" armL={150} armR={150} bob={false} />
        </Lift>
        <Cat x={960} y={1065} h={270} coat="belang" eyes="side" ears="perk" tail="up" flip lookX={-10} pawL={120} {...talk(f, "belang")} />
      </Win>
      <Emo e="🥭" x={250} y={700} size={130} at={T.tMangga} rot={-15} />
      <Stamp text="RUMAH NO. 7" at={T.tTujuh2} x={540} y={640} rot={-8} size={88} />
    </>
  );
};

const WarungCat: React.FC<{ pose: "ask" | "angry" | "happy" }> = ({ pose }) => {
  const f = useCurrentFrame();
  const h = hopPose(f, T.t06 + 2, 12, 120);
  const hop2 = pose === "happy" ? Math.abs(Math.sin((f - T.tBayar) / 4)) * -40 : 0;
  const m = f >= T.t06 + 10 && f < T.tBayar ? chatter(f, 0, true) : { mouth: 0, vis: "M" as Vis };
  return (
    <Cat x={1000} y={1065} h={340} coat="abu" apron="#2E7D32" seed={5} dy={pose === "ask" ? h.dy : hop2} sx={pose === "ask" ? h.sx : 1} sy={pose === "ask" ? h.sy : 1}
      eyes={pose === "happy" ? "heart" : pose === "angry" ? "half" : "open"} angry={pose === "angry"} vein={pose === "angry"} ears={pose === "angry" ? "back" : pose === "happy" ? "perk" : "up"} tail={pose === "happy" ? "up" : pose === "angry" ? "swish" : "wag"}
      paw={pose === "ask" ? interpolate(f, [T.t06 + 16, T.t06 + 24], [0, 85], { ...clamp, easing: Easing.out(Easing.back(2)) }) : pose === "angry" ? 85 + Math.sin(f / 2.5) * 12 : 0}
      pawL={pose === "happy" ? 140 : 0} {...m} />
  );
};
const S5a: React.FC = () => (
  <Win cx={990} z={1.3} light="warung" bg={<WarkopEnv mode="day" sign="WARUNG" />}>
    <WarungCat pose="ask" />
  </Win>
);
const S5b: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #FF6B6B, #8B1E1E)" }} />
    <Speed at={T.tGaji} cy={1250} color="#FFD1D1" op={0.55} />
    <Win cx={1000} z={2.0} ay={800} sy={1330} shake={[[T.tGaji, 20]]}>
      <WarungCat pose="angry" />
    </Win>
    <Meong at={T.tGaji} x={540} y={740} text="GAJI MANE?! 💸" size={64} />
  </>
);
const S5c: React.FC = () => (
  <>
    <Win cx={990} z={1.3} punch={[[T.tAsin, 0.1]]} light="warung" bg={<WarkopEnv mode="day" sign="WARUNG" />}>
      <WarungCat pose="happy" />
    </Win>
    <Rain at={T.tBayar + 4} e="🐟" n={16} />
  </>
);

const S6b: React.FC = () => {
  const f = useCurrentFrame();
  const xs = [730, 840, 1080, 1190];
  const coats = ["oren", "belang", "abu", "item"] as const;
  return (
    <Win cx={960} z={interpolate(f, [T.tKenape, T.t08], [1.05, 1.25])} ay={1060} sy={1900} shake={xs.map((_, i) => [T.tKenape + 3 + i * 6, 8] as Punch)} light="none" bgBlur={0} bg={<AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #4A4170 0%, #15121F 70%)" }} />}>
      <div style={{ position: "absolute", left: 560, top: 260, width: 800, height: 900, background: "radial-gradient(ellipse at 50% 100%, rgba(255,240,200,0.35), rgba(255,240,200,0) 70%)" }} />
      <Person p={LO} x={960} y={1060} h={430} eyes="wide" mouth="flat" armL={40} armR={40} lookX={Math.sin(f / 5) * 12} />
      <Emo e="💦" x={1060} y={640} size={60} at={T.tKenape + 10} />
      {xs.map((x, i) => {
        const at = T.tKenape + 3 + i * 6;
        const hp = hopPose(f, at, 9, 50);
        const fl = i >= 2;
        return <Cat key={i} x={x} y={1075} h={190} coat={coats[i]} flip={fl} seed={i} lookX={fl ? -10 : 10} lookY={-8} ears="perk" tail="up" dy={hp.dy} sx={hp.sx} sy={hp.sy} {...chatter(f, i, f > at)} />;
      })}
      {xs.map((x, i) => (
        <Meong key={i} at={T.tKenape + 3 + i * 6} x={x} y={i % 2 ? 800 : 720} text="MEONG!" size={30} rot={i < 2 ? 8 : -8} />
      ))}
    </Win>
  );
};

const S7: React.FC<{ part: 1 | 2 }> = ({ part }) => {
  const f = useCurrentFrame();
  const away = part === 2 && f >= T.tJarang + 4;
  const glance = part === 1 ? (Math.floor((f - T.t08) / 12) % 2 ? 10 : -10) : 0;
  return (
    <Win cx={960} z={part === 1 ? interpolate(f, [T.t08, T.tJarang], [1.15, 1.25]) : 1.0} punch={part === 2 ? [[T.tJarang, 0.08]] : []} light="malam" bg={<Gang mode="night" />}>
      <>
        <Cat x={810} y={1065} h={300} coat="oren" eyes={part === 1 ? "side" : "half"} lookX={part === 1 ? glance : 0} flip={away} tail={away ? "down" : "wag"} ears={away ? "back" : "up"} seed={1} />
        <Cat x={1110} y={1065} h={300} coat="item" eyes={part === 1 ? "side" : "half"} lookX={part === 1 ? -glance : 0} flip={!away} tail={away ? "down" : "wag"} ears={away ? "back" : "up"} seed={2} />
      </>
      {part === 1 ? <Meong at={T.t08 + 6} x={960} y={720} text="…" size={60} rot={0} /> : null}
      {part === 1 ? <Emo e="🦗" x={1200} y={1000} size={60} at={T.t08 + 14} /> : null}
      {part === 2 ? <Emo e="🤐" x={960} y={880} size={90} at={T.tJarang + 4} /> : null}
      {part === 2 ? <Stamp text="JARANG NGEONG!" at={T.tJarang} x={960} y={420} rot={-6} size={46} /> : null}
    </Win>
  );
};

const S8a: React.FC = () => {
  const f = useCurrentFrame();
  const hp = Math.abs(Math.sin((f - T.t09) / 5)) * -26;
  return (
    <Win cx={980} z={interpolate(f, [T.t09, T.tPas], [1.1, 1.25])} light="pink" bg={<BedroomEnv />}>
      <>
        <Cat x={860} y={1065} h={380} coat="abu" eyes={f > T.tInduk ? "heart" : "happy"} seed={3} tail="wag" headTilt={8} />
        <Cat x={1110} y={1065} h={180} coat="abu" kid dy={hp} eyes="wide" flip seed={4} lookY={-6} ears="perk" tail="up" {...chatter(f, 1, true)} />
      </>
      <Meong at={T.t09 + 8} x={1110} y={790} text="meong~" size={34} />
      <Emo e="💕" x={880} y={480} size={80} at={T.tInduk} />
    </Win>
  );
};
const S8b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={880} z={1.6} ay={1065} sy={1900} punch={[[T.tNgeong2, 0.08]]} light="siang" bgBlur={5} bg={<Gang mode="day" />}>
      <>
        <Person p={LO} x={1110} y={1065} h={430} eyes="open" mouth="smile" armL={20} armR={20} flip />
        <Cat x={820} y={1065} h={300} coat="oren" lookX={10} lookY={-8} eyes="wide" ears="perk" tail="up" pawL={interpolate(f, [T.tPas, T.tPas + 10], [0, 70], clamp)} {...chatter(f, 0, f > T.tNgeong2)} />
      </>
      <Meong at={T.tNgeong2} x={820} y={700} text="MEEOONG!" size={40} />
    </Win>
  );
};
const S8c: React.FC = () => {
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #FFC2D4, #F472B6)" }} />
      <Win cx={1080} z={1.9} ay={700} sy={1200} light="pink">
        <Person p={LO} x={1110} y={1065} h={430} eyes="happy" mouth="grin" armL={130} armR={130} blush flip />
        <Cat x={830} y={1065} h={300} coat="oren" eyes="heart" tail="up" ears="perk" lookY={-8} />
      </Win>
      <Rain at={T.tKite} e="❤️" n={10} />
    </>
  );
};

const S9a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={1000} z={1.0} light="pagi" bg={<HookBg />}>
      <>
        <Bowl x={1130} y={1070} s={0.8} />
        <Cat x={900} y={1065} h={400} coat="oren" eyes="open" ears="up" tail="wag" lookX={10} {...chatter(f, 0, f > T.t10 + 20 && f < T.t10 + 40)} />
        <Person p={LO} x={interpolate(f, [T.t10, T.t10 + 30], [1500, 1200], clamp)} y={1065} h={440} eyes="open" mouth="smile" bob armL={Math.sin(f / 4) * 20} armR={-Math.sin(f / 4) * 20} flip />
      </>
      <Meong at={T.t10 + 20} x={900} y={470} text="meong." size={40} out={T.tLu} />
    </Win>
  );
};
const S9b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={1200} z={2.0} ay={700} sy={1150} light="pagi" bgBlur={6} bg={<HookBg />}>
        <Person p={LO} x={1200} y={1065} h={440} eyes="side" mouth="flat" armR={150 + Math.sin(f / 2.5) * 10} armL={10} flip />
      </Win>
      <Emo e="❓" x={300} y={760} size={150} at={T.tNgarti} rot={-10} />
      <Emo e="💦" x={760} y={760} size={90} at={T.tNgarti + 4} />
    </>
  );
};
const S9c: React.FC = () => {
  const f = useCurrentFrame();
  const ez = { ...clamp, easing: (t: number) => t * t * (3 - 2 * t) };
  return (
    <Win cx={interpolate(f, [T.tDan, K.frames - 2], [1000, 940], ez)} z={interpolate(f, [T.tDan, K.frames - 2], [1.0, 1.12], ez)} light="pagi" bg={<HookBg />}>
      <>
        <HookCat talking={false} />
        <Bowl x={1130} y={1070} s={0.8} />
        <Person p={LO} x={interpolate(f, [T.tDan, T.tDan + 20], [1200, 1650], clamp)} y={1065} h={440} eyes="side" mouth="flat" flip />
      </>
    </Win>
  );
};

/* =================== THE SHORT =================== */
export const KucingShort: React.FC = () => {
  const f = useCurrentFrame();
  const { t02, t03, t04, t05, t06, t07, t08, t09, t10 } = T;
  const expr = (fr: number): Expr => {
    if (fr < t02) return "kaget";
    if (fr < t03) return "semangat";
    if (fr < t04) return "ngakak";
    if (fr < t07) return "songong";
    if (fr < t08) return "curiga";
    if (fr < t09) return "mikir";
    if (fr < t10) return "terharu";
    if (fr < T.tDan) return "ngakak";
    return "kaget";
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={T.tMane} type="cut"><S1a /></Shot>
      <Shot from={T.tMane} to={t02} type="cut"><S1b /></Shot>
      <Shot from={t02} to={t03} type="whip"><S2 /></Shot>
      <Shot from={t03} to={T.tBukan} type="zoom"><S3a /></Shot>
      <Shot from={T.tBukan} to={t04} type="cut"><S3b /></Shot>
      <Shot from={t04} to={t05 - 2} type="whip"><S4a /></Shot>
      <Shot from={t05 - 2} to={T.tNomor} type="cut"><S4b /></Shot>
      <Shot from={T.tNomor} to={t06} type="cut"><S4c /></Shot>
      <Shot from={t06} to={T.tGaji} type="whip"><S5a /></Shot>
      <Shot from={T.tGaji} to={T.tBayar} type="cut"><S5b /></Shot>
      <Shot from={T.tBayar} to={t07} type="cut"><S5c /></Shot>
      <Shot from={t07} to={T.tKenape} type="flash">
        <Freeze at={t07 - 1}><S5c /></Freeze>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
        <Stamp text="⏸ PAUSE" at={T.tTunggu} x={540} y={700} rot={-4} size={90} color="#fff" />
      </Shot>
      <Shot from={T.tKenape} to={t08} type="cut"><S6b /></Shot>
      <Shot from={t08} to={T.tJarang} type="zoom"><S7 part={1} /></Shot>
      <Shot from={T.tJarang} to={t09} type="cut">
        <S7 part={2} />
        <div style={{ position: "absolute", left: 30, top: 1850, opacity: appear(f, T.tJarang + 6) }}>
          <span style={{ background: "rgba(255,255,255,0.92)", border: `4px solid ${C.ink}`, borderRadius: 14, padding: "4px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>📚 Nicastro &amp; Owren (2003), Cornell</span>
        </div>
      </Shot>
      <Shot from={t09} to={T.tPas} type="whip"><S8a /></Shot>
      <Shot from={T.tPas} to={T.tKite} type="cut"><S8b /></Shot>
      <Shot from={T.tKite} to={t10} type="cut"><S8c /></Shot>
      <Shot from={t10} to={T.tLu} type="whip"><S9a /></Shot>
      <Shot from={T.tLu} to={T.tDan} type="cut"><S9b /></Shot>
      <Shot from={T.tDan} to={K.frames + 1} type="cut"><S9c /></Shot>

      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 85%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      <Titles
        items={[
          [0, "TELAT 7 MENIT?!"],
          [t02, "DI DUNIA DI MANE..."],
          [T.tKuc, "KUCING BISA NGOMONG 🐱", "#fff"],
          [t03, "SALMON. TITIK."],
          [T.tBukan, "NYANG MURAH? BUANG!", "#fff"],
          [t04, "KUCING KAMPUNG = CCTV"],
          [T.tNomor, "KETAUAN! 😱", "#fff"],
          [t06, "KUCING WARUNG MINTA GAJI"],
          [T.tBayar, "DIBAYAR IKAN ASIN 🐟", "#fff"],
          [t07, "TAPI TUNGGU..."],
          [T.tKenape, "KENAPE CUMA KE MANUSIA?", "#fff"],
          [t08, "KATE PENELITI 🔬"],
          [t09, "ANAK KUCING → INDUKNYE"],
          [T.tPas, "UDAH GEDE → KE KITE!", "#fff"],
          [t10, "KUCING LU UDAH NGOMONG"],
          [T.tLu, "LU AJE NYANG KAGAK NGARTI 😅", "#fff"],
          [T.tDan, "DAN BARUSAN, DIA BILANG..."],
        ]}
      />
      <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
      <Tag text={f >= t08 && f < t10 ? "fakta penelitian" : "cerita khayalan"} />
      <Speaker />
      <VCaptions d={D} y={1000} />
      <GiveFront />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("kucing/short.wav")} />
    </AbsoluteFill>
  );
};
