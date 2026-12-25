import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../ep04/frame";
import { Stamp, Grain, clamp } from "../ep04/lib";
import { Person } from "../ep04/People";
import { Shot, Burst } from "../ep04/kit";
import { Emo } from "../ep04/Ojol";
import { VCaptions, VNarrator, VChrome, GiveFront } from "../ep04/shorts/VKit";
import { Expr } from "../ep04/Mascot";
import { makeData, Speaker, Tag, Meong, Win, Speed, Impact, Source, ReadGrad } from "./Kit";
import { ENGKONG, JUPRI, Rope, MangoTree, AntGuard, FruitFly, MangoCut, MangoDiagram, Scroll, BarCard, Kampung } from "./Kebun";
import raw from "../rangrang/data.json";

const { K, W, D, talk, a } = makeData(raw);
export const RANGRANG_FRAMES = K.frames;
const T = {
  t02: a("l02"), t03: a("l03"), t04: a("l04"), t05: a("l05"), t06: a("l06"), t07: a("l07"), t08: a("l08"), t09: a("l09"),
  t10: a("l10"), t11: a("l11"), t12: a("l12"), t13: a("l13"), t14: a("l14"), t15: a("l15"), t16: a("l16"), t17: a("l17"),
  rafia: W("rafia"), jemuran: W("jemuran."), tapi1: W("tapi"),
  juragan: W("juragan"),
  sarang: W("sarang"), dibakar: W("dibakar."),
  malah: W("malah", a("l05")),
  tapi7: W("tapi", a("l07")), dibelah: W("dibelah..."),
  lampu: W("lampu,"), kagak9: W("kagak", a("l09")),
  ukuran: W("ukurannye"), namanye: W("namanye"),
  nusukin: W("nusukin"), netes: W("netes"), obat: W("obat", a("l11")),
  lalat12: W("lalat", a("l12")), penelitian: W("penelitian"),
  jembatan: W("jembatan."), semut13: W("semut", a("l13")), jadi13: W("jadi", a("l13")), pindah: W("pindah"),
  catetan: W("catetan", a("l14")), jeruk: W("jeruk"), tua: W("tua"),
  nyambung: W("nyambung"),
  masalah: W("masalahnye,"), inget: W("inget"),
};
const NAMES: Record<string, [string, string]> = { jupri: ["🥭 BANG JUPRI", "#FDBA74"] };

/* ---------- layout (scene px) ---------- */
const E1 = 280, E2 = 820, JT = 1500, TY = 1000, TS = 0.75;
const EX = 700, JX = 1240; // Engkong / Jupri standing spots
const NESTS: [number, number][] = [[200, 250], [430, 380]];
const ROPE1 = { x1: 370, y1: 572, x2: 730, y2: 572 };
const ROPE2 = { x1: 910, y1: 572, x2: 1410, y2: 572 };

