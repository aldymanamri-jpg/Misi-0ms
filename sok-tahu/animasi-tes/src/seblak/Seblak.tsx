import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { TLS, SP } from "./kits";
import * as S from "./Scenes";
import { ToneDefs } from "./fx";
import { CamCtx } from "./cam";
import { interpolate, Easing } from "remotion";
import { useCurrentFrame } from "../ep04/frame";

/** kamera sinematik: tiap segmen dipecah jadi beberapa shot (dari timeline.py) dengan framing beda-beda:
 *  W lebar, ML/MR medium kiri/kanan, CU close-up reaksi, DU dutch angle, TR truck geser, PU push-in, LO low-angle.
 *  + whip-pan antar shot, punch-in di kata berseru, dan goyang tangan halus. */
type ShotP = { s: number; p: string; tr: string };
const PRE: Record<string, (p: number) => { z: number; ox: number; oy: number; tx: number; ty: number; r: number }> = {
  W: (p) => ({ z: 1.03 + 0.05 * p, ox: 50, oy: 55, tx: -14 + 28 * p, ty: 0, r: 0 }),
  ML: (p) => ({ z: 1.15 + 0.04 * p, ox: 30, oy: 56, tx: 0, ty: 0, r: 0 }),
  MR: (p) => ({ z: 1.15 + 0.04 * p, ox: 70, oy: 58, tx: 0, ty: 0, r: 0 }),
  CU: (p) => ({ z: 1.46 + 0.07 * p, ox: 88, oy: 86, tx: 0, ty: 0, r: 0 }),
  DU: (p) => ({ z: 1.12 + 0.02 * p, ox: 50, oy: 50, tx: 0, ty: 0, r: -3 + 1.2 * p }),
  TR: (p) => ({ z: 1.13, ox: 50, oy: 55, tx: 50 - 100 * p, ty: 0, r: 0 }),
  PU: (p) => ({ z: 1.02 + 0.15 * (p * p * (3 - 2 * p)), ox: 50, oy: 45, tx: 0, ty: 0, r: 0 }),
  LO: (p) => ({ z: 1.12 + 0.03 * p, ox: 50, oy: 96, tx: 0, ty: 14 - 28 * p, r: 0.8 }),
};
const Cam: React.FC<{ s: Seg; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  const dur = Math.max(1, Math.round(s.dur * 30));
  const shots: ShotP[] = ((s as unknown as { shots?: ShotP[] }).shots) ?? [{ s: 0, p: "W", tr: "cut" }];
  let k = 0; for (let i = 0; i < shots.length; i++) if (f >= Math.round(shots[i].s * 30)) k = i;
  const a0 = Math.round(shots[k].s * 30), a1 = k + 1 < shots.length ? Math.round(shots[k + 1].s * 30) : dur;
  const p = Math.min(1, Math.max(0, (f - a0) / Math.max(1, a1 - a0)));
  const c = (PRE[shots[k].p] ?? PRE.W)(p);
  if ((shots[k] as ShotP & { c?: number }).c) { c.z = 1 + (c.z - 1) * 0.45; c.tx *= 0.5; c.ty *= 0.5; c.r *= 0.6; }
  let z = c.z, tx = c.tx, blur = 0;
  // whip-pan masuk shot
  if (shots[k].tr === "whip" && k > 0) {
    const q = interpolate(f - a0, [0, 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    tx += 170 * q * (k % 2 ? 1 : -1); z *= 1 + 0.12 * q; blur = 14 * q;
  }
  // punch-in + goyang di kata berseru
  for (const w of s.words ?? []) {
    if (!/[!?]$/.test(w.t)) continue;
    const at = Math.round(w.s * 30);
    const pp = interpolate(f, [at, at + 5, at + 26], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    z *= 1 + 0.05 * pp;
    const kk = f - at;
    if (kk >= 0 && kk < 14) tx += 7 * Math.exp(-kk / 4) * Math.sin(kk * 2.4);
  }
  // goyang tangan halus
  const hx = Math.sin(f / 23) * 2.2 + Math.sin(f / 9.7) * 0.8, hy = Math.cos(f / 29) * 1.8;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${c.ox}% ${c.oy}%`, transform: `translate(${tx + hx}px, ${c.ty + hy}px) rotate(${c.r}deg) scale(${z})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        <CamCtx.Provider value={{ z, tx: tx + hx, ty: c.ty + hy, r: c.r, ox: c.ox, oy: c.oy }}>{children}</CamCtx.Provider>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<SP>> = { intro: S.Intro, card: S.Card, endscreen: S.EndScreen, s01: S.S01, s02: S.S02, s03: S.S03, s04: S.S04, s05: S.S05, s06: S.S06, s07: S.S07, s08: S.S08, s09: S.S09, s10: S.S10, s11: S.S11, s12: S.S12, s13: S.S13, s14: S.S14, s15: S.S15, s16: S.S16, s17: S.S17, s18: S.S18, s19: S.S19, s20: S.S20, s21: S.S21 };
const bounds = (s: Seg) => ({ from: Math.round(s.start * 30), dur: Math.round((s.start + s.dur) * 30) - Math.round(s.start * 30) });
export const SEBLAK_FRAMES = TLS.frames;
export const Seblak: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ToneDefs />
    <AbsoluteFill style={{ filter: "url(#fx-aces)" }}>
    {TLS.segments.map((s, i) => {
      const Comp = MAP[s.id]; const { from, dur } = bounds(s);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`${s.id} ${s.scene}`}>
          <Cam s={s}><Comp seg={s} g={from} /></Cam>
          {s.words?.length ? <div style={{ position: "absolute", inset: 0, transform: "translateX(-190px) scale(0.9)", transformOrigin: "50% 100%" }}><Captions seg={s} /></div> : null}
        </Sequence>
      );
    })}
    </AbsoluteFill>
    <Vignette strength={0.3} />
    <Grain />
    <Audio src={staticFile("seblak/mix.wav")} />
  </AbsoluteFill>
);
