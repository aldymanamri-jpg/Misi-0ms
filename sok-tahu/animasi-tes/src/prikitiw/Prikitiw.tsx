import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { TLP, SP } from "./kitp";
import { Intro, Card, S01, S02, S03, S04, S05, S06, S07, S08 } from "./ScenesP1";
import { S09, S10, S11, S12, S13, S14, S15, S16, S17, EndScreen } from "./ScenesP2";

const MAP: Record<string, React.FC<SP>> = {
  intro: Intro, card: Card, endscreen: EndScreen,
  s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09,
  s10: S10, s11: S11, s12: S12, s13: S13, s14: S14, s15: S15, s16: S16, s17: S17,
};
const bounds = (s: Seg) => ({ from: Math.round(s.start * 30), dur: Math.round((s.start + s.dur) * 30) - Math.round(s.start * 30) });
export const PRIKITIW_FRAMES = TLP.frames;

export const Prikitiw: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {TLP.segments.map((s, i) => {
      const Comp = MAP[s.id];
      const { from, dur } = bounds(s);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`${s.id} ${s.scene}`}>
          <Comp seg={s} g={from} />
          {s.words?.length ? <Captions seg={s} /> : null}
        </Sequence>
      );
    })}
    <Vignette strength={0.3} />
    <Grain />
    <Audio src={staticFile("prikitiw/mix.wav")} />
  </AbsoluteFill>
);
