import { makeShort, Spec } from "../Mesin";
import raw from "../nyamuk/data.json";

const mimi = (p: Record<string, unknown>) => ({ k: "char" as const, c: "mosquito" as const, who: "mimi", props: { seed: 1, ...p } });
const jojo = (p: Record<string, unknown>) => ({ k: "char" as const, c: "mosquito" as const, who: "jojo", props: { seed: 2, male: true, ...p } });
const tidur = (p: Record<string, unknown> = {}) => ({ k: "prop" as const, p: "sleeper" as const, props: { x: 460, y: 740, ...p } });

const spec: Spec = {
  audio: "mesin/nyamuk/short.wav",
  names: { mimi: ["🦟 MIMI (betina)", "#FCA5A5"], jojo: ["🦟 JOJO (jantan)", "#93C5FD"] },
  tags: [[0, "cerita khayalan"], ["l03", "fakta"], ["l08", "cerita khayalan"]],
  sources: [["l03", "l07", "CDC: cuma nyamuk betina yang ngisep darah, buat bikin telur"], ["l07", "l08", "CDC: nyamuk ketarik karbon dioksida dari napas"]],
  expr: [[0, "ngantuk"], ["l01:nyamuk", "kaget"], ["l03", "songong"], ["l05", "mikir"], ["l06", "ngakak"], ["l07", "curiga"], ["l08", "bete"], ["l09", "semangat"]],
  beats: [
    {
      from: 0, type: "cut", bg: { set: "kamar", dark: 0.65, cx: 640, cx2: 600, z: 1.12, light: "malam" },
      items: [
        tidur(),
        { ...mimi({ x: 720, y: 760, h: 230, alt: 170, eyes: "happy", closed: "smile" }), move: [0, "l01:nyamuk", 0, 0] as [number, string, number, number] },
        { k: "title", text: "NYAMUK BISA NGOMONG?!", at: "l01:nyamuk", y: 300 },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { set: "kamar", dark: 0.6, cx: 560, z: 1.55, ay: 760, light: "malam" },
      items: [
        tidur(),
        mimi({ x: 640, y: 760, h: 290, alt: 120, eyes: "happy", closed: "smile", flip: false, lookX: -10 }),
        { k: "stamp", text: "DIKIT DOANG! 🤏", at: "l02:doang!", size: 70, y: 1320 },
      ],
    },
    {
      from: "l03", type: "flash", bg: { set: "kamar", dark: 0.15, cx: 960, z: 1.15, light: "siang", punch: ["l03:betina."] },
      items: [
        mimi({ x: 960, y: 900, h: 430, alt: 60, eyes: "wide", closed: "flat" }),
        { k: "title", text: "CUMA BETINA! 🩸", at: "l03:betina.", y: 300 },
      ],
    },
    {
      from: "l04", type: "whip", bg: { set: "lab", cx: 960, z: 1.15, light: "biru" },
      items: [
        { ...mimi({ x: 960, y: 940, h: 430, alt: 60, eyes: "happy", closed: "smile" }), anim: [["belly", "l04:darah,", "l04:telor.", 0, 1]] as [string, string, string, number, number][] },
        { k: "card", text: "Protein dari darah buat bikin telur", e: "🥚", at: "l04:protein", y: 560 },
      ],
    },
    {
      from: "l05", type: "cut", bg: { set: "kampung", cx: 980, z: 1.2, light: "siang" },
      items: [
        { k: "prop", p: "flower", props: { x: 820, y: 960, s: 1.1, color: "#F472B6" } },
        { k: "prop", p: "flower", props: { x: 1000, y: 970, s: 0.9, color: "#FB923C", seed: 2 } },
        { k: "prop", p: "flower", props: { x: 1150, y: 960, s: 1.05, color: "#A78BFA", seed: 3 } },
        jojo({ x: 1010, y: 930, h: 300, alt: 260, eyes: "happy", hold: "flower", closed: "smile" }),
        { k: "title", text: "JANTAN: NEKTAR 🌸", at: "l05:nektar", y: 300 },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { set: "kampung", cx: 1040, z: 1.45, ay: 900, light: "pagi" },
      items: [
        { k: "prop", p: "flower", props: { x: 860, y: 980, s: 0.9, color: "#F472B6" } },
        jojo({ x: 1080, y: 920, h: 330, alt: 120, eyes: "happy", hold: "flower", closed: "smile" }),
        { k: "stamp", text: "VEGETARIAN 🥗", at: "l06:vegetarian,", size: 76, y: 600 },
      ],
    },
    {
      from: "l07", type: "fade", bg: { set: "kamar", dark: 1, cx: 700, z: 1.12, light: "malam" },
      items: [
        tidur(),
        { k: "prop", p: "co2", at: "l07:napas", props: { x: 500, y: 690, tx: 820, ty: 560, n: 6 } },
        { ...mimi({ x: 900, y: 760, h: 240, alt: 160, eyes: "half", lookX: -16, closed: "smirk" }), move: ["l07:napas", "l07.end", -200, 30] as [string, string, number, number] },
        { k: "title", text: "NYIUM CO₂ 💨", at: "l07:karbon", y: 300 },
      ],
    },
    {
      from: "l08", type: "zoom", bg: { set: "kamar", dark: 0.7, cx: 560, z: 1.55, ay: 760, light: "malam" },
      items: [
        { ...tidur(), anim: [["bump", "l08:ngorok", "l08:ngorok+12", 0, 1]] as [string, string, string, number, number][] },
        mimi({ x: 650, y: 760, h: 290, alt: 110, eyes: "happy", belly: 0.8, closed: "smirk", lookX: -12 }),
      ],
    },
    {
      from: "l09", type: "flash", bg: { set: "kamar", dark: 0.2, cx: 620, z: 1.2, light: "siang", shake: ["l09:tepok"] },
      items: [
        { ...tidur({ awake: 1, snore: false, bump: 1 }), anim: [["slap", "l09:tepok-6", "l09:tepok", 0, 1]] as [string, string, string, number, number][] },
        { ...mimi({ x: 600, y: 760, h: 240, alt: 70, eyes: "wide", sweat: true, closed: "frown" }), move: ["l09:tepok-6", "l09:tepok+4", 170, -40] as [string, string, number, number] },
        { k: "title", text: "LU TIM MANA? 👇", at: "l09", y: 300 },
        { k: "stamp", text: "TEPOK 👋 vs OBAT NYAMUK 🌀", at: "l09:komen!", size: 58, y: 1320 },
      ],
    },
  ],
};
export const Nyamuk = makeShort(raw, spec);
