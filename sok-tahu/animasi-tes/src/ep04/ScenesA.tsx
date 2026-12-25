import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, Camera, Layer, Bokeh, Stamp, Neon, InfoCard, SceneWrap, Seg, segFrames, Vignette } from "./lib";
import { Mascot } from "./Mascot";
import { Person, NYAK, JALI, BAPAK, BAPAK_RESMI, RUDI, PASPAM, IYAH, ADEK } from "./People";
import { Shot, Bubble, Narrator, HouseEnv, OfficeEnv, Burst, SubscribeBtn, DayTag } from "./kit";
import { Motor } from "./Sets";
import { IndoMap, SeaBg, PhoneUI, Notif, Car, Big, Count } from "./World";
import { Emo } from "./Ojol";
import { Remote, Sandal, Book, Clipboard, OrgBox, Tape, Flashes, Gang, MangoTree, RumahDinas, Podium, Hall, Chamber } from "./Wapres";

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
const BLACK = "#15161A";

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#B91C1C" b="#DC2626" />
      <Bokeh n={18} color="#FFE8E8" seed="intro4" opacity={0.5} />
      <Car x={interpolate(f, [0, 90], [-300, 2300])} y={1040} s={1.1} color={BLACK} />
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
  const col = (seg as unknown as { color?: string }).color ?? "#FFD23F";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #2A1F1F, #0A0707 75%)" }} />
      <Bokeh n={22} color={col} seed={`card${label}`} opacity={0.35} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <Car x={interpolate(f, [0, 90], [-200, 2200])} y={1060} s={0.8} color={BLACK} />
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
  const tJam2 = W("jam", W("remot") + 1), tSel = W("selamat", tJam2), tKate = W("kate", tSel), tTenang = W("tenang", tKate);
  const tJatoh = W("jatoh", tSel);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tJam2} type="cut">
        <Camera keys={[[0, 1.12, -60, 0, 0, 1], [tJam2, 1, 0, 0, 0, 1]]}>
          <Gang mode="morning">
            <Person p={BAPAK} x={interpolate(f, [0, tJam2], [700, 1150])} y={1060} h={560} eyes="side" mouth="flat" lookX={-10 + Math.sin(f / 9) * 14} armL={30} armR={50} />
          </Gang>
        </Camera>
        <DayTag text="05.00" at={4} color="#6366F1" />
        <Big text="JAM 5 PAGI" at={6} x={1400} y={180} size={120} />
        <Emo e="🔍" x={interpolate(f, [W("remot"), tJam2], [1300, 1500], clamp)} y={560} size={110} at={W("remot")} />
        <Big text="REMOT DI MANE?!" at={W("remot")} x={1450} y={360} size={80} color="#fff" rot={4} />
      </Shot>
      <Shot from={tJam2} to={tSel} type="whip">
        <Camera keys={[[tJam2, 1, 0, 0, 0, 1], [tSel, 1.08, 0, 20, 0, 1]]}>
          <Gang mode="morning">
            {[0, 1, 2, 3].map((i) => (
              <Car key={i} x={interpolate(f, [W("empat", tJam2) + i * 6, W("empat", tJam2) + 30 + i * 6], [2300, 300 + i * 420], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) })} y={1010} s={1.2} color={BLACK} flip />
            ))}
            {f > W("orang", tJam2)
              ? [0, 1].map((i) => <Person key={i} p={PASPAM} x={interpolate(f, [W("orang", tJam2), W("orang", tJam2) + 25], [400 + i * 500, 700 + i * 420], clamp)} y={1080} h={520} mouth="flat" armL={10} armR={i ? 70 : 10} />)
              : null}
          </Gang>
        </Camera>
        <DayTag text="07.00" at={tJam2 + 2} color="#F97316" />
        <Big text="4 MOBIL ITEM" at={W("empat", tJam2)} y={180} size={130} color="#fff" />
        <Emo e="🚪✊" x={1600} y={420} size={110} at={W("ngetok", tJam2)} />
      </Shot>
      <Shot from={tSel} to={tKate} type="zoom">
        <Camera keys={[[tSel, 1.25, 120, -40, 0, 1], [tJatoh, 1.12, 60, -20, 0, 1], [tKate, 1.18, 80, -30, 0, 1]]} shake={[{ at: tJatoh, len: 14, amp: 12 }]}>
          <HouseEnv mode="morning" doorOpen={1}>
            <Person p={BAPAK} x={760} y={1060} h={600} eyes={f > W("bengong", tSel) ? "wide" : "open"} mouth={f > W("bengong", tSel) ? "o" : "flat"} armL={f < tJatoh ? 70 : 20} armR={20} />
            <Person p={PASPAM} x={1260} y={1070} h={620} mouth="smile" armR={40} flip />
          </HouseEnv>
        </Camera>
        <Remote x={620} y={interpolate(f, [tJatoh, tJatoh + 12], [700, 1010], { ...clamp, easing: (t) => t * t })} s={0.9} rot={interpolate(f, [tJatoh, tJatoh + 12], [0, 160], clamp)} />
        <Bubble at={tSel} out={W("bapak", tSel + 30) + 4} x={1060} y={120} w={720} text="Selamat pagi, Bapak Wakil Presiden." size={56} tail="right" />
        <Big text="BENGONG." at={W("bengong", tSel)} x={520} y={200} size={110} color="#fff" rot={-6} />
      </Shot>
      <Shot from={tKate} to={tTenang} type="flash">
        <Burst a="#B91C1C" b="#EF4444" speed={0.25} />
        <Bokeh n={16} seed="s01q" color="#fff" opacity={0.35} />
        <Mascot gStart={g} x={1500} y={820} size={520} expr={f > W("hari", tKate) ? "semangat" : "songong"} acts={[["hop", W("gue", tKate)]]} />
        <Big text="KATE SIAPE KAGAK BISA?" at={tKate} x={700} y={200} size={100} color="#fff" />
        <div style={{ position: "absolute", left: 90, top: 330, width: 1100, opacity: appear(f, W("apa", tKate)), scale: String(pop(f, W("apa", tKate))), transformOrigin: "0 0", fontFamily: DISPLAY, fontSize: 118, lineHeight: 1.02, color: C.yellow, WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}` }}>
          APA JADINYA KALO BAPAK LU JADI WAPRES?
        </div>
      </Shot>
      <Shot from={tTenang} to={E} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1F2937, #030712 80%)" }} />
        <Bokeh n={20} seed="fiksi" color="#FDE68A" opacity={0.3} />
        <Big text="TENANG..." at={tTenang} y={220} size={110} color="#fff" rot={0} />
        <Stamp text="CERITA FIKSI" at={W("fiksi", tTenang)} x={960} y={480} rot={-6} size={150} />
        <Big text="BUKAN PEJABAT BENERAN" at={W("kagak", tTenang)} y={720} size={90} color="#FDE68A" rot={0} />
        <Narrator g={g} expr="happy" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 PEMICU ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNorm = W("normalnye"), tTapi = W("tapi", tNorm), tDi = W("di", W("hari", tTapi)), tPok = W("pokoknye", tDi);
  const tMung = W("mungkin", tDi);
  const steps: [string, string, number][] = [
    ["💺", "Kursi Wapres kosong", W("kosong", tTapi)],
    ["✉️", "Presiden usul 2 nama", W("dua", tTapi)],
    ["🏛️", "MPR sidang & milih", W("mpr", tTapi)],
  ];
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tNorm} type="cut">
        <Burst a="#1E3A8A" b="#1D4ED8" speed={0.2} />
        <Mascot gStart={g} x={1450} y={860} size={520} expr="mikir" />
        <Big text="EMANG BISA TIBA-TIBA?" at={4} x={760} y={300} size={110} color="#fff" />
        <Big text="NAH..." at={W("nah")} x={620} y={520} size={130} />
      </Shot>
      <Shot from={tNorm} to={tTapi} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#E0F2FE,#93C5FD)" }} />
        <Emo e="🗳️" x={960} y={560} size={300} at={W("dipilih", tNorm)} />
        <OrgBox x={560} y={260} at={W("presiden", tNorm)} text="PRESIDEN" color="#2563EB" />
        <OrgBox x={1360} y={260} at={W("wapres", tNorm)} text="WAPRES" color="#2563EB" />
        <Big text="SEPAKET!" at={W("sepaket", tNorm)} x={960} y={160} size={90} color="#FDE68A" />
        <Big text="DIPILIH RAKYAT DI PEMILU" at={W("pemilu", tNorm) - 6} y={820} size={80} color="#fff" rot={0} />
      </Shot>
      <Shot from={tTapi} to={tDi} type="whip">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 50%, #FEF3C7, #F59E0B)" }} />
        <Book x={430} y={520} w={440} title="UUD 1945" sub="Pasal 8 ayat 2" at={W("uud", tTapi)} />
        <Big text="PINTU DARURAT" at={W("pintu", tTapi)} x={1250} y={130} size={100} color="#fff" />
        {steps.map(([e, t, at], i) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 830, top: 230 + i * 150, width: 960, scale: String(pop(f, at)), transformOrigin: "0 50%", display: "flex", alignItems: "center", gap: 24, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 26, padding: "14px 30px", boxShadow: `0 10px 0 ${C.ink}` }}>
              <div style={{ fontSize: 76 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 64, color: C.ink }}>{`${i + 1}. ${t}`}</div>
            </div>
          ) : null,
        )}
        <Count at={W("enam", tTapi)} dur={25} to={60} fmt={(n) => `MAKS. ${Math.round(n)} HARI`} size={110} x={1310} y={760} color="#DC2626" />
      </Shot>
      <Shot from={tDi} to={tPok} type="zoom">
        <Camera keys={[[tDi, 1.05, 0, 0, 0, 1], [tPok, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(#FDF2F8,#FBCFE8)" }} />
          </Layer>
          <Layer depth={1}>
            {f < tMung ? (
              <>
                <Emo e="💺" x={560} y={560} size={320} at={tDi} />
                <Stamp text="MUNDUR (FIKSI)" at={W("mundur", tDi)} x={560} y={300} rot={-8} size={90} />
                <Big text="CARI NYANG DEKET SAMA RAKYAT" at={W("presiden", tDi)} x={1250} y={620} size={64} color="#fff" rot={2} />
                <Emo e="📜" x={1300} y={380} size={200} at={W("nama", tDi)} />
                <Big text="NAMA BAPAK LU MASUK?!" at={W("nama", tDi)} x={1300} y={200} size={80} color={C.yellow} />
              </>
            ) : (
              <>
                <PhoneUI x={700} y={540} h={880} bg="#111">
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#D6C4A8,#8A7556)" }} />
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 180, background: "#5B4A36" }} />
                  <Person p={{ ...BAPAK, shirt: "#E5E7EB" }} x={220} y={760} h={460} eyes="happy" mouth="grin" armR={120} armL={60} />
                  <div style={{ position: "absolute", left: 20, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff", textShadow: "0 2px 4px #000" }}>benerin got kampung sendirian 🫡</div>
                </PhoneUI>
                <Notif at={W("viral", tMung)} x={1150} y={260} text="🔥 VIRAL · 18 juta views" icon="📈" w={620} />
                <Notif at={W("viral", tMung) + 10} x={1180} y={420} text="❤️ 2,1 jt · 💬 98 rb" icon="📱" w={560} />
              </>
            )}
          </Layer>
        </Camera>
      </Shot>
      <Shot from={tPok} to={E} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #3F2A12, #120A04 85%)" }} />
        <Chamber at={tPok} voteAt={W("milih", tPok)} />
        <Big text="SIDANG MPR" at={tPok} y={130} size={110} color="#fff" rot={0} />
        <Flashes at={W("menang", tPok)} n={12} />
        <Big text="BAPAK LU MENANG!" at={W("menang", tPok)} y={420} size={160} color={C.yellow} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S03 REAKSI RUMAH ================= */
export const S03: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNy = W("nyokap"), tAd = W("adek"), tBp = W("bapak", tAd), tYa = W("ya", tBp), tMandi = W("mandi", tYa);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Camera keys={[[0, 1.15, -200, 0, 0, 1], [tAd, 1.15, 200, 0, 0, 1], [tBp, 1, 0, 0, 0, 1], [E, 1.05, 0, 0, 0, 1]]}>
        <HouseEnv mode="morning" doorOpen={0.6}>
          <Person p={NYAK} x={520} y={1060} h={540} eyes="wide" mouth="open" armR={110} talking={f > tNy && f < tAd} />
          <Person p={ADEK} x={1400} y={1070} h={430} eyes="happy" mouth="grin" armL={150} armR={150} talking={f > tAd && f < tBp} />
          <Person p={BAPAK} x={interpolate(f, [tMandi, tMandi + 30], [960, 2300], clamp)} y={1060} h={580} eyes={f > tYa ? "happy" : "open"} mouth="smile" armR={f > tMandi ? 130 : 20} holdR={f > tMandi ? <text x={-30} y={0} fontSize={70}>🧴</text> : undefined} talking={f > tYa && f < tMandi + 10} />
        </HouseEnv>
      </Camera>
      <Bubble at={tNy + 4} out={tAd - 4} x={140} y={130} w={760} text="Terus nyang jagain warung siape?!" size={56} />
      <Bubble at={tAd + 2} out={tBp - 4} x={1020} y={150} w={700} text="Berarti sekarang kite kaya?" size={56} tail="right" />
      <Bubble at={tYa} x={560} y={120} w={820} text="Ya udah lah ya. Bapak mandi dulu." size={60} />
      <Stamp text="LEGENDARIS" at={W("legendaris", tBp)} x={1500} y={500} rot={8} size={90} />
    </SceneWrap>
  );
};

/* ================= S04 PENGAMANAN ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tGang = W("gang"), tBang = W("bang", tGang), tKang = W("kangkungnye", tGang);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tGang} type="cut">
        <Camera keys={[[0, 1.05, 0, 0, 0, 1], [tGang, 1.15, 0, -30, 0, 1]]}>
          <HouseEnv mode="day" doorOpen={0.4}>
            {[0, 1, 2].map((i) => (
              <Person key={i} p={PASPAM} x={interpolate(f, [W("paspampres") + i * 5, W("paspampres") + 20 + i * 5], [2200, 1180 + i * 260], clamp)} y={1070} h={560} mouth="flat" armL={10} armR={i === 1 ? 80 : 10} flip />
            ))}
            <Person p={NYAK} x={420} y={1060} h={500} eyes="wide" mouth="o" />
            <Person p={ADEK} x={640} y={1070} h={400} eyes="wide" mouth="o" />
            <Person p={{ ...BAPAK, sarung: undefined, shirt: "#10B981", shirtShade: "#059669", glasses: false, mustache: false, belly: 0, hair: "short", hairColor: "#2A1A12" }} x={860} y={1070} h={500} eyes="wide" mouth="o" />
          </HouseEnv>
        </Camera>
        <DayTag text="HARI 1" at={4} color="#16A34A" />
        <Big text="PASPAMPRES" at={W("paspampres")} x={1300} y={200} size={120} color="#fff" />
        <Stamp text="TERMASUK LU" at={W("termasuk")} x={720} y={330} rot={-8} size={100} />
      </Shot>
      <Shot from={tGang} to={tBang} type="whip">
        <Camera keys={[[tGang, 1, 0, 0, 0, 1], [tBang, 1.1, 60, 0, 0, 1]]}>
          <Gang mode="day">
            <Person p={IYAH} x={760} y={1070} h={520} eyes="wide" mouth="o" armL={40} armR={70} />
            <Person p={PASPAM} x={1200} y={1080} h={560} mouth="flat" armR={90} holdR={<text x={-40} y={10} fontSize={80}>🥬</text>} flip />
          </Gang>
        </Camera>
        <Tape y={170} at={W("disterilin", tGang)} />
        <Big text="DISTERILIN!" at={W("disterilin", tGang)} x={960} y={110} size={100} color="#fff" rot={0} />
        <Count at={tKang} dur={Math.max(20, tBang - tKang - 10)} from={1} to={27} fmt={(n) => `🥬 x${Math.round(n)}`} size={110} x={1500} y={430} color="#4ADE80" />
      </Shot>
      <Shot from={tBang} to={E} type="zoom">
        <Camera keys={[[tBang, 1.1, 0, 0, 0, 1], [E, 1, 0, 0, 0, 1]]}>
          <Gang mode="day">
            <Person p={JALI} x={640} y={1070} h={560} eyes={f > W("dia", tBang) ? "wide" : "open"} mouth={f > W("dia", tBang) ? "open" : "smile"} armR={f > W("dia", tBang) ? 140 : 20} talking={f > W("dia", tBang)} />
            <Person p={PASPAM} x={1240} y={1080} h={580} mouth="flat" armR={95} flip />
          </Gang>
        </Camera>
        <Big text="PINDAH, BANG." at={W("disuruh", tBang)} x={1400} y={240} size={90} color="#fff" />
        <Bubble at={W("gue", tBang)} x={160} y={110} w={860} text="Gue udah nongkrong di sini dari zaman bapak lu belom kawin!" size={50} />
        <Narrator g={g} expr="ngakak" at={W("gue", tBang)} x={1730} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 GAJI ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tGaji = W("gaji"), tTunj = W("tunjangan"), tTot = W("total"), tLum = W("lumayan"), tBp = W("bapak", tLum);
  const fas: [string, string, string][] = [
    ["🏛️", "RUMAH DINAS", "rumah"],
    ["🚘", "MOBIL", "mobil"],
    ["🧑‍💼", "AJUDAN", "ajudan"],
    ["🛡️", "PENGAWALAN 24 JAM", "pengawalan"],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tLum} type="cut">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 40%, #14532D, #052E16 80%)" }} />
        <Bokeh n={20} seed="gaji" color="#FDE68A" opacity={0.3} />
        <Big text="GAJI WAPRES BERAPE?" at={4} x={760} y={130} size={110} color="#fff" />
        <Mascot gStart={g} x={1620} y={900} size={460} expr={f > tTot ? "kaget" : "penasaran"} acts={[["recoil", tTot]]} />
        <InfoCard at={tGaji} x={110} y={260} w={600} title="GAJI POKOK" sub="sekitar" color="#22C55E" />
        <Count at={W("dua", tGaji)} dur={30} to={20} fmt={(n) => `Rp${Math.round(n)} JUTA`} size={120} x={1150} y={330} color={C.yellow} />
        <InfoCard at={tTunj} x={110} y={470} w={600} title="+ TUNJANGAN" sub="sekitar" color="#22C55E" />
        <Count at={W("dua", tTunj)} dur={30} to={22} fmt={(n) => `Rp${Math.round(n)} JUTA`} size={120} x={1150} y={540} color={C.yellow} />
        <div style={{ position: "absolute", left: 140, top: 690, width: 1260, height: 10, background: "#fff", opacity: appear(f, tTot) }} />
        <Count at={tTot} dur={30} to={42} fmt={(n) => `± Rp${Math.round(n)} JUTA`} size={150} x={820} y={810} color="#fff" />
        <div style={{ position: "absolute", left: 120, top: 40, fontFamily: FONT, fontSize: 26, color: "rgba(255,255,255,0.75)", opacity: appear(f, W("menurut")) }}>*angka yang sering dikutip media, dibulatkan</div>
      </Shot>
      <Shot from={tLum} to={tBp} type="whip">
        <Camera keys={[[tLum, 1, 0, 0, 0, 1], [tBp, 1.08, 0, 0, 0, 1]]}>
          <Layer depth={0.12}>
            <AbsoluteFill style={{ background: "linear-gradient(#BAE6FD,#E0F2FE)" }} />
          </Layer>
          <Layer depth={0.8}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#86C56B" }} />
            <RumahDinas x={960} y={910} s={1.05} />
          </Layer>
          <Layer depth={1}>
            <Car x={interpolate(f, [W("mobil", tLum), W("mobil", tLum) + 25], [2200, 1500], clamp)} y={1040} s={1.3} color={BLACK} flip />
          </Layer>
        </Camera>
        <Big text="LUMAYAN... TAPI KAGAK SE-WAH ITU" at={tLum} y={110} size={80} color="#fff" rot={0} />
        {fas.map(([e, t, w], i) =>
          f >= W(w, tLum) ? (
            <div key={t} style={{ position: "absolute", left: 90 + i * 450, top: 230, width: 400, textAlign: "center", scale: String(pop(f, W(w, tLum))) }}>
              <div style={{ fontSize: 110 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 52, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke fill" }}>{t}</div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={tBp} to={E} type="zoom">
        <Camera keys={[[tBp, 1.1, 0, 0, 0, 1], [E, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.12}>
            <AbsoluteFill style={{ background: "linear-gradient(#BAE6FD,#E0F2FE)" }} />
          </Layer>
          <Layer depth={0.7}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#86C56B" }} />
            <RumahDinas x={1300} y={910} s={0.8} />
          </Layer>
          <Layer depth={1}>
            <MangoTree x={420} y={1000} s={1.2} />
            <Person p={BAPAK_RESMI} x={780} y={1070} h={560} eyes="wide" mouth="grin" lookX={-12} headTilt={-8} armR={150} />
          </Layer>
        </Camera>
        <Bubble at={W("rumah", tBp)} x={880} y={130} w={760} text="Rumah dinasnye ada pohon mangganye kagak?" size={54} tail="left" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S06 PROTOKOL ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tTerus = W("terus"), tTid = W("tidur");
  const tD0 = W("ditolak", tTerus), tD1 = W("ditolak", tD0 + 1), tKopi = W("ngopi", tD1), tWar = W("warungnye", tKopi);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tTerus} type="cut">
        <Camera keys={[[0, 1.05, 0, 0, 0, 1], [tTid, 1.12, 100, 0, 0, 1], [tTerus, 1.12, 100, 0, 0, 1]]}>
          <OfficeEnv mode="day" desk={false}>
            <Person p={RUDI} x={1320} y={1070} h={560} mouth={f > W("diem", tTid) ? "flat" : "smile"} eyes={f > W("diem", tTid) ? "side" : "open"} armL={80} talking={f > W("ajudan") && f < tTid} flip />
            <Person p={BAPAK_RESMI} x={620} y={1070} h={580} eyes={f > tTid ? "sleepy" : "wide"} mouth={f > tTid ? "smile" : "o"} talking={f > tTid && f < W("diem", tTid)} />
          </OfficeEnv>
        </Camera>
        <Clipboard x={1000} y={120} at={W("rapat")} every={Math.max(6, Math.round((W("lima") - W("rapat")) / 5))} items={["07.00 Rapat", "09.00 Sambutan", "11.00 Kunjungan kerja", "14.00 Terima tamu negara", "... 11 acara lagi"]} w={600} />
        {f < tTid ? <Big text="MAS RUDI (AJUDAN)" at={W("mas")} x={1500} y={150} size={60} color="#fff" rot={3} /> : null}
        <Count at={W("lima")} dur={20} to={15} fmt={(n) => `${Math.round(n)} ACARA!`} size={110} x={420} y={260} color="#F87171" />
        <Bubble at={tTid} x={120} y={330} w={620} text="Tidur siangnye jam berape?" size={56} />
        <Emo e="😅" x={1460} y={420} size={110} at={W("diem", tTid)} />
      </Shot>
      <Shot from={tTerus} to={E} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#FEF3C7,#FDE68A)" }} />
        <Big text="KEBIASAAN VS PROTOKOL" at={tTerus} y={100} size={96} color="#fff" rot={0} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 60 + i * 610, top: 190, width: 570, height: 620, borderRadius: 30, background: "#fff", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}`, opacity: appear(f, [W("sendal", tTerus), W("supra", tTerus), tKopi][i] - 4) }} />
        ))}
        {f >= W("sendal", tTerus) ? (
          <>
            <Sandal x={290} y={450} s={1.2} rot={-15} />
            <Sandal x={410} y={470} s={1.2} rot={12} />
            <div style={{ position: "absolute", left: 60, top: 680, width: 570, textAlign: "center", fontFamily: DISPLAY, fontSize: 60, color: C.ink }}>SENDAL JEPIT</div>
          </>
        ) : null}
        {f >= W("supra", tTerus) ? (
          <>
            <Motor x={955} y={600} s={1.05} color="#DC2626" />
            <div style={{ position: "absolute", left: 670, top: 680, width: 570, textAlign: "center", fontFamily: DISPLAY, fontSize: 60, color: C.ink }}>SUPRA BUTUT</div>
          </>
        ) : null}
        {f >= tKopi ? (
          <>
            <Emo e="☕" x={1565} y={430} size={200} at={tKopi} />
            <Emo e="🏃💨" x={interpolate(f, [W("kabur", tWar), W("kabur", tWar) + 20], [1600, 1900], clamp)} y={600} size={110} at={W("kabur", tWar)} />
            <div style={{ position: "absolute", left: 1280, top: 680, width: 570, textAlign: "center", fontFamily: DISPLAY, fontSize: 60, color: C.ink }}>NGOPI DI WARUNG</div>
          </>
        ) : null}
        <Stamp text="DITOLAK" at={tD0} x={345} y={430} rot={-14} size={100} />
        <Stamp text="DITOLAK" at={tD1} x={955} y={430} rot={10} size={100} />
        <Stamp text="DISTERILIN" at={tWar} x={1565} y={430} rot={-8} size={84} color="#1D4ED8" />
        <Narrator g={g} expr={f > tWar ? "ngakak" : "bete"} size={330} y={1100} x={1780} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= SUBSCRIBE ================= */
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
      <Big text={second} at={W(secondWord, tSub)} y={150} size={100} color="#fff" />
    </SceneWrap>
  );
};
export const S07: React.FC<SP> = (p) => <Subscribe {...p} first="SEBELUM PIDATO PERTAMA..." second="LANGGANAN BERITA DULUAN!" secondWord="biar" />;