const Fence: React.FC = () => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={950 + i * 16} y={880} width={12} height={150} rx={5} fill="#D6B370" stroke="#2B1D14" strokeWidth={4} />)}
    <rect x={940} y={920} width={130} height={14} fill="#B8914C" stroke="#2B1D14" strokeWidth={4} />
    <rect x={940} y={980} width={130} height={14} fill="#B8914C" stroke="#2B1D14" strokeWidth={4} />
  </svg>
);
const Mango: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={60 * s} height={70 * s} viewBox="-30 -40 60 70" style={{ overflow: "visible" }}>
    <ellipse cx={0} cy={0} rx={22} ry={28} fill="#FBBF24" stroke="#2B1D14" strokeWidth={5} />
    <path d="M 0 -28 q 10 -12 20 -8" stroke="#3F2A14" strokeWidth={4} fill="none" />
  </svg>
);
const Sprayer: React.FC = () => (
  <svg width={90} height={110} viewBox="0 0 90 110">
    <rect x={20} y={30} width={50} height={75} rx={14} fill="#38BDF8" stroke="#2B1D14" strokeWidth={5} />
    <rect x={35} y={10} width={20} height={22} fill="#E5E7EB" stroke="#2B1D14" strokeWidth={4} />
    <path d="M 55 18 L 84 12" stroke="#2B1D14" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

/** Engkong's two trees, Jupri's tree, fence. engAnts = ant density on Engkong trees. */
const Orchard: React.FC<{ rope1?: number; rope2?: number; ropeAnts?: number; ropeAnts2?: number; jSpray?: number; jFire?: number; jBurnt?: number; jRipe?: number; engAnts?: number; ripe?: number }> = ({ rope1 = 1, rope2 = 0, ropeAnts = 0, ropeAnts2 = 0, jSpray = 0, jFire = 0, jBurnt = 1, jRipe = 0, engAnts = 1, ripe = 0 }) => (
  <>
    <MangoTree x={E1} y={TY} s={TS} seed={1} nests={NESTS} ants={engAnts} ripe={ripe} />
    <MangoTree x={E2} y={TY} s={TS} seed={2} nests={NESTS} ants={engAnts} ripe={ripe} />
    <MangoTree x={JT} y={TY} s={TS} seed={3} nests={jBurnt > 0 || jFire > 0 ? NESTS : []} burnt={jBurnt} fire={jFire} spray={jSpray} ripe={jRipe} big={jRipe > 0.5} />
    <Fence />
    {rope1 > 0 ? <Rope {...ROPE1} sag={40} grow={rope1} ants={ropeAnts} /> : null}
    {rope2 > 0 ? <Rope {...ROPE2} sag={50} grow={rope2} ants={ropeAnts2} speed={1.6} /> : null}
  </>
);
const Eng: React.FC<{ x?: number; armR?: number; armL?: number; eyes?: "open" | "happy" | "side" | "wide"; mouth?: "smile" | "grin" | "flat"; sitting?: boolean }> = ({ x = EX, armR = 10, armL = 10, eyes = "open", mouth = "smile", sitting }) => (
  <Person p={ENGKONG} x={x} y={1065} h={470} eyes={eyes} mouth={mouth} armR={armR} armL={armL} sitting={sitting} />
);
const Jup: React.FC<{ x?: number; armR?: number; armL?: number; eyes?: "open" | "wide" | "happy" | "sleepy" | "side"; mouth?: "smile" | "grin" | "o" | "flat" | "sad" | "open"; holdR?: React.ReactNode; flip?: boolean; sitting?: boolean }> = ({ x = JX, armR = 10, armL = 10, eyes = "open", mouth = "smile", holdR, flip = true, sitting }) => {
  const f = useCurrentFrame();
  const t = talk(f, "jupri").mouth > 0;
  return <Person p={JUPRI} x={x} y={1065} h={490} eyes={eyes} mouth={t ? "open" : mouth} talking={t} armR={armR} armL={armL} holdR={holdR} flip={flip} sitting={sitting} />;
};
const sm = (t: number) => t * t * (3 - 2 * t);

/* ---------- 1. tali rafia ---------- */
const S1a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [0, T.jemuran], [480, 600], { ...clamp, easing: sm })} z={interpolate(f, [0, T.jemuran], [1.0, 1.08])} light="siang" bg={<Kampung />}>
      <Orchard rope1={interpolate(f, [6, T.rafia + 40], [0.02, 1], clamp)} rope2={0} jBurnt={0} />
      <Eng armR={140 + Math.sin(f / 4) * 10} armL={120} eyes="open" />
    </Win>
  );
};
const S1b: React.FC = () => (
  <Win cx={550} z={1.7} ay={580} sy={1050} light="siang" bg={<Kampung />}>
    <Orchard jBurnt={0} />
    <Meong at={T.tapi1} x={550} y={470} text="jemurannye mane? 🤔" size={30} rot={-4} />
    <Emo e="👕" x={420} y={620} size={70} at={T.jemuran} />
    <Emo e="❌" x={420} y={620} size={90} at={T.tapi1 + 4} />
  </Win>
);

/* ---------- 2-3. Jupri ---------- */
const S2: React.FC = () => (
  <Win cx={1000} z={1.0} light="siang" bg={<Kampung />}>
    <Orchard jBurnt={0} />
    <Eng x={840} eyes="side" />
    <Jup x={1150} armL={20} armR={70} />
    <Meong at={T.t02 + 30} x={1150} y={500} text="jemur angin? 🌬️" size={30} rot={5} />
  </Win>
);
const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={1240} z={interpolate(f, [T.t03, T.t04], [1.3, 1.42])} ay={1065} sy={1900} light="siang" bg={<Kampung />}>
        <Orchard jBurnt={0} />
        <Jup armR={interpolate(f, [T.juragan, T.juragan + 8], [10, 150], clamp)} armL={30} mouth="grin" />
        <Emo e="😎" x={1240} y={540} size={80} at={T.juragan + 6} />
      </Win>
      <Stamp text="JURAGAN SOK TAU 🥭" at={T.juragan} x={540} y={1775} rot={-5} size={72} />
    </>
  );
};

