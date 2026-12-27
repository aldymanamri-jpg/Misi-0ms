import { makeShort, Spec } from "../Mesin";
import raw from "../lubang/data.json";

type A = [string, string | number, string | number, number, number][];
const hole = (g: number, extra: Record<string, unknown> = {}, anim?: A) => ({ k: "prop" as const, p: "hole" as const, props: { x: 760, y: 850, g, ...extra }, ...(anim ? { anim } : {}) });

const spec: Spec = {
  audio: "mesin/lubang/short.wav",
  names: { engkong: ["👴 ENGKONG", "#FDE68A"] },
  tags: [[0, "tebak-tebakan"]],
  expr: [[0, "songong"], ["l01.end", "mikir"], ["l02", "semangat"], ["l03", "ngakak"], ["l05", "nyengir"], ["l06", "happy"]],
  beats: [
    {
      from: 0, type: "cut", bg: { set: "kampung", cx: 900, cx2: 880, z: 1.15, light: "siang" },
      items: [
        hole(0.15, {}, [["g", "l01:dikurangin,", "l02", 0.15, 0.6]]),
        { k: "person", p: "ENGKONG", x: 1040, y: 890, h: 440, eyes: "open", mouth: "smile", armR: 120, armL: 30 },
        { k: "title", text: "TEBAK-TEBAKAN! 🤔", at: 4, y: 300 },
        { k: "card", text: "Makin dikurangin, malah makin GEDE. Apa hayo?", at: "l01:Makin", y: 560 },
        { k: "count", at: "l01.end", to: "l02", n: 5, y: 1250, label: "MIKIR DULU! 🤔" },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { set: "kampung", cx: 900, z: 1.3, light: "siang" },
      items: [
        hole(0.6, {}, [["g", "l02", "l03", 0.6, 0.75]]),
        { k: "person", p: "ENGKONG", x: 1040, y: 890, h: 440, eyes: "side", mouth: "o", armR: 150, armL: 30 },
        { k: "title", text: "WAKTU ABIS! ⏰", at: "l02", y: 300 },
      ],
    },
    {
      from: "l03", type: "flash", bg: { set: "kampung", cx: 780, z: 1.25, light: "siang", punch: ["l03"], shake: ["l03"] },
      items: [
        hole(0.85, { label: "LUBANG" }),
        { k: "impact", at: "l03", x: 540, y: 330, r: 200 },
        { k: "title", text: "LUBANG! 🕳️", at: "l03", y: 300, size: 130 },
      ],
    },
    {
      from: "l04", type: "cut", bg: { set: "kampung", cx: 900, z: 1.15, light: "siang" },
      items: [
        hole(0.3, {}, [["g", "l04:tanah", "l04:gede.", 0.3, 0.9]]),
        { k: "person", p: "ENGKONG", x: 1040, y: 890, h: 440, eyes: "wide", mouth: "o", armR: 140, armL: 140 },
        { k: "title", text: "MAKIN DIGALI, MAKIN GEDE", at: "l04", y: 300 },
      ],
    },
    {
      from: "l05", type: "zoom", bg: { set: "kampung", cx: 1000, z: 1.55, ay: 900, light: "siang" },
      items: [
        hole(0.9),
        { k: "person", p: "ENGKONG", who: "engkong", x: 1040, y: 890, h: 440, eyes: "side", armR: 30, armL: 160 },
        { k: "stamp", text: "KAGAK KELAR-KELAR! 😩", at: "l05:kelar-kelar!", size: 66, y: 600 },
      ],
    },
    {
      from: "l06", type: "whip", bg: { set: "kampung", cx: 900, z: 1.15, light: "pagi" },
      items: [
        hole(0.9, { label: "BENER?" }),
        { k: "person", p: "ENGKONG", x: 1040, y: 890, h: 440, eyes: "happy", mouth: "grin", armR: 160, armL: 20 },
        { k: "title", text: "LU BENER? 👇", at: "l06", y: 300 },
        { k: "stamp", text: "KOMEN: BENER ✅ / SALAH ❌", at: "l06:komen,", size: 58, y: 600 },
      ],
    },
  ],
};
export const Lubang = makeShort(raw, spec);
