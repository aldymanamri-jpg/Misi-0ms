import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TL, Captions, Grain, Vignette, Seg } from "./lib";
import { Intro, Disclaimer, DayCard, S01, S02, S03, S04, S05, SP } from "./Scenes1";
import { S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, EndScreen } from "./Scenes2";

const MAP: Record<string, React.FC<SP>> = {
  intro: Intro, disclaimer: Disclaimer, card: DayCard, endscreen: EndScreen,
  s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08,
  s09: S09, s10: S10, s11: S11, s12: S12, s13: S13, s14: S14, s15: S15,
};

const bounds = (s: Seg) => ({ from: Math.round(s.start * 30), dur: Math.round((s.start + s.dur) * 30) - Math.round(s.start * 30) });

export const Ep01: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {TL.segments.map((s, i) => {
      const Comp = MAP[s.id];
      const { from, dur } = bounds(s);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`${s.id} ${s.scene}`}>
          <Comp seg={s} g={from} />
          {s.words?.length ? <Captions seg={s} /> : null}
        </Sequence>
      );
    })}
    <Vignette strength={0.35} />
    <Grain />
    <Audio src={staticFile("ep01/mix.wav")} />
  </AbsoluteFill>
);
