import { makeShort, Spec } from "../Mesin";
import raw from "../kilat/data.json";

const spec: Spec = {
  audio: "mesin/kilat/short.wav",
  names: { petir: ["⚡ SI PETIR", "#FDE047"] },
  tags: [[0, "kuis mitos atau fakta"], ["l02", "fakta"], ["l03", "bercanda"], ["l04", "fakta"], ["l07", "bercanda"], ["l08", "tips aman"], ["l09", "kuis mitos atau fakta"]],
  sources: [["l04", "l09", "NOAA National Weather Service · Guinness World Records"]],
  expr: [[0, "penasaran"], ["l01.end", "mikir"], ["l02", "songong"], ["l04", "kaget"], ["l06", "kaget"], ["l07", "curiga"], ["l08", "semangat"]],
  beats: [
    {
      from: 0, type: "cut", bg: { grad: ["#A78BFA", "#1E1B4B"] },
      items: [
        { k: "title", text: "MITOS ATAU FAKTA?", at: 2, y: 600, size: 110 },
        { k: "card", text: "Kilat nggak pernah nyamber tempat yang sama 2x?", e: "⚡🏠", at: "l01:Kilat", y: 860 },
        { k: "count", at: "l01.end", to: "l02", n: 3, y: 1250, label: "TEBAK DULU! 🤔" },
      ],
    },
    {
      from: "l02", type: "flash", bg: { burst: ["#FCA5A5", "#7F1D1D"] },
      items: [
        { k: "verdict", v: "MITOS", at: "l02:mitos!", y: 680 },
        { k: "impact", at: "l02:mitos!", x: 540, y: 680, r: 170 },
        { k: "toon", e: "⚡", x: 540, y: 1420, h: 480, eyes: "happy", at: "l02:mitos!", enter: "drop" },
      ],
    },
    {
      from: "l03", type: "zoom", bg: { set: "malam", cx: 960, z: 1.15, z2: 1.25, dark: 0.35, light: "malam" },
      items: [
        { k: "toon", e: "⚡", x: 960, y: 900, h: 300, who: "petir", shades: true, wobble: true },
        { k: "emo", e: "🏢", x: 760, y: 1000, size: 120, at: "l03:tinggi-tinggi!" },
        { k: "bubble", text: "DEMEN YANG TINGGI 😎", x: 540, y: 640, size: 50, at: "l03:tinggi-tinggi!" },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#1E3A8A", "#020617"] },
      items: [
        { k: "title", text: "EMPIRE STATE BUILDING 🏙️", at: "l04:Empire", y: 600, size: 80 },
        { k: "emo", e: "🏢", x: 540, y: 1000, size: 300, at: "l04:Empire" },
        { k: "emo", e: "⚡", x: 640, y: 760, size: 150, at: "l04:kesamber", rot: 12 },
        { k: "num", from: 0, to: 23, suffix: "x/taun", at: "l04:kesamber", y: 1300, size: 150, label: "rata-rata (NOAA)" },
      ],
    },
    {
      from: "l05", type: "cut", bg: { grad: ["#BAE6FD", "#1E3A8A"] },
      items: [
        { k: "rank", n: 1, label: "Paling tinggi = jalan pintas kilat", e: "🏢", at: "l05" },
        { k: "stamp", text: "KILAT CARI JALAN TERDEKET ⬇️", at: "l05:situ.-10", size: 62 },
      ],
    },
    {
      from: "l06", type: "whip", bg: { grad: ["#FDE68A", "#92400E"] },
      items: [
        { k: "card", head: "REKOR DUNIA", text: "Penjaga taman Roy Sullivan kesamber 7x, selamet!", e: "🌲⚡", at: "l06", y: 860 },
        { k: "num", from: 0, to: 7, suffix: "x", at: "l06:tujuh", y: 1300, size: 200, label: "seumur idup" },
      ],
    },
    {
      from: "l07", type: "zoom", bg: { set: "malam", cx: 960, z: 1.2, z2: 1.3, dark: 0.35, light: "malam", punch: ["l07:kayaknye."] },
      items: [
        { k: "toon", e: "⚡", x: 960, y: 900, h: 300, who: "petir", eyes: "side", sweat: true },
        { k: "emo", e: "🤭", x: 1130, y: 560, size: 90, at: "l07:kayaknye." },
        { k: "bubble", text: "KEBETULAN... 😅", x: 540, y: 640, size: 50, at: "l07:kebetulan..." },
      ],
    },
    {
      from: "l08", type: "whip", bg: { grad: ["#BBF7D0", "#14532D"] },
      items: [
        { k: "title", text: "PAS ADA PETIR ⛈️", at: "l08", y: 600 },
        { k: "card", text: "❌ tempat tinggi  ❌ lapangan terbuka  ✅ masuk bangunan", at: "l08:jangan", y: 900, size: 60 },
        { k: "emo", e: "🏠", x: 540, y: 1300, size: 220, at: "l08:bangunan!" },
      ],
    },
    {
      from: "l09", type: "flash", bg: { grad: ["#A78BFA", "#1E1B4B"] },
      items: [
        { k: "title", text: "MITOS APA LAGI? 👇", at: "l09", y: 620 },
        { k: "toon", e: "⚡", x: 540, y: 1420, h: 480, eyes: "happy", shades: true, at: "l09", wobble: true },
        { k: "stamp", text: "TULIS DI KOMEN! 💬", at: "l09:komen!-6", size: 76 },
      ],
    },
  ],
};
export const Kilat = makeShort(raw, spec);
