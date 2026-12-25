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
import { hopPose } from "../kucing/Cat";
import { makeData, chatter, Speaker, Tag, Meong, Win, Speed, Impact, Freeze, Source, ReadGrad } from "./Kit";
import { Roach } from "./Critters";
import { Kitchen, Lab, Prehistoric, PENELITI, ENCANG, ClipSvg, FrameSvg, CupSvg, NoteSvg, PhoneSvg } from "./Sets25";
import raw from "../kecoak/data.json";

const { K, W, D, talk, a } = makeData(raw);
export const KECOAK_FRAMES = K.frames;
const T = {
  t02: a("l02"), t03: a("l03"), t04: a("l04"), t05: a("l05"), t06: a("l06"), t07: a("l07"), t08: a("l08"), t09: a("l09"), t10: a("l10"),
  bos: W("bos."), gue: W("gue"),
  kecoak2: W("kecoak", a("l02")),
  taro: W("taro"), kite: W("kite"), baek: W("baek-baek."),
  sewa: W("sewa"), ada: W("ada", a("l04")), saudara: W("saudara"),
  dino: W("dinosaurus."), lu: W("lu", a("l05")), numpang: W("numpang!"),
  serem: W("serem"), bukan: W("bukan", a("l06")),
  seminggu: W("seminggu,"), tanpa: W("tanpa"),
  lubang: W("lubang-lubang"), bukan2: W("bukan", a("l08")), jadi8: W("jadi", a("l08")), jalan: W("jalan."),
  kenape: W("kenape?"), karena: W("karena"), haus: W("haus."), kagak9: W("kagak", a("l09")), minum: W("minum."),
  lari: W("lari"), kulkas: W("kulkas,"), inget: W("inget."), die10: W("die", a("l10")), ngeles: W("ngeles:"),
};
const NAMES: Record<string, [string, string]> = { kecoak: ["🪳 SI KECOAK", "#FDBA74"] };

/* ---------- hook ---------- */
const Bang: React.FC<{ x?: number; arm?: number; eyes?: "wide" | "open" | "side" | "happy"; mouth?: "o" | "flat" | "smile" | "grin"; sandal?: boolean }> = ({ x = 700, arm = 160, eyes = "wide", mouth = "o", sandal = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Person p={ENCANG} x={x} y={1065} h={520} eyes={eyes} mouth={mouth} armR={arm + Math.sin(f / 3) * (sandal ? 3 : 0)} armL={20} lookX={12} />
      {sandal ? <Emo e="🩴" x={x + 70} y={560 - (arm - 160) * 2} size={110} rot={-30} /> : null}
    </>
  );
};
const Hero: React.FC<{ talking?: boolean; eyes?: "wide" | "open" | "half" }> = ({ talking = true, eyes = "wide" }) => {
  const f = useCurrentFrame();
  return <Roach x={1020} y={1065} h={420} eyes={eyes} armL={150} armR={150} sweat lookX={-10} closed="smirk" {...(talking ? talk(f, "kecoak") : { mouth: 0, vis: "M" as const })} />;
};
const S1a: React.FC<{ end?: boolean }> = ({ end }) => {
  const f = useCurrentFrame();
  const on = end ? T.ngeles + 4 : 0;
  const dark = interpolate(f, [on, on + 3], [1, 0], clamp);
  return (
    <Win cx={900} z={end ? interpolate(f, [T.ngeles, K.frames - 2], [1.0, 1.12], clamp) : interpolate(f, [0, T.gue], [1.12, 1.2])} punch={end ? [] : [[T.bos, 0.06]]} light={dark > 0.5 ? "malam" : "siang"} bg={<Kitchen dark={dark} />}>
      <Bang />
      <Hero talking={!end} />
      {!end ? <Emo e="❗" x={1020} y={640} size={90} at={2} /> : null}
    </Win>
  );
};
const S1b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, #FDBA74, #9A3412)" }} />
      <Speed at={T.gue} cy={1300} color="#FFE7CC" op={0.55} />
      <Win cx={1020} z={2.1} ay={855} sy={1150}>
        <Roach x={1020} y={1065} h={330} eyes="half" armL={30} armR={110 + Math.sin(f / 3) * 20} closed="smirk" sweat lean={-4} {...talk(f, "kecoak")} />
      </Win>
    </>
  );
};