/* ---------- 4. semprot + bakar ---------- */
const S4a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={1380} z={1.05} light="siang" bg={<Kampung />}>
      <Orchard jBurnt={0} jSpray={interpolate(f, [T.t04 + 10, T.t04 + 20], [0, 1], clamp)} />
      <Jup x={1260} flip={false} armR={100} holdR={<Sprayer />} mouth="grin" />
      <Meong at={T.t04 + 14} x={1500} y={300} text="SROOT! 💦" size={34} rot={-6} />
    </Win>
  );
};
const S4b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={1500} z={1.35} ay={640} sy={1100} shake={[[T.dibakar, 18]]} light="warung" bg={<Kampung />}>
        <Orchard jFire={interpolate(f, [T.sarang + 10, T.dibakar], [0, 1], clamp) * interpolate(f, [T.dibakar + 30, T.dibakar + 45], [1, 0], clamp)} jBurnt={interpolate(f, [T.dibakar + 20, T.dibakar + 40], [0, 1], clamp)} />
        <Emo e="🐜" x={1420} y={420} size={60} at={T.sarang} />
        <Emo e="❓" x={1470} y={380} size={60} at={T.sarang + 4} />
      </Win>
      <Stamp text="DIBAKAR 🔥" at={T.dibakar} x={540} y={1775} rot={-6} size={90} />
    </>
  );
};

/* ---------- 5. pohon Engkong ---------- */
const S5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.t05, T.t06], [760, 700])} z={1.15} light="siang" bg={<Kampung />}>
      <Orchard ropeAnts={8} />
      <Eng x={640} eyes="happy" mouth="smile" sitting armL={20} armR={20} />
      <Meong at={T.malah} x={640} y={560} text="biarin aje 😌" size={30} rot={-5} />
    </Win>
  );
};

/* ---------- 6. Jupri sesumbar ---------- */
const S6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={1040} z={1.1} punch={[[T.t06 + 6, 0.06]]} light="siang" bg={<Kampung />}>
      <Orchard ropeAnts={8} />
      <Eng x={880} eyes="side" mouth="flat" />
      <Jup x={1160} armR={interpolate(f, [T.t06, T.t06 + 8], [20, 160], clamp)} armL={60} mouth="grin" />
      <Meong at={T.t06 + 12} x={1160} y={500} text="MULUS! ✨" size={36} rot={6} />
    </Win>
  );
};

