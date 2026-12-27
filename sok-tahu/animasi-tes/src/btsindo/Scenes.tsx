import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { Bokeh, SceneWrap, Neon, Stamp, Vignette, segFrames } from "../ep04/lib";
import { Shot, Bubble, Burst } from "../ep04/kit";
import { Big, PhoneUI } from "../ep04/World";
import { Emo } from "../ep04/Ojol";
import { Warp } from "../prikitiw/kitp";
import { SP, useW, PN, Jali, Badge, Foto, FotoBg, Count, Kartu, Grad, Skyline, Stadium, C, DISPLAY, FONT, pop, appear, clamp, TLB } from "./kitb";

const KR_PROMO = "BIGHIT MUSIC";
const KR_WH = "The White House, 2022 (domain publik)";
const Tahu: React.FC<{ g: number; x: number; y: number; size?: number; expr?: Parameters<typeof PN>[0]["expr"]; talk?: boolean; at?: number; acts?: Parameters<typeof PN>[0]["acts"] }> = (p) => <PN {...p} />;

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#6D28D9" b="#A855F7" />
      <Bokeh n={22} color="#F5D0FE" seed="introB" opacity={0.5} />
      <Tahu g={g} x={960} y={720} size={560} expr="songong" at={4} talk={false} acts={[["jump", 30]]} />
      <AbsoluteFill style={{ alignItems: "center", top: 700 }}>
        <div style={{ scale: String(pop(f, 26, 9)), fontFamily: DISPLAY, fontSize: 210, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}`, rotate: "-4deg" }}>SOK TAHU</div>
      </AbsoluteFill>
    </SceneWrap>
  );
};

/* ================= KARTU BAB ================= */
export const Card: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const s = seg as typeof TLB.segments[number];
  const col = s.color ?? "#FFD23F";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <Warp hue={280} speed={1.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <div style={{ scale: String(interpolate(f, [0, 90], [0.92, 1.06])) }}><Neon text={s.label ?? ""} color={col} size={190} /></div>
        <div style={{ marginTop: 10, scale: String(pop(f, 14, 10)), fontFamily: DISPLAY, fontSize: 100, color: col, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}`, letterSpacing: 2 }}>{s.sub}</div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </SceneWrap>
  );
};