/* ---------- world ---------- */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const R = [
    { x: 420, hold: <PhoneSvg text="🤳" />, armR: 120, t: "Selfie dulu!" },
    { x: 740, hold: <CupSvg />, armR: 80, t: "Kopi item, Bang." },
    { x: 1060, hold: undefined, armR: 150, t: "Woi, minggir!" },
    { x: 1380, hold: <NoteSvg />, armR: 70, t: "Catet utang lu." },
  ];
  return (
    <Win cx={interpolate(f, [T.t02, T.t03 - 6], [460, 1360], { ...clamp, easing: (t) => t * t * (3 - 2 * t) })} z={1.0} punch={[[T.kecoak2, 0.1]]} light="siang" bg={<Kitchen />}>
      {R.map((r, i) => {
        const at = T.t02 + 6 + i * 22;
        const hp = hopPose(f, at, 9, 60);
        return <Roach key={i} x={r.x} y={1065} h={400} seed={i + 1} eyes={i === 2 ? "half" : "open"} angry={i === 2} armR={r.armR} hold={r.hold} flip={i % 2 === 1} dy={hp.dy} sx={hp.sx} sy={hp.sy} {...chatter(f, i, f > at + 3)} />;
      })}
      {R.map((r, i) => <Meong key={i} at={T.t02 + 10 + i * 22} x={r.x} y={i % 2 ? 520 : 470} text={r.t} size={38} rot={i % 2 ? 5 : -5} />)}
    </Win>
  );
};

const S3a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={880} z={interpolate(f, [T.t03, T.kite], [1.1, 1.18])} punch={[[T.taro, 0.06]]} light="siang" bg={<Kitchen />}>
      <Bang arm={interpolate(f, [T.taro, T.taro + 10], [160, 170], clamp)} />
      <Roach x={1020} y={1065} h={420} eyes="open" armL={95} armR={95} lookX={-10} closed="smile" sweat {...talk(f, "kecoak")} />
    </Win>
  );
};
const S3b: React.FC = () => {
  const f = useCurrentFrame();
  const lower = interpolate(f, [T.kite, T.kite + 16], [160, 40], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <Win cx={900} z={1.25} ay={1065} sy={1900} light="warung" bg={<Kitchen />}>
      <Bang arm={lower} sandal={lower > 120} eyes={f > T.baek ? "side" : "wide"} mouth="flat" />
      <Roach x={1030} y={1065} h={420} eyes="happy" armL={30} armR={interpolate(f, [T.kite, T.kite + 8], [20, 85], clamp)} hold={<CupSvg />} closed="smile" {...talk(f, "kecoak")} />
      <Meong at={T.baek} x={1030} y={530} text="Ngopi dulu, Bos? ☕" size={36} />
    </Win>
  );
};

const S4a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={960} z={interpolate(f, [T.t04, T.ada], [1.4, 1.5])} ay={1065} sy={1900} punch={[[T.sewa, 0.08]]} light="siang" bg={<Kitchen />}>
        <Roach x={960} y={1065} h={340} peci eyes="half" armR={interpolate(f, [T.t04, T.t04 + 8], [20, 100], clamp)} hold={<ClipSvg title="SEWA DAPUR" />} armL={30} seed={5} closed="smirk" {...chatter(f, 0, f > T.t04 + 4)} />
      </Win>
      <Stamp text="Rp0 / BULAN 🤝" at={T.sewa + 4} x={540} y={1775} rot={-6} size={76} />
    </>
  );
};
const S4b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={860} z={1.25} ay={1065} sy={1900} punch={[[T.saudara, 0.08]]} light="siang" bg={<Kitchen />}>
      <Bang sandal={false} arm={20} eyes="wide" mouth="o" x={760} />
      <Roach x={960} y={1065} h={340} seed={6} eyes="heart" armL={130} armR={110} hold={<FrameSvg />} flip lean={-10} {...chatter(f, 1, f > T.ada + 6)} />
      <Meong at={T.ada + 6} x={980} y={540} text="Om! Ini aye, ponakan!" size={36} />
    </Win>
  );
};

