import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { Bokeh, Camera, Kinetic, Neon, SceneWrap, Stamp, InfoCard, segFrames, Vignette } from "../ep04/lib";
import { Shot, Bubble, Burst, DayTag } from "../ep04/kit";
import { Person, IYAH, JALI, LU } from "../ep04/People";
import { KID } from "../ep04/Ojol";
import { PhoneUI, Big, IndoMap } from "../ep04/World";
import { Emo } from "../ep04/Ojol";
import { SP, useW, PN, Tahu, Badge, Photo, RetroTV, BBM, TimeCart, YearBig, yearAt, Warp, Stage, Panel, Line, Guitarist, Notes2, C, DISPLAY, FONT, HAND, clamp, pop, appear } from "./kitp";

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#6D28D9" b="#8B5CF6" />
      <Bokeh n={18} color="#F5D0FE" seed="introP" opacity={0.5} />
      <Tahu g={g} x={960} y={720} size={560} expr="songong" enterAt={4} talk={false} acts={[["jump", 30]]} />
      <AbsoluteFill style={{ alignItems: "center", top: 700 }}>
        <div style={{ scale: String(pop(f, 26, 9)), fontFamily: DISPLAY, fontSize: 210, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}`, rotate: "-4deg" }}>SOK TAHU</div>
      </AbsoluteFill>
    </SceneWrap>
  );
};

/* ================= CHAPTER CARD ================= */
export const Card: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const label = seg.label ?? "";
  const sub = (seg as unknown as { sub?: string }).sub ?? "";
  const col = (seg as unknown as { color?: string }).color ?? "#FFD23F";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <Warp hue={260} speed={1.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <div style={{ scale: String(interpolate(f, [0, 90], [0.92, 1.06])) }}>
          <Neon text={label} color={col} size={190} />
        </div>
        <div style={{ marginTop: 10, scale: String(pop(f, 14, 10)), fontFamily: DISPLAY, fontSize: 96, color: col, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}`, letterSpacing: 2 }}>{sub}</div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </SceneWrap>
  );
};

