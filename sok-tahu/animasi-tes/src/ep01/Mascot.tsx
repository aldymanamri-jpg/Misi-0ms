import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TL, clamp, pop } from "./lib";

export type Expr = "normal" | "kaget" | "songong" | "marah" | "nyengir" | "ngopi";
const M = (n: string) => staticFile(`maskot/${n}.png`);

/**
 * Sok Tahu mascot built from aligned 1000x1000 layers.
 * gStart = global frame where the current Sequence starts (for lip-sync lookup).
 */
export const Mascot: React.FC<{
  gStart: number;
  x: number;
  y: number;
  size?: number;
  expr?: Expr;
  talk?: boolean;
  hand?: "tunjuk" | "gelas" | null;
  glassesDown?: number;
  enterAt?: number;
  flip?: boolean;
  tilt?: number;
  shadow?: boolean;
}> = ({ gStart, x, y, size = 520, expr = "normal", talk = true, hand = null, glassesDown, enterAt = 0, flip = false, tilt = 0, shadow = true }) => {
  const frame = useCurrentFrame();
  const g = gStart + frame;
  const m = talk ? TL.mouth[g] ?? 0 : 0;
  const speaking = talk && m > 0;
  const idleMouth = expr === "kaget" ? "mulut-kaget" : expr === "nyengir" ? "mulut-nyengir" : expr === "marah" ? "mulut-kecil" : "mulut-tutup";
  const mouth = speaking
    ? expr === "kaget" && m >= 2
      ? "mulut-kaget"
      : ["mulut-tutup", "mulut-kecil", "mulut-lebar", "mulut-o"][m]
    : idleMouth;
  const brow = { normal: "alis-normal", kaget: "alis-naik", songong: "alis-songong", marah: "alis-marah", nyengir: "alis-naik", ngopi: "alis-normal" }[expr];
  const gd = glassesDown ?? (expr === "kaget" ? 1 : expr === "ngopi" ? 0.8 : 0);
  const blink = (g % 97 < 4) || (g % 151 < 4);
  const eyes = gd > 0.2 ? (blink || expr === "ngopi" ? "mata-kedip" : "mata-buka") : null;
  // body motion
  const breathe = Math.sin(frame / 14) * 0.012;
  const talkBounce = speaking ? Math.abs(Math.sin(frame / 3.2)) * 0.018 : 0;
  const ent = pop(frame, enterAt, 10);
  const sy = 1 + breathe + talkBounce;
  const sx = 1 - breathe * 0.6 - talkBounce * 0.5;
  const sway = Math.sin(frame / 22) * 2 + (expr === "marah" ? Math.sin(frame * 1.7) * 2.5 : 0) + tilt;
  const browLift = speaking && m === 2 ? -6 : 0;
  const L: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size,
        width: size,
        height: size,
        transformOrigin: "50% 92%",
        scale: `${(flip ? -1 : 1) * sx * ent} ${sy * ent}`,
        rotate: `${sway}deg`,
        opacity: frame < enterAt ? 0 : 1,
      }}
    >
      {shadow ? (
        <div
          style={{
            position: "absolute",
            left: "18%",
            top: "86%",
            width: "64%",
            height: "9%",
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.35), transparent 70%)",
            scale: `${1 - talkBounce * 3} 1`,
          }}
        />
      ) : null}
      {hand === "gelas" ? <Img src={M("tangan-gelas")} style={L} /> : null}
      <Img src={M("badan")} style={L} />
      {hand === "tunjuk" ? <Img src={M("tangan-tunjuk")} style={{ ...L, rotate: `${Math.sin(frame / 6) * 4}deg`, transformOrigin: "85% 60%" }} /> : null}
      {eyes ? <Img src={M(eyes)} style={L} /> : null}
      <Img src={M(brow)} style={{ ...L, translate: `0px ${browLift - gd * 12}px` }} />
      <Img src={M(mouth)} style={L} />
      <Img
        src={M("kacamata")}
        style={{
          ...L,
          translate: `0px ${interpolate(gd, [0, 1], [0, 95], clamp)}px`,
          rotate: `${gd * 4}deg`,
        }}
      />
    </div>
  );
};