const S5a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={980} z={1.1} light="pagi" bg={<Prehistoric dino={interpolate(f, [T.t05 + 10, T.lu], [0, 1], clamp)} />} bgBlur={2}>
      <Roach x={1000} y={1065} h={420} seed={7} eyes="happy" armR={interpolate(f, [T.t05, T.t05 + 8], [20, 120], clamp)} armL={20} {...talk(f, "kecoak")} />
      <Emo e="🦖" x={1180} y={700} size={110} at={T.dino} />
    </Win>
  );
};
const S5b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><Burst a="#F87171" b="#991B1B" /></AbsoluteFill>
      <Speed at={T.lu} cy={1300} op={0.6} />
      <Win cx={1000} z={2.0} ay={855} sy={1150} shake={[[T.numpang, 28]]} punch={[[T.numpang, 0.08]]}>
        <Roach x={1000} y={1065} h={330} eyes="half" angry armR={interpolate(f, [T.lu, T.lu + 5], [40, 95], clamp)} armL={20} lean={6} {...talk(f, "kecoak")} />
      </Win>
      <Stamp text="LU NYANG NUMPANG!" at={T.numpang} x={540} y={1775} rot={-6} size={74} />
    </>
  );
};

/* ---------- twist ---------- */
const S6b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={interpolate(f, [T.bukan, T.t07], [1.2, 1.35])} ay={1065} sy={1900} light="malam" bg={<Kitchen dark={1} />}>
      <Roach x={960} y={1065} h={420} eyes="wide" armL={10} armR={10} opacity={0.95} antWave={2} />
      <Emo e="⚡" x={760} y={560} size={110} at={T.bukan + 4} />
    </Win>
  );
};

const S7a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={960} z={interpolate(f, [T.t07, T.tanpa], [1.05, 1.12])} light="biru" bg={<Lab board="" />}>
        <Person p={PENELITI} x={790} y={1065} h={500} eyes="open" mouth="smile" armR={95} armL={20} lookX={10} />
        <Roach x={1100} y={1065} h={400} eyes="open" seed={8} />
        <Emo e="🔍" x={920} y={720} size={110} at={T.t07 + 6} />
      </Win>
      <Stamp text="± 7 HARI 📅" at={T.seminggu} x={540} y={1775} rot={-6} size={84} />
    </>
  );
};
const Headless: React.FC<{ x: number; walk?: number; spir?: number }> = ({ x, walk = 1, spir = 0 }) => <Roach x={x} y={1065} h={330} headless walk={walk} spiracles={spir} armL={40} armR={40} seed={9} />;
const S7b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, #C4B5FD, #4C1D95)" }} />
      <Win cx={960} z={1.5} ay={1065} sy={1900} shake={[[T.tanpa + 4, 16]]}>
        <Headless x={interpolate(f, [T.tanpa, T.t08], [900, 1020])} />
      </Win>
      <Emo e="😱" x={240} y={760} size={140} at={T.tanpa + 4} />
    </>
  );
};

