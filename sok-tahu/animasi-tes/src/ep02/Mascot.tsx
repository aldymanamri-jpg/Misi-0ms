import React from "react";
import { Img, interpolate, staticFile, Easing } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { TL, clamp, pop } from "./lib";

/** 20 expressions from maskot/ekspresi-20 (assets in public/maskot2, 640px). */
const FILES = {
  normal: "01_normal_confident",
  happy: "02_happy",
  ngakak: "03_laughing_hard",
  terharu: "04_touched",
  nangis: "05_crying_hard",
  sedih: "06_sad",
  marah: "07_angry",
  murka: "08_furious",
  bete: "09_annoyed",
  mikir: "10_thinking",
  penasaran: "11_curious",
  curiga: "12_suspicious",
  kaget: "13_shocked",
  takut: "14_scared",
  bingung: "15_confused",
  malu: "16_embarrassed",
  songong: "17_smug",
  cinta: "18_in_love",
  ngantuk: "19_sleepy",
  semangat: "20_fired_up",
} as const;
export type Expr = keyof typeof FILES | "nyengir" | "ngopi";

/** mouth bbox in the 640px sprite (from build/mk2.py) */
const MB: Record<string, [number, number, number, number]> = {
  "01_normal_confident": [232, 384, 393, 488], "02_happy": [234, 382, 390, 492], "03_laughing_hard": [208, 345, 421, 497], "04_touched": [259, 467, 350, 490],
  "05_crying_hard": [158, 318, 412, 520], "06_sad": [256, 471, 345, 502], "07_angry": [220, 380, 390, 486], "08_furious": [163, 308, 455, 523],
  "09_annoyed": [259, 476, 357, 491], "10_thinking": [264, 399, 347, 436], "11_curious": [278, 444, 330, 508], "12_suspicious": [274, 451, 413, 498],
  "13_shocked": [236, 434, 377, 541], "14_scared": [229, 474, 388, 501], "15_confused": [245, 475, 379, 503], "16_embarrassed": [218, 399, 388, 481],
  "17_smug": [261, 384, 387, 432], "18_in_love": [253, 384, 372, 489], "19_sleepy": [274, 441, 351, 532], "20_fired_up": [226, 399, 409, 499],
};
/** expressions whose own mouth is closed: while talking, borrow the open mouth of 01 */
const CLOSED = new Set(["04_touched", "06_sad", "09_annoyed", "10_thinking", "12_suspicious", "14_scared", "15_confused", "17_smug"]);

export type Act = "jump" | "shake" | "spin" | "hop" | "tremble" | "recoil" | "squash";

const P = (n: string) => staticFile(`maskot2/${n}.png`);