/* ---------- 7-8. panen, dibelah ---------- */
const S7a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.t07, T.tapi7], [1300, 1440], { ...clamp, easing: sm })} z={1.05} light="pagi" bg={<Kampung />}>
      <Orchard jBurnt={1} jRipe={1} />
      <Jup x={1300} flip={false} armR={150} armL={150} eyes="happy" mouth="grin" />
      <Emo e="🧺" x={1600} y={980} size={110} at={T.t07 + 10} />
      <Emo e="✨" x={1560} y={460} size={80} at={T.t07 + 40} />
    </Win>
  );
};
const MangoShot: React.FC<{ rot?: number }> = ({ rot = 0 }) => {
  const f = useCurrentFrame();
  const open = rot ? 1 : interpolate(f, [T.dibelah, T.dibelah + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <>
      <AbsoluteFill>{rot ? <Burst a="#A3E635" b="#3F6212" /> : <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #FEF3C7, #F59E0B)" }} />}</AbsoluteFill>
      <MangoCut x={540} y={980} s={1.7} open={open} rot={rot} />
      {!rot ? <Emo e="🔪" x={540} y={560 + interpolate(f, [T.tapi7, T.dibelah], [-80, 120], clamp)} size={150} rot={-30} /> : null}
    </>
  );
};
const S8: React.FC = () => (
  <>
    <AbsoluteFill style={{ translate: "0 0" }}><MangoShot rot={1} /></AbsoluteFill>
    <Emo e="😱" x={860} y={560} size={170} at={T.t08} />
    <Stamp text="BELATUNG! 🐛" at={T.t08 + 4} x={540} y={1775} rot={-6} size={88} />
    <Impact at={T.t08} x={540} y={980} r={150} />
  </>
);

/* ---------- 9. begadang ---------- */
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const lamp = f >= T.lampu;
  return (
    <Win cx={1360} z={1.15} light="malam" bg={<Kampung night />}>
      <Orchard jBurnt={1} jRipe={0.6} />
      <Jup x={1260} flip={false} sitting eyes={f > T.kagak9 ? "sleepy" : "open"} mouth="flat" armR={lamp ? 90 : 10} />
      {lamp ? <div style={{ position: "absolute", left: 1330, top: 640, width: 360, height: 160, background: "linear-gradient(90deg, rgba(254,240,138,0.7), rgba(254,240,138,0))", clipPath: "polygon(0 40%, 100% 0, 100% 100%, 0 60%)" }} /> : null}
      {lamp ? <Emo e="🔦" x={1320} y={720} size={70} at={T.lampu} /> : null}
      <Emo e="💤" x={1200} y={520} size={70} at={T.kagak9 - 20} />
      <Emo e="❓" x={1480} y={460} size={80} at={T.kagak9 + 8} />
    </Win>
  );
};

/* ---------- 10. twist: lalat buah ---------- */
const S10a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={1460} z={1.25} ay={600} sy={1100} light="siang" bg={<Kampung />}>
        <Orchard jBurnt={1} jRipe={0.6} />
        <FruitFly x={interpolate(f, [T.t10 + 10, T.ukuran], [1720, 1520], clamp)} y={520} h={90} grin />
      </Win>
      <Stamp text="SIANG-SIANG ☀️" at={T.t10 + 30} x={540} y={1775} rot={-5} size={80} />
    </>
  );
};
const S10b: React.FC = () => (
  <Win cx={1530} z={2.4} ay={540} sy={1000} light="siang" bg={<Kampung />}>
    <Orchard jBurnt={1} jRipe={0.6} />
    <FruitFly x={1520} y={520} h={90} grin />
    <Meong at={T.ukuran + 10} x={1530} y={440} text="kecil banget 🔍" size={18} rot={-4} />
  </Win>
);
const S10c: React.FC = () => (
  <>
    <AbsoluteFill><Burst a="#FCA5A5" b="#7F1D1D" /></AbsoluteFill>
    <Speed at={T.namanye} cy={1000} op={0.5} />
    <FruitFly x={540} y={980} h={480} grin />
    <Stamp text="LALAT BUAH 🪰" at={T.namanye + 8} x={540} y={1775} rot={-6} size={88} />
  </>
);

/* ---------- 11. di dalem mangga ---------- */
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const stage = f >= T.netes ? 2 : f >= T.nusukin ? 1 : 0;
  const poke = f >= T.nusukin && f < T.netes ? Math.abs(Math.sin((f - T.nusukin) / 4)) : 0;
  const flyOut = interpolate(f, [T.netes - 10, T.netes + 10], [0, 1], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1E3A8A, #0B1120)" }} />
      <MangoDiagram x={480} y={980} s={1.35} stage={stage} spray={interpolate(f, [T.obat, T.obat + 12], [0, 1], clamp)} />
      {flyOut < 1 ? <div style={{ opacity: 1 - flyOut }}><FruitFly x={900 + flyOut * 200} y={820 - flyOut * 200} h={200} flip poke={poke} /></div> : null}
      {f >= T.obat ? <Emo e="🧴" x={880} y={720} size={110} at={T.obat} /> : null}
      <Stamp text="OBAT CUMA DI KULIT 🧴" at={T.obat + 20} x={540} y={1775} rot={-5} size={64} />
    </>
  );
};

/* ---------- 12. semut satpam ---------- */
const S12a: React.FC = () => {
  const f = useCurrentFrame();
  const scared = f > T.lalat12 + 24;
  const fx = scared ? interpolate(f, [T.lalat12 + 24, T.lalat12 + 50], [930, 1300], clamp) : interpolate(f, [T.t12, T.lalat12 + 20], [1200, 930], clamp);
  return (
    <Win cx={820} z={1.2} light="siang" bg={<Kampung />}>
      <Orchard ropeAnts={10} />
      <AntGuard x={760} y={1065} h={330} angry={f > T.lalat12 + 10} arm={f > T.lalat12 + 10 ? 90 + Math.sin(f / 2) * 20 : 20} />
      <FruitFly x={fx} y={560} h={110} flip={scared} scared={scared} grin={!scared} />
      <Meong at={T.lalat12 + 14} x={760} y={640} text="MINGGIR! 🚨" size={30} rot={-5} />
    </Win>
  );
};
const S12b: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #BBF7D0, #166534)" }} />
    <Emo e="🌍" x={540} y={700} size={260} at={T.penelitian} />
    <Meong at={T.penelitian + 20} x={540} y={900} text="📍 BENIN, AFRIKA" size={48} rot={-3} />
    <BarCard x={540} y={1080} at={T.penelitian + 70} />
  </>
);

