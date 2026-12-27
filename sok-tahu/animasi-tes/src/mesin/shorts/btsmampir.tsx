import { makeShort, Spec } from "../Mesin";
import raw from "../btsmampir/data.json";

/* Berandai-andai: muka asli (foto domain publik The White House 2022), badan kartun. Member TIDAK ngomong. */
const KR = "Muka: foto The White House 2022 (domain publik) · CERITA KHAYALAN";
const XS = [700, 790, 880, 970, 1060, 1150, 1240];
const tamu = (o: { eat?: boolean; wave?: boolean; h?: number; y?: number; only?: number[] } = {}) =>
  XS.map((x, i) => ({ k: "fotokepala" as const, src: `foto/bts/kepala${i + 1}.png`, x, y: (o.y ?? 880) - (i % 2) * 18, h: o.h ?? 300, seed: i * 1.7, wave: o.wave, eat: o.eat }))
    .filter((_, i) => !o.only || o.only.includes(i));
const emak = (p: Record<string, unknown>) => ({ k: "person" as const, p: "EMAK", x: 1260, y: 920, h: 440, ...p });
const engkong = (p: Record<string, unknown>) => ({ k: "person" as const, p: "ENGKONG", x: 680, y: 920, h: 430, ...p });

const spec: Spec = {
  audio: "mesin/btsmampir/short.wav",
  names: { emak: ["👩 EMAK", "#F9A8D4"], engkong: ["👴 ENGKONG", "#FDE68A"] },
  tags: [[0, "cerita khayalan"], ["l05", "fakta"], ["l06", "cerita khayalan"]],
  sources: [[0, "l05", KR], ["l05", "l06", "Horton & Wohl (1956): istilah 'interaksi parasosial'"], ["l06", "l07", KR]],
  expr: [[0, "kaget"], ["l02", "cinta"], ["l03", "ngakak"], ["l04", "bingung"], ["l05", "mikir"], ["l06", "ngakak"], ["l07", "happy"]],
  beats: [
    {
      from: 0, type: "cut", bg: { set: "living", cx: 960, z: 1.12, light: "siang" },
      items: [
        emak({ x: 1130, eyes: "wide", mouth: "o", armL: 140, armR: 140 }),
        engkong({ x: 800, eyes: "wide", mouth: "o" }),
        { k: "title", text: "BTS MAMPIR KE RUMAH LU?! 😱", at: 3, y: 300, size: 86 },
        { k: "stamp", text: "CERITA KHAYALAN ✨", at: "l01:mampir", size: 56, y: 600 },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { set: "living", cx: 970, z: 1.0, light: "siang" },
      items: [
        ...tamu({ wave: true }),
        { k: "title", text: "NONGOL DI PINTU! 🚪✨", at: "l02", y: 300 },
      ],
    },
    {
      from: "l03", type: "cut", bg: { set: "living", cx: 1080, z: 1.15, light: "siang" },
      items: [
        ...tamu({ only: [3, 4, 5, 6] }),
        emak({ who: "emak", eyes: "happy", armR: 150, armL: 30 }),
        { k: "stamp", text: "SEMUR JENGKOL OTW 🍲", at: "l03:jengkol", size: 60, y: 600 },
      ],
    },
    {
      from: "l04", type: "whip", bg: { set: "living", cx: 860, z: 1.15, light: "siang" },
      items: [
        ...tamu({ only: [0, 1, 2, 3] }),
        engkong({ who: "engkong", eyes: "side", armR: 30, armL: 120 }),
        { k: "stamp", text: "ANAK RT MANE? 🤨", at: "l04", size: 62, y: 600 },
        { k: "emo", e: "❓", x: 620, y: 420, size: 110, at: "l04:mane?", bob: true },
      ],
    },
    {
      from: "l05", type: "flash", bg: { grad: ["#7C3AED", "#1E1B4B"] },
      items: [
        { k: "title", text: "KENAPA DEG-DEGAN? 💓", at: "l05", y: 300 },
        { k: "card", head: "FAKTA", text: "Otak ngerasa idola itu temen deket, padahal die kagak kenal kite", at: "l05:Soalnye", y: 620, e: "🧠" },
        { k: "stamp", text: "HUBUNGAN PARASOSIAL", at: "l05:parasosial.", size: 60, y: 1250 },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { set: "living", cx: 970, z: 1.0, light: "siang" },
      items: [
        ...tamu({ eat: true }),
        { k: "emo", e: "🍲", x: 970, y: 560, size: 150, at: "l06", bob: true },
        { k: "stamp", text: "ABIS 3 PANCI! 😂", at: "l06:panci!", size: 66, y: 600 },
      ],
    },
    {
      from: "l07", type: "cut", bg: { set: "living", cx: 970, z: 1.0, light: "pagi" },
      items: [
        ...tamu({ wave: true }),
        { k: "title", text: "LU SUGUHIN APA? 👇", at: "l07", y: 300 },
        { k: "stamp", text: "KOMEN! 💬", at: "l07:Komen!", size: 66, y: 600 },
      ],
    },
  ],
};
export const BtsMampir = makeShort(raw, spec);
