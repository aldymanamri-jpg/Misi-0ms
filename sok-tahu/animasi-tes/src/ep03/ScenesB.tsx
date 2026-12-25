import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Stamp, Neon, InfoCard, SceneWrap, segFrames } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, NYAK } from "./People";
import { HotGlass } from "./Props";
import { Shot, Bubble, Narrator, WarkopEnv, HouseEnv, DayTag, Burst } from "./kit";
import { Street, Sky, City, House, Ground } from "./Sets";
import { Big, Count } from "./World";
import { Ojek, AppScreen, Note, Emo, BAYU, APPC, APP } from "./Ojol";
import { SP, useW, Subscribe } from "./ScenesA";

/* ================= S10 SAINS: duit 20 ribu ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tGue = W("gue"), tEfek = W("efek", tGue), tNah = W("nah", tEfek), tPutus = W("putus", tNah);
  const st = [
    { x: 230, e: "🙋", t: "LO", at: W("pagi-pagi", tGue) },
    { x: 650, e: "🛵", t: "DRIVER", at: W("drivernye", tGue) },
    { x: 1070, e: "🍚", t: "NASI UDUK", at: W("nyang", W("drivernye", tGue)) },
    { x: 1490, e: "🌾", t: "PEDAGANG BERAS", at: W("pedagang", tGue) },
    { x: 1490, e: "🏫", t: "SEKOLAH", at: W("sekolah", W("pedagang", tGue)) },
  ];
  // money position: hops station to station
  const hops = st.map((s) => s.at);
  let nx = st[0].x,
    ny = 470;
  for (let i = 1; i < st.length; i++) {
    const p = interpolate(f, [hops[i] - 12, hops[i]], [0, 1], { ...clamp, easing: easeOut });
    if (f >= hops[i] - 12) {
      const tx = i === 4 ? 1750 : st[i].x;
      const ty = i === 4 ? 700 : 470;
      const fx = i - 1 === 4 ? 1750 : st[i - 1].x;
      const fy = i - 1 === 4 ? 700 : 470;
      nx = fx + (tx - fx) * p;
      ny = fy + (ty - fy) * p - Math.sin(p * Math.PI) * 160;
    }
  }
  const broken = f >= tPutus;
  return (
    <SceneWrap seg={seg} inType="zoom">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#FFF4DE,#FDE2B8)" }} />
      <Bokeh n={14} seed="duit" color="#F59E0B" opacity={0.25} />
      <Big text="DUIT DUA PULUH RIBU" at={tGue} y={110} size={100} rot={-2} />
      {st.map((s, i) => {
        const x = i === 4 ? 1750 : s.x;
        const y = i === 4 ? 700 : 470;
        const dead = broken && i >= 2;
        return f >= s.at - 6 ? (
          <div key={i} style={{ position: "absolute", left: x - 150, top: y - 40, width: 300, textAlign: "center", scale: String(pop(f, s.at - 6)), filter: dead ? "grayscale(1) opacity(0.45)" : undefined }}>
            <div style={{ width: 190, height: 190, margin: "0 auto", borderRadius: "50%", background: "#fff", border: `7px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110, boxShadow: `0 10px 0 ${C.ink}` }}>{s.e}</div>
            <div style={{ marginTop: 14, fontFamily: DISPLAY, fontSize: 52, color: C.ink }}>{s.t}</div>
          </div>
        ) : null;
      })}
      {/* chain arrows */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[0, 1, 2].map((i) =>
          f >= st[i + 1].at ? <path key={i} d={`M ${st[i].x + 110} 520 L ${st[i + 1].x - 110} 520`} stroke={broken && i === 0 ? C.red : C.ink} strokeWidth={10} strokeDasharray={broken && i === 0 ? "20 20" : undefined} markerEnd="" /> : null,
        )}
        {f >= st[4].at ? <path d={`M 1560 640 Q 1660 650 1690 690`} stroke={C.ink} strokeWidth={10} fill="none" /> : null}
      </svg>
      {!broken ? <Note x={nx} y={ny - 120} w={240} rot={Math.sin(f / 6) * 8} /> : null}
      {f >= tEfek ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center", scale: String(pop(f, tEfek)) }}>
          <Neon text="EFEK BERGANDA" color="#16A34A" size={100} />
        </div>
      ) : null}
      {broken ? (
        <>
          <Emo e="✂️" x={440} y={520} size={150} at={tPutus} />
          <Big text="SEMUA IKUT NGEREM" at={W("semua", tPutus)} y={780} size={110} color="#FF6B6B" />
        </>
      ) : null}
      <Narrator g={g} expr={(ff) => (ff > tPutus ? "kaget" : "mikir")} x={1780} y={1100} size={320} />
    </SceneWrap>
  );
};

