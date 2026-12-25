import { makeShort, Spec } from "../Mesin";
import raw from "../jangkrik/data.json";

const spec: Spec = {
  audio: "mesin/jangkrik/short.wav",
  names: { jangkrik: ["🦗 SI JANGKRIK", "#86EFAC"] },
  tags: [[0, "kuis mitos atau fakta"], ["l02", "fakta penelitian"], ["l08", "bercanda"], ["l09", "kuis mitos atau fakta"]],
  sources: [["l04", "l08", "Dolbear (1897), The American Naturalist"]],
  expr: [[0, "penasaran"], ["l01.end", "mikir"], ["l02", "semangat"], ["l04", "songong"], ["l07", "curiga"], ["l08", "ngakak"]],
  beats: [
    {
      from: 0, type: "cut", bg: { grad: ["#A78BFA", "#3B0764"] },
      items: [
        { k: "title", text: "MITOS ATAU FAKTA?", at: 2, y: 600, size: 110 },
        { k: "card", text: "Jangkrik bisa buat ngukur suhu udara?", e: "🦗🌡️", at: "l01:Jangkrik", y: 860 },
        { k: "count", at: "l01.end", to: "l02", n: 3, y: 1330, label: "TEBAK DULU! 🤔" },
      ],
    },
    {
      from: "l02", type: "flash", bg: { burst: ["#86EFAC", "#14532D"] },
      items: [
        { k: "toon", e: "🦗", x: 540, y: 1420, h: 520, eyes: "wide", at: "l02:fakta!", enter: "drop" },
        { k: "verdict", v: "FAKTA", at: "l02:fakta!", y: 680 },
        { k: "impact", at: "l02:fakta!", x: 540, y: 680, r: 170 },
      ],
    },
    {
      from: "l03", type: "zoom", bg: { set: "malam", cx: 960, z: 1.15, z2: 1.25, light: "malam" },
      items: [
        { k: "toon", e: "🦗", x: 960, y: 930, h: 290, who: "jangkrik", shades: true, wobble: true },
        { k: "emo", e: "✨", x: 800, y: 540, size: 70, at: "l03:bakat" },
        { k: "emo", e: "🏆", x: 1120, y: 560, size: 80, at: "l03:bakat" },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#BAE6FD", "#1E3A8A"] },
      items: [
        { k: "title", text: "BERDARAH DINGIN 🧊", at: "l04", y: 600 },
        { k: "toon", e: "🦗", x: 300, y: 1330, h: 300, eyes: "half", at: "l04" },
        { k: "emo", e: "❄️", x: 300, y: 820, size: 120, at: "l04+10" },
        { k: "toon", e: "🦗", x: 780, y: 1330, h: 300, eyes: "wide", brow: "up", at: "l04:panas", wobble: true },
        { k: "emo", e: "🔥", x: 780, y: 820, size: 130, at: "l04:panas" },
        { k: "emo", e: "🎵", x: 900, y: 940, size: 80, at: "l04:sering." },
        { k: "emo", e: "🎵", x: 650, y: 980, size: 70, at: "l04:sering.+4" },
        { k: "stamp", text: "PANAS = MAKIN SERING 🎶", at: "l04:sering.", size: 66 },
      ],
    },
    {
      from: "l05", type: "whip", bg: { grad: ["#FDE68A", "#92400E"] },
      items: [
        { k: "card", head: "TAUN 1897", text: "Amos Dolbear: “Jangkrik sebagai Termometer”", e: "📜", at: "l05:Amos", y: 900 },
        { k: "emo", e: "👨‍🔬", x: 820, y: 1300, size: 170, at: "l05:ilmuwan" },
        { k: "emo", e: "🇺🇸", x: 250, y: 1300, size: 120, at: "l05:Amerika," },
      ],
    },
    {
      from: "l06", type: "cut", bg: { grad: ["#FEF3C7", "#B45309"] },
      items: [
        { k: "title", text: "RUMUS JANGKRIK 🦗", at: "l06", y: 600 },
        { k: "card", text: "Bunyi 25 detik ÷ 3 + 4 = °C", at: "l06:Itung", y: 900, size: 80 },
        { k: "num", from: 0, to: 30, suffix: "°C", at: "l06:Celsius.-12", y: 1260, size: 170, label: "contoh: 78 bunyi" },
      ],
    },
    {
      from: "l07", type: "whip", bg: { set: "kampung", cx: 960, z: 1.15, z2: 1.2, light: "siang" },
      items: [
        { k: "toon", e: "🦗", x: 960, y: 930, h: 290, eyes: "side", brow: "worry", sweat: true },
        { k: "emo", e: "🇺🇸", x: 800, y: 560, size: 70, at: "l07:Amerika." },
        { k: "emo", e: "❓", x: 1120, y: 560, size: 80, at: "l07:Jangkrik" },
        { k: "stamp", text: "BELOM TENTU AKURAT ⚠️", at: "l07:akurat.-10", size: 70 },
      ],
    },
    {
      from: "l08", type: "zoom", bg: { set: "malam", cx: 960, z: 1.2, z2: 1.3, light: "malam", punch: ["l08:BMKG!"] },
      items: [
        { k: "toon", e: "🦗", x: 960, y: 930, h: 290, who: "jangkrik", brow: "angry", wobble: true },
        { k: "emo", e: "💘", x: 800, y: 560, size: 80, at: "l08:jodoh," },
        { k: "bubble", text: "BUKAN BMKG! 😤", x: 960, y: 520, size: 30, at: "l08:BMKG!" },
      ],
    },
    {
      from: "l09", type: "flash", bg: { grad: ["#A78BFA", "#3B0764"] },
      items: [
        { k: "title", text: "MITOS APA LAGI? 👇", at: "l09", y: 620 },
        { k: "toon", e: "🦗", x: 540, y: 1420, h: 480, eyes: "happy", shades: true, at: "l09", wobble: true },
        { k: "stamp", text: "TULIS DI KOMEN! 💬", at: "l09:komen!-6", size: 76 },
      ],
    },
  ],
};
export const Jangkrik = makeShort(raw, spec);