const Grad: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 40%, ${a}, ${b} 80%)` }} />;

/* ================= S01 HOOK ================= */
export const S01: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tTiap = W("tiap"), tTapi = W("tapi", tTiap), tGue = W("gue", tTapi);
  const tMuka = W("muka", tTiap), tFk = W("freekitiw", tTiap);
  const groups: [string, string, number][] = [["Grup Kantor 💼", "Pak Bos: lagi free ga?", W("kantor")], ["Grup RT 07 🏘️", "Pak RT: ada nyang free?", W("rt")], ["Alumni SMA 🎓", "Reuni yuk, pada free?", W("alumni")], ["Keluarga Besar 💐", "Selamat pagi 🌸🌸", W("keluarga")]];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tTiap} type="cut">
        <Grad a="#FDE68A" b="#F59E0B" />
        <Bokeh n={16} seed="s01a" color="#fff" opacity={0.4} />
        <PhoneUI x={720} y={560} h={900} bg="#ECE5DD">
          <div style={{ background: "#075E54", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 30, padding: "50px 20px 14px" }}>Chat</div>
          {groups.map(([n, m, at], i) =>
            f >= at ? (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 16px", borderBottom: "1px solid #ccc", background: "#fff", scale: String(pop(f, at, 12)) }}>
                <div style={{ width: 70, height: 70, borderRadius: 35, background: ["#60A5FA", "#34D399", "#F472B6", "#FBBF24"][i] }} />
                <div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28 }}>{n}</div>
                  <div style={{ fontFamily: FONT, fontSize: 24, color: "#555" }}>{m}</div>
                </div>
              </div>
            ) : null,
          )}
        </PhoneUI>
        <Big text="SEMINGGU TERAKHIR..." at={2} x={1300} y={160} size={100} color="#fff" />
        <Emo e="😩" x={1180} y={560} size={140} at={W("selamat")} />
        <Badge kind="fakta" at={6} />
      </Shot>
      <Shot from={tTiap} to={tTapi} type="whip">
        <Grad a="#C4B5FD" b="#4C1D95" />
        <Bubble at={tTiap} out={tMuka - 4} x={240} y={300} w={760} text="Lagi free ga?" size={90} />
        <Photo src="b6-meme-kantor-idntimes.jpg" at={tMuka} x={760} y={480} w={700} h={460} pos="50% 0%" rot={-3} credit="x.com/cineozz via IDN Times" />
        {f >= tFk ? (
          <div style={{ position: "absolute", left: 1420, top: 480, translate: "-50% -50%", scale: String(pop(f, tFk, 8)), rotate: "6deg", fontFamily: DISPLAY, fontSize: 170, color: "#F472B6", WebkitTextStroke: `9px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 12px 0 ${C.ink}` }}>FREEKITIW!</div>
        ) : null}
        <Badge kind="fakta" at={tTiap} />
      </Shot>
      <Shot from={tTapi} to={tGue} type="zoom">
        <Grad a="#1F2937" b="#030712" />
        <Bokeh n={20} seed="s01c" color="#A7F3D0" opacity={0.3} />
        <Big text="UMURNYE 15+ TAUN" at={tTapi + 4} x={620} y={220} size={120} />
        <BBM x={560} y={640} h={620} at={tTapi + 8} rot={-6} msgs={[{ at: W("chatting", tTapi), me: true, text: "prikitiw", big: true }]} />
        <Tahu g={g} x={1350} y={900} size={460} expr="penasaran" acts={[["hop", W("chatting", tTapi)]]} />
      </Shot>
      <Shot from={tGue} to={E} type="flash">
        <Burst a="#7C3AED" b="#A855F7" speed={0.2} />
        <Bokeh n={16} seed="s01d" color="#fff" opacity={0.35} />
        <div style={{ position: "absolute", left: 80, top: 150, width: 1150 }}>
          <Kinetic text="SEJARAH PRIKITIW" at={W("sejarah", tGue)} size={170} accent={["PRIKITIW"]} accentColor="#F472B6" />
          <div style={{ marginTop: 20, textAlign: "center", fontFamily: HAND, fontSize: 64, color: "#fff", opacity: appear(f, W("dari", tGue)) }}>dari chat BBM → meme satu Indonesia</div>
        </div>
        <Big text="RAHASIANYE DI AKHIR 🤫" at={W("rahasianye", tGue)} x={660} y={760} size={90} color={C.yellow} rot={-2} />
        <Tahu g={g} x={1500} y={860} size={540} expr={f > W("rahasianye", tGue) ? "curiga" : "songong"} acts={[["hop", W("gue", tGue)]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 GIVEAWAY + NAIK MESIN WAKTU ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tSek = W("sekarang"), tMundur = W("mundur", tSek), tLima = W("lima", tMundur);
  const tTerbang = W("terbang", tSek);
  const lift = interpolate(f, [tTerbang, tTerbang + 20], [0, 1], clamp);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tSek} type="cut">
        <Grad a="#FEF3C7" b="#F59E0B" />
        <Bokeh n={20} seed="gw" color="#fff" opacity={0.5} />
        <Panel at={4} x={760} y={150} w={1080} title="🎁 GIVEAWAY!" color="#FFFBEB">
          <Line at={W("seribu")} size={90} font={DISPLAY}>1.000 LIKE</Line>
          <Line at={W("seratus")} size={110} font={DISPLAY} color="#16A34A">= Rp100.000</Line>
          <Line at={W("satu")} size={44}>buat 1 orang beruntung nyang komen</Line>
          <Line at={W("komen", W("apa"))} size={52} color="#7C3AED">💬 Komen: kata gaul jadul favorit lu</Line>
        </Panel>
        <PN g={g} expr="semangat" />
      </Shot>
      <Shot from={tSek} to={E} type="zoom">
        {f < tMundur ? (
          <>
            <Grad a="#BAE6FD" b="#0369A1" />
            <Bokeh n={14} seed="sky2" color="#fff" opacity={0.5} />
          </>
        ) : (
          <Warp hue={interpolate(f, [tMundur, tLima], [280, 40], clamp)} speed={2} />
        )}
        <TimeCart g={g} x={interpolate(f, [tSek, tSek + 15], [1300, 960], clamp)} y={760} s={1.25} lift={lift} expr={f > tTerbang ? "semangat" : "songong"} year={f >= tMundur ? yearAt(f, tMundur, Math.max(10, tLima - tMundur), 2026, 2005) : "2026"} />
        <Big text="GEROBAK TAHU BULET?!" at={W("gerobak", tSek)} x={960} y={150} size={100} color="#fff" />
        <Big text="TAPI BISA TERBANG!" at={tTerbang} x={960} y={270} size={90} color={C.yellow} rot={2} />
        <YearBig f={f} at={tMundur} dur={Math.max(10, tLima - tMundur)} from={2026} to={2005} x={960} y={200} size={200} />
        <Badge kind="khayalan" at={tSek} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S03 BAB 1: musik ================= */
export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNah = W("nah");
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={tNah} type="cut">
        <Grad a="#334155" b="#0F172A" />
        <Bokeh n={16} seed="s03" color="#FDE68A" opacity={0.3} />
        <Panel at={W("kenalin")} x={700} y={200} w={980} title="KENALAN DULU" color="#FFFBEB">
          <Line at={W("entis")} size={96} font={DISPLAY}>ENTIS SUTISNA</Line>
          <Line at={W("sule")} size={60} color="#B91C1C">a.k.a. SULE</Line>
          <Line at={W("lahir")} size={46}>🎂 lahir 1976 · Jawa Barat</Line>
        </Panel>
        <PN g={g} expr="normal" />
        <Badge kind="fakta" at={4} src="Wikipedia, Katadata" />
      </Shot>
      <Shot from={tNah} to={E} type="zoom">
        <Camera keys={[[tNah, 1.08, 0, 0, 0, 1], [E, 1, 0, 0, 0, 1]]}>
          <Stage color="#1E3A8A" />
          <Guitarist x={760} y={880} h={600} />
          <Notes2 x={820} y={420} at={W("musik", tNah)} />
        </Camera>
        <Big text="BUKAN NGELAWAK..." at={W("bukan", tNah)} x={760} y={150} size={100} color="#fff" />
        <Big text="TAPI MAEN MUSIK! 🎸" at={W("musik", tNah)} x={760} y={270} size={110} color={C.yellow} rot={2} />
        <InfoCard at={W("kuliah", tNah)} x={110} y={560} w={560} title="Kuliah seni di Bandung" sub="STSI, sekarang ISBI Bandung" color="#60A5FA" />
        <PN g={g} expr={f > W("jalurnye", tNah) ? "mikir" : "happy"} />
        <Badge kind="fakta" at={tNah} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S04 BAB 1: SOS + OVJ ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAbis = W("abis"), tSampe = W("sampe", tAbis);
  const tJuara = W("juara"), tProp = W("propertinye", tSampe), tMel = W("meledak", tSampe);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tAbis} type="cut">
        <Stage color="#7F1D1D" />
        <DayTag text="2005" at={2} color="#DC2626" />
        <Photo src="b1-sos-oni-ogi-sule.jpg" at={W("audisi")} x={700} y={470} w={760} h={570} rot={-3} caption="S.O.S — Oni, Ogi, Sule" />
        <InfoCard at={W("audisi")} x={1150} y={180} w={640} title="Audisi Pelawak TPI" sub="musim pertama, 2005" color="#F59E0B" />
        {f >= tJuara ? <Big text="JUARA! 🏆" at={tJuara} x={1450} y={520} size={170} color={C.yellow} rot={-6} /> : null}
        {f >= tJuara ? <Bokeh n={30} seed="conf" color="#FDE68A" opacity={0.8} /> : null}
        <Badge kind="fakta" at={2} />
      </Shot>
      <Shot from={tAbis} to={tSampe} type="whip">
        <Grad a="#BAE6FD" b="#1E40AF" />
        <TimeCart g={g} x={960} y={720} s={1.2} lift={0.6} sputter expr="takut" year="2006" />
        <Big text="NAEK... TURUN... 📉📈" at={W("naek", tAbis)} x={960} y={160} size={110} color="#fff" />
      </Shot>
      <Shot from={tSampe} to={E} type="zoom">
        <Grad a="#C026D3" b="#3B0764" />
        <Bokeh n={18} seed="ovj" color="#F5D0FE" opacity={0.4} />
        <DayTag text="2008" at={tSampe} color="#9333EA" />
        <Photo src="b1-ovj-reuni-2020.jpg" at={W("opera", tSampe)} x={720} y={480} w={440} h={420} pos="100% 30%" rot={2} frame="plain" credit="Trans7 · poster OVJ reuni 2020" />
        <InfoCard at={W("opera", tSampe)} x={1180} y={170} w={620} title="Opera Van Java · Trans7" sub="bareng Parto, Andre, Azis, Nunung" color="#A855F7" />
        {f >= tProp
          ? [0, 1, 2, 3].map((i) => {
              const t = f - tProp - i * 5;
              if (t < 0) return null;
              const x = interpolate(t, [0, 18], [1950, 1560 - i * 30], clamp);
              const y = 520 + i * 90 + Math.sin(t / 3) * 10;
              return <div key={i} style={{ position: "absolute", left: x, top: y, width: 120, height: 90, background: "#F8FAFC", border: `5px solid ${C.ink}`, rotate: `${t * 15}deg`, borderRadius: 8 }} />;
            })
          : null}
        <Tahu g={g} x={1560} y={940} size={360} expr={f > tProp + 18 ? "kaget" : "happy"} acts={[["recoil", tProp + 18]]} />
        <Big text="MELEDAK! 💥" at={tMel} x={1500} y={420} size={140} color="#F472B6" rot={6} />
        <Badge kind="fakta" at={tSampe} src="Katadata, Wikipedia" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 BAB 2: BBM ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNah = W("nah"), tInget = W("inget", tNah);
  const tPing = W("ping"), tKata = W("prikitiw", W("satu", tNah));
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tNah} type="cut">
        <Grad a="#1E3A5F" b="#0B1220" />
        <Bokeh n={18} seed="bbm" color="#93C5FD" opacity={0.35} />
        <BBM x={700} y={560} h={860} at={4} rot={-4} ping={tPing} msgs={[{ at: W("pin"), name: "PIN gue", text: "2B4F9C1A 😎" }, { at: tPing, text: "PING!!!", big: true }]} />
        <Big text="JAMAN BBM 📱" at={W("jaman")} x={1400} y={220} size={130} color="#fff" />
        <Big text="PING!!!" at={tPing} x={1420} y={460} size={170} color="#F43F5E" rot={-8} />
        <PN g={g} expr={f > tPing ? "ngakak" : "happy"} />
        <Badge kind="fakta" at={4} />
      </Shot>
      <Shot from={tNah} to={tInget} type="whip">
        <Grad a="#312E81" b="#0B1220" />
        <Photo src="b2-sule-telepon.jpg" at={W("suatu", tNah)} x={480} y={460} w={500} h={424} rot={-4} caption="ilustrasi" />
        <BBM x={1180} y={540} h={880} at={W("chatting", tNah)} rot={4} msgs={[
          { at: W("chatting", tNah), name: "Parto", text: "Le, lagi ngapain? 😄" },
          { at: W("spontan", tNah), me: true, name: "Sule", text: "..." },
          { at: tKata, me: true, text: "PRIKITIW!", big: true },
        ]} />
        <Badge kind="katanya" at={tNah} src="VIVA" />
      </Shot>
      <Shot from={tInget} to={E} type="zoom">
        <Grad a="#1F2937" b="#030712" />
        <Stamp text="TANGGAL PASTI: ???" at={W("tanggal", tInget)} x={760} y={430} rot={-6} size={120} color="#CA8A04" />
        <Big text="VERSI MEDIA" at={W("versi", tInget)} x={760} y={200} size={110} color="#fff" />
        <PN g={g} expr="curiga" />
        <Badge kind="katanya" at={tInget} src="VIVA" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S06 BAB 2: arti ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tLu = W("lu"), tKata = W("kata", tLu);
  const p1 = W("prikitiw", tLu), tTemen2 = W("temen", p1 + 1), p2 = W("prikitiw", tTemen2);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tLu} type="cut">
        <Grad a="#FFFBEB" b="#FCD34D" />
        <Panel at={4} x={680} y={170} w={900} title="📖 KAMUS" color="#fff">
          <Line at={4} size={60}>🔍 prikitiw</Line>
          <Line at={W("ketemu")} size={48} color="#B91C1C">❌ kata tidak ditemukan</Line>
        </Panel>
        <Big text="CIEEE~" at={W("cieee")} x={520} y={760} size={140} color="#F472B6" rot={-6} />
        <Big text="SUIT SUIT 😙" at={W("suit")} x={1050} y={800} size={120} color="#60A5FA" rot={5} />
        <PN g={g} expr="songong" />
        <Badge kind="fakta" at={4} src="CNN Indonesia, RRI" />
      </Shot>
      <Shot from={tLu} to={tKata} type="whip">
        <Grad a="#BBF7D0" b="#15803D" />
        {f < tTemen2 ? (
          <>
            <Person p={LU} x={interpolate(f, [tLu, tTemen2], [500, 700])} y={1000} h={520} mouth="smile" blush />
            <Person p={IYAH} x={interpolate(f, [tLu, tTemen2], [700, 900])} y={1000} h={500} mouth="smile" blush flip />
            <Emo e="💕" x={620} y={360} size={110} at={tLu} />
          </>
        ) : (
          <>
            <Person p={LU} x={700} y={1000} h={540} mouth="grin" armR={150} eyes="happy" />
            <Emo e="💸 BONUS" x={820} y={380} size={110} at={tTemen2} />
          </>
        )}
        <Tahu g={g} x={1450} y={900} size={460} expr="ngakak" acts={[["jump", p1], ["jump", p2]]} />
        {f >= p1 && f < tTemen2 ? <Big text="PRIKITIW!" at={p1} x={1400} y={260} size={150} color="#F472B6" /> : null}
        {f >= p2 ? <Big text="PRIKITIW!" at={p2} x={1400} y={260} size={150} color={C.yellow} rot={4} /> : null}
        <Badge kind="khayalan" at={tLu} />
      </Shot>
      <Shot from={tKata} to={E} type="zoom">
        <Burst a="#BE185D" b="#EC4899" speed={0.15} />
        <div style={{ position: "absolute", left: 100, top: 220, width: 1200 }}>
          <Kinetic text="GAK ADA ARTINYE..." at={tKata} size={120} />
          <div style={{ height: 30 }} />
          <Kinetic text="TAPI SEMUA NGERTI!" at={W("semua", tKata)} size={130} color={C.yellow} />
        </div>
        <PN g={g} expr="semangat" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S07 BAB 3: Awas Ada Sule ================= */
export const S07: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tDan = W("dan"), tBukan = W("bukan", tDan);
  const zoomP = interpolate(f, [W("liat", tDan), W("liat", tDan) + 40], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tDan} type="cut">
        <Grad a="#38BDF8" b="#0C4A6E" />
        <Bokeh n={18} seed="aas" color="#E0F2FE" opacity={0.4} />
        <DayTag text="± 2009" at={W("sekitar")} color="#0284C7" />
        <RetroTV x={720} y={560} w={980} at={4} label="GLOBAL TV">
          <Photo src="b3-awas-ada-sule.jpg" at={4} x={353} y={282} w={706} h={564} frame="none" rot={0} enter="pop" zoom={[1, 1.05]} />
        </RetroTV>
        <InfoCard at={W("awas")} x={1250} y={220} w={580} title="Awas Ada Sule" sub="sitkom Global TV · Sule jadi pembantu" color="#38BDF8" />
        <Badge kind="fakta" at={4} src="Wikipedia, IDN Times" />
      </Shot>
      <Shot from={tDan} to={E} type="cut">
        <Grad a="#38BDF8" b="#0C4A6E" />
        <div style={{ position: "absolute", inset: 0, scale: String(1 + zoomP * 0.45), transformOrigin: "640px 600px" }}>
          <RetroTV x={720} y={560} w={980} label="GLOBAL TV">
            <Photo src="b3-awas-ada-sule.jpg" at={0} x={353} y={282} w={706} h={564} frame="none" rot={0} enter="pop" zoom={[1, 1]} />
          </RetroTV>
        </div>
        <Stamp text="CIRI KHAS SULE" at={W("khas", tDan)} x={1450} y={300} rot={8} size={90} color="#DC2626" />
        <Big text="(bukan merek dagang beneran 😅)" at={tBukan} x={1300} y={880} size={60} color="#fff" rot={0} />
        <PN g={g} expr={f > tBukan ? "malu" : "semangat"} />
        <Badge kind="fakta" at={tDan} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S08 BAB 3: nyebar ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tSampe = W("sampe"), tSatu = W("satu", tSampe);
  const ppl = [
    { p: KID, x: 380, at: W("anak"), say: W("prikitiw", W("anak")), lab: "anak sekolah" },
    { p: JALI, x: 900, at: W("tukang"), say: W("prikitiw", W("tukang")), lab: "tukang parkir" },
    { p: IYAH, x: 1420, at: W("emak-emak"), say: W("prikitiw", W("emak-emak")), lab: "emak-emak arisan" },
  ];
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tSampe} type="cut">
        <Grad a="#FDE68A" b="#EA580C" />
        <Bokeh n={16} seed="s08" color="#fff" opacity={0.4} />
        {ppl.map((q, i) =>
          f >= q.at ? (
            <React.Fragment key={i}>
              <Person p={q.p} x={q.x} y={1040} h={560} mouth={f >= q.say ? "open" : "smile"} eyes={f >= q.say ? "happy" : "open"} armR={f >= q.say ? 140 : 20} style={{ scale: String(pop(f, q.at, 11)) }} />
              <Bubble at={q.say} x={q.x - 230} y={150} w={460} text="Prikitiw!" size={70} />
              <div style={{ position: "absolute", left: q.x, top: 1000, translate: "-50% 0", fontFamily: HAND, fontSize: 40, color: "#fff", textShadow: "0 3px 0 #000", opacity: appear(f, q.at) }}>{q.lab}</div>
            </React.Fragment>
          ) : null,
        )}
        <Badge kind="khayalan" at={2} />
      </Shot>
      <Shot from={tSampe} to={tSatu} type="zoom">
        <Grad a="#E5E7EB" b="#9CA3AF" />
        <Panel at={tSampe + 2} x={760} y={170} w={1000} title="Kamus Istilah Blog · FB · BBM (2012)" color="#fff">
          <Line at={tSampe + 10} size={40}>Alay — gaya norak berlebihan</Line>
          <Line at={tSampe + 18} size={40}>PING — bunyi colek di BBM</Line>
          <Line at={W("prikitiw", tSampe)} size={52} color="#BE185D">⭐ Prikitiw — dari lawakan si Sule</Line>
        </Panel>
        <PN g={g} expr="songong" />
        <Badge kind="fakta" at={tSampe} src="blog alkhoirot.net, 2012" />
      </Shot>
      <Shot from={tSatu} to={E} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#0EA5E9,#0369A1)" }} />
        <IndoMap w={1500} x={210} y={260} pins={["Sabang", "Medan", "Jakarta", "Surabaya", "Makassar", "Papua", "Merauke"]} pinAt={W("nyebar", tSatu)} />
        <Big text="1 KATA → 1 NEGARA" at={tSatu} x={960} y={150} size={130} color="#fff" rot={0} />
      </Shot>
    </SceneWrap>
  );
};