/* ================= S01 HOOK ================= */
export const S01: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg); const E = segFrames(seg);
  const tUngu = W("ungu."), tJalan = W("jalanan", tUngu, E * 0.12), tGrup = W("grup", tJalan, E * 0.3), tYap = W("yap,", tGrup, E * 0.45), tHari = W("hari", tYap, E * 0.6), tGue = W("gue", tHari, E * 0.85);
  const tKaya = W("kaya", tHari), tUntung = W("untung", tHari), tIdola = W("idola.", tHari);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tJalan} type="cut">
        <Skyline purple />
        <Big text="JAKARTA MENDADAK UNGU 💜" at={tUngu} y={170} size={120} color="#F5D0FE" />
        <Badge kind="fakta" at={4} />
      </Shot>
      <Shot from={tJalan} to={tGrup} type="whip">
        <Skyline />
        {Array.from({ length: 9 }, (_, i) => <Emo key={i} e={["🚗", "🚕", "🛵", "🚌"][i % 4]} x={140 + i * 200} y={880 - (i % 2) * 40} size={130} at={tJalan + i * 2} />)}
        <Kartu at={tJalan + 8} x={520} y={140} w={720} head="SENAYAN" text="Macet total! 🚦" e="😵" />
        <Kartu at={W("hotel", tJalan, tJalan + 40)} x={1350} y={300} w={640} head="HOTEL" text="FULL BOOKED 🏨" e="🛏️" color="#FEE2E2" />
      </Shot>
      <Shot from={tGrup} to={tYap} type="cut">
        <Grad a="#FDE68A" b="#F59E0B" />
        <PhoneUI x={720} y={540} h={900} bg="#ECE5DD">
          <div style={{ background: "#075E54", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 30, padding: "50px 20px 14px" }}>Keluarga Besar 💐</div>
          <div style={{ margin: 18, background: "#fff", borderRadius: 14, padding: "12px 16px", fontFamily: FONT, fontSize: 28, scale: String(pop(f, tGrup + 10, 12)) }}><b>Tante Rini</b><br />BTS itu siapa sih? Kok rame banget 🤔</div>
        </PhoneUI>
        <Tahu g={g} x={1400} y={1000} size={480} expr="ngakak" at={tGrup} />
      </Shot>
      <Shot from={tYap} to={tHari} type="zoom">
        <FotoBg src="promo.jpg" dark={0.35} credit={KR_PROMO} />
        <Big text="3 MALEM DI GBK! 🎤" at={tYap + 6} y={880} size={130} />
      </Shot>
      <Shot from={tHari} to={E} type="flash">
        <Grad a="#7C3AED" b="#1E1B4B" />
        {[["💰", "SEBERAPA KAYA?", tKaya], ["🇮🇩", "SEBERAPA UNTUNG?", tUntung], ["💜", "KENAPE SEGITUNYE?", tIdola]].map(([e, t, at], i) => (
          <Kartu key={i} at={at as number} x={560} y={170 + i * 230} w={860} text={t as string} e={e as string} rot={i % 2 ? 1.5 : -1.5} size={60} />
        ))}
        <Tahu g={g} x={1500} y={1060} size={560} expr={f > tGue ? "semangat" : "songong"} at={tHari} acts={[["jump", tGue + 20]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 GIVEAWAY ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tKom = W("komennye:", 0, E * 0.5);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Burst a="#F59E0B" b="#B45309" />
      <div style={{ position: "absolute", left: 160, top: 120, width: 1000, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 34, padding: "30px 40px", boxShadow: `0 14px 0 ${C.ink}`, scale: String(pop(f, 6, 10)), rotate: "-2deg" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 96, color: C.ink }}>🎁 1.000 LIKE = <span style={{ color: "#16A34A" }}>Rp100.000</span></div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#444" }}>buat 1 orang beruntung nyang komen 👇</div>
      </div>
      <Kartu at={tKom} x={660} y={560} w={1000} head="KOMEN" text="Member BTS favorit lu siapa & kenape? 💜" e="💬" size={56} />
      <Tahu g={g} x={1560} y={1060} size={560} expr="happy" at={2} acts={[["hop", W("gas!", 0, E - 20)]]} />
    </SceneWrap>
  );
};

