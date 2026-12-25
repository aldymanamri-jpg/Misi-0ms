import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, Easing, random } from "remotion";
import { Audio } from "@remotion/media";
import { C, DISPLAY, FONT, pop, clamp, Grain } from "../ep04/lib";
import { Cat, Bowl, Clock, Vis, squash } from "./Cat";
import raw from "./data.json";

type KD = { words: { t: string; s: number; e: number; who: string }[]; mouthC: number[] };
const K = raw as unknown as KD;
const CUT = 79;
const orig = (tf: number) => (tf < CUT ? tf : tf - CUT + 189);
export const TES25D_FRAMES = CUT + (283 - 189);
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
const WORDS = K.words
  .filter((w) => w.who === "oren" && (w.s < CUT / 30 || (w.s >= 189 / 30 && w.s < 283 / 30)))
  .map((w) => (w.s < CUT / 30 ? w : { ...w, s: w.s - 189 / 30 + CUT / 30, e: w.e - 189 / 30 + CUT / 30 }));
const WF = (t: string) => Math.round((WORDS.find((w) => norm(w.t) === norm(t))?.s ?? 0) * 30);

const talk = (o: number): { mouth: number; vis: Vis } => {
  const t = o / 30;
  const w = K.words.find((q) => q.who === "oren" && t >= q.s - 0.02 && t <= q.e + 0.02);
  if (!w) return { mouth: 0, vis: "M" };
  const s = norm(w.t);
  const vs = s.match(/[aiueo]/g) ?? ["a"];
  const p = (t - w.s) / Math.max(0.05, w.e - w.s);
  if (/^[mbp]/.test(s) && p < 0.15) return { mouth: 0, vis: "M" };
  return { mouth: K.mouthC[o] ?? 0, vis: vs[Math.min(vs.length - 1, Math.max(0, Math.floor(p * vs.length)))].toUpperCase() as Vis };
};