const S8a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #1E3A8A, #0B1120)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.25 }}>
        {Array.from({ length: 20 }).map((_, i) => <path key={i} d={`M ${i * 60} 0 L ${i * 60} 1920 M 0 ${i * 100} L 1080 ${i * 100}`} stroke="#93C5FD" strokeWidth={2} />)}
      </svg>
      <Win cx={960} z={1.4} ay={1065} sy={1900}>
        <Roach x={960} y={1065} h={330} eyes="open" spiracles={interpolate(f, [T.lubang, T.lubang + 10], [0, 1], clamp)} armL={20} armR={20} seed={10} />
      </Win>
      {[0, 1, 2].map((i) => <Emo key={i} e="💨" x={i % 2 ? 860 : 220} y={1250 + i * 120} size={80} at={T.lubang + 6 + i * 5} rot={i % 2 ? 180 : 0} />)}
      <Meong at={T.lubang + 8} x={540} y={1760} text="lubang napas (spirakel)" size={36} rot={0} />
    </>
  );
};
const S8b: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #1E3A8A, #0B1120)" }} />
    <Win cx={960} z={2.2} ay={855} sy={1350}>
      <Roach x={960} y={1065} h={330} eyes="side" closed="flat" spiracles={1} seed={10} />
    </Win>
    <Emo e="👃" x={250} y={820} size={150} at={T.bukan2} />
    <Emo e="❌" x={250} y={820} size={190} at={T.bukan2 + 6} />
  </>
);
const S8c: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [T.jadi8, T.t09], [760, 1260]);
  return (
    <Win cx={x} z={1.3} ay={1065} sy={1900} light="siang" bg={<Kitchen />}>
      <Headless x={x} walk={1.4} spir={0.6} />
      <Emo e="🚶" x={x + 150} y={720} size={90} at={T.jalan} />
    </Win>
  );
};

const S9a: React.FC = () => (
  <Win cx={1260} z={1.6} ay={1065} sy={1900} light="siang" bg={<Kitchen />}>
    <Headless x={1260} walk={0} />
    <Emo e="❓" x={1260} y={660} size={120} at={T.kenape - 4} />
  </Win>
);
const S9b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><Burst a="#FCD34D" b="#D97706" /></AbsoluteFill>
      <Win cx={960} z={1.4} ay={1065} sy={1900} punch={[[T.haus, 0.08]]}>
        <Roach x={880} y={1065} h={330} headless armR={interpolate(f, [T.karena, T.karena + 10], [20, 80], clamp)} armL={20} seed={9} />
        <div style={{ position: "absolute", left: 1040, top: 860 + Math.sin(f / 5) * 4, fontSize: 150 }}>🥛</div>
      </Win>
      <Stamp text="MATI KARENA HAUS 💧" at={T.haus} x={540} y={1775} rot={-6} size={70} />
    </>
  );
};
const S9c: React.FC = () => (
  <>
    <AbsoluteFill><Burst a="#FCD34D" b="#D97706" /></AbsoluteFill>
    <Win cx={900} z={2.0} ay={903} sy={1500}>
      <Roach x={880} y={1065} h={330} headless armR={80} armL={20} seed={9} />
    </Win>
    <Emo e="👄" x={820} y={820} size={140} at={T.kagak9} />
    <Emo e="🚫" x={820} y={820} size={180} at={T.kagak9 + 5} />
  </>
);

const FridgeBottom: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 600, top: 300, width: 720, height: 680, background: "linear-gradient(90deg, #CBD5E1, #F1F5F9 40%, #CBD5E1)", border: "8px solid #2B1D14", borderRadius: "30px 30px 0 0" }} />
    <div style={{ position: "absolute", left: 600, top: 970, width: 720, height: 110, background: "#05060A" }} />
  </>
);
const S10a: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [T.t10 + 10, T.inget], [760, 1420], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <>
      <Win cx={Math.min(1380, x)} z={1.2} ay={1065} sy={1900} light="siang" bg={<Kitchen />}>
        <Roach x={x} y={1065} h={380} walk={3} lean={14} eyes="wide" armL={60} armR={60} flip seed={11} />
      </Win>
      <Speed at={T.lari} out={T.inget} cy={1400} op={0.45} />
    </>
  );
};
const S10b: React.FC<{ note?: boolean }> = ({ note }) => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={note ? 2.2 : 1.5} ay={1020} sy={note ? 1500 : 1700} light="malam" bgBlur={0} bg={<AbsoluteFill style={{ background: "#1F2937" }} />}>
      <FridgeBottom />
      {note ? (
        <Roach x={960} y={1075} h={150} eyes="half" armR={70} hold={<NoteSvg />} closed="smirk" seed={11} antWave={0.5} />
      ) : (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {[0, 1].map((i) => <circle key={i} cx={940 + i * 44} cy={1020} r={(f % 80) < 4 ? 3 : 18} fill="#FDE047" />)}
        </svg>
      )}
      {note ? <div style={{ position: "absolute", left: 600, top: 960, width: 720, height: 120, background: "radial-gradient(ellipse at 50% 80%, rgba(255,240,180,0.35), rgba(0,0,0,0) 70%)" }} /> : null}
    </Win>
  );
};

