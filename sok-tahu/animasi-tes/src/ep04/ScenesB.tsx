import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, Camera, Layer, Bokeh, Stamp, SceneWrap, segFrames } from "./lib";
import { Mascot } from "./Mascot";
import { Person, NYAK, JALI, LO, DINDA, BAPAK, PASPAM, IYAH, ADEK, LU } from "./People";
import { WallClock } from "./Props";
import { Shot, Bubble, Narrator, HouseEnv, BedroomEnv, Burst, Envelope } from "./kit";
import { IndoMap, SeaBg, PhoneUI, Notif, Car, Big, Count } from "./World";
import { Emo } from "./Ojol";
import { Remote, Kaos, OrgBox, Flashes, Gang, RumahDinas, MangoTree, Hall, TV } from "./Wapres";
import { SP, useW, Subscribe } from "./ScenesA";

const BLACK = "#15161A";

/* ================= S10 KAMPUNG ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAsp = W("diaspal"), tWar = W("warung"), tHar = W("harga"), tAda = W("ada"), tDan = W("dan", tAda);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tAda} type="cut">
        <Camera keys={[[0, 1.05, 0, 0, 0, 1], [tAda, 1.12, -60, 0, 0, 1]]}>
          <Gang mode="day" paved={interpolate(f, [tAsp, tAsp + 15], [0, 1], clamp)}>
            <Person p={IYAH} x={700} y={1070} h={520} eyes="happy" mouth="grin" armR={150} />
            {f > tWar ? [0, 1, 2].map((i) => <Person key={i} p={i % 2 ? DINDA : LO} x={1050 + i * 230} y={1080} h={430} eyes="happy" mouth="grin" armR={130} holdR={<text x={-30} y={0} fontSize={60}>📱</text>} />) : null}
          </Gang>
        </Camera>
        <Big text="GANG DIASPAL!" at={tAsp} y={140} size={110} color="#fff" />
        <Flashes at={tWar} n={8} seed="iyah" />
        <Big text="📸 SPOT FOTO" at={tWar} x={700} y={300} size={80} color={C.yellow} rot={-4} />
        <Big text="KONTRAKAN 📈" at={tHar} x={1400} y={300} size={90} color="#F87171" rot={4} />
      </Shot>
      <Shot from={tAda} to={tDan} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#E0E7FF,#A5B4FC)" }} />
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <Person p={[{ ...LO, tie: undefined, shirt: "#F59E0B", shirtShade: "#D97706", mustache: true }, DINDA, { ...LO, tie: undefined, shirt: "#8B5CF6", shirtShade: "#6D28D9", glasses: true }][i]} x={420 + i * 540} y={1040} h={520} eyes="happy" mouth="grin" armR={60} armL={60} />
            <div style={{ position: "absolute", left: 270 + i * 540, top: 330, width: 300, textAlign: "center", scale: String(pop(f, tAda + i * 6)), background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 14, fontFamily: HAND, fontSize: 40, color: C.ink, padding: "6px 0" }}>
              "SEPUPU JAUH"
            </div>
          </React.Fragment>
        ))}
        <Big text="NGAKU-NGAKU SODARA" at={tAda} y={160} size={110} color="#fff" />
        <Narrator g={g} expr="curiga" at={W("padahal", tAda)} />
      </Shot>
      <Shot from={tDan} to={E} type="zoom">
        <Camera keys={[[tDan, 1.1, 0, 0, 0, 1], [E, 1, 0, 0, 0, 1]]}>
          <Gang mode="day" paved={1}>
            <Person p={JALI} x={520} y={1070} h={560} eyes="happy" mouth="grin" armR={140} />
          </Gang>
        </Camera>
        <Kaos x={1060} y={500} s={1.05} text="GUE TETANGGANYE WAPRES" rot={-4} />
        <Count at={W("seratus", tDan)} dur={25} to={100} fmt={(n) => `LAKU ${Math.round(n)} BIJI!`} size={100} x={1500} y={820} color={C.yellow} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S11 SISI BERAT ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tTiap = W("tiap"), tMau = W("mau", tTiap), tNong = W("nongkrong", tMau), tJadi = W("jadi", tNong);
  const tSeb = W("sebelas"), tEnam = W("enam");
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={tTiap} type="cut">
        <Camera keys={[[0, 1.05, 0, 0, 0, 1], [tTiap, 1, 0, 0, 0, 1]]}>
          <HouseEnv mode={f < tEnam ? "night" : "morning"} doorOpen={0.1}>
            <Car x={f < tEnam ? interpolate(f, [tSeb - 20, tSeb + 10], [2200, 1400], clamp) : interpolate(f, [tEnam, tEnam + 30], [1400, -400], clamp)} y={1050} s={1.2} color={BLACK} flip={f < tEnam} />
          </HouseEnv>
        </Camera>
        <Big text="MAKIN JARANG DI RUMAH" at={4} y={150} size={100} color="#fff" />
        {f < tEnam ? <WallClock x={1600} y={420} r={130} hour={23} minute={0} dark /> : <WallClock x={1600} y={420} r={130} hour={6} minute={interpolate(f, [tEnam, tTiap], [0, 10], clamp)} />}
        <Big text={f < tEnam ? "PULANG 23.00" : "BERANGKAT 06.00"} at={f < tEnam ? tSeb : tEnam} x={1600} y={640} size={70} color={C.yellow} rot={0} />
      </Shot>
      <Shot from={tTiap} to={tMau} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#FCE7F3,#F9A8D4)" }} />
        <PhoneUI x={620} y={540} h={900} bg="#111">
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#FDE68A,#F97316)" }} />
          <Person p={LU} x={220} y={760} h={480} eyes="happy" mouth="grin" armR={140} />
          <div style={{ position: "absolute", left: 20, top: 70, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#fff", textShadow: "0 2px 4px #000" }}>lagi makan bakso 🍜</div>
        </PhoneUI>
        <Notif at={W("akun", tTiap)} x={1080} y={240} text="Akun gosip membagikan story lu" icon="👀" w={700} />
        <Notif at={W("akun", tTiap) + 10} x={1120} y={400} text="'ANAK WAPRES MAKAN BAKSO!!'" icon="📰" w={680} />
      </Shot>
      <Shot from={tMau} to={tJadi} type="cut">
        <Camera keys={[[tMau, 1, 0, 0, 0, 1], [tJadi, 1.1, 0, 0, 0, 1]]}>
          <Gang mode="sunset" paved={1}>
            <Person p={LU} x={interpolate(f, [tMau, tNong], [500, 900], clamp)} y={1070} h={480} eyes="side" mouth="flat" />
            {[0, 1, 2].map((i) => (
              <Person key={i} p={PASPAM} x={interpolate(f, [tMau, tNong], [500, 900], clamp) + [-300, 280, 520][i]} y={1080} h={540} mouth="flat" />
            ))}
            {f > tNong ? [0, 1, 2, 3].map((i) => <Car key={i} x={200 + i * 480} y={1040} s={1} color={["#E63946", "#3D7DD8", "#F59E0B", BLACK][i]} brake />) : null}
          </Gang>
        </Camera>
        <Big text="BELI SEBLAK? DIKAWAL." at={W("seblak", tMau)} y={150} size={100} color="#fff" />
        <Emo e="🍜" x={1500} y={380} size={140} at={W("seblak", tMau)} />
        <Big text="WARKOP IKUT MACET" at={W("warkopnye", tNong)} y={300} size={90} color="#F87171" rot={3} />
      </Shot>
      <Shot from={tJadi} to={E} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #4C1D95, #1E1B4B 80%)" }} />
        <TV x={620} y={470} w={760}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#FBCFE8,#F472B6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 80, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke fill" }}>💖 SINETRON 💖</div>
        </TV>
        <Stamp text="KAGAK SEENAK ITU" at={W("kagak", tJadi)} x={620} y={820} rot={-6} size={100} />
        <Mascot gStart={g} x={1500} y={900} size={480} expr="sedih" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S12 TWIST ================= */
