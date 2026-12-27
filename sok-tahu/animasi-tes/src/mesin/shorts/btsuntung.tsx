import { makeShort, Spec } from "../Mesin";
import raw from "../btsuntung/data.json";

const KR1 = "Foto: BIGHIT MUSIC";
const jali = (p: Record<string, unknown>) => ({ k: "person" as const, p: "JALI", x: 990, y: 900, h: 450, ...p });

const spec: Spec = {
  audio: "mesin/btsuntung/short.wav",
  names: { jali: ["🧈 BANG JALI (dagang deket GBK)", "#FDE68A"] },
  tags: [[0, "fakta (angka perkiraan)"], ["l05", "cerita khayalan"], ["l06", "fakta"]],
  sources: [
    ["l02", "l04", "Kemenpar via Medcom/Viva (Des 2026): Rp1,9–2,8 T, ±180 rb penonton, ±30.700 wisman"],
    ["l04", "l05", "SiteMinder via media (Des 2026): pesanan hotel Jakarta 25–29 Des +524%"],
    ["l06", "l07", "Ekonom CORE (Des 2026): realistisnya ±Rp900 miliar"],
  ],
  expr: [[0, "penasaran"], ["l02", "kaget"], ["l03", "semangat"], ["l04", "kaget"], ["l05", "ngakak"], ["l06", "mikir"], ["l07", "happy"]],
  beats: [
    {
      from: 0, type: "cut", bg: { photo: "foto/bts/promo.jpg", dark: 0.3, kb: 0.1, credit: KR1, pos: "50% 30%" },
      items: [
        { k: "title", text: "BTS DI GBK: INDONESIA UNTUNG BERAPA? 🇮🇩", at: 3, y: 300, size: 74 },
      ],
    },
    {
      from: "l02", type: "zoom", bg: { grad: ["#065F46", "#022C22"] },
      items: [
        { k: "num", from: 0, to: 2, dur: 25, prefix: "Rp", suffix: " TRILIUN+", label: "uang muter (perkiraan Kemenpar)", at: "l02", y: 600 },
        { k: "card", head: "MENTERI PARIWISATA", text: "perkiraan perputaran uang 🇮🇩", at: "l02:Pariwisata,", y: 1000, e: "🏛️" },
        { k: "rain", e: "💸", n: 18, at: "l02:tembus" },
      ],
    },
    {
      from: "l03", type: "whip", bg: { grad: ["#1E3A8A", "#0B1120"] },
      items: [
        { k: "num", from: 0, to: 180000, dur: 30, suffix: " ORANG", label: "penonton 3 malem", at: "l03", y: 520 },
        { k: "card", head: "TURIS ASING", text: "± 30.700 orang ✈️", at: "l03:Tiga", y: 1000, e: "🌏" },
      ],
    },
    {
      from: "l04", type: "flash", bg: { set: "kamar", dark: 0.25, cx: 900, z: 1.15, light: "malam" },
      items: [
        { k: "chart", dir: "up", label: "pesanan hotel", x: 540, y: 1000, at: "l04:naik" },
        { k: "num", from: 0, to: 524, dur: 30, prefix: "+", suffix: "%", label: "hotel Jakarta 25–29 Des", at: "l04", y: 560 },
      ],
    },
    {
      from: "l05", type: "cut", bg: { set: "kampung", cx: 900, z: 1.18, light: "malam" },
      items: [
        jali({ who: "jali", eyes: "happy", mouth: "grin", armR: 140, armL: 30 }),
        { k: "emo", e: "🧈", x: 300, y: 1080, size: 130, at: "l05", bob: true },
        { k: "stamp", text: "LARIS MANIS! 🤑", at: "l05:laris,", size: 64, y: 600 },
      ],
    },
    {
      from: "l06", type: "zoom", bg: { grad: ["#78350F", "#1C1917"] },
      items: [
        { k: "title", text: "TAPI INGET... ⚠️", at: "l06", y: 300 },
        { k: "card", head: "KATA EKONOM", text: "Realisasinya bisa lebih kecil: ± Rp900 miliar", at: "l06:ekonom", y: 620, e: "📉" },
      ],
    },
    {
      from: "l07", type: "cut", bg: { photo: "foto/bts/promo.jpg", dark: 0.5, kb: 0.06, credit: KR1, blur: 4 },
      items: [
        { k: "title", text: "LU NONTON KAGAK? 🎫", at: "l07", y: 300 },
        { k: "stamp", text: "ABIS BERAPA? KOMEN! 💬", at: "l07:Komen!", size: 60, y: 1250 },
      ],
    },
  ],
};
export const BtsUntung = makeShort(raw, spec);