/* ================= S03 SAHAM 2020 ================= */
export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tTaun = W("taun", 0, E * 0.15), tMasing = W("masing-masing", tTaun, E * 0.45), tPas = W("pas", tMasing, E * 0.7), tItu = W("itu", tPas, E * 0.9);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tMasing} type="cut">
        <Grad a="#1E3A8A" b="#0B1120" />
        <Foto src="bts.jpg" at={tTaun} x={760} y={470} w={1100} h={430} credit={KR_WH} caption="7 member BTS" />
        <Kartu at={W("hadiah", tTaun, tTaun + 40)} x={1500} y={760} w={640} head="2020" text="Dikasih HADIAH saham 🎁" e="📈" />
        <Badge kind="fakta" at={tTaun} src="Asia Economy (2020)" />
        <PN g={g} x={1720} y={1110} size={330} expr="penasaran" at={0} />
      </Shot>
      <Shot from={tMasing} to={tPas} type="zoom">
        <Grad a="#065F46" b="#022C22" />
        <Count at={tMasing + 8} to={68385} dur={40} suffix=" LEMBAR" y={380} size={190} label="saham per member" />
        {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 300 + i * 190, top: 700, scale: String(pop(f, tMasing + 20 + i * 4, 12)), fontSize: 110 }}>📄</div>)}
        <PN g={g} x={1720} y={1110} size={330} expr="kaget" />
      </Shot>
      <Shot from={tPas} to={E} type="flash">
        <Burst a="#16A34A" b="#14532D" />
        <Count at={tPas + 4} to={9} dur={25} suffix=" MILIAR WON" y={300} size={170} label="per orang (2020)" />
        <Kartu at={W("dirupiahin,", tPas, tPas + 50)} x={700} y={620} w={900} head="KALAU DIRUPIAHIN" text="± Rp100 MILIAR LEBIH!" e="🇮🇩" size={64} />
        {f > tItu ? <Stamp text="HADIAH, BUKAN GAJI!" at={tItu + 6} x={1280} y={880} rot={-6} size={70} color="#DC2626" /> : null}
        <PN g={g} x={1720} y={1110} size={360} expr="songong" acts={[["shake", tItu]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S04 NILAI 2025 ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tMenurut = W("menurut", 0, E * 0.1), tKenape = W("kenape", tMenurut, E * 0.4), tDan = W("dan", tKenape, E * 0.75);
  const bar = (at: number, h: number, col: string, x: number, label: string, v: string) => {
    const k = interpolate(f, [at, at + 30], [0, 1], { ...clamp });
    return (
      <div style={{ position: "absolute", left: x, bottom: 220, width: 220 }}>
        <div style={{ textAlign: "center", fontFamily: DISPLAY, fontSize: 58, color: "#fff", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill", opacity: k }}>{v}</div>
        <div style={{ height: h * k, background: col, border: `6px solid ${C.ink}`, borderRadius: "16px 16px 0 0" }} />
        <div style={{ textAlign: "center", marginTop: 8, fontFamily: DISPLAY, fontSize: 44, color: "#fff" }}>{label}</div>
      </div>
    );
  };
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tKenape} type="cut">
        <Grad a="#1E3A8A" b="#0B1120" />
        {bar(tMenurut + 6, 240, "#60A5FA", 420, "2020", "±9 M won")}
        {bar(W("dua", tMenurut + 20, tMenurut + 60), 560, "#A855F7", 760, "AKHIR 2025", "±21 M won")}
        <Kartu at={W("tiga", tMenurut, tMenurut + 50)} x={1420} y={200} w={620} head="KOREA TIMES" text="3 member, per orang 📈" e="📰" />
        <Badge kind="fakta" at={4} src="Korea Times (Des 2025)" />
        <PN g={g} x={1720} y={1110} size={340} expr="semangat" />
      </Shot>
      <Shot from={tKenape} to={tDan} type="zoom">
        <Grad a="#78350F" b="#1C1917" />
        <Big text="KENAPE CUMA TIGA? 🤔" at={tKenape} y={150} size={120} />
        <Kartu at={W("udah", tKenape, tKenape + 40)} x={760} y={380} w={1000} head="2021" text="3 member lain udah jual sebagian sahamnye: total ±10 miliar won" e="💸" size={50} />
        <PN g={g} x={1720} y={1110} size={340} expr="mikir" />
      </Shot>
      <Shot from={tDan} to={E} type="flash">
        <Burst a="#7C3AED" b="#3B0764" />
        <Big text="INI BARU SAHAM!" at={tDan} y={160} size={130} />
        {[["🎤", "KONSER"], ["💿", "ALBUM"], ["📺", "IKLAN"], ["🎵", "ROYALTI"]].map(([e, t], i) => (
          <div key={i} style={{ position: "absolute", left: 220 + i * 360, top: 420, width: 300, textAlign: "center", scale: String(pop(f, W(["konser,", "album,", "iklan,", "royalti"][i], tDan, tDan + 10 + i * 10), 11)) }}>
            <div style={{ fontSize: 170 }}>{e}</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 60, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke fill" }}>{t}</div>
          </div>
        ))}
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 JALI (khayalan) ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tDua = W("dua", 0, E * 0.4), tWaduh = W("waduh,", tDua, E * 0.6);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Skyline />
      <div style={{ position: "absolute", left: 760, top: 560, width: 520, height: 300, background: "#B45309", border: `8px solid ${C.ink}`, borderRadius: 20 }}>
        <div style={{ position: "absolute", top: -90, left: -20, right: -20, height: 90, background: "repeating-linear-gradient(90deg,#DC2626 0 60px,#fff 60px 120px)", border: `8px solid ${C.ink}`, borderRadius: 16 }} />
        <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 64, color: "#FDE68A", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill" }}>TAHU GORENG<br />Rp1.000</div>
      </div>
      <Jali g={g} x={560} y={1020} h={640} eyes={f > tWaduh ? "wide" : "open"} armR={f > tDua ? 140 : -10} />
      <Emo e="🧮" x={300} y={480} size={150} at={10} />
      <Count at={tDua} to={200} dur={30} suffix=" JUTA+" x={1380} y={230} size={140} label="tahu goreng 🧈" />
      {f > tWaduh ? Array.from({ length: 24 }, (_, i) => <div key={i} style={{ position: "absolute", left: 900 + ((i * 97) % 900), top: ((f - tWaduh) * (6 + (i % 5)) + i * 60) % 1100 - 100, fontSize: 70, rotate: `${f * 4 + i * 30}deg` }}>🧈</div>) : null}
      <div style={{ position: "absolute", left: 40, top: 40, background: "#FDE68A", border: `5px solid ${C.ink}`, borderRadius: 20, padding: "6px 20px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>🧈 BANG JALI (tukang tahu)</div>
      <Badge kind="khayalan" at={4} />
    </SceneWrap>
  );
};

/* ================= S06 EKONOMI KOREA ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tLemb = W("lembaga", 0, E * 0.1), tTaun = W("taun", tLemb, E * 0.5), tJadi = W("jadi", tTaun, E * 0.8);
  const pct = interpolate(f, [tTaun + 10, tTaun + 50], [0, 70], clamp);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tTaun} type="cut">
        <Grad a="#0E7490" b="#082F49" />
        <div style={{ position: "absolute", left: 150, top: 300, fontSize: 300, scale: String(pop(f, tLemb, 10)) }}>🇰🇷</div>
        <Count at={W("tiga", tLemb, tLemb + 40)} to={3.6} dec={1} dur={30} prefix="$" suffix=" MILIAR" x={1150} y={360} size={170} label="per taun buat ekonomi Korea" />
        <Badge kind="kira" at={tLemb} src="Hyundai Research Institute" />
        <PN g={g} x={1720} y={1110} size={330} expr="kaget" />
      </Shot>
      <Shot from={tTaun} to={E} type="whip">
        <Grad a="#4C1D95" b="#1E1B4B" />
        <div style={{ position: "absolute", left: 300, top: 220, width: 600, height: 600, borderRadius: "50%", background: `conic-gradient(#A855F7 0 ${pct}%, #CBD5E1 ${pct}% 100%)`, border: `10px solid ${C.ink}` }} />
        <div style={{ position: "absolute", left: 300, top: 440, width: 600, textAlign: "center", fontFamily: DISPLAY, fontSize: 140, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>{Math.round(pct)}%</div>
        <Kartu at={tTaun + 20} x={1360} y={300} w={720} head="2021" text="Penjualan dari BTS ≈ 70% pendapatan agensinye" e="🏢" size={48} />
        {f > tJadi ? <Emo e="😰" x={1360} y={760} size={170} at={tJadi} /> : null}
        <Badge kind="fakta" at={tTaun} src="laporan keuangan HYBE 2021 via media Korea" />
        <PN g={g} x={1720} y={1110} size={330} expr={f > tJadi ? "ngakak" : "mikir"} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S07 GBK ================= */
export const S07: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tBts = W("bts", 0, E * 0.15), tPen = W("penontonnye", tBts, E * 0.5), tNyang = W("nyang", tPen, E * 0.75);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tPen} type="cut">
        <Stadium />
        <div style={{ position: "absolute", left: 120, top: 80, display: "flex", gap: 30 }}>
          {["26", "27", "29"].map((d, i) => (
            <div key={i} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 20, width: 190, textAlign: "center", scale: String(pop(f, W(["dua", "dua", "sembilan"][i], tBts + i * 15, tBts + 10 + i * 15), 11)), overflow: "hidden" }}>
              <div style={{ background: "#DC2626", color: "#fff", fontFamily: DISPLAY, fontSize: 38 }}>DES 2026</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.ink }}>{d}</div>
            </div>
          ))}
        </div>
        <Badge kind="fakta" at={tBts} />
      </Shot>
      <Shot from={tPen} to={E} type="zoom">
        <Stadium />
        <Count at={tPen + 6} to={180000} dur={40} suffix=" ORANG" y={170} size={150} label="penonton 3 malem" />
        <Kartu at={tNyang} x={1360} y={420} w={640} head="TURIS ASING" text="± 30.000 orang ✈️" e="🌏" />
        <Badge kind="kira" at={tPen} src="Kemenpar (Des 2026)" />
        <PN g={g} x={300} y={1110} size={330} expr="semangat" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S08 HOTEL & MACET ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tMen = W("menurut", 0, E * 0.1), tPol = W("polisi", tMen, E * 0.55), tKend = W("kendaraan", tPol, E * 0.75);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tPol} type="cut">
        <Skyline night />
        <Count at={W("naik", tMen, tMen + 60)} to={524} dur={35} prefix="+" suffix="%" y={260} size={230} label="pesanan hotel Jakarta 25–29 Des" />
        <div style={{ position: "absolute", left: 160, top: 560, fontSize: 200, scale: String(pop(f, tMen, 10)) }}>🏨</div>
        <Badge kind="fakta" at={tMen} src="SiteMinder (Des 2026)" />
        <PN g={g} x={1720} y={1110} size={330} expr="kaget" />
      </Shot>
      <Shot from={tPol} to={tKend} type="zoom">
        <Grad a="#1E3A8A" b="#0B1120" />
        {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: 120 + (i % 10) * 170, top: 300 + Math.floor(i / 10) * 180, fontSize: 110, scale: String(pop(f, tPol + i, 12)) }}>👮</div>)}
        <Count at={tPol + 4} to={2756} dur={30} suffix=" POLISI" y={160} size={140} />
      </Shot>
      <Shot from={tKend} to={E} type="flash">
        <Skyline />
        {Array.from({ length: 14 }, (_, i) => <Emo key={i} e={["🚗", "🚕", "🛵", "🚌", "🚙"][i % 5]} x={((i * 150 + f * 3) % 2100) - 100} y={860 - (i % 3) * 60} size={120} at={tKend} />)}
        <Count at={tKend + 4} to={150000} dur={30} prefix="±" suffix=" KENDARAAN" y={200} size={130} label="lewat sekitar Senayan" />
        <PN g={g} x={1720} y={1110} size={330} expr="bete" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 UNTUNG BERAPA ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tMen = W("menteri", 0, E * 0.1), tTung = W("tunggu", tMen, E * 0.35), tSeb = W("sebagai", tTung, E * 0.65), tJadi = W("jadi", tSeb, E * 0.88);
  const row = (at: number, y: number, who: string, v: string, w: number, col: string) => {
    const k = interpolate(f, [at, at + 25], [0, 1], clamp);
    return (
      <div style={{ position: "absolute", left: 120, top: y, display: "flex", alignItems: "center", gap: 24, opacity: f >= at ? 1 : 0 }}>
        <div style={{ width: 420, fontFamily: DISPLAY, fontSize: 52, color: "#fff", textAlign: "right" }}>{who}</div>
        <div style={{ width: w * k, height: 90, background: col, border: `6px solid ${C.ink}`, borderRadius: 14 }} />
        <div style={{ fontFamily: DISPLAY, fontSize: 60, color: C.yellow, WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill", opacity: k }}>{v}</div>
      </div>
    );
  };
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Grad a="#14532D" b="#052E16" />
      <Big text="UNTUNGNYE BERAPE? 💸" at={2} x={620} y={120} size={96} />
      {row(tMen + 10, 260, "Menpar (perkiraan)", "Rp1,9–2,8 T", 900, "#22C55E")}
      {row(W("ekonom", tTung, tTung + 30), 420, "Ekonom CORE", "± Rp900 M", 300, "#F59E0B")}
      {row(W("coldplay", tSeb, tSeb + 20), 580, "Coldplay 2023", "± Rp843 M", 280, "#60A5FA")}
      {f > tTung ? <Stamp text="TUNGGU DULU!" at={tTung} x={1500} y={300} rot={8} size={64} color="#DC2626" /> : null}
      {f > tJadi ? <Kartu at={tJadi} x={760} y={760} w={1100} text="Angkanye beda-beda, tergantung siapa nyang ngitung ⚖️" size={48} /> : null}
      <Badge kind="kira" at={4} src="Kemenpar; CORE Indonesia; perkiraan konser Coldplay 2023" />
      <PN g={g} x={1720} y={1110} size={330} expr={f > tTung ? "curiga" : "semangat"} />
    </SceneWrap>
  );
};