export const Mascot: React.FC<{
  gStart: number;
  x: number;
  y: number;
  size?: number;
  expr?: Expr;
  talk?: boolean;
  hand?: unknown;
  enterAt?: number;
  flip?: boolean;
  tilt?: number;
  shadow?: boolean;
  /** one-shot actions: [action, startFrame] */
  acts?: [Act, number][];
  /** continuous jumping (e.g. crowd jump) */
  bounce?: boolean;
  mouthArr?: number[];
}> = ({ gStart, x, y, size = 420, expr = "normal", talk = true, enterAt = 0, flip = false, tilt = 0, shadow = true, acts = [], bounce = false, mouthArr }) => {
  const frame = useCurrentFrame();
  const g = gStart + useRealFrame();
  const MA = mouthArr ?? TL.mouth;
  const e = expr === "nyengir" ? "happy" : expr === "ngopi" ? "normal" : expr;
  const file = FILES[e];
  const m = talk ? MA[g] ?? 0 : 0;
  const speaking = talk && m > 0;
  // smooth mouth: average of neighbours so it does not flicker
  const mm = talk ? ((MA[g - 1] ?? 0) + 2 * m + (MA[g + 1] ?? 0)) / 4 : 0;

  // ----- body motion -----
  const breathe = Math.sin(frame / 14) * 0.014;
  const talkBounce = speaking ? Math.abs(Math.sin(frame / 3.1)) * 0.02 : 0;
  const ent = pop(frame, enterAt, 10);
  let dy = 0,
    dx = 0,
    rot = Math.sin(frame / 22) * 2 + tilt,
    sxA = 1,
    syA = 1;
  if (e === "murka" || e === "marah") dx += Math.sin(frame * 1.9) * 3;
  if (e === "takut") dx += Math.sin(frame * 2.7) * 4;
  if (bounce) {
    const p = (frame % 22) / 22;
    dy -= Math.sin(p * Math.PI) * size * 0.22;
    const land = p < 0.12 ? 1 - p / 0.12 : 0;
    syA *= 1 - land * 0.12;
    sxA *= 1 + land * 0.1;
  }
  for (const [a, at] of acts) {
    const t = frame - at;
    if (t < 0) continue;
    if (a === "jump" && t < 26) {
      const p = t / 26;
      dy -= Math.sin(p * Math.PI) * size * 0.45;
      if (p < 0.15) syA *= 1 - (0.15 - p) * 1.2;
      if (p > 0.85) syA *= 1 - (p - 0.85) * 1.0;
      sxA *= 1 + (p < 0.15 ? (0.15 - p) : 0) * 1.0;
    }
    if (a === "hop" && t < 14) dy -= Math.sin((t / 14) * Math.PI) * size * 0.16;
    if (a === "shake" && t < 24) dx += Math.sin(t * 2.2) * (24 - t) * 1.1;
    if (a === "tremble" && t < 45) dx += Math.sin(t * 3.1) * 4, (rot += Math.sin(t * 2.3) * 2);
    if (a === "spin" && t < 22) rot += interpolate(t, [0, 22], [0, 360], { ...clamp, easing: Easing.out(Easing.cubic) });
    if (a === "recoil" && t < 20) {
      const k = interpolate(t, [0, 4, 20], [0, 1, 0], clamp);
      rot -= k * 14;
      dx -= k * size * 0.08;
      syA *= 1 + k * 0.08;
    }
    if (a === "squash" && t < 16) {
      const k = interpolate(t, [0, 4, 16], [0, 1, 0], clamp);
      syA *= 1 - k * 0.25;
      sxA *= 1 + k * 0.2;
    }
  }
  const sy = (1 + breathe + talkBounce) * syA;
  const sx = (1 - breathe * 0.6 - talkBounce * 0.5) * sxA;
  const air = Math.min(1, -dy / (size * 0.45));

  // ----- mouth -----
  const borrow = speaking && CLOSED.has(file);
  const own = MB[file];
  const mouthFile = borrow ? "01_normal_confident" : file;
  const src = MB[mouthFile];
  const open = 0.78 + mm * 0.17; // 0.78 .. 1.29
  const mw = src[2] - src[0],
    mh = src[3] - src[1];
  const scaleB = borrow ? 0.72 : 1;
  const cx = (own[0] + own[2]) / 2,
    top = borrow ? (own[1] + own[3]) / 2 - (mh * scaleB) / 2 : own[1];
  const k = size / 640;
  const L: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" };

  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2 + dx,
        top: y - size * 0.92 + dy,
        width: size,
        height: size,
        transformOrigin: "50% 90%",
        scale: `${(flip ? -1 : 1) * sx * ent} ${sy * ent}`,
        rotate: `${rot}deg`,
        opacity: frame < enterAt ? 0 : 1,
      }}
    >
      {shadow ? (
        <div
          style={{
            position: "absolute",
            left: "20%",
            top: `${86 - dy / size * 100}%`,
            width: "60%",
            height: "8%",
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.38), transparent 70%)",
            scale: `${1 - air * 0.5} ${1 - air * 0.5}`,
            opacity: 1 - air * 0.5,
          }}
        />
      ) : null}
      {speaking ? (
        <>
          <Img src={P(`${file}__nomouth`)} style={L} />
          <div
            style={{
              position: "absolute",
              left: (cx - (mw * scaleB) / 2) * k,
              top: top * k,
              width: mw * scaleB * k,
              height: mh * scaleB * k,
              transformOrigin: "50% 0%",
              scale: `${1 + (1 - open) * 0.25} ${open}`,
              overflow: "hidden",
            }}
          >
            <Img src={P(`${mouthFile}__mouth`)} style={{ position: "absolute", left: (-src[0] * k) * scaleB, top: (-src[1] * k) * scaleB, width: size * scaleB, height: size * scaleB }} />
          </div>
        </>
      ) : (
        <Img src={P(file)} style={L} />
      )}
    </div>
  );
};
