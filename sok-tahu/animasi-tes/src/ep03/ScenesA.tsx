import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Kinetic, Stamp, Neon, InfoCard, SceneWrap, Seg, segFrames, Vignette } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, NYAK } from "./People";
import { WallClock, HotGlass } from "./Props";
import { Shot, Bubble, Narrator, HouseEnv, WarkopEnv, OfficeEnv, BedroomEnv, Burst, SubscribeBtn, DayTag } from "./kit";
import { Street, Sky, City, House, Ground } from "./Sets";
import { IndoMap, SeaBg, PhoneUI, Notif, TollJam, Big, Count } from "./World";
import { Ojek, AppScreen, Note, Rain, Dominoes, RiceMound, Emo, Thread, Halte, BAYU, KID, NENEK, APP, APPC } from "./Ojol";

export type SP = { seg: Seg; g: number };

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame of the first occurrence of word t at/after frame `after` */
export const useW = (seg: Seg) => (t: string, after = 0, fb?: number) => {
  for (const w of seg.words ?? []) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return fb ?? after;
};

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a={APPC} b="#2FBF66" />
      <Bokeh n={18} color="#E8FFE8" seed="intro3" opacity={0.5} />
      <Ojek x={interpolate(f, [0, 90], [-300, 2300])} y={1000} s={0.9} />
      <Mascot gStart={g} x={960} y={720} size={560} expr="songong" enterAt={4} talk={false} acts={[["jump", 30]]} />
      <AbsoluteFill style={{ alignItems: "center", top: 700 }}>
        <div style={{ scale: String(pop(f, 26, 9)), fontFamily: DISPLAY, fontSize: 210, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}`, rotate: "-4deg" }}>SOK TAHU</div>
      </AbsoluteFill>
    </SceneWrap>
  );
};

/* ================= TITLE CARD ================= */
export const Card: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const label = seg.label ?? "";
  const sub = (seg as unknown as { sub?: string }).sub ?? "";
  const col = (seg as unknown as { color?: string }).color ?? "#4ADE80";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1F2A4A, #070A14 75%)" }} />
      <Bokeh n={22} color={col} seed={`card${label}`} opacity={0.35} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <Ojek x={interpolate(f, [0, 90], [-200, 2200])} y={1060} s={0.7} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 80 }}>
        <div style={{ scale: String(interpolate(f, [0, 90], [0.92, 1.06])) }}>
          <Neon text={label} color={col} size={label.length > 12 ? 140 : 200} />
        </div>
        <div style={{ marginTop: 18, opacity: appear(f, 22), fontFamily: HAND, fontSize: 60, color: "#fff" }}>{sub}</div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </SceneWrap>
  );
};

/* ================= S01 HOOK ================= */
export const S01: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNah = W("nah"), tHari = W("hari", tNah), tJalan = W("jalanan", tHari), tDan = W("dan", tJalan), tLah = W("lah", tDan), tTapi = W("tapi", tLah);
  const icons: [string, string, number][] = [
    ["🏢", "BERANGKAT KERJA", W("berangkat")],
    ["🍱", "MAKAN SIANG", W("makan")],
    ["📦", "KIRIM PAKET", W("kirim")],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tNah} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tNah, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.15}>
            <Sky mode="day" />
          </Layer>
          <Layer depth={0.35}>
            <City mode="day" row={0} base={720} />
          </Layer>
          <Layer depth={0.8}>
            <Street mode="day" />
          </Layer>
          <Layer depth={1}>
            <Ojek x={interpolate(f, [0, tNah], [-200, 2200])} y={1010} s={1.1} passenger />
            <Ojek x={interpolate(f, [0, tNah], [2200, 600])} y={960} s={0.8} flip />
          </Layer>
        </Camera>
        <Big text="TIAP HARI PESEN OJOL?" at={8} y={140} size={120} />
        {icons.map(([e, t, at], i) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 200 + i * 540, top: 300, width: 440, textAlign: "center", scale: String(pop(f, at)) }}>
              <div style={{ fontSize: 150 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 64, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke fill" }}>{t}</div>
              <div style={{ marginTop: 6, display: "inline-block", background: APPC, color: "#fff", fontFamily: DISPLAY, fontSize: 56, padding: "2px 26px", borderRadius: 16, border: `5px solid ${C.ink}` }}>OJOL</div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={tNah} to={tHari} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #E9F8EC, #9CC8A6)" }} />
        <AppScreen x={960} y={520} h={880} state="search" at={tNah} />
        <Narrator g={g} at={tNah} expr="curiga" x={1600} />
        <Big text="BESOK PAGI..." at={tNah + 4} x={420} y={300} size={110} rot={-4} />
      </Shot>
      <Shot from={tHari} to={tJalan} type="whip">
        <Camera keys={[[tHari, 1.05, 0, 0, 0, 1], [tJalan, 1, 0, 0, 0, 1]]}>
          <OfficeEnv mode="day" desk={false}>
            {[0, 1, 2, 3].map((i) => (
              <Person key={i} p={i % 2 ? DINDA : LO} x={interpolate(f, [tHari, tJalan], [2100 + i * 200, 300 + i * 360])} y={1060} h={460} eyes="wide" mouth="o" armL={40} armR={60} />
            ))}
            <WallClock x={960} y={300} r={130} hour={9} minute={interpolate(f, [tHari, tJalan], [5, 50])} />
          </OfficeEnv>
        </Camera>
        <Stamp text="TELAT!" at={tHari + 10} x={1450} y={260} rot={-10} size={130} />
      </Shot>
      <Shot from={tJalan} to={tDan} type="cut">
        <Camera keys={[[tJalan, 1, 0, 0, 0, 1], [tDan, 1.12, 0, 30, 0, 1]]}>
          <Layer depth={0.15}>
            <Sky mode="day" />
          </Layer>
          <Layer depth={0.35}>
            <City mode="day" row={0} base={720} />
          </Layer>
          <Layer depth={0.8}>
            <Street mode="day" />
          </Layer>
        </Camera>
        <Emo e="🍃" x={interpolate(f, [tJalan, tDan], [200, 1700])} y={960 + Math.sin(f / 5) * 30} size={80} at={tJalan} />
        <Big text="JALANAN MALAH SEPI" at={tJalan + 4} y={220} size={130} />
      </Shot>
      <Shot from={tDan} to={tLah} type="fade">
        <AbsoluteFill style={{ background: "linear-gradient(#1B2240, #3A2E52)" }} />
        <Street mode="night" />
        <div style={{ filter: "brightness(0.25) saturate(0)" }}>
          <Ojek x={interpolate(f, [tDan, tLah], [400, 1300])} y={1010} s={1.4} jacket="#16A34A" />
        </div>
        <Big text="TAPI ADA NYANG TETEP NARIK..." at={tDan + 10} y={240} size={100} color="#fff" rot={0} />
      </Shot>
      <Shot from={tLah} to={E} type="flash">
        <SeaBg night />
        <div style={{ filter: `brightness(${interpolate(f, [tLah, tTapi], [1, 0.5], clamp)})` }}>
          <IndoMap x={160} y={300} />
        </div>
        <Big text="LAH, KENAPE?" at={tLah} y={170} size={130} />
        <Big text="NYANG PALING RUGI BUKAN LO" at={W("bukan", tTapi)} y={170} size={100} color="#FF6B6B" />
        <Stamp text="BUKAN APLIKASINYE JUGA" at={W("bukan", W("bukan", tTapi) + 3)} x={960} y={560} rot={-6} size={100} />
        <Narrator g={g} expr={(ff) => (ff > tTapi ? "curiga" : "songong")} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 PEMICU ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tMalem = W("malem-malem"), tDinda = W("dinda", tMalem), tLo = W("rebahan", tDinda) - 20, tGue = W("gue", tLo + 40);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tMalem} type="cut">
        <Burst a="#3B2A5A" b="#4B3A6A" speed={0.2} />
        <Big text="INI CUMA ANDAI-ANDAI YE" at={6} y={330} size={120} color="#fff" rot={0} />
        <Stamp text="BUKAN BERITA" at={W("bukan")} x={960} y={600} rot={-8} size={140} />
      </Shot>
      <Shot from={tMalem} to={tDinda} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#0E1330, #22264A)" }} />
        <Bokeh n={20} seed="grp" color="#9BE7B2" opacity={0.3} />
        <PhoneUI x={960} y={540} h={900} bg="#ECE5DD">
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, background: "#0F6B3A", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "flex-end", padding: "0 20px 16px" }}>👥 Grup Driver Kece</div>
          {[
            ["Besok kita semua OFF.", W("besok", tMalem)],
            ["Sehari aja 🙏", W("sehari", tMalem)],
            ["Kagak ada yang narik.", W("kagak", tMalem)],
          ].map(([t, at], i) =>
            f >= (at as number) ? (
              <div key={i} style={{ position: "absolute", left: 22, top: 150 + i * 110, maxWidth: 360, background: "#fff", borderRadius: 18, padding: "14px 20px", fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.ink, scale: String(pop(f, at as number)), transformOrigin: "0 0", boxShadow: "0 4px 8px rgba(0,0,0,0.15)" }}>
                {t}
              </div>
            ) : null,
          )}
        </PhoneUI>
        <Notif at={W("besok", tMalem) + 6} x={1320} y={200} text="+3.482 pesan baru" icon="💬" w={480} />
      </Shot>
      <Shot from={tDinda} to={tLo} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#FCE7F3,#F9A8D4)" }} />
        <Person p={DINDA} x={420} y={1080} h={720} eyes="happy" mouth="grin" armR={120} />
        <Thread
          x={820}
          y={120}
          at={W("thread", tDinda)}
          w={880}
          items={[
            { at: W("sehari", tDinda), name: "Dinda ✨", text: "Sehari tanpa ojol, siap kagak lo?", icon: "💁‍♀️" },
            { at: W("semalem", tDinda), name: "warga+62", text: "gak siap mental 😭", icon: "😭" },
            { at: W("trending", tDinda), name: "Trending #1", text: "#SehariTanpaOjol • 1,2 jt postingan", icon: "🔥" },
          ]}
        />
      </Shot>
      <Shot from={tLo} to={tGue} type="cut">
        <Camera keys={[[tLo, 1.05, 0, 0, 0, 1], [tGue, 1, 0, 0, 0, 1]]}>
          <BedroomEnv>
            <Person p={LO} x={760} y={980} h={520} eyes="sleepy" mouth="smile" sitting />
            <Person p={NYAK} x={1350} y={1060} h={600} eyes="open" mouth="open" talking={f > W("nyak", tLo) && f < W("lo", W("nyak", tLo) + 60)} armR={60} />
          </BedroomEnv>
        </Camera>
        <Bubble at={W("nyak", tLo)} out={W("kagak", W("nyak", tLo)) - 4} x={1100} y={120} w={640} text="Besok lo makan siang gimane? Mau Nyak bekelin?" tail="right" />
        <Bubble at={W("kagak", W("nyak", tLo))} x={300} y={150} w={560} text={f > W("lupa", tLo) ? "Eh, lupa. Besok kagak ada..." : "Kagak usah, Nyak. Kan ada ojol."} />
      </Shot>
      <Shot from={tGue} to={E} type="flash">
        <Burst a="#F28C28" b="#FFB347" speed={0.3} />
        <Mascot gStart={g} x={960} y={950} size={560} expr="songong" acts={[["hop", W("ah", tGue)]]} />
        <Big text="SEHARI DOANG!" at={W("ah", tGue)} y={200} size={150} />
        <Big text="JALAN KAKI. SEHAT MALAH!" at={W("paling", tGue)} y={360} size={90} color="#fff" rot={2} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S03 JUMLAH DRIVER ================= */
export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tPok = W("pokoknye");
  const cards: [string, string, number, string][] = [
    ["± 2 JUTA", "BPJS Ketenagakerjaan", W("bpjs"), "#3D7DD8"],
    ["± 4 JUTA", "Presiden (Okt 2025)", W("presiden"), "#E4572E"],
    ["± 7 JUTA", "Kemenhub • termasuk taksi online & kurir", W("kementerian"), "#16A34A"],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tPok} type="cut">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#14183A,#2B2F6A)" }} />
        <Bokeh n={18} seed="jml" color="#fff" opacity={0.3} />
        <Big text="DRIVER OJOL ADA BERAPE?" at={4} y={140} size={110} />
        {cards.map(([n, s, at, col], i) =>
          f >= at ? (
            <div key={n} style={{ position: "absolute", left: 120 + i * 570, top: 300 + (i % 2) * 40, width: 520, scale: String(pop(f, at)), rotate: `${(i - 1) * 4}deg` }}>
              <div style={{ background: col, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "30px 20px", textAlign: "center", boxShadow: `0 14px 0 ${C.ink}` }}>
                <div style={{ fontFamily: DISPLAY, fontSize: 130, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>{n}</div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", lineHeight: 1.2 }}>{s}</div>
              </div>
            </div>
          ) : null,
        )}
        <Narrator g={g} expr={(ff) => (ff > W("lucu") ? "bingung" : "penasaran")} />
      </Shot>
      <Shot from={tPok} to={E} type="flash">
        <Burst a="#0E7A36" b="#16A34A" speed={0.4} />
        {new Array(14).fill(0).map((_, i) => (
          <Ojek key={i} x={((i * 271 + f * (6 + (i % 3) * 2)) % 2400) - 240} y={700 + (i % 4) * 110} s={0.55 + (i % 4) * 0.1} />
        ))}
        <Big text="POKOKNYE JUTAAN, BOS!" at={tPok} y={200} size={140} />
        <Stamp text="BESOK: OFF" at={W("besok", tPok)} x={960} y={420} rot={-8} size={120} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S04 PAGI ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAnak = W("anak"), tAh = W("ah", tAnak), tEh = W("eh", tAh), tTerus = W("terus", tEh), tMampir = W("mampir", tTerus) - 10;
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tAnak} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tAnak, 1, 0, 0, 0, 1]]}>
          <HouseEnv mode="morning" doorOpen={0.8}>
            <Person p={LO} x={1350} y={1060} h={560} eyes={f > W("tunggu") ? "sleepy" : "open"} mouth="flat" armR={110} />
          </HouseEnv>
        </Camera>
        <AppScreen x={1640} y={480} h={620} state="search" at={0} rot={6} />
        <DayTag text="06.00" at={W("jam")} />
        {f >= W("tunggu") ? <DayTag text="5 MENIT KEMUDIAN..." at={W("tunggu")} y={170} color="#7B4FA0" /> : null}
      </Shot>
      <Shot from={tAnak} to={tAh} type="whip">
        <Layer depth={0.15}>
          <Sky mode="morning" />
        </Layer>
        <Ground y={840} />
        <House x={400} y={900} s={0.8} />
        <House x={1500} y={900} s={0.8} />
        <Person p={KID} x={760} y={1060} h={380} eyes="side" mouth="flat" />
        <Person p={KID} x={900} y={1060} h={360} eyes="open" mouth="sad" flip />
        <Person p={NYAK} x={1180} y={1060} h={560} eyes="side" mouth="o" armR={40} />
        <Bubble at={tAnak + 10} x={540} y={240} w={520} text="Jemputan mane, ya?" size={46} />
        <Bubble at={W("ibu-ibu", tAnak)} x={1150} y={170} w={540} text="Pasar jauh, masa jalan?" size={46} tail="right" />
      </Shot>
      <Shot from={tAh} to={tMampir} type="flash">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <Mascot gStart={g} x={520} y={980} size={520} expr={f > tEh ? "malu" : "semangat"} acts={[["hop", tAh + 4], ["squash", tEh]]} />
        <Big text="NAIK MOTOR SENDIRI!" at={tAh} x={1180} y={180} size={110} />
        {f >= tEh ? (
          <>
            <Emo e="👵" x={1050} y={480} size={170} at={W("nenek", tEh)} />
            <Emo e="🎒" x={1450} y={480} size={170} at={W("anak", tEh)} />
            <Emo e="❌" x={1050} y={480} size={190} at={W("nenek", tEh) + 8} />
            <Emo e="❌" x={1450} y={480} size={190} at={W("anak", tEh) + 8} />
            <Big text="KAGAK SEMUA PUNYA MOTOR" at={tEh} x={1240} y={300} size={70} color="#fff" rot={0} />
          </>
        ) : null}
        {f >= tTerus ? (
          <AbsoluteFill style={{ background: "#FFB36B" }}>
            <TollJam />
            <Big text="SEMUA TURUN KE JALAN" at={tTerus} y={160} size={120} color="#FF6B6B" />
          </AbsoluteFill>
        ) : null}
      </Shot>
      <Shot from={tMampir} to={E} type="zoom">
        <Camera keys={[[tMampir, 1.1, -60, 20, 0, 1], [E, 1.2, -40, 30, 0, 1]]}>
          <WarkopEnv mode="day">
            <Person p={LO} x={1250} y={1030} h={560} eyes={f > W("bingung", tMampir) ? "side" : "open"} mouth={f > W("bingung", tMampir) ? "o" : "sad"} flip />
            <Person p={JALI} x={640} y={1020} h={600} eyes="sleepy" mouth="smile" talking={f > W("kalo", tMampir) && f < W("tong", tMampir) + 10} armR={60} />
            <HotGlass x={760} y={870} h={140} steam />
          </WarkopEnv>
        </Camera>
        <Bubble at={W("kalo", tMampir)} out={W("bingung", tMampir) + 20} x={180} y={120} w={820} size={56} text="Kalo ojol libur, nyang libur juga dapur orang, Tong." color="#FFF4DE" />
        <Emo e="❓" x={1300} y={300} size={150} at={W("bingung", tMampir)} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 ANGKA ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const tInget = W("inget");
  return (
    <SceneWrap seg={seg} inType="zoom">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#0B3D20,#14532D)" }} />
      <Bokeh n={22} seed="ang" color="#BBF7D0" opacity={0.35} />
      <PhoneUI x={420} y={560} h={800} bg="#fff">
        <div style={{ position: "absolute", left: 20, right: 20, top: 90, height: 64, borderRadius: 32, border: "3px solid #ddd", fontFamily: FONT, fontSize: 24, display: "flex", alignItems: "center", padding: "0 20px", color: "#555" }}>🔍 jumlah driver ojol</div>
        {f > W("ternyata") ? (
          <div style={{ position: "absolute", left: 24, right: 24, top: 190, fontFamily: FONT, color: C.ink, opacity: appear(f, W("ternyata")) }}>
            <div style={{ fontWeight: 900, fontSize: 28 }}>Satu aplikasi:</div>
            <div style={{ fontWeight: 900, fontSize: 52, color: APPC }}>3,7 juta mitra</div>
            <div style={{ fontSize: 22, marginTop: 10, opacity: 0.7 }}>pengemudi terdaftar</div>
          </div>
        ) : null}
      </PhoneUI>
      <Count at={W("tiga")} dur={36} to={3700000} size={170} x={1260} y={360} color="#4ADE80" />
      <Big text="SATU APLIKASI DOANG!" at={W("satu", W("tiga") + 30)} x={1260} y={560} size={90} />
      {f >= tInget ? (
        <div style={{ position: "absolute", left: 860, top: 640, width: 800, display: "flex", justifyContent: "center", scale: String(pop(f, tInget)) }}>
          <Neon text="INGET ANGKA INI" color={C.yellow} size={90} />
        </div>
      ) : null}
      <Big text="NTAR KEBALIK." at={W("ntar")} x={1260} y={830} size={80} color="#FF6B6B" />
      <Narrator g={g} expr="songong" x={1780} y={1090} size={340} />
    </SceneWrap>
  );
};

/* ================= S06 MAKAN SIANG ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tYa = W("ya"), tNyesel = W("nyesel", tYa) - 8, tAkhir = W("akhirnye", tNyesel), tSini = W("sana", tAkhir) - 6;
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tYa} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tYa, 1, 0, 0, 0, 1]]}>
          <OfficeEnv mode="day">
            <Person p={LO} x={760} y={900} h={540} eyes="sleepy" mouth={f > W("perut") ? "o" : "flat"} armL={30} armR={30} />
            <WallClock x={1500} y={260} r={110} hour={12} />
          </OfficeEnv>
        </Camera>
        {f > W("perut") ? <div style={{ position: "absolute", left: 600, top: 520, fontFamily: HAND, fontSize: 80, color: C.yellow, rotate: "-8deg", scale: String(pop(f, W("perut"))), textShadow: "0 4px 0 #000" }}>*kruuuk*</div> : null}
        <Stamp text="KAGAK ADA KANTIN" at={W("kantin")} x={1350} y={560} rot={-6} size={70} />
        {f >= W("buka") ? <AppScreen x={1640} y={560} h={640} state="food" at={W("buka")} rot={5} /> : null}
      </Shot>
      <Shot from={tYa} to={tNyesel} type="flash">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <Mascot gStart={g} x={520} y={980} size={520} expr={f > W("lah", tYa) ? "malu" : "semangat"} acts={[["hop", tYa + 4], ["recoil", W("lah", tYa)]]} />
        <Big text="MASAK SENDIRI!" at={tYa} x={1200} y={200} size={130} />
        <Stamp text="DI KANTOR KAGAK ADA DAPUR" at={W("lah", tYa)} x={1200} y={500} rot={-6} size={80} />
      </Shot>
      <Shot from={tNyesel} to={tAkhir} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#DBEAFE,#93C5FD)" }} />
        <Thread
          x={460}
          y={60}
          at={tNyesel + 4}
          w={1000}
          items={[
            { at: W("thread", tNyesel), name: "Dinda ✨", text: "Laporan warga hari ini 👇", icon: "💁‍♀️" },
            { at: W("telat", tNyesel), name: "karyawan_lelah", text: "Telat ngantor, dipotong gaji 😩", icon: "⏰" },
            { at: W("kelaperan", tNyesel), name: "anak_kos", text: "Belom makan dari pagi...", icon: "🍜" },
            { at: W("paket", tNyesel), name: "olshop_mini", text: "Paket customer numpuk di rumah", icon: "📦" },
          ]}
        />
      </Shot>
      <Shot from={tAkhir} to={E} type="zoom">
        <Camera keys={[[tAkhir, 1, 0, 0, 0, 1], [E, 1.15, 80, 40, 0, 1]]}>
          <WarkopEnv mode="day">
            <RiceMound x={560} y={900} s={1.1} />
            <Person p={JALI} x={1100} y={1020} h={600} eyes="side" mouth="sad" armR={20} />
          </WarkopEnv>
        </Camera>
        {f >= tSini ? (
          <div style={{ position: "absolute", left: 1300, top: 160, width: 520, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 26, padding: "20px 26px", fontFamily: FONT, color: C.ink, scale: String(pop(f, W("pesanan", tSini))) }}>
            <div style={{ fontWeight: 900, fontSize: 30, color: APPC }}>{APP} Merchant</div>
            <div style={{ fontWeight: 900, fontSize: 40, marginTop: 6 }}>Pesanan masuk:</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 150, color: C.red, lineHeight: 1 }}>{f > W("nol", tSini) ? "0" : "…"}</div>
          </div>
        ) : null}
        <Big text="NASI SEGUNUNG" at={W("nasi", tSini)} x={560} y={470} size={100} />
        <Big text="SEPI." at={W("sepi", tSini)} x={960} y={420} size={160} color="#fff" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= SUBSCRIBE (S07 / S14) ================= */
export const Subscribe: React.FC<SP & { first: string; second: string; secondWord: string }> = ({ seg, g, first, second, secondWord }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const tSub = W("subscribe");
  return (
    <SceneWrap seg={seg} inType="iris">
      <Camera keys={[[0, 1.15, 0, 0, 0, 1], [tSub, 1, 0, 0, 0, 1]]}>
        <Layer depth={0.3}>
          <Burst a="#C0392B" b="#E74C3C" speed={0.35} />
        </Layer>
        <Layer depth={0.6}>
          <Bokeh n={16} seed={`sub${seg.id}`} color="#fff" opacity={0.4} />
        </Layer>
        <Layer depth={1}>
          <Mascot gStart={g} x={960} y={700} size={520} expr={f > tSub ? "happy" : "songong"} acts={[["jump", tSub + 6]]} />
          <SubscribeBtn at={tSub} x={960} y={820} />
        </Layer>
      </Camera>
      {f < W(secondWord, tSub) ? <Big text={first} at={6} y={150} size={90} /> : null}
      <Big text={second} at={W(secondWord, tSub)} y={150} size={110} color="#fff" />
    </SceneWrap>
  );
};
export const S07: React.FC<SP> = (p) => <Subscribe {...p} first="SEGEDE APE PERAN OJOL?" second="SEJAUH APE EFEKNYE?" secondWord="nah" />;

/* ================= S08 DOMINO ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAh = W("ah"), tSatu = W("satu", tAh);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tSatu} type="cut">
        <AbsoluteFill style={{ background: "linear-gradient(#FDE68A,#F59E0B)" }} />
        <Big text="SORE HARI..." at={4} y={120} size={110} color="#fff" />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, height: 20, background: C.ink, opacity: 0.4 }} />
        </div>
        <Dominoes x={200} y={940} at={W("paket")} every={Math.max(10, Math.round((W("toko") - W("paket")) / 3))} gap={300} labels={["📦 PAKET", "📄 DOKUMEN", "💊 OBAT", "🛍️ OLSHOP"]} />
        {f >= tAh ? (
          <>
            <Mascot gStart={g} x={1620} y={760} size={380} expr={f > W("tapi", tAh) ? "kaget" : "songong"} acts={[["recoil", W("tapi", tAh)]]} />
            <Bubble at={tAh} out={W("tapi", tAh) - 2} x={1300} y={200} w={520} text="Paket mah bisa besok!" size={50} tail="right" />
            <Emo e="👵💊" x={1500} y={330} size={130} at={W("obat", W("tapi", tAh))} />
            <Big text="KAGAK BISA NUNGGU!" at={W("kagak", W("tapi", tAh))} x={1450} y={180} size={80} color="#FF6B6B" />
          </>
        ) : null}
      </Shot>
      <Shot from={tSatu} to={E} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1E3A2A, #07140C 80%)" }} />
        <Bokeh n={24} seed="ideas" color="#4ADE80" opacity={0.3} />
        <InfoCard at={W("ideas", tSatu)} x={90} y={90} w={720} title="Perkiraan IDEAS" sub="kalo ojol mogok nasional sehari" color="#4ADE80" />
        <Count at={W("seratus", tSatu)} dur={45} to={188} fmt={(n) => `Rp${Math.round(n)} MILIAR`} size={190} x={960} y={500} color="#FFD23F" />
        <Big text="SEHARI DOANG, BOS." at={W("sehari", W("seratus", tSatu))} y={760} size={100} color="#fff" rot={0} />
        <Narrator g={g} expr="kaget" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 PULANG (rain) ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tHalte = W("halte"), tJalan = W("jalan", tHalte);
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={tHalte} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tHalte, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.15}>
            <Sky mode="night" />
          </Layer>
          <Layer depth={0.35}>
            <City mode="night" row={0} base={720} />
          </Layer>
          <Layer depth={0.8}>
            <Street mode="night" />
          </Layer>
          <Layer depth={1}>
            <Person p={LO} x={520} y={940} h={520} eyes="sleepy" mouth="sad" armR={110} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ background: "rgba(30,40,70,0.35)" }} />
        <Rain />
        <AppScreen x={1300} y={520} h={720} state="search" at={W("buka")} rot={-4} />
        <DayTag text="17.00 • UJAN DERES" at={4} color="#2C5FAE" />
        {f >= W("biasanye") ? (
          <div style={{ position: "absolute", left: 80, top: 200, opacity: 0.55, filter: "grayscale(0.4)", scale: String(pop(f, W("biasanye"))) }}>
            <div style={{ fontFamily: HAND, fontSize: 40, color: "#fff" }}>biasanye...</div>
          </div>
        ) : null}
        {f >= W("biasanye") && f < W("hari") ? <Ojek x={300} y={1000} s={0.9} moving={false} /> : null}
      </Shot>
      <Shot from={tHalte} to={tJalan} type="whip">
        <Layer depth={0.15}>
          <Sky mode="night" />
        </Layer>
        <Street mode="night" />
        <Halte x={620} y={900} s={1.4} />
        <div style={{ position: "absolute", left: 300, top: 560, width: 640, height: 340, overflow: "hidden" }}>
          {new Array(9).fill(0).map((_, i) => (
            <Person key={i} p={[LO, DINDA, NYAK][i % 3]} x={40 + i * 70} y={360} h={300} eyes="side" mouth="flat" bob={false} />
          ))}
        </div>
        <Stamp text="PENUH" at={tHalte + 4} x={620} y={420} rot={-8} size={110} />
        <Stamp text="ANGKOT PENUH" at={W("angkot", tHalte)} x={1420} y={560} rot={6} size={90} />
        <Rain />
      </Shot>
      <Shot from={tJalan} to={E} type="zoom">
        <Camera keys={[[tJalan, 1.15, 0, 40, 0, 1], [E, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.15}>
            <Sky mode="night" />
          </Layer>
          <Layer depth={0.35}>
            <City mode="night" row={1} base={760} />
          </Layer>
          <Layer depth={0.8}>
            <Street mode="night" />
          </Layer>
          <Layer depth={1}>
            <Person p={LO} x={interpolate(f, [tJalan, E], [500, 1300])} y={1000 + Math.abs(Math.sin(f / 5)) * -10} h={560} eyes="sleepy" mouth="sad" armL={20} armR={20} headTilt={-8} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ background: "rgba(30,40,70,0.3)" }} />
        <Rain n={200} />
        <Big text="KEHUJANAN 🥶" at={W("kehujanan", tJalan)} y={160} size={110} color="#CFE8FF" />
        <div style={{ position: "absolute", left: 360, top: 300, width: 1200, textAlign: "center", fontFamily: HAND, fontSize: 52, color: "#fff", lineHeight: 1.25, opacity: appear(f, W("mikir", tJalan), 20), textShadow: "0 4px 10px #000" }}>
          "kok gue kagak pernah sadar, segimane seringnye gue nyuruh orang nganter hidup gue..."
        </div>
      </Shot>
    </SceneWrap>
  );
};