/* ================= S11 BAYAR ANGKA ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAktif = W("aktif"), tBanyak = W("banyak", tAktif), tJadi = W("jadi", tBanyak);
  const shrink = interpolate(f, [tAktif, tAktif + 40], [1, 0.2], { ...clamp, easing: easeOut });
  const who: [string, string, number][] = [
    ["🎓", "MAHASISWA", W("mahasiswa", tBanyak)],
    ["💼", "KARYAWAN ABIS PULANG KERJA", W("karyawan", tBanyak)],
    ["📄", "BARU KENA PHK", W("phk", tBanyak)],
  ];
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tBanyak} type="cut">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#0B3D20,#14532D)" }} />
        <Bokeh n={18} seed="bayar" color="#BBF7D0" opacity={0.3} />
        <Big text="INGET 3,7 JUTA?" at={4} y={120} size={120} />
        {/* bars */}
        <div style={{ position: "absolute", left: 160, top: 300, width: 1600 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff" }}>TERDAFTAR</div>
          <div style={{ marginTop: 10, height: 110, width: 1500 * appear(f, W("terdaftar"), 20), background: "#4ADE80", border: `6px solid ${C.ink}`, borderRadius: 20, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: DISPLAY, fontSize: 80, color: C.ink, overflow: "hidden", whiteSpace: "nowrap" }}>3,7 JUTA</div>
          {f >= tAktif ? (
            <>
              <div style={{ marginTop: 50, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff" }}>AKTIF MINIMAL SEKALI SEBULAN</div>
              <div style={{ marginTop: 10, height: 110, width: 1500 * shrink, minWidth: 600, background: "#FFD23F", border: `6px solid ${C.ink}`, borderRadius: 20, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: DISPLAY, fontSize: 80, color: C.ink, whiteSpace: "nowrap" }}>±700–800 RIBU</div>
            </>
          ) : null}
        </div>
        <Narrator g={g} expr={(ff) => (ff > tAktif ? "kaget" : "penasaran")} acts={[["recoil", tAktif + 10]]} />
      </Shot>
      <Shot from={tBanyak} to={E} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#E0F2FE,#BAE6FD)" }} />
        <Big text="BANYAK NYANG NYAMBI" at={tBanyak} y={120} size={120} />
        {who.map(([e, t, at], i) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 140 + i * 580, top: 260, width: 500, textAlign: "center", scale: String(pop(f, at)) }}>
              <div style={{ position: "relative", height: 360 }}>
                <Ojek x={250} y={340} s={0.95} moving={false} jacket={APPC} />
                <div style={{ position: "absolute", right: 30, top: 0, fontSize: 110 }}>{e}</div>
              </div>
              <div style={{ fontFamily: DISPLAY, fontSize: 54, color: C.ink, lineHeight: 1.05 }}>{t}</div>
            </div>
          ) : null,
        )}
        <Stamp text="BUKAN SATU BARISAN" at={tJadi} x={960} y={790} rot={-4} size={90} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S12 TWIST ================= */
export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tEits = W("eits"), tHasil = W("hasilnye", tEits), tPas = W("pas", tHasil), tDan = W("dan", tPas);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tEits} type="cut">
        <Burst a="#F28C28" b="#FFB347" speed={0.4} />
        <Mascot gStart={g} x={960} y={980} size={560} expr="semangat" acts={[["jump", 6]]} />
        <Big text="MOGOK PASTI KOMPAK!" at={W("tinggal")} y={190} size={140} />
      </Shot>
      <Shot from={tEits} to={tHasil} type="flash">
        <AbsoluteFill style={{ background: "#F3EBD8" }} />
        <div style={{ position: "absolute", left: 260, top: 90, width: 1400, height: 760, background: "#FFFDF6", border: `4px solid #BBB`, boxShadow: "0 20px 40px rgba(0,0,0,0.25)", padding: 50, fontFamily: "Georgia, serif", color: "#222", rotate: "-1.5deg", scale: String(pop(f, tEits)) }}>
          <div style={{ fontSize: 36, letterSpacing: 6, borderBottom: "4px double #222", paddingBottom: 10 }}>KEJADIAN BENERAN • 20 MEI 2025</div>
          <div style={{ fontSize: 86, fontWeight: 900, lineHeight: 1.05, marginTop: 30 }}>Ratusan ribu driver diklaim bakal matiin aplikasi</div>
          <div style={{ fontSize: 34, marginTop: 30, opacity: 0.75 }}>Aksi serentak para pengemudi ojol di sejumlah kota.</div>
        </div>
        <Narrator g={g} expr="penasaran" />
      </Shot>
      <Shot from={tHasil} to={tDan} type="zoom">
        <Layer depth={0.15}>
          <Sky mode="day" />
        </Layer>
        <City mode="day" row={0} base={720} />
        <Street mode="day" />
        {new Array(6).fill(0).map((_, i) => (
          <Ojek key={i} x={((i * 380 + f * 9) % 2400) - 240} y={980 + (i % 2) * 40} s={0.8} passenger={i % 2 === 0} />
        ))}
        <Stamp text="LAYANAN TETEP NORMAL" at={W("normal", tHasil)} x={960} y={230} rot={-5} size={110} />
        <Bubble at={W("butuh", tPas)} x={600} y={380} w={720} text="Butuh makan, Bang." size={70} />
      </Shot>
      <Shot from={tDan} to={E} type="fade">
        <Layer depth={0.15}>
          <Sky mode="morning" />
        </Layer>
        <Ground y={840} />
        <House x={1450} y={900} s={0.8} />
        <Ojek x={700} y={1010} s={1.6} moving={false} />
        <AppScreen x={1460} y={460} h={600} state="home" at={tDan} rot={4} />
        <InfoCard at={W("bayu", tDan)} x={90} y={90} w={620} title="Mas Bayu" sub="driver langganan lo" color={APPC} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S13 MAS BAYU di warkop ================= */
