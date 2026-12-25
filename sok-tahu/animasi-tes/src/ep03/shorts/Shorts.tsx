import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../frame";
import { C, DISPLAY, FONT, pop, appear, clamp, Camera, Layer, Bokeh, Stamp, Neon, InfoCard, Grain } from "../lib";
import { Person, LO, JALI, NYAK } from "../People";
import { WallClock } from "../Props";
import { Shot, Bubble, WarkopEnv, OfficeEnv, Burst } from "../kit";
import { Sky, City, Street } from "../Sets";
import { PhoneUI, TollJam, Count } from "../World";
import { Ojek, AppScreen, Note, RiceMound, Emo, Thread, Halte, BAYU, KID, NENEK } from "../Ojol";
import { VBig, VCaptions, VNarrator, VChrome, Janji, SD } from "./VKit";
import d1 from "./short1.json";
import d2 from "./short2.json";
import d3 from "./short3.json";
import d4 from "./short4.json";
import d5 from "./short5.json";

export const SDATA3 = [d1, d2, d3, d4, d5] as unknown as SD[];

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
/** frame of first word t at/after frame `after` (short-local) */
const useWS = (d: SD) => (t: string, after = 0) => {
  for (const w of d.words) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return after;
};

/** a 1920x1080 scene shown inside the vertical frame */
const Wide: React.FC<{ s?: number; cx?: number; top?: number; children: React.ReactNode }> = ({ s = 1.35, cx = 960, top = 300, children }) => (
  <div style={{ position: "absolute", left: 540 - cx * s, top, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0", overflow: "hidden" }}>{children}</div>
);
const Grad: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill style={{ background: `linear-gradient(${a}, ${b})` }} />;

const Wrap: React.FC<{ d: SD; n: number; children: React.ReactNode }> = ({ d, n, children }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {children}
    <VCaptions d={d} />
    <Janji d={d} />
    <VChrome d={d} />
    <Grain />
    <Audio src={staticFile(`ep03/shorts/short${n}.wav`)} />
  </AbsoluteFill>
);

const Row: React.FC<{ at: number; y: number; icon: string; text: string; color?: string; stamp?: string; stampAt?: number }> = ({ at, y, icon, text, color = "#fff", stamp, stampAt }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, scale: String(pop(f, at)), display: "flex", alignItems: "center", gap: 26, background: color, border: `7px solid ${C.ink}`, borderRadius: 30, padding: "16px 30px", boxShadow: `0 12px 0 ${C.ink}` }}>
      <div style={{ fontSize: 90 }}>{icon}</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 66, color: C.ink, lineHeight: 1 }}>{text}</div>
      {stamp && stampAt !== undefined && f >= stampAt ? (
        <div style={{ marginLeft: "auto", scale: String(pop(f, stampAt, 8)), rotate: "-10deg", fontFamily: DISPLAY, fontSize: 54, color: "#DC2626", border: "6px solid #DC2626", borderRadius: 14, padding: "0 14px" }}>{stamp}</div>
      ) : null}
    </div>
  );
};