export const S12: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tPak = W("pak"), tJawab = W("jawab"), tTer = W("ternyata", tJawab), tTiap = W("tiap", tTer);
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <Camera keys={[[0, 1, 0, 0, 0, 1], [tJawab, 1.15, -120, -40, 0, 1], [E, 1.3, -180, -60, 0, 1]]}>
        <Layer depth={0.1}>
          <AbsoluteFill style={{ background: "linear-gradient(#0B1026,#1E2A55)" }} />
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: (i * 397) % 1920, top: (i * 131) % 520, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i)) }} />
          ))}
        </Layer>
        <Layer depth={0.7}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#1F2937" }} />
          <RumahDinas x={1150} y={910} s={0.95} night />
        </Layer>
        <Layer depth={1}>
          <MangoTree x={250} y={1010} s={1.1} dark />
          <Person p={BAPAK} x={820} y={1050} h={480} eyes={f > tTer ? "closed" : "side"} mouth={f > tJawab ? "flat" : "sad"} sitting headTilt={-6} talking={f > tJawab + 4} blush={false} />
          <Person p={LU} x={interpolate(f, [0, tPak], [1700, 1250], clamp)} y={1070} h={480} eyes="open" mouth="sad" flip talking={f > tPak && f < tJawab} />
        </Layer>
      </Camera>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 45% 70%, rgba(255,217,138,0.15), rgba(0,0,0,0.45) 70%)" }} />
      <Big text="SENDIRIAN." at={W("sendirian")} x={500} y={200} size={90} color="#CBD5E1" rot={0} />
      <Bubble at={tPak} out={tJawab - 4} x={1150} y={150} w={460} text="Pak, capek ye?" size={58} tail="right" />
      <Bubble at={tJawab + 4} out={tTer - 2} x={300} y={130} w={820} text="Bapak kira jadi pejabat itu soal ngatur..." size={54} />
      <Bubble at={tTer} x={300} y={130} w={820} text="Ternyata soal dengerin." size={64} />
      {f >= tTiap ? Array.from({ length: 10 }).map((_, i) => <Envelope key={i} x={interpolate(f, [tTiap + i * 4, tTiap + 40 + i * 4], [1900 + i * 30, 200 + (i % 5) * 300], clamp)} y={520 + ((i * 97) % 300)} r={(i % 3) * 12 - 10} s={0.8} />) : null}
      <Big text="RATUSAN ORANG NGADU" at={W("ratusan", tTiap)} y={420} size={80} color="#FDE68A" rot={0} />
    </SceneWrap>
  );
};