/* =================== THE SHORT =================== */
export const KecoakShort: React.FC = () => {
  const f = useCurrentFrame();
  const { t02, t03, t04, t05, t06, t07, t08, t09, t10 } = T;
  const expr = (fr: number): Expr => {
    if (fr < t02) return "kaget";
    if (fr < t03) return "semangat";
    if (fr < t05) return "ngakak";
    if (fr < t06) return "bete";
    if (fr < t07) return "takut";
    if (fr < t08) return "kaget";
    if (fr < t09) return "mikir";
    if (fr < t10) return "sedih";
    if (fr < T.ngeles) return "curiga";
    return "kaget";
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={T.gue} type="cut"><S1a /></Shot>
      <Shot from={T.gue} to={t02} type="cut"><S1b /></Shot>
      <Shot from={t02} to={t03} type="whip"><S2 /></Shot>
      <Shot from={t03} to={T.kite} type="zoom"><S3a /></Shot>
      <Shot from={T.kite} to={t04} type="cut"><S3b /></Shot>
      <Shot from={t04} to={T.ada} type="whip"><S4a /></Shot>
      <Shot from={T.ada} to={t05} type="cut"><S4b /></Shot>
      <Shot from={t05} to={T.lu} type="whip"><S5a /></Shot>
      <Shot from={T.lu} to={t06} type="cut"><S5b /></Shot>
      <Shot from={t06} to={T.bukan} type="flash">
        <Freeze at={t06 - 1} from={t06} to={T.bukan}><S5b /></Freeze>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
        <Stamp text="⏸ PAUSE" at={a("l06") + 4} x={540} y={1775} rot={-4} size={90} color="#fff" />
      </Shot>
      <Shot from={T.bukan} to={t07} type="cut"><S6b /></Shot>
      <Shot from={t07} to={T.tanpa} type="zoom"><S7a /></Shot>
      <Shot from={T.tanpa} to={t08} type="cut"><S7b /></Shot>
      <Shot from={t08} to={T.bukan2} type="whip"><S8a /></Shot>
      <Shot from={T.bukan2} to={T.jadi8} type="cut"><S8b /></Shot>
      <Shot from={T.jadi8} to={t09} type="cut"><S8c /></Shot>
      <Shot from={t09} to={T.karena} type="cut"><S9a /></Shot>
      <Shot from={T.karena} to={T.kagak9} type="cut"><S9b /></Shot>
      <Shot from={T.kagak9} to={t10} type="cut"><S9c /></Shot>
      <Shot from={t10} to={T.inget} type="whip"><S10a /></Shot>
      <Shot from={T.inget} to={T.die10} type="cut"><S10b /></Shot>
      <Shot from={T.die10} to={T.ngeles} type="cut"><S10b note /></Shot>
      <Shot from={T.ngeles} to={K.frames + 1} type="flash"><S1a end /></Shot>
      {f >= t07 && f < t10 ? <Source at={t07 + 6} text="Scientific American; Discover Wildlife" /> : null}
      <Impact at={T.numpang} x={540} y={1150} r={140} />

      <ReadGrad />
      <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
      <Tag text={f >= t07 && f < t10 ? "fakta penelitian" : "cerita khayalan"} />
      <Speaker k={K} names={NAMES} top={1440} />
      <VCaptions d={D} y={1610} />
      <GiveFront />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("kecoak/short.wav")} />
    </AbsoluteFill>
  );
};