/* ---------- 13. jembatan ---------- */
const S13a: React.FC = () => (
  <>
    <Win cx={550} z={1.6} ay={580} sy={1050} light="siang" bg={<Kampung />}>
      <Orchard ropeAnts={16} />
    </Win>
    <Stamp text="JEMBATAN SEMUT 🌉" at={T.jembatan} x={540} y={1775} rot={-5} size={74} />
  </>
);
const S13b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #FED7AA, #9A3412)" }} />
      <Win cx={960} z={1.5} ay={1065} sy={1500}>
        <AntGuard x={960} y={1065} h={380} cap arm={20 + Math.sin(f / 3) * 10} />
      </Win>
      <Emo e="🪽" x={760} y={760} size={130} at={T.semut13 + 10} />
      <Emo e="❌" x={760} y={760} size={170} at={T.semut13 + 20} />
    </>
  );
};
const S13c: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.jadi13, T.t14], [420, 760], { ...clamp, easing: sm })} z={1.15} light="siang" bg={<Kampung />}>
      <Orchard ropeAnts={18} />
      <Eng x={560} armR={130} eyes="happy" />
      <Emo e="🚶" x={600} y={560} size={70} at={T.pindah} />
    </Win>
  );
};

/* ---------- 14. 304 Masehi ---------- */
const S14: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #FDE68A, #92400E)" }} />
    <Scroll x={540} y={900} w={820} at={T.catetan} />
    <Emo e="🍊" x={860} y={620} size={130} at={T.jeruk} />
    <Emo e="🐜" x={240} y={1200} size={100} at={T.jeruk + 10} />
    <Stamp text="TERTUA! 📜" at={T.tua} x={540} y={1775} rot={-6} size={90} />
  </>
);

/* ---------- 15-17. ending ---------- */
const S15: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.t15, T.nyambung + 20], [820, 1160], { ...clamp, easing: sm })} z={1.0} light="pagi" bg={<Kampung />}>
      <Orchard jBurnt={1} rope2={interpolate(f, [T.nyambung - 30, T.nyambung + 20], [0.02, 1], clamp)} />
      <Eng x={900} armR={140} armL={90} eyes="happy" />
      <Emo e="🌅" x={1160} y={380} size={90} at={T.t15} />
    </Win>
  );
};
const S16: React.FC = () => (
  <Win cx={1000} z={1.0} light="siang" bg={<Kampung />}>
    <Orchard jBurnt={1} rope2={1} ropeAnts2={6} />
    <Eng x={840} eyes="happy" />
    <Jup x={1150} armR={90} holdR={<Mango s={1.4} />} eyes="open" mouth="smile" />
    <Meong at={T.t16 + 70} x={1150} y={480} text="bayar pake 🥭" size={30} rot={5} />
  </Win>
);
const S17a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={EX} z={interpolate(f, [T.t17, T.masalah], [1.35, 1.45])} ay={1065} sy={1900} light="pagi" bg={<Kampung />}>
      <Orchard jBurnt={1} rope2={1} ropeAnts2={6} />
      <Eng eyes="happy" mouth="smile" />
      <Emo e="😏" x={EX + 120} y={560} size={70} at={T.t17 + 20} />
    </Win>
  );
};
const S17b: React.FC = () => {
  const f = useCurrentFrame();
  const gx = interpolate(f, [T.masalah, K.frames], [1000, 1110], clamp);
  return (
    <>
      <Win cx={1150} z={interpolate(f, [T.masalah, K.frames], [1.15, 1.35])} punch={[[T.inget, 0.1]]} shake={[[T.inget, 14]]} light="warung" bg={<Kampung />}>
        <Orchard jBurnt={1} rope2={1} ropeAnts2={22} />
        <Jup eyes="wide" mouth="o" armL={60} armR={60} />
        <AntGuard x={gx} y={1065} h={300} angry arm={100 + Math.sin(f / 2) * 25} dy={Math.abs(Math.sin(f / 4)) * -10} />
        <Emo e="😠" x={gx} y={680} size={80} at={T.inget} />
        <Emo e="💦" x={JX + 90} y={560} size={60} at={T.inget + 6} />
      </Win>
      <Stamp text="SEMUT INGET! 🐜" at={T.inget + 4} x={540} y={1775} rot={-6} size={84} />
    </>
  );
};