/* ================= S13 CEK REALITA ================= */
export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tMim = W("mimpin"), tTapi = W("tapi", tMim);
  const around: [string, string, number, number, string][] = [
    ["PRESIDEN", "presiden", 960, 210, "#1D4ED8"],
    ["DPR", "dpr", 420, 500, "#7C3AED"],
    ["MENTERI", "menteri", 1500, 500, "#0EA5E9"],
    ["ATURAN", "aturan", 960, 780, "#64748B"],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tMim} type="cut">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #E0F2FE, #7DD3FC)" }} />
        <OrgBox x={960} y={500} at={4} text="WAPRES" color="#16A34A" w={380} />
        {around.map(([t, w, x, y, c]) => (
          <React.Fragment key={t}>
            {f >= W(w) ? <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><line x1={960} y1={500} x2={x} y2={y} stroke={C.ink} strokeWidth={10} strokeDasharray="20 14" opacity={appear(f, W(w))} /></svg> : null}
            <OrgBox x={x} y={y} at={W(w)} text={t} color={c} w={340} />
          </React.Fragment>
        ))}
        <Stamp text="GAK BISA SENDIRIAN" at={W("sendirian")} x={960} y={110} rot={-4} size={90} />
      </Shot>
      <Shot from={tMim} to={E} type="whip">
        <SeaBg />
        <div style={{ filter: "saturate(0.8)" }}>
          <IndoMap x={160} y={300} />
        </div>
        <Big text="RUMIT!" at={W("rumit", tMim)} x={560} y={200} size={150} color="#F87171" />
        <Big text="NIAT BAEK DOANG KAGAK CUKUP" at={W("kagak", tMim)} y={420} size={84} color="#fff" rot={0} />
        <Emo e="❤️" x={960} y={640} size={160} at={tTapi} />
        <Big text="TAPI TETEP KUDU ADA" at={tTapi} y={820} size={100} color={C.yellow} rot={0} />
        <Narrator g={g} expr="terharu" at={tTapi} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S14 ================= */
