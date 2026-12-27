import { makeShort, Spec } from "../Mesin";
import raw from "../btskaya/data.json";

const KR1 = "Foto: BIGHIT MUSIC";
const KR2 = "Foto: The White House (domain publik)";
const jali = (p: Record<string, unknown>) => ({ k: "person" as const, p: "JALI", x: 990, y: 900, h: 450, ...p });

const spec: Spec = {
  audio: "mesin/btskaya/short.wav",
  names: { jali: ["🧈 BANG JALI (tukang tahu)", "#FDE68A"] },
  tags: [[0, "fakta (angka perkiraan)"]],
  sources: [
    ["l02", "l04", "Asia Economy (2020): 68.385 saham HYBE per member, ±9,2 miliar won"],
    ["l04", "l06", "Korea Times (Des 2025): saham 3 member ±21,4 miliar won/orang"],
    ["l06", "l07", "Kurs ±Rp11.500/won; tahu goreng Rp1.000 (perkiraan)"],
  ],
  expr: [[0, "penasaran"], ["l02", "songong"], ["l03", "kaget"], ["l04", "semangat"], ["l05", "curiga"], ["l06", "ngakak"], ["l07", "happy"]],
  beats: [
    {
      from: 0, type: "cut", bg: { photo: "foto/bts/promo.jpg", dark: 0.25, kb: 0.1, credit: KR1, pos: "50% 30%" },
      items: [
        { k: "title", text: "SEBERAPA KAYA BTS? 💰", at: 3, y: 300, size: 96 },
        { k: "stamp", text: "DIITUNG PAKE TAHU GORENG 🧈", at: "l01:tahu", size: 58, y: 1250 },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { photo: "foto/bts/bts.jpg", dark: 0.45, kb: 0.12, credit: KR2, blur: 2 },
      items: [
        { k: "title", text: "2020: DIKASIH SAHAM 📈", at: "l02", y: 300 },
        { k: "num", from: 0, to: 68385, dur: 30, suffix: " LEMBAR", label: "saham HYBE per member", at: "l02:Masing-masing", y: 620 },
      ],
    },
    {
      from: "l03", type: "flash", bg: { grad: ["#064E3B", "#022C22"] },
      items: [
        { k: "num", from: 0, to: 9.2, dur: 25, suffix: " MILIAR WON", label: "per orang (2020)", at: "l03:sembilan", y: 600 },
        { k: "card", head: "KALAU DIRUPIAHIN", text: "± Rp100 miliar lebih!", at: "l03:dirupiahin,", y: 1000, e: "🇮🇩" },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#1E3A8A", "#0B1120"] },
      items: [
        { k: "chart", dir: "up", label: "nilai saham", x: 540, y: 1000, at: "l04:naik" },
        { k: "num", from: 9.2, to: 21.4, dur: 30, suffix: " MILIAR WON", label: "3 member · akhir 2025", at: "l04:naik", y: 560 },
      ],
    },
    {
      from: "l05", type: "cut", bg: { photo: "foto/bts/promo.jpg", dark: 0.5, kb: 0.08, credit: KR1, blur: 6 },
      items: [
        { k: "title", text: "BELOM DIITUNG... 🤯", at: "l05", y: 300 },
        { k: "emo", e: "🎤", x: 250, y: 900, size: 170, at: "l05:konser," },
        { k: "emo", e: "💿", x: 540, y: 900, size: 170, at: "l05:album," },
        { k: "emo", e: "📺", x: 830, y: 900, size: 170, at: "l05:iklan," },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { set: "kampung", cx: 900, z: 1.18, light: "siang" },
      items: [
        jali({ who: "jali", eyes: "wide", armR: 120, armL: 20 }),
        { k: "emo", e: "🧮", x: 300, y: 1080, size: 140, at: "l06:berarti", bob: true },
        { k: "stamp", text: "KALKULATOR NGEHANG! 💥", at: "l06:ngehang!", size: 60, y: 600 },
      ],
    },
    {
      from: "l07", type: "flash", bg: { burst: ["#F59E0B", "#B45309"] },
      items: [
        { k: "rain", e: "🧈", n: 26, at: "l07" },
        { k: "num", from: 0, to: 200, dur: 25, suffix: " JUTA+", label: "tahu goreng 🧈 (perkiraan)", at: "l07", y: 600 },
        { k: "stamp", text: "LU MAU BERAPA? KOMEN! 💬", at: "l07:Komen!", size: 58, y: 1250 },
      ],
    },
  ],
};
export const BtsKaya = makeShort(raw, spec);