export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tBang = W("bang", W("bensin")) - 10;
  const tDapur = W("dapur", W("orang", tBang));
  const talkB = f > W("cerita") && f < tBang;
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={tDapur} type="cut">
        <Camera keys={[[0, 1.15, -80, 30, 0, 1], [tBang, 1.05, 0, 0, 0, 1], [tDapur, 1.2, -200, 30, 0, 1]]}>
          <WarkopEnv mode="sunset">
            <Person p={JALI} x={430} y={1020} h={600} eyes="happy" mouth="smile" talking={f > tBang && f < tDapur} armR={60} />
            <Person p={BAYU} x={920} y={1040} h={560} eyes={talkB ? "open" : "happy"} mouth="smile" talking={talkB} armR={70} holdR={<g />} />
            <HotGlass x={1010} y={880} h={120} steam />
            <Person p={LO} x={1380} y={1040} h={560} eyes={f > W("selama") && f < W("cerita") ? "side" : "open"} mouth={f > W("selama") && f < W("cerita") ? "flat" : "smile"} flip />
          </WarkopEnv>
        </Camera>
        <Bubble at={W("selama")} out={W("cerita") - 2} x={1180} y={90} w={600} text="(selama ini gue pikir ojol cuma tombol di HP...)" size={42} tail="right" color="#E0F2FE" />
        <Bubble at={W("pagi")} out={W("kalo") - 2} x={520} y={110} w={680} text="Temen-temen pada off. Tapi anak saya mau study tour..." size={46} />
        <Bubble at={W("kalo")} out={tBang - 2} x={520} y={110} w={680} text="Sehari kagak narik, besok kagak ada buat bensin." size={46} />
        <Bubble at={tBang + 10} x={120} y={120} w={720} text="Kalo ojol libur, nyang libur juga dapur orang." size={54} color="#FFF4DE" />
      </Shot>
      <Shot from={tDapur} to={E} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#1B1F3B,#3B2A5A)" }} />
        {[
          ["DAPUR MAS BAYU", W("dapur", tDapur)],
          ["DAPUR BANG JALI", W("dapur", W("dapur", tDapur) + 3)],
          ["DAPUR JUTAAN WARUNG", W("dapur", W("dapur", W("dapur", tDapur) + 3) + 3)],
        ].map(([t, at], i) => {
          const a = at as number;
          return f >= a ? (
            <div key={i} style={{ position: "absolute", left: 140 + i * 580, top: 250, width: 500, textAlign: "center", scale: String(pop(f, a)) }}>
              <div style={{ fontSize: 200, filter: `brightness(${interpolate(f, [a + 10, a + 30], [1, 0.35], clamp)})` }}>🍳</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 60, color: "#fff", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill" }}>{t}</div>
            </div>
          ) : null;
        })}
      </Shot>
    </SceneWrap>
  );
};