/* ================= S10 JALI LARIS (khayalan) ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tCir = W("cireng", 0, E * 0.6);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Stadium lights={false} />
      <Jali g={g} x={700} y={1040} h={640} eyes="happy" armR={150} armL={120} />
      {Array.from({ length: 10 }, (_, i) => <Emo key={i} e={["🧈", "💵", "🧈", "🙋"][i % 4]} x={1100 + (i % 5) * 160} y={300 + Math.floor(i / 5) * 220} size={110} at={8 + i * 3} />)}
      {f > tCir ? <Bubble at={tCir} x={1150} y={700} w={640} text="Cireng 2 bungkus, Bang! 🇲🇾" /> : null}
      <Stamp text="LARIS MANIS! 🤑" at={W("laris,", 0, 15)} x={1450} y={160} rot={-6} size={70} color="#16A34A" />
      <div style={{ position: "absolute", left: 40, top: 40, background: "#FDE68A", border: `5px solid ${C.ink}`, borderRadius: 20, padding: "6px 20px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>🧈 BANG JALI (dagang deket GBK)</div>
      <Badge kind="khayalan" at={4} />
    </SceneWrap>
  );
};

/* ================= S11 PARASOSIAL ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tAda = W("ada", 0, E * 0.12), tKite = W("kite", tAda + 20, E * 0.3), tOtak = W("otak", tKite, E * 0.55), tIni = W("ini", tOtak, E * 0.8);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tOtak} type="cut">
        <Grad a="#7C3AED" b="#1E1B4B" />
        <Big text="HUBUNGAN PARASOSIAL 🧠" at={tAda} y={130} size={110} color="#F5D0FE" />
        {/* hp di tangan fans, idola di layar */}
        <div style={{ position: "absolute", left: 260, top: 300, width: 600, height: 600, background: "#111", border: `10px solid ${C.ink}`, borderRadius: 60, padding: 34, display: "flex", flexWrap: "wrap", gap: 14, alignContent: "center", justifyContent: "center", scale: String(pop(f, tAda, 11)) }}>
          {[1, 2, 3, 4, 5, 6].map((i) => <Img key={i} src={staticFile(`btsindo/foto/kepala${i}.png`)} style={{ width: 160, height: 160, scale: String(pop(f, tKite + i * 3, 12)) }} />)}
        </div>
        <div style={{ position: "absolute", left: 270, top: 920, fontFamily: FONT, fontWeight: 700, fontSize: 20, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "3px 10px", borderRadius: 8 }}>📷 The White House 2022 (domain publik)</div>
        <Kartu at={tKite} x={1300} y={340} w={760} head="KITE" text="Ngerasa kenal deket 💕" e="🥰" />
        <Kartu at={W("padahal", tKite, tKite + 40)} x={1300} y={620} w={760} head="IDOLA" text="Kagak kenal kite 🤷" e="😅" color="#E0E7FF" />
        <Badge kind="fakta" at={tAda} src="Horton & Wohl (1956)" />
      </Shot>
      <Shot from={tOtak} to={tIni} type="whip">
        <Grad a="#BE185D" b="#500724" />
        <div style={{ position: "absolute", left: 160, top: 260, fontSize: 380, scale: String(1 + Math.sin(f / 6) * 0.04) }}>🧠</div>
        <Kartu at={tOtak + 10} x={1260} y={360} w={900} text="Sering diliat + sering didenger = dianggep TEMEN" e="👀" size={54} />
        <PN g={g} x={1720} y={1110} size={330} expr="mikir" />
      </Shot>
      <Shot from={tIni} to={E} type="flash">
        <Grad a="#065F46" b="#022C22" />
        <Big text="INI NORMAL ✅" at={tIni} y={200} size={150} />
        <Kartu at={W("asal", tIni, tIni + 30)} x={960} y={480} w={1100} text="Asal kagak ngabisin duit buat makan! 🍚" e="⚠️" size={56} color="#FEF3C7" />
        <PN g={g} x={1720} y={1110} size={330} expr="nyengir" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S12 PENUTUP ================= */
