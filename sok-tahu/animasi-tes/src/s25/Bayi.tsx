import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../ep04/frame";
import { Stamp, Grain, clamp } from "../ep04/lib";
import { Person } from "../ep04/People";
import { Shot, Burst, HouseEnv } from "../ep04/kit";
import { Emo } from "../ep04/Ojol";
import { VCaptions, VNarrator, VChrome, GiveFront } from "../ep04/shorts/VKit";
import { Expr } from "../ep04/Mascot";
import { squash } from "../kucing/Cat";
import { makeData, chatter, Speaker, Tag, Meong, Win, Speed, Rain, Freeze, Source, ReadGrad, Lift } from "./Kit";
import { Baby } from "./Critters";
import { DeliveryRoom, Bassinet, Lab, Womb, DOKTER, PENELITI, EMAK, SignSvg, PhoneSvg, PitchChart } from "./Sets25";
import raw from "../bayi/data.json";

const { K, W, D, talk, a } = makeData(raw);
export const BAYI_FRAMES = K.frames;
const T = {
  t02: a("l02"), t03: a("l03"), t04: a("l04"), t05: a("l05"), t06: a("l06"), t07: a("l07"), t08: a("l08"), t09: a("l09"), t10: a("l10"),
  silau: W("silau"), bisa: W("bisa"), dikit: W("dikit?"),
  bayi2: W("bayi", a("l02")), ngomong: W("ngomong.", a("l02")),
  selamat: W("selamat"), bayinye: W("bayinye..."), protes: W("protes."),
  kagak: W("kagak", a("l04")), sinyal: W("sinyal!"),
  wifi: W("wifi."), nyang: W("nyang", a("l05")), pasaran: W("pasaran?"),
  tunggu: W("tunggu."), ternyata: W("ternyata"), lahir: W("lahir.", a("l06")),
  tangisan: W("tangisan", a("l07")), umur: W("umurnye"), lima: W("lima"),
  naik: W("naik."), jerman2: W("bayi", W("naik.")), turun: W("turun."), persis: W("persis"),
  dengerin: W("dengerin"), perut: W("perut."),
  betawi: W("betawi,"), tangisan2: W("tangisan", a("l10")), logat: W("logatnye."), dan: W("dan", a("l10")), pasti: W("pasti:"),
};
const NAMES: Record<string, [string, string]> = { bayi: ["👶 SI BAYI", "#FBCFE8"], dokter: ["🩺 PAK DOKTER", "#99F6E4"] };
const S = 1.3; // hero bassinet scale
const BF = 1070 - 175 * S; // hero baby floor
const pulse = (f: number) => Math.abs(Math.sin(f / 3));

/* ---------- hook ---------- */
const HeroBaby: React.FC<{ talking?: boolean; squint?: boolean }> = ({ talking = true, squint = true }) => {
  const f = useCurrentFrame();
  const m = talking ? talk(f, "bayi") : { mouth: 0, vis: "M" as const };
  return (
    <Bassinet x={960} y={1070} s={S} name="BY. NY. SITI">
      <Baby x={960} y={BF} h={330} eyes={squint ? "half" : "open"} brow={squint ? "angry" : "none"} armR={128 + Math.sin(f / 6) * 6} lookY={-6} closed="frown" {...m} />
    </Bassinet>
  );
};
const S1a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={interpolate(f, [0, T.bisa], [1.15, 1.22])} ay={1000} sy={1880} punch={[[T.silau, 0.06]]} light="biru" bg={<DeliveryRoom lamp={1} />}>
      <HeroBaby />
    </Win>
  );
};
const S1b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #7DD3C0, #0F766E)" }} />
      <Speed at={T.bisa} cy={1250} color="#E0FFF7" op={0.55} />
      <Win cx={960} z={2.2} ay={700} sy={1330} shake={[[T.dikit, 24]]}>
        <Baby x={960} y={BF} h={330} eyes="half" brow="angry" vein armR={interpolate(f, [T.bisa, T.bisa + 6], [120, 165], clamp)} lookY={-8} {...talk(f, "bayi")} />
      </Win>
      <Emo e="💡" x={540} y={700} size={120} at={T.bisa + 4} />
    </>
  );
};