export const S14: React.FC<SP> = (p) => <Subscribe {...p} first="TIAP MINGGU GUE COBAIN" second="SIAPE NYANG PALING RUGI?" secondWord="jadi" />;

/* ================= S15 REVEAL + SOLUSI ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNyang = W("nyang"), tTerus = W("terus", tNyang);
  const tips: [string, string, number][] = [
    ["📍", "Titik jemput nyang bener", W("pasang", tTerus)],
    ["🚫", "Jangan cancel seenaknye", W("jangan", tTerus)],
    ["⭐", "Kasih bintang nyang adil", W("kasih", tTerus)],
    ["🙏", "Bilang makasih", W("bilang", tTerus)],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tNyang} type="cut">
        <Burst a="#14532D" b="#166534" speed={0.25} />
        <Stamp text="BUKAN LO" at={2} x={620} y={330} rot={-6} size={130} />
        <Stamp text="BUKAN APLIKASINYE" at={W("bukan", 20)} x={1250} y={560} rot={5} size={110} />
        <Narrator g={g} expr="mikir" />
      </Shot>
      <Shot from={tNyang} to={tTerus} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2D1B0E, #0E0805 80%)" }} />
        <AbsoluteFill style={{ top: 140, alignItems: "center" }}>
          <Neon text="PENGHASILAN HARIAN" color={C.yellow} size={120} />
        </AbsoluteFill>
        <Big text="HARI INI NARIK, HARI INI MAKAN" at={W("hari", tNyang)} y={460} size={90} color="#fff" rot={0} />
        <Big text="MOGOK TOTAL? HAMPIR MUSTAHIL." at={W("makanye", tNyang)} y={640} size={90} color="#FF6B6B" rot={-2} />
        <Narrator g={g} expr="terharu" />
      </Shot>
      <Shot from={tTerus} to={E} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#ECFDF5,#A7F3D0)" }} />
        <Big text="TERUS LO BISA NGAPAIN?" at={tTerus} y={110} size={110} />
        {tips.map(([e, t, at], i) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 260, top: 230 + i * 150, display: "flex", alignItems: "center", gap: 30, scale: String(pop(f, at)), transformOrigin: "0 50%" }}>
              <div style={{ width: 120, height: 120, borderRadius: 26, background: "#fff", border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80 }}>{e}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink }}>{t}</div>
              <div style={{ fontSize: 70, color: APPC, opacity: appear(f, at + 8) }}>✔</div>
            </div>
          ) : null,
        )}
        <Mascot gStart={g} x={1620} y={900} size={420} expr={f > W("udah", tTerus) ? "happy" : "normal"} acts={[["hop", W("udah", tTerus)]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S16 ENDING ================= */
