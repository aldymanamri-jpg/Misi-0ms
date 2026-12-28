import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { TLB, SP } from "./kitb";
import { Intro, Card, S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, EndScreen } from "./Scenes";

const MAP: Record<string, React.FC<SP>> = { intro: Intro, card: Card, endscreen: EndScreen, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10, s11: S11, s12: S12 };
const bounds = (s: Seg) => ({ from: Math.round(s.start * 30), dur: Math.round((s.start + s.dur) * 30) - Math.round(s.start * 30) });
export const BTSINDO_FRAMES = TLB.frames;
export const BtsIndo: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {TLB.segments.map((s, i) => {
      const Comp = MAP[s.id]; const { from, dur } = bounds(s);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`${s.id} ${s.scene}`}>
          <Comp seg={s} g={from} />
          {s.words?.length ? <div style={{ position: "absolute", inset: 0, transform: "translateX(-190px) scale(0.9)", transformOrigin: "50% 100%" }}><Captions seg={s} /></div> : null}
        </Sequence>
      );
    })}
    <Vignette strength={0.3} />
    <Grain />
    <Audio src={staticFile("btsindo/mix.wav")} />
  </AbsoluteFill>
);