/* ---------- world ---------- */
const NURSE_X = [380, 670, 960, 1250, 1540];
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const lines = ["Halo, Dunia!", "Dingin, Sus!", "HP gue mane?", "Ngantuk…", "Emak mane?"];
  return (
    <Win cx={interpolate(f, [T.t02, T.t03 - 6], [400, 1520], { ...clamp, easing: (t) => t * t * (3 - 2 * t) })} z={1.0} punch={[[T.bayi2, 0.1]]} light="biru" bg={<DeliveryRoom lamp={0.5} />}>
      {NURSE_X.map((x, i) => {
        const at = T.t02 + 6 + i * 22;
        const s2 = squash(f, at);
        const pop2 = interpolate(f, [at - 6, at], [80, 0], { ...clamp, easing: Easing.out(Easing.back(2)) });
        return (
          <Bassinet key={i} x={x} y={1070} s={0.95}>
            <Baby x={x} y={1070 - 175 * 0.95 + pop2} h={250} seed={i} eyes={i === 3 ? "half" : i === 1 ? "wide" : "open"} brow={i === 2 ? "up" : "none"} armR={i === 0 ? 150 + Math.sin(f / 3) * 15 : 20} armL={i === 4 ? 120 : 10} sx={s2.sx} sy={s2.sy} cap={i === 1 ? "kupluk" : "none"} capColor="#93C5FD" {...chatter(f, i, f > at + 2)} />
          </Bassinet>
        );
      })}
      {lines.map((t, i) => (
        <Meong key={i} at={T.t02 + 10 + i * 22} x={NURSE_X[i]} y={i % 2 ? 520 : 470} text={t} size={40} rot={i % 2 ? 5 : -5} />
      ))}
    </Win>
  );
};

const Doc: React.FC<{ eyes?: "wide" | "open" | "happy" | "side"; mouth?: "o" | "smile" | "grin" | "flat"; armL?: number; armR?: number; x?: number }> = ({ eyes = "wide", mouth = "smile", armL = 30, armR = 60, x = 760 }) => {
  const f = useCurrentFrame();
  const on = f >= T.t03 && f < T.t04 - 4;
  return <Person p={DOKTER} x={x} y={1065} h={500} eyes={eyes} mouth={mouth} talking={on} armL={armL} armR={armR} lookX={14} headTilt={-4} />;
};
const S3a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.t03, T.bayinye], [930, 970])} z={1.1} ay={1065} sy={1900} light="biru" bg={<DeliveryRoom lamp={0.6} />}>
      <Doc eyes={f < T.selamat + 6 ? "wide" : "happy"} mouth={f < T.selamat ? "o" : "grin"} armR={interpolate(f, [T.selamat, T.selamat + 8], [30, 100], clamp)} />
      <Bassinet x={1150} y={1070} s={1.0}>
        <Baby x={1150} y={1070 - 175} h={260} eyes="half" brow="angry" armL={100} armR={100} lookX={-10} closed="frown" />
      </Bassinet>
      <Emo e="💦" x={840} y={520} size={70} at={T.selamat + 6} />
    </Win>
  );
};
const S3b: React.FC = () => {
  const f = useCurrentFrame();
  const up = interpolate(f, [T.bayinye, T.bayinye + 8], [60, 160], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <>
      <Win cx={1100} z={1.6} ay={1000} sy={1880} shake={[[T.protes, 16]]} light="biru" bg={<DeliveryRoom lamp={0.6} />}>
        <Doc eyes="side" mouth="flat" />
        <Bassinet x={1150} y={1070} s={1.0}>
          <Baby x={1150} y={1070 - 175} h={260} eyes="half" brow="angry" armR={up} armL={40 + pulse(f) * 50} lookX={-10} hold={<SignSvg text="TOLAK|SILAU!" />} closed="frown" />
        </Bassinet>
      </Win>
      <Stamp text="PROTES! ✊" at={T.protes} x={540} y={1775} rot={-8} size={90} />
    </>
  );
};

const S4a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={interpolate(f, [T.t04, T.kagak], [1.7, 1.85])} ay={900} sy={1700} light="biru" bg={<DeliveryRoom lamp={0.4} />}>
      <Bassinet x={960} y={1070} s={S}>
        <Baby x={960} y={BF} h={330} eyes="side" brow="worry" armR={70} lookX={8} lookY={6} hold={<PhoneSvg text="🔍" />} {...talk(f, "bayi")} />
      </Bassinet>
    </Win>
  );
};
const S4b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><Burst a="#F87171" b="#B91C1C" /></AbsoluteFill>
      <Speed at={T.sinyal} cy={1300} op={0.6} />
      <Win cx={960} z={2.0} ay={760} sy={1400} shake={[[T.sinyal, 30]]} punch={[[T.sinyal, 0.08]]}>
        <Baby x={960} y={BF} h={330} eyes="wide" brow="angry" vein armR={interpolate(f, [T.kagak, T.kagak + 6], [70, 155], clamp)} hold={<PhoneSvg text="📵" bad />} armL={30} {...talk(f, "bayi")} />
      </Win>
      <Stamp text="NO SINYAL 📵" at={T.sinyal} x={540} y={1775} rot={-6} size={88} />
    </>
  );
};