export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tLu = W("lu", W("wajar.", 0, E * 0.4), E * 0.45), tJang = W("jangan", tLu, E * 0.75);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tLu} type="cut">
        <Grad a="#4C1D95" b="#1E1B4B" />
        {[["💰", "BTS kaya raya", W("kaya", 0, 20)], ["🇮🇩", "Indonesia kebagian rejeki", W("indonesia", 0, 50)], ["💜", "Suka idola itu wajar", W("perasaan", 0, 80)]].map(([e, t, at], i) => (
          <Kartu key={i} at={at as number} x={720} y={160 + i * 250} w={1100} text={t as string} e={e as string} rot={i % 2 ? 1.5 : -1.5} size={64} />
        ))}
        <PN g={g} x={1700} y={1100} size={420} expr="happy" />
      </Shot>
      <Shot from={tLu} to={E} type="zoom">
        <FotoBg src="promo.jpg" dark={0.55} blur={4} credit={KR_PROMO} />
        <Big text="LU NONTON KAGAK? 🎫" at={tLu} y={160} size={120} />
        <Kartu at={tLu + 30} x={760} y={380} w={1000} head="KOMEN" text="Abis berapa duit? 💸👇" e="💬" size={60} />
        {f > tJang ? <div style={{ position: "absolute", left: 600, top: 720, background: "#DC2626", border: `8px solid ${C.ink}`, borderRadius: 24, padding: "14px 50px", fontFamily: DISPLAY, fontSize: 90, color: "#fff", scale: String(pop(f, tJang, 9)) }}>🔔 SUBSCRIBE</div> : null}
        <PN g={g} x={1700} y={1100} size={420} expr="semangat" acts={[["jump", tJang + 10]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#2E1065,#5B21B6)" }} />
      <Bokeh n={20} seed="esB" color="#DDD6FE" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}><div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div></AbsoluteFill>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />)}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <PN g={g} x={1617} y={800} size={400} expr="happy" talk={false} at={30} />
      <div style={{ position: "absolute", left: 170, top: 650, width: 1200, fontFamily: FONT, fontSize: 24, color: "rgba(255,255,255,0.85)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Konten edukasi & hiburan, bukan konten resmi BTS/HYBE. Adegan Bang Jali & tahu = khayalan; member BTS tidak bersuara di video ini. Angka ekonomi = perkiraan dari sumber yang disebut. Foto: BIGHIT MUSIC; The White House 2022 (domain publik). Sumber: Asia Economy, Korea Times, Hyundai Research Institute, Kemenpar, SiteMinder, CORE Indonesia, Horton & Wohl (1956). Suara narator dibuat dengan AI.
      </div>
    </SceneWrap>
  );
};
