import { makeShort, Spec } from "../Mesin";
import raw from "../kambing/data.json";

const spec: Spec = {
  audio: "mesin/kambing/short.wav",
  names: { kambing: ["🐐 SI KAMBING", "#FDE68A"] },
  tags: [[0, "cerita khayalan"], ["l04", "fakta penelitian"], ["l06", "bercanda"], ["l07", "fakta penelitian"], ["l08", "bercanda"], ["l09", "cerita khayalan"]],
  sources: [["l04", "l08", "Briefer & McElligott (2012), Animal Behaviour"]],
  expr: [[0, "penasaran"], ["l02", "ngakak"], ["l03", "kaget"], ["l04", "semangat"], ["l06", "nyengir"], ["l07", "songong"], ["l08", "ngakak"]],
  beats: [
    {
      from: 0, type: "cut", bg: { grad: ["#FDE68A", "#B45309"] },
      items: [
        { k: "title", text: "KAMBING BISA NGOMONG?! 🐐", at: 2, y: 640, size: 100 },
        { k: "toon", e: "🐐", x: 540, y: 1360, h: 480, eyes: "wide", at: "l01:kambing", enter: "pop" },
        { k: "emo", e: "💬", x: 820, y: 900, size: 130, at: "l01:ngomong." },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { set: "kampung", cx: 960, z: 1.15, z2: 1.25, light: "siang" },
      items: [
        { k: "toon", e: "🐐", x: 960, y: 930, h: 290, who: "kambing", wobble: true },
        { k: "emo", e: "🌿", x: 780, y: 1000, size: 90, at: "l02:Rumput" },
        { k: "bubble", text: "KURANG GARING! 😤", x: 540, y: 640, size: 50, at: "l02:garing!-4" },
      ],
    },
    {
      from: "l03", type: "flash", bg: { burst: ["#F9A8D4", "#831843"] },
      items: [
        { k: "title", text: "BEDA LOGAT?! 😳", at: "l03", y: 640 },
        { k: "toon", e: "🐐", x: 320, y: 1300, h: 300, eyes: "happy", at: "l03:logat" },
        { k: "toon", e: "🐐", x: 760, y: 1300, h: 300, eyes: "side", brow: "up", at: "l03:logat+5" },
        { k: "impact", at: "l03:logat", x: 540, y: 980, r: 150 },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#BAE6FD", "#1E3A8A"] },
      items: [
        { k: "card", head: "TAUN 2012 · LONDON", text: "Peneliti ngerekam embek anak-anak kambing", e: "🎙️🐐", at: "l04:Taun", y: 880 },
        { k: "emo", e: "👩‍🔬", x: 280, y: 1320, size: 170, at: "l04:peneliti" },
        { k: "emo", e: "🐐", x: 800, y: 1330, size: 160, at: "l04:kambing." },
        { k: "emo", e: "🎵", x: 680, y: 1170, size: 70, at: "l04:kambing.+5" },
      ],
    },
    {
      from: "l05", type: "cut", bg: { grad: ["#BBF7D0", "#166534"] },
      items: [
        { k: "title", text: "EMBEKNYE MIRIP 🎶", at: "l05", y: 600, size: 96 },
        { k: "crowd", e: "🐐", n: 4, cols: 4, y: 1000, size: 150, at: "l05:bareng," },
        { k: "chart", x: 540, y: 1330, dir: "up", label: "makin mirip", at: "l05:mirip." },
        { k: "stamp", text: "KETULARAN TEMEN TONGKRONGAN 😎", at: "l05:tongkrongan.-10", size: 58 },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { set: "kampung", cx: 900, z: 1.2, z2: 1.3, light: "siang", punch: ["l06:bareng!"] },
      items: [
        { k: "toon", e: "🐐", x: 760, y: 930, h: 280, who: "kambing", brow: "up" },
        { k: "toon", e: "🐐", x: 990, y: 940, h: 250, eyes: "half", at: "l06:Joni." , enter: "slide" },
        { k: "bubble", text: "SI JONI 🙄", x: 540, y: 640, size: 50, at: "l06:Joni." },
      ],
    },
    {
      from: "l07", type: "whip", bg: { grad: ["#FDE68A", "#92400E"] },
      items: [
        { k: "card", text: "Suara kambing = bawaan lahir + lingkungan", e: "🧬➕🏡", at: "l07:bukan", y: 900 },
        { k: "stamp", text: "BISA KETULARAN! ✅", at: "l07:lingkungan.-8", size: 74 },
      ],
    },
    {
      from: "l08", type: "zoom", bg: { set: "kampung", cx: 960, z: 1.15, z2: 1.3, light: "siang", shake: ["l08:berkokok!"] },
      items: [
        { k: "toon", e: "🐐", x: 900, y: 930, h: 290, who: "kambing", eyes: "side", sweat: true },
        { k: "toon", e: "🐓", x: 1130, y: 950, h: 220, at: "l08:ayam.", enter: "drop" },
        { k: "bubble", text: "KUKURUYUUK?! 🐐", x: 540, y: 640, size: 50, at: "l08:berkokok!" },
      ],
    },
    {
      from: "l09", type: "flash", bg: { grad: ["#FDE68A", "#B45309"] },
      items: [
        { k: "title", text: "HEWAN APA LAGI? 👇", at: "l09", y: 620 },
        { k: "toon", e: "🐐", x: 540, y: 1420, h: 480, eyes: "happy", shades: true, at: "l09", wobble: true },
        { k: "stamp", text: "TULIS DI KOMEN! 💬", at: "l09:komen!-6", size: 76 },
      ],
    },
  ],
};
export const Kambing = makeShort(raw, spec);