/* =================== THE SHORT =================== */
export const RangrangShort: React.FC = () => {
  const f = useCurrentFrame();
  const expr = (fr: number): Expr => {
    if (fr < T.t02) return "penasaran";
    if (fr < T.t04) return "curiga";
    if (fr < T.t05) return "kaget";
    if (fr < T.t07) return "semangat";
    if (fr < T.t09) return "kaget";
    if (fr < T.t10) return "mikir";
    if (fr < T.t12) return "takut";
    if (fr < T.t15) return "semangat";
    if (fr < T.masalah) return "ngakak";
    return "curiga";
  };
  const fakta = f >= T.t10 && f < T.t15;
  const src = f >= T.t13 ? "Van Mele (2008); Huang & Yang (1987)" : f >= T.penelitian ? "Van Mele dkk. (2007), J. Econ. Entomol." : "CABI: lalat buah oriental";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={T.jemuran} type="cut"><S1a /></Shot>
      <Shot from={T.jemuran} to={T.t02} type="zoom"><S1b /></Shot>
      <Shot from={T.t02} to={T.t03} type="whip"><S2 /></Shot>
      <Shot from={T.t03} to={T.t04} type="zoom"><S3 /></Shot>
      <Shot from={T.t04} to={T.sarang} type="whip"><S4a /></Shot>
      <Shot from={T.sarang} to={T.t05} type="cut"><S4b /></Shot>
      <Shot from={T.t05} to={T.t06} type="whip"><S5 /></Shot>
      <Shot from={T.t06} to={T.t07} type="cut"><S6 /></Shot>
      <Shot from={T.t07} to={T.tapi7} type="fade"><S7a /></Shot>
      <Shot from={T.tapi7} to={T.t08} type="cut"><MangoShot /></Shot>
      <Shot from={T.t08} to={T.t09} type="flash"><S8 /></Shot>
      <Shot from={T.t09} to={T.t10} type="fade"><S9 /></Shot>
      <Shot from={T.t10} to={T.ukuran} type="flash">
        <S10a />
      </Shot>
      <Shot from={T.ukuran} to={T.namanye} type="zoom"><S10b /></Shot>
      <Shot from={T.namanye} to={T.t11} type="cut"><S10c /></Shot>
      <Shot from={T.t11} to={T.t12} type="whip"><S11 /></Shot>
      <Shot from={T.t12} to={T.penelitian} type="whip"><S12a /></Shot>
      <Shot from={T.penelitian} to={T.t13} type="cut"><S12b /></Shot>
      <Shot from={T.t13} to={T.semut13} type="whip"><S13a /></Shot>
      <Shot from={T.semut13} to={T.jadi13} type="cut"><S13b /></Shot>
      <Shot from={T.jadi13} to={T.t14} type="cut"><S13c /></Shot>
      <Shot from={T.t14} to={T.t15} type="whip"><S14 /></Shot>
      <Shot from={T.t15} to={T.t16} type="fade"><S15 /></Shot>
      <Shot from={T.t16} to={T.t17} type="cut"><S16 /></Shot>
      <Shot from={T.t17} to={T.masalah} type="zoom"><S17a /></Shot>
      <Shot from={T.masalah} to={K.frames + 1} type="flash"><S17b /></Shot>
      {fakta ? <Source at={T.t10 + 6} text={src} /> : null}
      <Impact at={T.dibakar} x={540} y={1150} r={140} />

      <ReadGrad />
      <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
      <Tag text={fakta ? "fakta penelitian" : "cerita khayalan"} />
      <Speaker k={K} names={NAMES} top={1440} />
      <VCaptions d={D} y={1610} />
      <GiveFront />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("rangrang/short.wav")} />
    </AbsoluteFill>
  );
};