export const S14: React.FC<SP> = (p) => <Subscribe {...p} first="PENASARAN ENDINGNYE?" second="SUBSCRIBE DULU!" secondWord="subscribe" />;

/* ================= S15 REVEAL ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tBp = W("bapak"), tCuma = W("cuma"), tTapi = W("tapi", tCuma), tDan = W("dan", tTapi), tRumah = W("rumah", tDan);
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <Shot from={0} to={tBp} type="fade">
        <Camera keys={[[0, 1.2, 0, 0, 0, 1], [tBp, 1, 0, 0, 0, 1]]}>
          <BedroomEnv>
            <Person p={LU} x={900} y={900} h={420} eyes={f > W("kebangun") ? "wide" : "closed"} mouth="o" sitting />
          </BedroomEnv>
        </Camera>
        <Big text="JAM 5 PAGI." at={4} y={180} size={120} color="#fff" rot={0} />
        <Big text="LU KEBANGUN." at={W("kebangun")} y={330} size={90} color={C.yellow} rot={0} />
      </Shot>
      <Shot from={tBp} to={tCuma} type="cut">
        <Camera keys={[[tBp, 1, 0, 0, 0, 1], [tCuma, 1.08, 0, 0, 0, 1]]}>
          <Gang mode="morning">
            <Person p={BAPAK} x={900} y={1060} h={560} eyes="side" mouth="flat" lookX={Math.sin(f / 9) * 14} armL={30} armR={50} />
          </Gang>
        </Camera>
        <Remote x={1350} y={1010} s={0.8} rot={80} />
        <Big text="🚫 MOBIL ITEM" at={W("kagak")} x={520} y={180} size={80} color="#fff" rot={-3} />
        <Big text="🚫 PASPAMPRES" at={W("kagak", W("kagak") + 1)} x={1400} y={180} size={80} color="#fff" rot={3} />
      </Shot>
      <Shot from={tCuma} to={tTapi} type="flash">
        <Burst a="#6D28D9" b="#8B5CF6" speed={0.3} />
        <Big text="CUMA MIMPI!" at={tCuma} y={420} size={190} color={C.yellow} />
        <Mascot gStart={g} x={1600} y={950} size={420} expr="kaget" acts={[["recoil", tCuma + 2]]} />
      </Shot>
      <Shot from={tTapi} to={tDan} type="zoom">
        <Camera keys={[[tTapi, 1.2, 0, 0, 0, 1], [tDan, 1.25, 0, -20, 0, 1]]}>
          <HouseEnv mode="morning" doorOpen={0.7}>
            <Person p={BAPAK} x={760} y={1060} h={580} eyes="happy" mouth="smile" talking={f > W("udah", tTapi) - 2 && f < tDan - 6} armR={40} />
            <Person p={LU} x={1220} y={1070} h={480} eyes="open" mouth="smile" flip />
          </HouseEnv>
        </Camera>
        <Bubble at={W("udah", tTapi) - 2} x={260} y={140} w={600} text="Udah makan belom?" size={66} />
      </Shot>
      <Shot from={tDan} to={E} type="fade">
        <Camera keys={[[tDan, 1, 0, 0, 0, 1], [E, 1.06, 0, 0, 0, 1]]}>
          <HouseEnv mode="morning" doorOpen={0.7}>
            <Person p={NYAK} x={480} y={1060} h={520} eyes="happy" mouth="smile" />
            <Person p={BAPAK} x={820} y={1060} h={580} eyes="happy" mouth="grin" armR={110} />
            <Person p={LU} x={1160} y={1070} h={480} eyes="happy" mouth="grin" />
            <Person p={ADEK} x={1420} y={1070} h={400} eyes="happy" mouth="grin" armL={150} />
          </HouseEnv>
        </Camera>
        {[0, 1, 2, 3, 4].map((i) => (
          <Emo key={i} e="❤️" x={400 + i * 280} y={interpolate(f, [tRumah, tRumah + 60], [600, 380 - (i % 2) * 60], clamp)} size={70} at={tRumah + i * 4} />
        ))}
        <Big text="DARI DULU UDAH MIMPIN..." at={W("dari", tDan)} y={150} size={90} color="#fff" rot={0} />
        <Big text="RUMAH LU." at={tRumah} y={290} size={150} color={C.yellow} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S16 ENDING ================= */
