import { makeShort, Spec } from "../Mesin";
import raw from "../ketindihan/data.json";

const spec: Spec = {
  audio: "mesin/ketindihan/short.wav",
  names: {},
  tags: [[0, "cerita horor (khayalan)"], ["l03", "fakta penelitian"], ["l09", "cerita horor (khayalan)"]],
  sources: [["l04", "l09", "Sharpless & Barber (2011), Sleep Medicine Reviews"]],
  expr: [[0, "takut"], ["l02", "kaget"], ["l03", "curiga"], ["l04", "mikir"], ["l06", "takut"], ["l07", "semangat"], ["l08", "songong"], ["l09", "takut"]],
  beats: [
    {
      from: 0, type: "cut", bg: { grad: ["#1E1B4B", "#000000"] },
      items: [
        { k: "title", text: "JAM 03.00 🕒", at: 4, y: 560, size: 120, color: "#E5E7EB" },
        { k: "emo", e: "🛏️", x: 540, y: 1100, size: 340, at: "l01:Lu" },
        { k: "emo", e: "😨", x: 540, y: 1000, size: 150, at: "l01:gerak" },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { grad: ["#111827", "#000000"] },
      items: [
        { k: "emo", e: "🪨", x: 540, y: 900, size: 200, at: "l02:berat." },
        { k: "emo", e: "👤", x: 850, y: 1250, size: 280, at: "l02:pojok" },
        { k: "emo", e: "👁️", x: 820, y: 1180, size: 70, at: "l02:ngeliatin" },
        { k: "emo", e: "👁️", x: 890, y: 1180, size: 70, at: "l02:ngeliatin" },
        { k: "impact", at: "l02:ngeliatin", x: 850, y: 1200, r: 160 },
      ],
    },
    {
      from: "l03", type: "flash", bg: { grad: ["#4C1D95", "#1E1B4B"] },
      items: [
        { k: "title", text: "KETINDIHAN?", at: "l03", y: 620, color: "#E5E7EB" },
        { k: "emo", e: "👻", x: 360, y: 1050, size: 220, at: "l03:ketindihan." },
        { k: "emo", e: "🔬", x: 720, y: 1050, size: 220, at: "l03:ilmuwan" },
      ],
    },
    {
      from: "l04", type: "whip", bg: { grad: ["#BAE6FD", "#1E3A8A"] },
      items: [
        { k: "title", text: "SLEEP PARALYSIS 🧠", at: "l04", y: 580, size: 92 },
        { k: "card", text: "Otak udah bangun, badan masih “dikunci”", e: "🧠✅  💪🔒", at: "l04:Otak", y: 950 },
      ],
    },
    {
      from: "l05", type: "cut", bg: { grad: ["#C7D2FE", "#3730A3"] },
      items: [
        { k: "title", text: "PAS MIMPI 💤", at: "l05", y: 600 },
        { k: "emo", e: "😴", x: 540, y: 980, size: 260, at: "l05" },
        { k: "stamp", text: "OTOT SENGAJA DILUMPUHIN 🔒", at: "l05:ngelumpuhin", size: 62, y: 1300 },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { grad: ["#111827", "#000000"] },
      items: [
        { k: "title", text: "HALUSINASI", at: "l06:halusinasi.", y: 560, color: "#F87171" },
        { k: "emo", e: "👤", x: 260, y: 1050, size: 200, at: "l06:Bayangan," },
        { k: "emo", e: "👂", x: 540, y: 1050, size: 200, at: "l06:suara," },
        { k: "emo", e: "🫷", x: 820, y: 1050, size: 200, at: "l06:ditindih." },
      ],
    },
    {
      from: "l07", type: "flash", bg: { grad: ["#FDE68A", "#B45309"] },
      items: [
        { k: "num", from: 0, to: 8, suffix: "%", at: "l07:delapan", y: 900, size: 260, label: "orang pernah ngalamin" },
        { k: "crowd", e: "🧍", n: 12, cols: 6, y: 1250, size: 100, at: "l07:orang" },
      ],
    },
    {
      from: "l08", type: "whip", bg: { grad: ["#BBF7D0", "#166534"] },
      items: [
        { k: "title", text: "TENANG AJE 😮‍💨", at: "l08", y: 600 },
        { k: "card", text: "Biasanya cuma beberapa detik – beberapa menit, terus ilang sendiri", e: "⏱️", at: "l08:detik", y: 960 },
      ],
    },
    {
      from: "l09", type: "fade", bg: { grad: ["#1E1B4B", "#000000"] },
      items: [
        { k: "title", text: "LU PERNAH? 👇", at: "l09", y: 620, color: "#E5E7EB" },
        { k: "emo", e: "👁️", x: 460, y: 1050, size: 110, at: "l09:berani." },
        { k: "emo", e: "👁️", x: 620, y: 1050, size: 110, at: "l09:berani." },
        { k: "stamp", text: "CERITAIN DI KOMEN... 💬", at: "l09:komen...", size: 70 },
      ],
    },
  ],
};
export const Ketindihan = makeShort(raw, spec);