/* ================= S08 TUGAS WAPRES ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tMen = W("menurut"), tJadi = W("jadi", tMen), tKalo = W("kalo", tMen), tSisa = W("sisanye", tMen);
  const chips: [string, string][] = [["💰 EKONOMI", "ekonomi"], ["📚 PENDIDIKAN", "pendidikan"], ["🗺️ DAERAH", "daerah"]];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tMen} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tMen, 1, 0, 0, 0, 1]]}>
          <OfficeEnv mode="day">
            <Person p={BAPAK_RESMI} x={760} y={1000} h={560} eyes="side" mouth="flat" armR={150} headTilt={8} sitting />
          </OfficeEnv>
        </Camera>
        <DayTag text="HARI 2" at={4} color="#2563EB" />
        <Emo e="❓" x={900} y={330} size={140} at={W("kagak")} />
        <Big text="WAPRES KERJANYE APA?" at={W("kagak")} x={1250} y={170} size={96} color="#fff" />
        {f >= W("jujur") ? <Narrator g={g} at={W("jujur")} expr="malu" /> : null}
      </Shot>
      <Shot from={tMen} to={tJadi} type="whip">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #DBEAFE, #93C5FD)" }} />
        <Book x={260} y={560} w={300} title="UUD" sub="tugas Wapres" at={tMen} />
        <OrgBox x={1100} y={210} at={W("presiden", tMen)} text="PRESIDEN" color="#1D4ED8" w={420} />
        <div style={{ position: "absolute", left: 1092, top: 280, width: 16, height: interpolate(f, [W("membantu", tMen), W("membantu", tMen) + 10], [0, 140], clamp), background: C.ink }} />
        <OrgBox x={1100} y={480} at={W("membantu", tMen)} text="WAPRES" color="#16A34A" w={420} />
        <Big text="TUGAS UTAMA: MEMBANTU" at={W("membantu", tMen)} x={1100} y={610} size={64} color={C.yellow} rot={0} />
        <InfoCard at={tKalo} x={1380} y={300} w={480} title="Presiden berhalangan tetap?" sub="Wapres gantiin sampe masa jabatan abis" color="#F59E0B" />
        {chips.map(([t, w], i) =>
          f >= W(w, tSisa) ? (
            <div key={t} style={{ position: "absolute", left: 560 + i * 420, top: 720, scale: String(pop(f, W(w, tSisa))), background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 40, padding: "10px 30px", fontFamily: DISPLAY, fontSize: 52, color: C.ink, boxShadow: `0 8px 0 ${C.ink}` }}>
              {t}
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={tJadi} to={E} type="zoom">
        <SeaBg />
        <IndoMap x={160} y={300} />
        <Mascot gStart={g} x={1700} y={900} size={380} expr="songong" acts={[["hop", W("rt", tJadi)]]} />
        <div style={{ position: "absolute", left: 120, top: 100, scale: String(pop(f, W("wakil", tJadi))), transformOrigin: "0 0", background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 20, padding: "10px 34px", fontFamily: DISPLAY, fontSize: 90, color: C.ink, boxShadow: `0 10px 0 ${C.ink}`, opacity: f >= W("wakil", tJadi) ? 1 : 0 }}>
          🏠 WAKIL KETUA RT
        </div>
        <Count at={W("dua", tJadi)} dur={40} to={280} fmt={(n) => `${Math.round(n)} JUTA WARGA`} size={130} x={960} y={780} color={C.yellow} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 PIDATO ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tBaca = W("baca"), tLepas = W("lepas", tBaca), tBB = W("bapak-bapak", tLepas), tRu = W("ruangan", tBB), tTer = W("terus", tRu), tTrend = W("trending", tTer);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tRu} type="cut">
        <Camera keys={[[0, 1, 0, 0, 0, 1], [tBaca, 1.05, 0, 0, 0, 1], [W("berhenti", tBaca), 1.45, 0, -160, 0, 1], [tRu, 1.5, 0, -170, 0, 1]]}>
          <Hall seats={3}>
            <Podium x={960} y={900} s={1.1} />
            <Person p={f > tLepas + 6 ? { ...BAPAK_RESMI, glasses: false } : BAPAK_RESMI} x={960} y={740} h={500} eyes={f > tBB ? "happy" : "open"} mouth="smile" armR={f > tLepas && f < tLepas + 25 ? 150 : 20} talking={f > tBB && f < tRu} />
          </Hall>
        </Camera>
        <DayTag text="HARI 3" at={4} color="#B91C1C" />
        <Big text="PIDATO PERTAMA" at={6} x={1350} y={180} size={100} color="#fff" />
        <Emo e="📄" x={300} y={400} size={140} at={W("teksnye")} />
        <Big text="...BERHENTI." at={W("berhenti", tBaca)} x={500} y={250} size={90} color="#fff" rot={-4} />
        <Bubble at={tBB} x={1040} y={120} w={780} text="Bapak-bapak, ibu-ibu, udah pada makan belom?" size={56} tail="left" />
      </Shot>
      <Shot from={tRu} to={tTer} type="cut">
        <Hall seats={4}>
          <Emo e="🦗" x={1500} y={700} size={90} at={tRu + 10} />
        </Hall>
        <Big text="HENING..." at={tRu} y={300} size={150} color="#fff" rot={0} />
        <Emo e="🎧❓" x={460} y={560} size={150} at={W("penerjemah", tRu)} />
        <Big text="PENERJEMAH BINGUNG" at={W("penerjemah", tRu)} x={620} y={720} size={70} color={C.yellow} rot={-3} />
      </Shot>
      <Shot from={tTer} to={E} type="flash">
        <Hall seats={4} laugh={1}>
          <Emo e="😂" x={400} y={520} size={130} at={W("ketawa", tTer)} />
          <Emo e="🤣" x={1500} y={480} size={130} at={W("ketawa", tTer) + 4} />
        </Hall>
        <Flashes at={W("ketawa", tTer)} n={10} />
        <Big text="SEMUA KETAWA!" at={W("ketawa", tTer)} y={240} size={140} color={C.yellow} />
        {f >= tTrend ? (
          <PhoneUI x={1600} y={560} h={700} bg="#fff">
            <div style={{ padding: "70px 22px", fontFamily: FONT }}>
              <div style={{ fontWeight: 900, fontSize: 30, color: "#B91C1C" }}>🔥 TRENDING</div>
              {["#1 Wapres: udah makan belom?", "#2 Penerjemah bingung", "#3 Sarung Pak Wapres"].map((t, i) => (
                <div key={t} style={{ marginTop: 22, fontWeight: 800, fontSize: 26, color: C.ink, opacity: appear(f, tTrend + i * 6) }}>{t}</div>
              ))}
            </div>
          </PhoneUI>
        ) : null}
        <Narrator g={g} expr="ngakak" x={300} at={W("ketawa", tTer)} flip />
      </Shot>
    </SceneWrap>
  );
};