export const S16: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tNeg = W("negara"), tTapi = W("tapi"), tSek = W("sekarang"), tTulis = W("tulis", tSek), tGue = W("gue", tTulis);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tSek} type="cut">
        {f < tTapi ? (
          <>
            <SeaBg />
            <IndoMap x={160} y={300} />
            <Big text="NEGARA KAGAK LANGSUNG BERUBAH..." at={tNeg} y={160} size={80} color="#fff" rot={0} />
            <Mascot gStart={g} x={1700} y={950} size={380} expr="mikir" />
          </>
        ) : (
          <>
            <Hall seats={4} laugh={0.6} />
            <Big text="TAPI SATU RUANGAN PEJABAT..." at={tTapi} y={200} size={84} color="#fff" rot={0} />
            <Big text="DITANYA 'UDAH MAKAN BELOM?'" at={W("ditanya", tTapi)} y={400} size={100} color={C.yellow} />
          </>
        )}
      </Shot>
      <Shot from={tSek} to={E} type="flash">
        <Burst a="#B91C1C" b="#EF4444" speed={0.2} />
        <Bokeh n={18} seed="end4" color="#fff" opacity={0.35} />
        <Mascot gStart={g} x={1480} y={900} size={540} expr={f > tGue ? "happy" : "penasaran"} acts={[["jump", tGue + 4]]} />
        <div style={{ position: "absolute", left: 90, top: 140, width: 1000, opacity: appear(f, tSek), fontFamily: DISPLAY, fontSize: 100, lineHeight: 1.05, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}` }}>
          KALO BAPAK LU JADI WAPRES, APA NYANG PERTAMA DIA LAKUIN?
        </div>
        {f >= tTulis ? (
          <div style={{ position: "absolute", left: 110, top: 600, width: 860, scale: String(pop(f, tTulis)), transformOrigin: "0 0", background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 26, padding: "22px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#64748B", boxShadow: `0 10px 0 ${C.ink}` }}>
            💬 Tulis komentar...
          </div>
        ) : null}
        <Stamp text="📌 DI-PIN!" at={W("pin", tTulis)} x={760} y={830} rot={-6} size={90} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#450A0A,#7F1D1D)" }} />
      <Bokeh n={20} seed="es4" color="#FCA5A5" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div>
      </AbsoluteFill>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />
      ))}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <Mascot gStart={g} x={1617} y={800} size={400} expr="happy" talk={false} enterAt={30} />
      <div style={{ position: "absolute", left: 170, top: 680, width: 1200, fontFamily: FONT, fontSize: 26, color: "rgba(255,255,255,0.8)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Cerita fiksi untuk hiburan & edukasi. Bapak, keluarga, ajudan, tetangga, dan Presiden dalam video ini tokoh karangan; tidak merujuk pejabat, partai, atau kebijakan nyata. Dasar hukum: UUD 1945 Pasal 4 ayat 2, Pasal 6A, Pasal 8 ayat 1–2; PP 59/2013 (Paspampres). Gaji/tunjangan Wapres: angka yang sering dikutip media, dibulatkan.
      </div>
    </SceneWrap>
  );
};