const S5a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.t05, T.t05 + 14], [960, 1250], { ...clamp, easing: Easing.out(Easing.quad) })} z={1.45} ay={1065} sy={1900} punch={[[T.wifi, 0.08]]} light="biru" bg={<DeliveryRoom lamp={0.4} />}>
      <Bassinet x={960} y={1070} s={1.0}><Baby x={960} y={1070 - 175} h={260} eyes="side" lookX={10} seed={1} /></Bassinet>
      <Bassinet x={1250} y={1070} s={1.0} name="BY. NY. RINA">
        <Baby x={1250} y={1070 - 175} h={260} seed={2} eyes={f > T.wifi ? "star" : "open"} brow="up" armR={150} hold={<PhoneSvg text="📶" />} {...chatter(f, 2, f > T.t05 + 10 && f < T.nyang - 4)} />
      </Bassinet>
      <Meong at={T.wifi - 2} x={1250} y={680} text="Password wifi-nye, Sus?" size={34} rot={4} />
    </Win>
  );
};
const S5b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={interpolate(f, [T.nyang, T.nyang + 14], [1250, 1540], { ...clamp, easing: Easing.out(Easing.quad) })} z={1.45} ay={1065} sy={1900} punch={[[T.pasaran, 0.1]]} light="biru" bg={<DeliveryRoom lamp={0.4} />}>
        <Bassinet x={1250} y={1070} s={1.0}><Baby x={1250} y={1070 - 175} h={260} seed={2} eyes="side" lookX={10} /></Bassinet>
        <Bassinet x={1540} y={1070} s={1.0} name="RIZKY">
          <Baby x={1540} y={1070 - 175} h={260} seed={3} eyes={f > T.pasaran ? "cry" : "open"} brow="worry" sweat armR={90} armL={90} tears={f > T.pasaran + 4} {...chatter(f, 3, f > T.nyang + 12 && f < T.pasaran + 8)} />
        </Bassinet>
        <Meong at={T.nyang + 10} x={1540} y={680} text="Kok nama gue pasaran?" size={34} rot={-4} />
      </Win>
      <Stamp text="RIZKY KE-1.000.000" at={T.pasaran} x={540} y={1775} rot={-6} size={66} />
    </>
  );
};

/* ---------- twist ---------- */
const S6b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, #FDE68A, #F59E0B)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {[0, 1, 2, 3].map((i) => {
          const r = 200 + ((f * 9 + i * 160) % 640);
          return <circle key={i} cx={540} cy={1330} r={r} fill="none" stroke="#fff" strokeWidth={14} opacity={Math.max(0, 0.7 - r / 900)} />;
        })}
      </svg>
      <Win cx={960} z={interpolate(f, [T.ternyata, T.t07], [1.7, 1.9])} ay={820} sy={1500} shake={[[T.ternyata + 2, 18], [T.ngomong, 0]]}>
        <Baby x={960} y={BF} h={330} wail eyes="cry" armR={130 + pulse(f) * 20} armL={130 + pulse(f + 3) * 20} tears />
      </Win>
      <Meong at={T.ternyata + 2} x={500} y={600} text="OEEEEEK!" size={84} rot={-6} />
    </>
  );
};