/* ===================== SHORT 1: Mencari driver ===================== */
export const S3Short1: React.FC = () => {
  const d = SDATA3[0];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tDi = W("di"), tAh = W("ah"), tTerus = W("terus"), tMampir = W("mampir"), tKalo = W("kalo", tMampir), tMaks = W("maksudnye");
  return (
    <Wrap d={d} n={1}>
      <Shot from={0} to={tDi} type="cut">
        <Grad a="#BFE9FF" b="#E9F8EC" />
        <Bokeh n={14} seed="v31" color="#fff" opacity={0.5} />
        <div style={{ position: "absolute", left: 80, top: 330 }}>
          <WallClock x={90} y={90} r={85} hour={6} minute={interpolate(f, [0, tDi], [0, 25], clamp)} />
        </div>
        <VBig text="JAM 06.00" at={6} y={260} size={130} />
        <AppScreen x={600} y={760} h={760} state="search" at={W("mencari")} />
        <Count at={W("lima")} dur={20} to={5} fmt={(n) => `⏳ ${Math.round(n)} MENIT...`} size={100} x={540} y={1360} color="#fff" />
      </Shot>
      <Shot from={tDi} to={tAh} type="whip">
        <Grad a="#7EC8F5" b="#9BD08A" />
        <Wide s={1.3} cx={900} top={420}>
          <Camera keys={[[tDi, 1, 0, 0, 0, 1], [tAh, 1.06, 0, 0, 0, 1]]}>
            <Layer depth={0.15}>
              <Sky mode="morning" />
            </Layer>
            <Layer depth={0.4}>
              <City mode="morning" row={0} base={720} />
            </Layer>
            <Layer depth={0.8}>
              <Street mode="morning" />
            </Layer>
            <Layer depth={1}>
              <Halte x={720} y={1000} s={1.2} />
              <Person p={KID} x={640} y={1010} h={380} eyes="side" mouth="flat" />
              <Person p={KID} x={820} y={1015} h={360} eyes="sleepy" mouth="flat" flip />
              {f > W("ibu-ibu", tDi) ? <Person p={NYAK} x={1180} y={1020} h={480} eyes="wide" mouth="o" armR={110} /> : null}
            </Layer>
          </Camera>
        </Wide>
        <VBig text="NUNGGUIN JEMPUTAN..." at={tDi + 4} y={280} size={96} color="#fff" />
        <Emo e="🤷‍♀️" x={820} y={560} size={130} at={W("bingung", tDi)} />
      </Shot>
      <Shot from={tAh} to={tTerus} type="flash">
        <Burst a="#F97316" b="#FB923C" />
        <VBig text="NAIK MOTOR SENDIRI AJE!" at={tAh} y={330} size={110} out={W("eh", tAh) - 1} />
        {f >= W("eh", tAh) ? (
          <>
            <VBig text="EH, KAGAK SEMUA PUNYA MOTOR" at={W("eh", tAh)} y={300} size={90} color="#fff" />
            <Person p={NENEK} x={330} y={1020} h={460} eyes="wide" mouth="o" />
            <Person p={KID} x={760} y={1020} h={380} eyes="wide" mouth="o" />
            <Stamp text="KAGAK BISA NYETIR" at={W("nyetir", tAh)} x={540} y={560} rot={-6} size={84} />
          </>
        ) : null}
        <VNarrator d={d} expr={(ff) => (ff >= W("eh", tAh) ? "kaget" : "songong")} acts={[["recoil", W("eh", tAh)]]} x={540} y={1650} size={380} />
      </Shot>
      <Shot from={tTerus} to={tMampir} type="zoom">
        <Grad a="#FCD34D" b="#9CA3AF" />
        <Wide s={1.2} cx={960} top={420}>
          <TollJam rows={7} moving={0.2} />
        </Wide>
        <VBig text="SEMUA TURUN KE JALAN" at={tTerus} y={280} size={100} color="#fff" />
        <Stamp text="MACET!" at={W("barengan", tTerus)} x={540} y={1450} rot={-8} size={140} />
      </Shot>
      <Shot from={tMampir} to={d.janji} type="whip">
        <Grad a="#FFB36B" b="#5B3A29" />
        <Wide s={1.4} cx={900} top={480}>
          <Camera keys={[[tMampir, 1, 0, 0, 0, 1], [tMaks, 1.12, 0, -20, 0, 1]]}>
            <WarkopEnv mode="sunset">
              <Person p={JALI} x={760} y={1060} h={540} eyes={f > tKalo ? "closed" : "open"} mouth="smile" armR={70} talking={f > tKalo && f < tMaks - 20} />
              <Person p={LO} x={1180} y={1070} h={480} eyes={f > tMaks - 20 ? "wide" : "sleepy"} mouth={f > tMaks - 20 ? "o" : "sad"} flip />
            </WarkopEnv>
          </Camera>
        </Wide>
        <Bubble at={tKalo} x={80} y={200} w={920} text="Kalo ojol libur, nyang libur juga dapur orang, Tong." size={58} />
        <VBig text="MAKSUDNYE APE?" at={tMaks} y={1480} size={110} color="#fff" />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 2: makan siang ===================== */
export const S3Short2: React.FC = () => {
  const d = SDATA3[1];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tYa = W("ya"), tNyesel = W("nyesel"), tThread = W("thread"), tAkhir = W("akhirnye"), tTapi = W("tapi", tAkhir), tBiasa = W("biasanye", tTapi), tSepi = W("sepi", tBiasa);
  return (
    <Wrap d={d} n={2}>
      <Shot from={0} to={tYa} type="cut">
        <Grad a="#E5E7EB" b="#CBD5E1" />
        <Wide s={1.35} cx={900} top={380}>
          <OfficeEnv mode="day" desk={false}>
            <Person p={LO} x={900} y={1060} h={560} eyes={f > W("bunyi") ? "wide" : "open"} mouth={f > W("bunyi") ? "o" : "smile"} armL={60} armR={60} />
          </OfficeEnv>
        </Wide>
        <VBig text="JAM 12.00" at={4} y={250} size={130} />
        <VBig text="KRUUUK! 🫃" at={W("bunyi")} y={560} size={100} color="#fff" rot={4} />
        {f >= W("aplikasi") ? <AppScreen x={760} y={980} h={640} state="food" at={W("aplikasi")} rot={6} /> : null}
      </Shot>
      <Shot from={tYa} to={tNyesel} type="flash">
        <Burst a="#16A34A" b="#22C55E" />
        <VBig text="MASAK SENDIRI! APE SUSAHNYE?" at={tYa} y={330} size={100} />
        <Stamp text="KAGAK ADA DAPUR" at={W("lah", tYa)} x={540} y={700} rot={-8} size={110} />
        <VNarrator d={d} expr={(ff) => (ff >= W("lah", tYa) ? "malu" : "songong")} x={540} y={1650} size={420} acts={[["shake", W("lah", tYa)]]} />
      </Shot>
      <Shot from={tNyesel} to={tAkhir} type="whip">
        <Grad a="#FCE7F3" b="#F9A8D4" />
        {f < tThread ? (
          <>
            <Person p={NYAK} x={540} y={1100} h={620} eyes="closed" mouth="smile" armR={100} holdR={<text x={-50} y={10} fontSize={100}>🍱</text>} />
            <VBig text="BEKEL DARI NYAK... 😭" at={tNyesel} y={300} size={96} color="#fff" />
          </>
        ) : (
          <Thread
            x={90}
            y={240}
            at={tThread}
            w={900}
            items={[
              { at: W("telat", tThread), name: "Rina", text: "telat ngantor 😩", icon: "🙋‍♀️" },
              { at: W("kelaperan", tThread), name: "Andi", text: "kelaperan, kagak ada nyang nganter", icon: "🙋" },
              { at: W("paket", tThread), name: "Dinda ✨", text: "paket kagak dateng-dateng", icon: "💁‍♀️" },
            ]}
          />
        )}
      </Shot>
      <Shot from={tAkhir} to={tBiasa} type="zoom">
        <Grad a="#FFB36B" b="#5B3A29" />
        <Wide s={1.3} cx={960} top={420}>
          <WarkopEnv mode="day">
            <RiceMound x={720} y={900} s={1.4} />
            <Person p={JALI} x={1200} y={1060} h={520} eyes={f > tTapi ? "sleepy" : "happy"} mouth={f > tTapi ? "sad" : "grin"} />
          </WarkopEnv>
        </Wide>
        <VBig text="NASI SEGUNUNG" at={W("nasi", tAkhir)} y={280} size={120} />
        <Emo e="🍗🍗🍗" x={540} y={1500} size={110} at={W("ayam", tAkhir)} />
        {f >= tTapi ? (
          <div style={{ position: "absolute", left: 90, right: 90, top: 1480, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, padding: "16px 0", textAlign: "center", scale: String(pop(f, tTapi)) }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#666" }}>PESANAN ONLINE</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 150, color: "#DC2626", lineHeight: 1 }}>0</div>
          </div>
        ) : null}
      </Shot>
      <Shot from={tBiasa} to={d.janji} type="fade">
        <Grad a="#7EC8F5" b="#B0B0B0" />
        <Wide s={1.3} cx={960} top={420}>
          <Layer depth={0.15}>
            <Sky mode="day" />
          </Layer>
          <Layer depth={0.8}>
            <Street mode="day" />
          </Layer>
          <Layer depth={1}>
            <div style={{ opacity: interpolate(f, [tSepi - 20, tSepi], [0.9, 0], clamp) }}>
              {[0, 1, 2, 3].map((i) => (
                <Ojek key={i} x={420 + i * 380} y={1000} s={1} moving={false} />
              ))}
            </div>
          </Layer>
        </Wide>
        <VBig text={f < tSepi ? "BIASANYE MOTOR NGANTRE..." : "HARI INI? SEPI."} at={f < tSepi ? tBiasa : tSepi} y={290} size={100} color="#fff" />
        <Emo e="🍃" x={interpolate(f, [tSepi, tSepi + 60], [100, 980], clamp)} y={1500} size={90} at={tSepi} />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 3: Rp20.000 ===================== */
export const S3Short3: React.FC = () => {
  const d = SDATA3[2];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tAh = W("ah"), tSatu = W("satu", tAh), tKen = W("kenape", tSatu), tLembar = W("lembar", tKen), tNah = W("nah", tLembar);
  const chain: [string, string, string][] = [
    ["🛵", "OJOL", "bayar"],
    ["🍚", "NASI UDUK", "uduk"],
    ["🌾", "BERAS", "beras"],
    ["🎒", "UANG SEKOLAH", "sekolah"],
  ];
  const at = chain.map(([, , w]) => W(w, tKen));
  const idx = at.filter((a) => f >= a).length - 1;
  return (
    <Wrap d={d} n={3}>
      <Shot from={0} to={tAh} type="cut">
        <Grad a="#FDE68A" b="#F59E0B" />
        <VBig text="SORE HARI..." at={4} y={230} size={120} color="#fff" />
        <Row at={W("paket")} y={380} icon="📦" text="PAKET" stamp="KETAHAN" stampAt={W("paket") + 15} />
        <Row at={W("dokumen")} y={570} icon="📄" text="DOKUMEN" stamp="KETAHAN" stampAt={W("dokumen") + 15} />
        <Row at={W("apotek")} y={760} icon="💊" text="OBAT" stamp="KETAHAN" stampAt={W("apotek") + 15} />
        <Row at={W("toko")} y={950} icon="🛍️" text="TOKO ONLINE" stamp="KETAHAN" stampAt={W("toko") + 15} />
      </Shot>
      <Shot from={tAh} to={tSatu} type="flash">
        <Burst a="#7C3AED" b="#8B5CF6" />
        <VBig text="PAKET MAH BISA BESOK!" at={tAh} y={320} size={100} out={W("tapi", tAh) - 1} />
        {f >= W("tapi", tAh) ? (
          <>
            <Emo e="👵💊" x={540} y={620} size={220} at={W("tapi", tAh)} />
            <VBig text="KAGAK BISA NUNGGU!" at={W("kagak", tAh)} y={330} size={110} color="#FCA5A5" />
          </>
        ) : null}
        <VNarrator d={d} expr={(ff) => (ff >= W("tapi", tAh) ? "kaget" : "songong")} x={540} y={1650} size={400} acts={[["recoil", W("tapi", tAh)]]} />
      </Shot>
      <Shot from={tSatu} to={tKen} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1E3A2A, #07140C 80%)" }} />
        <Bokeh n={24} seed="v33" color="#4ADE80" opacity={0.3} />
        <InfoCard at={W("ideas", tSatu)} x={90} y={260} w={900} title="Perkiraan IDEAS" sub="kalo ojol mogok nasional sehari" color="#4ADE80" />
        <Count at={W("seratus", tSatu)} dur={45} to={188} fmt={(n) => `Rp${Math.round(n)} M`} size={210} x={540} y={720} color="#FFD23F" />
        <VBig text="SEHARI DOANG, BOS." at={W("sehari", W("seratus", tSatu))} y={960} size={100} color="#fff" rot={0} />
      </Shot>
      <Shot from={tKen} to={tLembar} type="whip">
        <Grad a="#ECFDF5" b="#A7F3D0" />
        <VBig text="DUIT Rp20.000 JALAN-JALAN" at={tKen} y={220} size={84} />
        {chain.map(([e, t], i) => (
          <React.Fragment key={t}>
            {f >= at[i] ? (
              <div style={{ position: "absolute", left: 120, top: 340 + i * 190, width: 840, height: 150, display: "flex", alignItems: "center", gap: 30, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 30, padding: "0 30px", scale: String(pop(f, at[i])), boxShadow: `0 10px 0 ${C.ink}` }}>
                <div style={{ fontSize: 100 }}>{e}</div>
                <div style={{ fontFamily: DISPLAY, fontSize: 70, color: C.ink }}>{t}</div>
              </div>
            ) : null}
            {i < 3 && f >= at[i + 1] ? <div style={{ position: "absolute", left: 520, top: 482 + i * 190, fontSize: 44 }}>⬇️</div> : null}
          </React.Fragment>
        ))}
        {idx >= 0 ? (
          <div style={{ position: "absolute", left: 0, top: 0, translate: `${interpolate(f, [at[idx], at[idx] + 12], [600, 680], clamp)}px ${interpolate(f, [at[idx], at[idx] + 12], [320 + Math.max(0, idx - 1) * 190, 350 + idx * 190], clamp)}px` }}>
            <Note x={0} y={0} w={260} rot={-8} value="20.000" />
          </div>
        ) : null}
      </Shot>
      <Shot from={tLembar} to={tNah} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #312E81, #0B0A24 80%)" }} />
        <div style={{ position: "absolute", left: 270, top: 520, width: 540, height: 540, borderRadius: "50%", border: "14px dashed #FDE68A", rotate: `${f * 3}deg` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, translate: "0 -50%", display: "flex", justifyContent: "center" }}>
          <Note x={0} y={0} w={300} rot={f % 360} value="20.000" />
        </div>
        <VBig text="MUTER KE MANE-MANE" at={tLembar} y={330} size={100} color="#fff" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center", opacity: appear(f, W("efek", tLembar)) }}>
          <Neon text="EFEK BERGANDA" color="#FDE68A" size={110} />
        </div>
      </Shot>
      <Shot from={tNah} to={d.janji} type="flash">
        <Grad a="#4B5563" b="#1F2937" />
        {chain.map(([e, t], i) => (
          <div key={t} style={{ position: "absolute", left: 120, top: 340 + i * 190, width: 840, height: 150, display: "flex", alignItems: "center", gap: 30, background: f > W("ngerem", tNah) - 10 ? "#9CA3AF" : "#fff", border: `7px solid ${C.ink}`, borderRadius: 30, padding: "0 30px", filter: f > W("ngerem", tNah) - 10 ? "grayscale(1)" : undefined }}>
            <div style={{ fontSize: 100 }}>{e}</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 70, color: C.ink }}>{t}</div>
          </div>
        ))}
        <Stamp text="PUTUS!" at={W("putus", tNah)} x={540} y={450} rot={-10} size={150} />
        <VBig text="SEMUA IKUT NGEREM" at={W("ngerem", tNah) - 8} y={1450} size={100} color="#FCA5A5" />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 4: 3,7 juta vs 800 ribu ===================== */
export const S3Short4: React.FC = () => {
  const d = SDATA3[3];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tInget = W("inget"), tTerus = W("terus", tInget), tBanyak = W("banyak", tTerus), tJadi = W("jadi", tBanyak);
  const tAktif = W("aktif", tTerus);
  const hBig = interpolate(f, [W("terdaftar", tTerus), W("terdaftar", tTerus) + 20], [0, 520], clamp);
  const hSmall = interpolate(f, [W("tujuh", tAktif), W("tujuh", tAktif) + 20], [0, 106], clamp);
  return (
    <Wrap d={d} n={4}>
      <Shot from={0} to={tInget} type="cut">
        <Grad a="#E0F2FE" b="#BAE6FD" />
        <PhoneUI x={540} y={700} h={900} bg="#fff">
          <div style={{ position: "absolute", left: 24, right: 24, top: 80, height: 70, borderRadius: 35, border: "3px solid #CBD5E1", display: "flex", alignItems: "center", padding: "0 22px", fontFamily: FONT, fontWeight: 700, fontSize: 24, color: "#334155" }}>
              🔍 {"berapa jumlah driver ojol".slice(0, Math.max(0, Math.floor((f - W("googling")) / 1.5)))}
          </div>
          {f > W("ternyata") ? (
            <div style={{ position: "absolute", left: 24, right: 24, top: 190, fontFamily: FONT, fontSize: 24, color: "#1E293B", opacity: appear(f, W("ternyata")) }}>
              <div style={{ fontWeight: 900, color: "#1D4ED8" }}>Satu aplikasi: "3,7 juta mitra"</div>
              <div style={{ marginTop: 8, color: "#64748B" }}>mitra pengemudi terdaftar...</div>
            </div>
          ) : null}
        </PhoneUI>
        <Count at={W("tiga")} dur={30} from={0} to={3.7} fmt={(n) => `${n.toFixed(1).replace(".", ",")} JUTA!`} size={160} x={540} y={1300} color={C.yellow} />
        <VBig text="SATU APLIKASI DOANG!" at={W("satu", W("tiga") + 30)} y={250} size={100} />
      </Shot>
      <Shot from={tInget} to={tTerus} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1F2A4A, #070A14 75%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center" }}>
          <Neon text="3,7 JUTA" color="#FDE68A" size={190} />
        </div>
        <VBig text="INGET ANGKA INI" at={tInget} y={330} size={110} color="#fff" />
        <VBig text="NTAR KEBALIK 👀" at={W("ntar", tInget)} y={950} size={100} />
      </Shot>
      <Shot from={tTerus} to={tBanyak} type="whip">
        <Grad a="#F8FAFC" b="#E2E8F0" />
        <VBig text="TERDAFTAR VS AKTIF" at={tTerus} y={220} size={100} />
        <div style={{ position: "absolute", left: 160, bottom: 400, width: 320, height: hBig, background: "#3B82F6", border: `7px solid ${C.ink}`, borderRadius: "20px 20px 0 0" }} />
        <div style={{ position: "absolute", left: 600, bottom: 400, width: 320, height: hSmall, background: "#16A34A", border: `7px solid ${C.ink}`, borderRadius: "20px 20px 0 0" }} />
        <div style={{ position: "absolute", left: 160, width: 320, bottom: 250, textAlign: "center", fontFamily: DISPLAY, fontSize: 56, color: C.ink, opacity: appear(f, W("terdaftar", tTerus)) }}>TERDAFTAR<br />3,7 JT</div>
        <div style={{ position: "absolute", left: 600, width: 320, bottom: 250, textAlign: "center", fontFamily: DISPLAY, fontSize: 56, color: "#15803D", opacity: appear(f, tAktif) }}>AKTIF/BULAN<br />±0,7–0,8 JT</div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 1700, textAlign: "center", fontFamily: FONT, fontSize: 30, color: "#475569", opacity: appear(f, tAktif) }}>*klaim satu aplikator (Katadata)</div>
      </Shot>
      <Shot from={tBanyak} to={tJadi} type="flash">
        <Burst a="#0EA5E9" b="#38BDF8" />
        <VBig text="BANYAK NYANG NYAMBI" at={tBanyak} y={250} size={100} color="#fff" />
        {(
          [
            [{ ...LO, tie: undefined, shirt: "#F59E0B", shirtShade: "#D97706" }, "MAHASISWA", "mahasiswa", 230],
            [LO, "KARYAWAN", "karyawan", 540],
            [BAYU, "BARU KENA PHK", "phk", 850],
          ] as const
        ).map(([p, label, w, x]) =>
          f >= W(w, tBanyak) ? (
            <React.Fragment key={label}>
              <Person p={p} x={x} y={1080} h={460} eyes="open" mouth="smile" />
              <div style={{ position: "absolute", left: x - 150, top: 530, width: 300, textAlign: "center", scale: String(pop(f, W(w, tBanyak))), background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 16, fontFamily: DISPLAY, fontSize: 40, color: C.ink, padding: "6px 0" }}>{label}</div>
            </React.Fragment>
          ) : null,
        )}
      </Shot>
      <Shot from={tJadi} to={d.janji} type="zoom">
        <Grad a="#14532D" b="#052E16" />
        {Array.from({ length: 42 }).map((_, i) => {
          const at = tJadi + 6 + i * 1.2;
          return f >= at ? <div key={i} style={{ position: "absolute", left: 60 + (i % 6) * 160, top: 420 + Math.floor(i / 6) * 130, fontSize: 90, scale: String(pop(f, at, 10)) }}>{["🛵", "🧑‍🎓", "👨‍💼", "👷", "🧕", "👨"][i % 6]}</div> : null;
        })}
        <VBig text="BUKAN SATU BARISAN" at={tJadi} y={260} size={100} color="#fff" />
        <VBig text="ALASANNYE BEDA-BEDA" at={W("alasan", tJadi)} y={1420} size={90} />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 5: butuh makan, Bang ===================== */
export const S3Short5: React.FC = () => {
  const d = SDATA3[4];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tEits = W("eits"), tHasil = W("hasilnye"), tButuh = W("butuh", tHasil), tJadi = W("jadi", tButuh), tBukan = W("bukan", tJadi), tNyang = W("nyang", W("aplikasinye", tBukan)), tTerus = W("terus", tNyang);
  const tips: [string, string, string][] = [
    ["📍", "TITIK JEMPUT BENER", "pasang"],
    ["🚫", "JANGAN CANCEL SEENAKNYE", "jangan"],
    ["⭐", "BINTANG NYANG ADIL", "kasih"],
    ["🙏", "BILANG MAKASIH", "bilang"],
  ];
  return (
    <Wrap d={d} n={5}>
      <Shot from={0} to={tEits} type="cut">
        <Burst a="#16A34A" b="#22C55E" />
        <VBig text="MOGOK SEHARI PASTI KOMPAK!" at={4} y={330} size={100} />
        <VNarrator d={d} expr="songong" x={540} y={1300} size={520} acts={[["jump", 10]]} />
      </Shot>
      <Shot from={tEits} to={tButuh} type="whip">
        <Grad a="#7EC8F5" b="#B0B0B0" />
        {f < tHasil ? (
          <>
            <div style={{ position: "absolute", left: 240, top: 480, width: 600, height: 560, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, scale: String(pop(f, W("tanggal", tEits))), opacity: f >= W("tanggal", tEits) ? 1 : 0, boxShadow: `0 14px 0 ${C.ink}`, overflow: "hidden" }}>
              <div style={{ height: 150, background: "#DC2626", color: "#fff", fontFamily: DISPLAY, fontSize: 90, textAlign: "center", lineHeight: "150px" }}>MEI 2025</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 300, color: C.ink, textAlign: "center", lineHeight: "400px" }}>20</div>
            </div>
            <VBig text="PERNAH KEJADIAN BENERAN" at={tEits} y={300} size={90} color="#fff" />
            <VBig text="RATUSAN RIBU BAKAL OFF?" at={W("ratusan", tEits)} y={1250} size={84} />
          </>
        ) : (
          <>
            <Wide s={1.3} cx={960} top={420}>
              <Layer depth={0.15}>
                <Sky mode="day" />
              </Layer>
              <Layer depth={0.4}>
                <City mode="day" row={0} base={720} />
              </Layer>
              <Layer depth={0.8}>
                <Street mode="day" />
              </Layer>
              <Layer depth={1}>
                <Ojek x={interpolate(f, [tHasil, tButuh], [-200, 2100])} y={1010} s={1.1} passenger />
                <Ojek x={interpolate(f, [tHasil, tButuh], [2200, 300])} y={960} s={0.85} flip />
              </Layer>
            </Wide>
            <VBig text="HASILNYE?" at={tHasil} y={260} size={120} />
            <VBig text="LAYANAN TETEP JALAN" at={W("layanan", tHasil)} y={1450} size={90} color="#fff" />
          </>
        )}
      </Shot>
      <Shot from={tButuh} to={tJadi} type="zoom">
        <Grad a="#FFB36B" b="#5B3A29" />
        <Wide s={1.45} cx={900} top={420}>
          <Camera keys={[[tButuh, 1, 0, 0, 0, 1], [tJadi, 1.1, 0, -20, 0, 1]]}>
            <WarkopEnv mode="sunset">
              <Ojek x={1250} y={1010} s={1.1} moving={false} helmetOff />
              <Person p={BAYU} x={800} y={1060} h={560} eyes="happy" mouth="smile" armR={40} talking={f < W("dan", tButuh)} />
            </WarkopEnv>
          </Camera>
        </Wide>
        <Bubble at={tButuh} out={W("dan", tButuh) - 2} x={120} y={220} w={820} text="Butuh makan, Bang." size={76} />
        <VBig text="MAS BAYU 🛵" at={W("bayu", tButuh)} y={280} size={120} color="#fff" />
        <VBig text="DRIVER LANGGANAN LO" at={W("driver", tButuh)} y={1460} size={90} />
      </Shot>
      <Shot from={tJadi} to={tBukan} type="flash">
        <Burst a="#B91C1C" b="#EF4444" speed={0.3} />
        <VBig text="SIAPE NYANG PALING RUGI?" at={tJadi} y={600} size={130} color="#fff" />
      </Shot>
      <Shot from={tBukan} to={tNyang} type="cut">
        <Grad a="#F1F5F9" b="#CBD5E1" />
        <Row at={tBukan} y={420} icon="🙋" text="LO?" stamp="BUKAN" stampAt={tBukan + 4} />
        <Row at={W("bukan", tBukan + 5)} y={660} icon="📱" text="APLIKASINYE?" stamp="BUKAN" stampAt={W("bukan", tBukan + 5) + 4} />
        <VBig text="CUMA TELAT & LAPER SEHARI" at={W("telat", tBukan)} y={1000} size={80} color="#fff" />
      </Shot>
      <Shot from={tNyang} to={tTerus} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3F2A12, #120A04 85%)" }} />
        <Bokeh n={18} seed="v35" color="#FDE68A" opacity={0.3} />
        <VBig text="PENGHASILAN HARIAN" at={W("harian", tNyang) - 6} y={330} size={110} />
        <Emo e="🛵➡️🍚" x={540} y={700} size={170} at={W("hari", tNyang)} />
        <VBig text="HARI INI NARIK, HARI INI MAKAN" at={W("hari", tNyang)} y={950} size={74} color="#fff" rot={0} />
        <Stamp text="HAMPIR MUSTAHIL" at={W("mustahil", tNyang)} x={540} y={1440} rot={-6} size={100} />
      </Shot>
      <Shot from={tTerus} to={d.janji} type="whip">
        <Grad a="#DCFCE7" b="#86EFAC" />
        <VBig text="TERUS LO BISA NGAPAIN?" at={tTerus} y={230} size={96} />
        {tips.map(([e, t, w], i) => (
          <Row key={t} at={W(w, tTerus)} y={380 + i * 200} icon={e} text={t} />
        ))}
        <VBig text="UDAH, ITU DOANG. 🙏" at={W("udah", tTerus)} y={1250} size={90} color="#fff" />
      </Shot>
    </Wrap>
  );
};