export const S16: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tFound = W("ditemukan"), tMotor = W("motor", tFound), tNah = W("nah", tMotor), tLo = W("pernah", tNah) - 6;
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={tMotor} type="cut">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #F0FFF4, #A7F3D0)" }} />
        <AppScreen x={960} y={520} h={900} state={f >= tFound ? "found" : "search"} at={f >= tFound ? tFound : 0} />
        <DayTag text="BESOK PAGINYE" at={4} color={APPC} />
      </Shot>
      <Shot from={tMotor} to={tLo} type="zoom">
        <Camera keys={[[tMotor, 1, 0, 0, 0, 1], [tLo, 1.12, 0, 30, 0, 1]]}>
          <HouseEnv mode="morning" doorOpen={0.8}>
            <Person p={LO} x={1350} y={1060} h={560} eyes="happy" mouth="grin" armR={f > W("makasih", tMotor) ? 120 : 30} />
            <Ojek x={interpolate(f, [tMotor, tMotor + 40], [-200, 760], { ...clamp, easing: easeOut })} y={1080} s={1.4} moving={f < tMotor + 40} />
          </HouseEnv>
        </Camera>
        <Bubble at={W("makasih", tMotor)} x={1200} y={200} w={480} text="Makasih, Bang." size={64} tail="right" />
        <Narrator g={g} at={tNah - 6} expr="happy" x={260} />
        <Big text="NAH, GITU DONG." at={tNah} x={700} y={200} size={100} />
      </Shot>
      <Shot from={tLo} to={E} type="flash">
        <Burst a={APPC} b="#2FBF66" speed={0.25} />
        <Mascot gStart={g} x={560} y={920} size={520} expr="penasaran" />
        <div style={{ position: "absolute", left: 960, top: 230, width: 840, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 30, padding: "30px 36px", fontFamily: FONT, color: C.ink, scale: String(pop(f, tLo)), boxShadow: `0 14px 0 ${C.ink}` }}>
          <div style={{ fontWeight: 900, fontSize: 52 }}>💬 Driver paling berkesan?</div>
          <div style={{ fontWeight: 700, fontSize: 36, marginTop: 14, opacity: 0.8 }}>Ceritain di komen. Gue baca satu-satu!</div>
        </div>
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#0B3D20,#14532D)" }} />
      <Bokeh n={20} seed="es3" color="#4ADE80" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div>
      </AbsoluteFill>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />
      ))}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <Mascot gStart={g} x={1617} y={800} size={400} expr="happy" talk={false} enterAt={30} />
      <div style={{ position: "absolute", left: 170, top: 680, width: 1200, fontFamily: FONT, fontSize: 26, color: "rgba(255,255,255,0.78)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Skenario "semua ojol mogok sehari" adalah andai-andai fiksi. Aplikasi "{APP}", Mas Bayu, dan tokoh lain fiktif. Jumlah driver: ±2 juta (BPJS TK), ±4 juta (Presiden, Okt 2025), ±7 juta termasuk taksi online & kurir (Kemenhub). 3,7 juta mitra terdaftar vs ±700–800 ribu aktif per bulan: klaim satu aplikator (Katadata). Rp188 miliar: perkiraan IDEAS. Aksi 20 Mei 2025: layanan dilaporkan tetap berjalan (Detik, Kontan).
      </div>
    </SceneWrap>
  );
};