const Peneliti: React.FC<{ x: number }> = ({ x }) => {
  const f = useCurrentFrame();
  return <Person p={PENELITI} x={x} y={1065} h={500} eyes="open" mouth="smile" armR={95 + Math.sin(f / 8) * 5} armL={20} />;
};
const S7a: React.FC = () => {
  const f = useCurrentFrame();
  const cry = f >= T.tangisan;
  return (
    <Win cx={960} z={interpolate(f, [T.t07, T.umur], [1.0, 1.08])} light="biru" bg={<Lab board="" />}>
      <Bassinet x={740} y={1070} s={0.95} flag="🇫🇷"><Baby x={740} y={1070 - 175 * 0.95} h={240} seed={4} cap="beret" wail={cry} eyes={cry ? "cry" : "open"} /></Bassinet>
      <Peneliti x={960} />
      <Bassinet x={1180} y={1070} s={0.95} flag="🇩🇪"><Baby x={1180} y={1070 - 175 * 0.95} h={240} seed={5} cap="topi" wail={cry} eyes={cry ? "cry" : "open"} /></Bassinet>
      <Emo e="🎙️" x={1050} y={640} size={90} at={T.t07 + 6} />
    </Win>
  );
};
const S7b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={960} z={1.75} ay={900} sy={1700} punch={[[T.lima, 0.08]]} light="pink" bg={<Lab board="" />}>
        <Bassinet x={960} y={1070} s={S}>
          <Baby x={960} y={BF} h={320} wrap="#BFDBFE" eyes={f % 90 < 60 ? "closed" : "half"} closed="smile" seed={6} headTilt={Math.sin(f / 20) * 4} />
        </Bassinet>
      </Win>
      <Stamp text="UMUR 3–5 HARI" at={T.lima} x={540} y={1775} rot={-6} size={84} />
    </>
  );
};

const CryBaby: React.FC<{ cap: "beret" | "topi"; flag: string }> = ({ cap, flag }) => {
  const f = useCurrentFrame();
  return (
    <Bassinet x={960} y={1070} s={S} flag={flag}>
      <Baby x={960} y={BF} h={330} cap={cap} wail eyes="cry" tears armR={120 + pulse(f) * 25} armL={120 + pulse(f + 2) * 25} seed={cap === "beret" ? 4 : 5} />
    </Bassinet>
  );
};
const S8a: React.FC = () => (
  <>
    <Win cx={960} z={1.1} ay={1065} sy={1900} light="biru" bg={<Lab board="" />}>
      <CryBaby cap="beret" flag="🇫🇷" />
    </Win>
    <PitchChart at={T.t08 + 10} x={540} y={500} dir="up" label="NADA NAIK ↗" color="#2563EB" />
  </>
);
const S8b: React.FC = () => (
  <>
    <Win cx={960} z={1.1} ay={1065} sy={1900} light="biru" bg={<Lab board="" />}>
      <CryBaby cap="topi" flag="🇩🇪" />
    </Win>
    <PitchChart at={T.jerman2 + 6} x={540} y={500} dir="down" label="NADA TURUN ↘" color="#DC2626" />
  </>
);
const S8c: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={1.0} light="pink" punch={[[T.persis, 0.06]]} bg={<HouseEnv mode="day" />}>
      <Person p={{ ...EMAK, hairColor: "#2563EB" }} x={760} y={1065} h={470} eyes="happy" mouth="open" talking armR={110} armL={20} />
      <Person p={{ ...EMAK, hair: "long", hairColor: "#C08A3E", shirt: "#DC2626", shirtShade: "#991B1B" }} x={1160} y={1065} h={470} eyes="happy" mouth="open" talking armL={110} armR={20} flip />
      <Meong at={T.persis} x={760} y={470} text="Bonjour ↗" size={40} />
      <Meong at={T.persis + 8} x={1160} y={470} text="Guten Tag ↘" size={40} />
      {f > T.persis + 14 ? <Emo e="🎵" x={960} y={600} size={80} at={T.persis + 14} /> : null}
    </Win>
  );
};

const S9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Win cx={960} z={interpolate(f, [T.t09, T.t10], [1.05, 1.35])} ay={950} sy={1750} light="pink" bg={<Womb />}>
        <Lift dy={Math.sin(f / 14) * 12}>
          <Baby x={960} y={1010} h={380} eyes="closed" closed="smile" armR={70} armL={70} headTilt={Math.sin(f / 18) * 6} seed={7} />
        </Lift>
      </Win>
      <Rain at={T.dengerin} e="🎵" n={9} />
      <Meong at={T.dengerin + 4} x={540} y={740} text="🗣️ “…ye, Nak?”" size={44} rot={-3} />
    </>
  );
};

