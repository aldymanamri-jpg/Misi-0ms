import { makeShort, Spec } from "../Mesin";
import raw from "../melek/data.json";

type A = [string, string | number, string | number, number, number][];
const bang = (p: Record<string, unknown>) => ({ k: "person" as const, p: "ABANG", x: 1040, y: 900, h: 440, ...p });
const jam = (p: Record<string, unknown>, anim?: A) => ({ k: "prop" as const, p: "clock" as const, props: { x: 800, y: 480, r: 80, speed: 6, ...p }, ...(anim ? { anim } : {}) });
const kopi = (n: number, anim?: A) => ({ k: "prop" as const, p: "cups" as const, props: { x: 700, y: 900, n }, ...(anim ? { anim } : {}) });
const rambu = (halu: number, anim?: A) => ({ k: "prop" as const, p: "rambu" as const, props: { x: 770, y: 900, h: 430, halu }, ...(anim ? { anim } : {}) });

const spec: Spec = {
  audio: "mesin/melek/short.wav",
  names: { bang: ["😵 BANG MELEK", "#86EFAC"] },
  tags: [[0, "fakta"], ["l04", "fakta"]],
  sources: [
    ["l02", "l04", "Stanford Sleep Research / Guinness: rekor melek 264 jam (1964)"],
    ["l04", "l06", "Laporan kasus 1964: halusinasi & gampang marah setelah berhari-hari melek"],
    ["l06", "l07", "Dawson & Reid 1997, Nature: melek 24 jam ≈ kadar alkohol 0,1%"],
  ],
  expr: [[0, "kaget"], ["l02", "songong"], ["l03", "ngantuk"], ["l04", "takut"], ["l05", "ngakak"], ["l06", "marah"], ["l07", "semangat"]],
  beats: [
    {
      from: 0, type: "cut", bg: { set: "kamar", dark: 0.5, cx: 900, cx2: 880, z: 1.15, light: "malam" },
      items: [
        jam({ speed: 14 }),
        kopi(1),
        bang({ eyes: "wide", mouth: "o", armL: 40, armR: 40 }),
        { k: "title", text: "11 HARI GAK TIDUR?! 😵", at: "l01:sebelas", y: 300 },
        { k: "stamp", text: "PERNAH BENERAN ✅", at: "l01:beneran!", size: 62, y: 600 },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { set: "kamar", dark: 0.55, cx: 880, z: 1.2, light: "malam" },
      items: [
        jam({ x: 735, y: 470, speed: 30, day: 1 }, [["day", "l02", "l02.end", 1, 11]]),
        kopi(1, [["n", "l02", "l02.end", 1, 9]]),
        bang({ eyes: "sleepy", mouth: "flat", armL: 10, armR: 10 }),
        { k: "num", from: 0, to: 264, dur: 40, suffix: " JAM", label: "melek nonstop · 1964 🇺🇸", at: "l02:dua", y: 560 },
      ],
    },
    {
      from: "l03", type: "cut", bg: { set: "kamar", dark: 0.45, cx: 920, z: 1.22, light: "malam" },
      items: [
        jam({ speed: 8, day: 2 }, [["day", "l03:kedua,", "l03:ketiga,", 2, 3]]),
        bang({ eyes: "sleepy", mouth: "sad", armL: 20, armR: 20 }),
        { k: "title", text: "HARI 2: SUSAH FOKUS 😵‍💫", at: "l03", y: 300 },
        { k: "stamp", text: "HARI 3: GAMPANG MARAH 💢", at: "l03:ketiga,", size: 58, y: 600 },
        { k: "emo", e: "💢", x: 1120, y: 470, size: 110, at: "l03:marah.", bob: true },
      ],
    },
    {
      from: "l04", type: "whip", bg: { set: "kampung", cx: 900, z: 1.15, light: "malam" },
      items: [
        rambu(0, [["halu", "l04:halusinasi.", "l04:orang!", 0, 1]]),
        bang({ eyes: "wide", mouth: "o", flip: true, armL: 20, armR: 20 }),
        { k: "title", text: "HALUSINASI! 👻", at: "l04:halusinasi.", y: 300 },
      ],
    },
    {
      from: "l05", type: "zoom", bg: { set: "kampung", cx: 905, z: 1.22, light: "malam", punch: ["l05:tiang!"] },
      items: [
        rambu(1, [["halu", "l05:Lah...", "l05:tiang!", 1, 0]]),
        bang({ who: "bang", eyes: "happy", flip: true, armL: 150, armR: 20 }),
        { k: "stamp", text: "INI MAH TIANG! 🤦", at: "l05:tiang!", size: 64, y: 600 },
      ],
    },
    {
      from: "l06", type: "flash", bg: { set: "kamar", dark: 0.2, cx: 900, z: 1.15, light: "pagi" },
      items: [
        kopi(9),
        bang({ eyes: "sleepy", mouth: "flat", armL: 10, armR: 10 }),
        { k: "title", text: "JANGAN DITIRU! ⛔", at: "l06", y: 300 },
        { k: "card", head: "FAKTA", text: "Melek 24 jam ≈ otak kerja kayak orang mabok", at: "l06:dua", y: 560, e: "🧠" },
      ],
    },
    {
      from: "l07", type: "cut", bg: { set: "kamar", dark: 0.55, cx: 640, z: 1.12, light: "malam" },
      items: [
        { k: "prop", p: "sleeper", props: { x: 460, y: 740 } },
        jam({ x: 700, y: 430, speed: 2 }),
        { k: "title", text: "LU PALING LAMA BERAPA JAM? 👇", at: "l07", y: 300, size: 74 },
        { k: "stamp", text: "TULIS DI KOMEN! 💬", at: "l07:komen!", size: 62, y: 600 },
      ],
    },
  ],
};
export const Melek = makeShort(raw, spec);
