import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { TLS, SP } from "./kits";
import * as S from "./Scenes";
import { ToneDefs } from "./fx";
import { interpolate, Easing } from "remotion";
import { useCurrentFrame } from "../ep04/frame";

/** kamera 2,5D: dorong pelan + punch-in di kata berseru (!) + goyang kecil */
const Cam: React.FC<{ s: Seg; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  const dur = Math.max(1, Math.round(s.dur * 30));
  let z = interpolate(f, [0, dur], [1, 1.045]);
  let ox = 0;
  for (const w of s.words ?? []) {
    if (!/[!?]$/.test(w.t)) continue;
    const at = Math.round(w.s * 30);
    const p = interpolate(f, [at, at + 5, at + 26], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    z *= 1 + 0.06 * p;
    const k = f - at;
    if (k >= 0 && k < 14) ox += 7 * Math.exp(-k / 4) * Math.sin(k * 2.4);
  }
  return <AbsoluteFill style={{ scale: String(z), translate: `${ox}px 0px`, transformOrigin: "50% 55%" }}>{children}</AbsoluteFill>;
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