const S10a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={interpolate(f, [T.t10, T.tangisan2], [1.1, 1.2])} ay={1065} sy={1900} light="pagi" bg={<HouseEnv mode="morning" doorOpen={0.8} />}>
      <Person p={EMAK} x={820} y={1065} h={500} eyes="happy" mouth="grin" talking={f > T.betawi} armR={100} armL={30} />
      <Bassinet x={1140} y={1070} s={1.0}>
        <Baby x={1140} y={1070 - 175} h={260} eyes="open" lookX={-10} seed={8} armR={60} />
      </Bassinet>
      <Meong at={T.betawi + 4} x={820} y={470} text="Aduh, cakep bener anak gue!" size={34} />
    </Win>
  );
};
const S10b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><Burst a="#FDBA74" b="#EA580C" /></AbsoluteFill>
      <Win cx={960} z={2.0} ay={760} sy={1400} shake={[[T.logat, 18]]}>
        <Baby x={960} y={BF} h={330} wail eyes="cry" armR={130 + pulse(f) * 20} armL={40} seed={8} />
      </Win>
      <Meong at={T.tangisan2 + 6} x={500} y={600} text="OEEEK… YE!" size={80} rot={-6} />
      <Stamp text="LOGAT DARI LAHIR 😂" at={T.logat} x={540} y={1775} rot={-6} size={62} />
    </>
  );
};
const S10c: React.FC = () => {
  const f = useCurrentFrame();
  const ez = { ...clamp, easing: (t: number) => t * t * (3 - 2 * t) };
  return (
    <Win cx={960} z={interpolate(f, [T.dan, K.frames - 2], [1.0, 1.15], ez)} ay={1000} sy={1880} light="biru" bg={<DeliveryRoom lamp={interpolate(f, [T.dan, T.pasti], [0.3, 1], clamp)} />}>
      <HeroBaby talking={false} squint={f > T.pasti - 10} />
    </Win>
  );
};

/* =================== THE SHORT =================== */
export const BayiShort: React.FC = () => {
  const f = useCurrentFrame();
  const { t02, t03, t04, t05, t06, t07, t08, t09, t10 } = T;
  const expr = (fr: number): Expr => {
    if (fr < t02) return "kaget";
    if (fr < t03) return "semangat";
    if (fr < t05) return "ngakak";
    if (fr < t06) return "songong";
    if (fr < t07) return "curiga";
    if (fr < t09) return "mikir";
    if (fr < t10) return "terharu";
    if (fr < T.dan) return "ngakak";
    return "kaget";
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={T.bisa} type="cut"><S1a /></Shot>
      <Shot from={T.bisa} to={t02} type="cut"><S1b /></Shot>
      <Shot from={t02} to={t03} type="whip"><S2 /></Shot>
      <Shot from={t03} to={T.bayinye} type="zoom"><S3a /></Shot>
      <Shot from={T.bayinye} to={t04} type="cut"><S3b /></Shot>
      <Shot from={t04} to={T.kagak} type="cut"><S4a /></Shot>
      <Shot from={T.kagak} to={t05} type="cut"><S4b /></Shot>
      <Shot from={t05} to={T.nyang} type="whip"><S5a /></Shot>
      <Shot from={T.nyang} to={t06} type="cut"><S5b /></Shot>
      <Shot from={t06} to={T.ternyata} type="flash">
        <Freeze at={t06 - 1} from={t06} to={T.ternyata}><S5b /></Freeze>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
        <Stamp text="⏸ PAUSE" at={T.tunggu} x={540} y={1775} rot={-4} size={90} color="#fff" />
      </Shot>
      <Shot from={T.ternyata} to={t07} type="cut"><S6b /></Shot>
      <Shot from={t07} to={T.umur} type="zoom"><S7a /></Shot>
      <Shot from={T.umur} to={t08} type="cut"><S7b /></Shot>
      <Shot from={t08} to={T.jerman2} type="whip"><S8a /></Shot>
      <Shot from={T.jerman2} to={T.persis} type="whip"><S8b /></Shot>
      <Shot from={T.persis} to={t09} type="cut"><S8c /></Shot>
      <Shot from={t09} to={t10} type="fade"><S9 /></Shot>
      <Shot from={t10} to={T.tangisan2} type="whip"><S10a /></Shot>
      <Shot from={T.tangisan2} to={T.dan} type="cut"><S10b /></Shot>
      <Shot from={T.dan} to={K.frames + 1} type="cut"><S10c /></Shot>
      {f >= t07 && f < t09 ? <Source at={t07 + 6} text="Mampe dkk. (2009), Current Biology" /> : null}

      <ReadGrad />
      <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
      <Tag text={f >= T.ternyata && f < t10 ? (f >= t09 ? "dugaan peneliti" : "fakta penelitian") : "cerita khayalan"} />
      <Speaker k={K} names={NAMES} top={1440} />
      <VCaptions d={D} y={1610} />
      <GiveFront />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("bayi/short.wav")} />
    </AbsoluteFill>
  );
};
