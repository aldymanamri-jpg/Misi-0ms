import { makeShort, Spec } from "../Mesin";
import raw from "../misi0ms1/data.json";

const spec: Spec = {
  audio: "mesin/misi0ms1/short.wav",
  names: {},
  tags: [[0, "tantangan"], ["l03", "fakta"], ["l05", "tantangan"]],
  sources: [["l04", "l05", "Waktu reaksi visual manusia rata-rata ±250 ms"]],
  expr: [[0, "semangat"], ["l02", "penasaran"], ["l03", "songong"], ["l04", "mikir"], ["l05", "ngakak"], ["l06", "semangat"]],
  beats: [
    {
      from: 0, type: "cut", bg: { burst: ["#4ADE80", "#052E16"] },
      items: [
        { k: "title", text: "MISI 0 MS #1 ⏱️", at: 2, y: 560, size: 120 },
        { k: "card", text: "Pause videonya pas angkanya 0,00!", e: "⏸️", at: "l01:Pause", y: 900 },
        { k: "emo", e: "👆", x: 540, y: 1300, size: 200, at: "l01:Pause+6", bob: true },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { grad: ["#1F2937", "#030712"] },
      items: [
        { k: "title", text: "SIAP...", at: "l02", y: 480, size: 110 },
        { k: "timer", at: "l02.end", to: "l03", from: 3, y: 900, label: "PAUSE PAS 0,00!", after: "Dapet? 📸" },
      ],
    },
    {
      from: "l03", type: "flash", bg: { grad: ["#FDE68A", "#B45309"] },
      items: [
        { k: "title", text: "CUMA 1 FRAME! 🎞️", at: "l03", y: 600 },
        { k: "num", from: 0, to: 33, suffix: " ms", at: "l03:frame.", y: 1000, size: 200, label: "1/30 detik" },
        { k: "stamp", text: "SEPERTIGA PULUH DETIK DOANG! 😱", at: "l03:doang!-8", size: 58 },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#BAE6FD", "#1E3A8A"] },
      items: [
        { k: "title", text: "REAKSI MANUSIA 🧠", at: "l04", y: 600 },
        { k: "num", from: 0, to: 250, suffix: " ms", at: "l04:reaksi", y: 960, size: 190, label: "rata-rata" },
        { k: "emo", e: "🐢", x: 540, y: 1330, size: 170, at: "l04:Susah,", bob: true },
      ],
    },
    {
      from: "l05", type: "cut", bg: { burst: ["#F9A8D4", "#831843"] },
      items: [
        { k: "title", text: "ULANG DARI AWAL! 🔁", at: "l05:Ulang", y: 640 },
        { k: "emo", e: "⏪", x: 540, y: 1050, size: 260, at: "l05:Ulang" },
      ],
    },
    {
      from: "l06", type: "flash", bg: { burst: ["#4ADE80", "#052E16"] },
      items: [
        { k: "title", text: "DAPET? 📸", at: "l06", y: 600, size: 120 },
        { k: "card", text: "Screenshot & kirim di komen! Gagal? Tulis angka lu 👇", e: "💬", at: "l06:screenshot", y: 960 },
        { k: "stamp", text: "TULIS DI KOMEN! 💬", at: "l06:berapa!-8", size: 76 },
      ],
    },
  ],
};
export const Misi0ms1 = makeShort(raw, spec);