/** one parallax plane: moves with the camera by `d`, optional depth-of-field blur */
const Plane: React.FC<{ d: number; cam: { x: number; y: number; s: number; ox: number; oy: number }; blur?: number; children: React.ReactNode }> = ({ d, cam, blur = 0, children }) => {
  const s = 1 + (cam.s - 1) * d;
  return (
    <AbsoluteFill style={{ transform: `translate(${-cam.x * d}px, ${-cam.y * d}px) scale(${s})`, transformOrigin: `${cam.ox}px ${cam.oy}px`, filter: blur ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

const Room25: React.FC = () => {
  const f = useCurrentFrame();
  const tTujuh = WF("tujuh"), tSalmon = WF("salmon."), tMurah = WF("murahan.");
  const second = f >= CUT;
  // camera: slow dolly + push, snap closer at the cut, punch-ins on key words
  const punch = (at: number, a: number) => 1 + a * interpolate(f, [at, at + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  const baseS = second ? interpolate(f, [CUT, TES25D_FRAMES], [1.25, 1.33]) : interpolate(f, [0, CUT], [1.1, 1.18]);
  const cam = {
    x: second ? interpolate(f, [CUT, TES25D_FRAMES], [30, -40]) : interpolate(f, [0, CUT], [-70, 20]),
    y: 0,
    s: baseS * punch(tTujuh, 0.06) * (second ? punch(tSalmon, 0.08) : 1),
    ox: 540,
    oy: 1250,
  };
  // shake on the bowl swipe
  const k = f - tMurah;
  const sh = k >= 0 && k < 20 ? 22 * Math.exp(-k / 5) : 0;
  const shx = sh * Math.sin(k * 2.3), shy = sh * Math.cos(k * 1.9);

  // cat acting (same beats as the 2D short)
  const o = orig(f);
  const m = talk(o);
  const angry = !second || f >= tMurah - 6;
  const pawA = !second
    ? 18 + 14 * Math.abs(Math.sin(f / 3.2))
    : f < tMurah - 8
      ? interpolate(f, [CUT + 4, CUT + 12], [0, 150], { ...clamp, easing: Easing.out(Easing.back(2)) })
      : interpolate(f, [tMurah - 8, tMurah - 2, tMurah + 2, tMurah + 14], [150, 30, 115, 40], clamp);
  const sq = squash(f, CUT, 0.8);
  const bx = interpolate(f, [tMurah, tMurah + 14], [900, 1400], { ...clamp, easing: Easing.out(Easing.quad) });
  const by = interpolate(f, [tMurah, tMurah + 7, tMurah + 14], [1735, 1450, 1650], clamp);

  return (
    <AbsoluteFill style={{ translate: `${shx}px ${shy}px` }}>
      {/* FAR: wall + window + sunlight (soft focus) */}
      <Plane d={0.25} cam={cam} blur={3}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #F3DDB8 0%, #EBCB9C 60%, #D9B07E 100%)" }} />
        <div style={{ position: "absolute", left: -80, top: 180, width: 560, height: 700, background: "radial-gradient(ellipse at 50% 50%, rgba(255,246,220,0.9), rgba(255,246,220,0) 70%)" }} />
        {/* window */}
        <div style={{ position: "absolute", left: 60, top: 330, width: 360, height: 470, background: "linear-gradient(#9FD8FF, #DFF3FF)", border: "22px solid #FFF8EC", borderRadius: 8, boxShadow: "inset 0 0 30px rgba(255,255,255,0.8)" }}>
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 16, marginLeft: -8, background: "#FFF8EC" }} />
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 16, marginTop: -8, background: "#FFF8EC" }} />
          <div style={{ position: "absolute", left: 30, bottom: 20, width: 200, height: 160, borderRadius: "50%", background: "#7CC66B", filter: "blur(6px)" }} />
        </div>
        {/* picture frame */}
        <div style={{ position: "absolute", left: 720, top: 360, width: 230, height: 170, background: "linear-gradient(135deg, #FFB86B, #F27059)", border: "14px solid #6B4226", borderRadius: 6 }} />
      </Plane>
      {/* MID: door, clock, shelf with plant */}
      <Plane d={0.55} cam={cam} blur={1.2}>
        <div style={{ position: "absolute", left: 640, top: 760, width: 330, height: 760, background: "linear-gradient(90deg, #7A4A2E, #9A6440 60%, #7A4A2E)", borderRadius: "10px 10px 0 0", boxShadow: "inset 0 0 0 14px #5E3820" }}>
          <div style={{ position: "absolute", left: 40, top: 60, right: 40, height: 250, border: "8px solid #6B4026", borderRadius: 8 }} />
          <div style={{ position: "absolute", left: 40, top: 360, right: 40, height: 300, border: "8px solid #6B4026", borderRadius: 8 }} />
          <div style={{ position: "absolute", left: 34, top: 380, width: 28, height: 28, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFF1B0, #C9971E)" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, rotate: `${f >= tTujuh && f < tTujuh + 15 ? Math.sin(f * 2.5) * 8 : 0}deg`, transformOrigin: "860px 640px", width: 1080, height: 1920 }}>
          <div style={{ position: "absolute", left: 790, top: 570, width: 140, height: 140, borderRadius: "50%", boxShadow: "0 18px 30px rgba(60,30,10,0.35)" }} />
          <Clock x={860} y={640} r={70} hh={7} mm={7} />
        </div>
        {/* skirting */}
        <div style={{ position: "absolute", left: -200, right: -200, top: 1500, height: 34, background: "#FFF6E6", boxShadow: "0 6px 12px rgba(80,40,10,0.25)" }} />
      </Plane>
      {/* FLOOR */}
      <Plane d={0.8} cam={cam}>
        <div style={{ position: "absolute", left: -300, right: -300, top: 1530, bottom: -200, background: "linear-gradient(#C98E5A, #A86B3C)" }}>
          <svg width={1680} height={600} style={{ position: "absolute", left: 0, top: 0 }}>
            {Array.from({ length: 15 }).map((_, i) => (
              <line key={i} x1={840 + (i - 7) * 60} y1={0} x2={840 + (i - 7) * 260} y2={600} stroke="rgba(80,40,15,0.35)" strokeWidth={4} />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 300, right: 300, top: 0, height: 140, background: "linear-gradient(rgba(255,236,200,0.45), rgba(255,236,200,0))" }} />
        </div>
        <div style={{ position: "absolute", left: 140, top: 1640, width: 800, height: 190, borderRadius: "50%", background: "radial-gradient(ellipse, #E05A47 0%, #C2412F 60%, #9E2F22 100%)", boxShadow: "inset 0 -10px 30px rgba(0,0,0,0.25)" }} />
      </Plane>
      {/* SUBJECT: cat + bowl (sharp) */}
      <Plane d={1} cam={cam}>
        <div style={{ position: "absolute", inset: 0, rotate: `${interpolate(f, [tMurah, tMurah + 14], [0, 260], clamp)}deg`, transformOrigin: `${bx}px ${by - 60}px` }}>
          <div style={{ position: "absolute", left: bx - 110, top: by - 20, width: 220, height: 40, borderRadius: "50%", background: "rgba(40,20,10,0.35)", filter: "blur(8px)", opacity: f >= tMurah ? 0 : 1 }} />
          <Bowl x={bx} y={by} s={1.25} full={second ? "kibble" : null} label={second ? "MURAH" : undefined} />
        </div>
        <Cat x={470} y={1770} h={760} coat="oren" vol rim="#BDE8FF" eyes={second && !angry && f >= tSalmon ? "star" : "half"} angry={angry} vein={angry && f > 30 && f < CUT} ears={angry ? "back" : "perk"} tail={angry ? "swish" : "up"} headTilt={second && !angry ? -8 : 0} paw={pawA} sx={sq.sx} sy={sq.sy} {...m} />
        {second && f >= tSalmon && f < tMurah ? (
          <div style={{ position: "absolute", left: 760, top: 900 + Math.sin(f / 5) * 16, fontSize: 150, scale: String(pop(f, tSalmon, 8)), filter: "drop-shadow(0 16px 12px rgba(0,0,0,0.3))" }}>🐟</div>
        ) : null}
      </Plane>
      {/* FOREGROUND: out-of-focus plant + chair leg */}
      <Plane d={1.7} cam={cam} blur={14}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={-20 + i * 45} cy={1780 - i * 60} rx={150} ry={46} fill={i % 2 ? "#2F6B3A" : "#3E8A4A"} transform={`rotate(${-50 + i * 18} ${-20 + i * 45} ${1780 - i * 60})`} />
          ))}
          <rect x={1000} y={1350} width={70} height={600} rx={20} fill="#4A2C1A" />
        </svg>
      </Plane>
      {/* light: sun beams + dust + grade */}
      <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
        <svg width={1080} height={1920}>
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,236,190,0.55)" />
              <stop offset="1" stopColor="rgba(255,236,190,0)" />
            </linearGradient>
          </defs>
          {[0, 1, 2].map((i) => (
            <polygon key={i} points={`${120 + i * 110 - cam.x * 0.25},330 ${220 + i * 110 - cam.x * 0.25},330 ${900 + i * 160},1900 ${640 + i * 160},1900`} fill="url(#beam)" opacity={0.55 + 0.15 * Math.sin(f / 20 + i)} />
          ))}
        </svg>
      </AbsoluteFill>
      {Array.from({ length: 26 }).map((_, i) => {
        const x = 150 + random(`dx${i}`) * 750 + Math.sin(f / 30 + i) * 30 - cam.x * 0.6;
        const y = 500 + random(`dy${i}`) * 1100 - ((f * (0.6 + random(`ds${i}`))) % 300);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 8, height: 8, borderRadius: "50%", background: "rgba(255,248,220,0.85)", filter: "blur(1.5px)" }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 55%, rgba(0,0,0,0) 45%, rgba(40,15,0,0.45) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

const Caps: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cur = WORDS.filter((w) => t >= w.s - 0.05).slice(-3);
  if (!cur.length || t > cur[cur.length - 1].e + 0.6) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 720, translate: "0 -50%", textAlign: "center" }}>
      {cur.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 12px", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: active ? "#FFB347" : "#fff", WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill" }}>
            {w.t.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

export const Tes25D: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Room25 />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0) 25%)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 300, textAlign: "center", scale: String(pop(f, f < CUT ? 0 : CUT, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: 84, color: f < CUT ? C.yellow : "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 6px 0 ${C.ink}` }}>
        {f < CUT ? "TELAT 7 MENIT?!" : "SALMON. TITIK."}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center" }}>
        <span style={{ background: "#F59E3B", border: `5px solid ${C.ink}`, borderRadius: 30, padding: "4px 24px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>🐱 SI OREN</span>
      </div>
      <Caps />
      <Grain />
      <Audio src={staticFile("kucing/tes3d.wav")} />
    </AbsoluteFill>
  );
};
