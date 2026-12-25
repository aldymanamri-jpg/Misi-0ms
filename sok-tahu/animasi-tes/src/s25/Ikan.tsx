import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../ep04/frame";
import { Stamp, Grain, clamp, DISPLAY, C } from "../ep04/lib";
import { Person } from "../ep04/People";
import { Shot, Burst } from "../ep04/kit";
import { Emo } from "../ep04/Ojol";
import { VCaptions, VNarrator, VChrome, GiveFront } from "../ep04/shorts/VKit";
import { Expr } from "../ep04/Mascot";
import { makeData, chatter, Speaker, Tag, Meong, Win, Speed, Freeze, Source, ReadGrad, Rain } from "./Kit";
import { Fish, Aquarium } from "./Critters";
import { LivingRoom, Cabinet, Calendar, PetShop, Lab, PENELITI, ABANG, NoteSvg, Lever } from "./Sets25";
import raw from "../ikan/data.json";

const { K, W, D, talk, a } = makeData(raw);
export const IKAN_FRAMES = K.frames;
const T = {
  t02: a("l02"), t03: a("l03"), t04: a("l04"), t05: a("l05"), t06: a("l06"), t07: a("l07"), t08: a("l08"), t09: a("l09"), t10: a("l10"),
  tiga: W("tiga"), gue: W("gue"), itung: W("itung,"),
  ikan2: W("ikan", a("l02")),
  belas: W("belas."), sekarang: W("sekarang"), puluh: W("puluh!"),
  pamer: W("pamer."), ikanArw: W("ikan", W("pamer.")), bos: W("bos."),
  gue5: W("gue", W("lupa?")), ngupil: W("ngupil"),
  tunggu: W("tunggu."), bukannye: W("bukannye"), detik: W("detik?"),
  mitos: W("mitos."), di7: W("di", W("mitos.")), neken: W("neken"), makan: W("makan."),
  masih: W("masih"), inget8: W("inget", a("l08")),
  berbulan: W("berbulan-bulan."),
  lewat10: W("lewat", a("l10")), ikan10: W("ikan", a("l10")), die10: W("die", a("l10")), nyatet: W("nyatet."), dan: W("dan", a("l10")),
};
const NAMES: Record<string, [string, string]> = { ikan: ["🐟 SI MAS", "#FDBA74"] };

/* tank geometry: cabinet top 945, tank 560x380 -> scene x 680..1240, y 565..945 */
const TW = 560, TH = 380, TX = 960, TB = 945;
const L0 = TX - TW / 2, T0 = TB - TH; // tank-local origin in scene px
const FOCUS = (lx: number, ly: number) => ({ cx: L0 + lx, ay: T0 + ly });

const Room: React.FC<{ dirty?: number; tally?: number; children: React.ReactNode; walker?: React.ReactNode }> = ({ dirty = 0, tally = 0, children, walker }) => (
  <>
    {walker}
    <Cabinet x={TX} y={1065} w={640} h={120} />
    <Aquarium x={TX} y={TB} w={TW} h={TH} dirty={dirty} tally={tally}>{children}</Aquarium>
  </>
);
const Walker: React.FC<{ from: number; to: number; x0: number; x1: number; look?: boolean }> = ({ from, to, x0, x1, look }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [from, to], [x0, x1], clamp);
  return <Person p={ABANG} x={x} y={1065} h={760} eyes={look ? "side" : "open"} mouth="flat" bob armL={Math.sin(f / 4) * 25} armR={-Math.sin(f / 4) * 25} flip={x1 < x0} lookX={look ? 12 : 0} />;
};

/* ---------- hook ---------- */
const S1a: React.FC<{ end?: boolean }> = ({ end }) => {
  const f = useCurrentFrame();
  const st = end ? T.dan : 0;
  const en = end ? K.frames : T.gue;
  const fx = interpolate(f, [st, en], [420, 170], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const tally = end ? 3 : f >= T.tiga ? 3 : f >= T.tiga - 8 ? 2 : 1;
  const m = end ? { mouth: 0, vis: "M" as const } : talk(f, "ikan");
  return (
    <Win cx={960} z={end ? interpolate(f, [st, en - 2], [1.0, 1.12], clamp) : interpolate(f, [0, T.gue], [1.12, 1.2])} ay={1065} sy={1900} punch={end ? [] : [[T.tiga, 0.06]]} light="pagi" bg={<LivingRoom />}>
      <Room tally={tally} walker={<Walker from={st} to={en} x0={1350} x1={620} />}>
        <Fish x={fx} y={210} h={150} eyes="half" angry lookX={-8} closed="frown" {...m} />
      </Room>
    </Win>
  );
};
const S1b: React.FC = () => {
  const f = useCurrentFrame();
  const fc = FOCUS(150, 200);
  return (
    <Win cx={fc.cx} z={2.3} ay={fc.ay} sy={1250} shake={[[T.itung, 18]]} light="air" bg={<LivingRoom />}>
      <Room tally={4}>
        <Fish x={150} y={200} h={160} eyes="half" angry press fin={interpolate(f, [T.gue, T.gue + 6], [0, 70], clamp)} {...talk(f, "ikan")} />
      </Room>
    </Win>
  );
};

/* ---------- world ---------- */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tanks = [
    { x: 560, k: "mas" as const, t: "Pagi, Bos!" },
    { x: 960, k: "cupang" as const, t: "Gue paling cakep." },
    { x: 1360, k: "mas" as const, t: "Laper, cuy!" },
  ];
  return (
    <Win cx={interpolate(f, [T.t02, T.t03 - 6], [600, 1320], { ...clamp, easing: (t) => t * t * (3 - 2 * t) })} z={1.0} punch={[[T.ikan2, 0.1]]} light="air" bg={<PetShop />}>
      {tanks.map((tk, i) => {
        const at = T.t02 + 8 + i * 26;
        return (
          <React.Fragment key={i}>
            <Cabinet x={tk.x} y={1065} w={360} h={110} />
            <Aquarium x={tk.x} y={955} w={340} h={300} seed={i + 1}>
              <Fish x={170} y={160} h={120} kind={tk.k} seed={i} eyes={i === 1 ? "half" : "open"} flip={i === 2} fin={f > at ? 50 : 0} {...chatter(f, i, f > at + 2)} />
            </Aquarium>
          </React.Fragment>
        );
      })}
      {tanks.map((tk, i) => <Meong key={i} at={T.t02 + 12 + i * 26} x={tk.x} y={i % 2 ? 500 : 470} text={tk.t} size={36} rot={i % 2 ? 5 : -5} />)}
    </Win>
  );
};

const CalScreen: React.FC<{ day: number; at: number; mark?: string }> = ({ day, at, mark }) => {
  const f = useCurrentFrame();
  const flip = interpolate(f, [at, at + 6], [90, 0], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", inset: 0, transform: `perspective(800px) rotateX(${flip}deg)`, transformOrigin: "250px 520px" }}>
      <Calendar x={250} y={680} s={0.85} day={day} mark={mark} />
    </div>
  );
};
const S3a: React.FC = () => {
  const f = useCurrentFrame();
  const fc = FOCUS(330, 200);
  return (
    <>
      <Win cx={fc.cx - 60} z={1.7} ay={fc.ay} sy={1280} light="pagi" bg={<LivingRoom />}>
        <Room dirty={0.15}>
          <Fish x={330} y={200} h={160} eyes="open" fin={interpolate(f, [T.t03 + 4, T.t03 + 10], [0, 110], clamp)} closed="frown" {...talk(f, "ikan")} />
        </Room>
      </Win>
      <CalScreen day={12} at={T.t03 + 20} mark="GANTI AIR!" />
    </>
  );
};
const S3b: React.FC = () => {
  const f = useCurrentFrame();
  const fc = FOCUS(300, 200);
  return (
    <>
      <Win cx={fc.cx - 60} z={1.9} ay={fc.ay} sy={1280} punch={[[T.puluh, 0.1]]} shake={[[T.puluh, 22]]} light="none" bg={<LivingRoom />}>
        <Room dirty={interpolate(f, [T.sekarang, T.puluh], [0.3, 0.85], clamp)}>
          <Fish x={300} y={200} h={160} eyes="half" angry dirt={1} fin={80 + Math.sin(f / 2.5) * 15} {...talk(f, "ikan")} />
        </Room>
      </Win>
      <CalScreen day={20} at={T.sekarang + 6} />
      <Stamp text="TELAT 8 HARI! 🤢" at={T.puluh} x={540} y={1775} rot={-6} size={72} />
    </>
  );
};

const S4a: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><Burst a="#F0ABFC" b="#A21CAF" /></AbsoluteFill>
      <Rain at={T.pamer - 6} e="✨" n={10} />
      <Win cx={960} z={1.35} ay={900} sy={1500}>
        <Fish x={960} y={880} h={240} kind="cupang" eyes="happy" closed="smirk" fin={60 + Math.sin(f / 4) * 20} swim={0.6} {...chatter(f, 0, f > T.t04 + 6 && f < T.ikanArw)} />
      </Win>
      <Meong at={T.pamer - 4} x={540} y={820} text="Air gue diganti TIAP HARI 💅" size={40} />
    </>
  );
};
const S4b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #FDE68A, #B45309)" }} />
      <Win cx={960} z={1.35} ay={1065} sy={1900} punch={[[T.bos, 0.1]]}>
        <Cabinet x={960} y={1065} w={720} h={110} />
        <Aquarium x={960} y={955} w={660} h={420} seed={7} tint="linear-gradient(#FEF3C7, #F59E0B)">
          <Fish x={330} y={220} h={150} kind="arwana" crown eyes="half" closed="smirk" flip={Math.floor(f / 40) % 2 === 1} {...chatter(f, 1, f > T.ikanArw + 4 && f < T.bos + 8)} />
        </Aquarium>
      </Win>
      <Stamp text="PANGGIL BOS 👑" at={T.bos} x={540} y={1775} rot={-6} size={84} />
    </>
  );
};

const S5a: React.FC = () => {
  const f = useCurrentFrame();
  const fc = FOCUS(280, 200);
  return (
    <Win cx={fc.cx} z={2.3} ay={fc.ay} sy={1250} light="air" bg={<LivingRoom />}>
      <Room>
        <Fish x={280} y={200} h={160} eyes="half" closed="smirk" {...talk(f, "ikan")} />
      </Room>
    </Win>
  );
};
const S5b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ filter: "sepia(0.75) contrast(1.05)" }}>
        <Win cx={960} z={1.25} ay={1065} sy={1900} light="none" bg={<LivingRoom />}>
          <Room>
            <Fish x={300} y={200} h={140} eyes="wide" flip lookX={8} />
          </Room>
          <Person p={ABANG} x={760} y={1065} h={540} eyes="closed" mouth="smile" armR={interpolate(f, [T.gue5, T.gue5 + 10], [10, 150], clamp)} armL={10} flip={false} />
          <Emo e="👃" x={790} y={600} size={70} at={T.ngupil} />
        </Win>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 30, top: 820, fontFamily: DISPLAY, fontSize: 44, color: "#fff", background: "rgba(0,0,0,0.5)", padding: "2px 16px", borderRadius: 10 }}>⏪ KILAS BALIK</div>
      <Stamp text="TERCATET 📝" at={T.ngupil + 6} x={540} y={1775} rot={-6} size={84} />
    </>
  );
};

/* ---------- twist ---------- */
const S6b: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.max(1, 3 - Math.floor((f - T.bukannye) / 15) % 3);
  const fc = FOCUS(280, 200);
  return (
    <>
      <Win cx={fc.cx} z={2.0} ay={fc.ay} sy={1280} light="air" bg={<LivingRoom />}>
        <Room>
          <Fish x={280} y={200} h={160} eyes={f % 20 < 10 ? "side" : "open"} lookX={f % 20 < 10 ? 6 : -6} closed="flat" />
        </Room>
      </Win>
      <div style={{ position: "absolute", left: 160, top: 640, width: 400, textAlign: "center", fontFamily: DISPLAY, fontSize: 130, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", rotate: "-4deg" }}>⏱️ {n}</div>
      <Emo e="❓" x={860} y={1250} size={120} at={T.detik} />
    </>
  );
};
const S7a: React.FC = () => (
  <>
    <AbsoluteFill><Burst a="#93C5FD" b="#1D4ED8" /></AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: DISPLAY, fontSize: 170, color: "#fff", WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>3 DETIK?</div>
    <Stamp text="MITOS ❌" at={T.mitos} x={540} y={1420} rot={-10} size={130} color="#DC2626" />
  </>
);
const LabTank: React.FC<{ press: number; star?: boolean; pellets?: number }> = ({ press, star, pellets = 99999 }) => {
  const f = useCurrentFrame();
  const fx = interpolate(f, [press - 14, press], [330, 130], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <>
      <Person p={PENELITI} x={740} y={1065} h={500} eyes="open" mouth="smile" armR={40} armL={20} lookX={14} />
      <Cabinet x={1120} y={1065} w={460} h={110} />
      <Aquarium x={1120} y={955} w={420} h={320} seed={9}>
        <Lever x={60} y={300} down={interpolate(f, [press, press + 4], [0, 1], clamp)} />
        <Fish x={fx} y={190} h={110} eyes={star && f > press ? "star" : "open"} seed={3} />
        {f > pellets ? Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 230 + i * 18, top: 20 + ((f - pellets) * (3 + (i % 3))) % 260, width: 14, height: 14, borderRadius: 7, background: "#A0703C", border: "3px solid #2B1D14" }} />) : null}
      </Aquarium>
    </>
  );
};
const S7b: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={interpolate(f, [T.di7, T.neken], [1000, 1100], clamp)} z={1.15} ay={1065} sy={1900} punch={[[T.neken + 2, 0.08]]} light="biru" bg={<Lab board="" />}>
      <LabTank press={T.neken + 2} pellets={T.makan - 4} />
      <Emo e="🍽️" x={1240} y={560} size={80} at={T.makan} />
    </Win>
  );
};
const S8a: React.FC = () => {
  const f = useCurrentFrame();
  const months = ["JANUARI", "FEBRUARI", "MARET"];
  const k = Math.min(2, Math.floor((f - a("l08")) / 12));
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #FDE68A, #D97706)" }} />
      <Speed at={a("l08")} cy={1350} op={0.4} />
      <div style={{ position: "absolute", inset: 0, rotate: `${(f % 12) - 6}deg` }}>
        <Calendar x={540} y={1080} s={1.2} day={[1, 1, 1][k]} circle={false} month={months[k]} />
      </div>
      <Stamp text="3 BULAN KEMUDIAN" at={a("l08") + 30} x={540} y={1775} rot={-4} size={70} />
    </>
  );
};
const S8b: React.FC = () => (
  <Win cx={1080} z={1.35} ay={1065} sy={1900} punch={[[T.inget8, 0.1]]} light="biru" bg={<Lab board="" />}>
    <LabTank press={T.inget8} star pellets={T.inget8 + 6} />
  </Win>
);

const S9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, #A7F3D0, #047857)" }} />
      <Win cx={960} z={interpolate(f, [T.t09, T.t10], [1.6, 1.85])} ay={900} sy={1500}>
        <Fish x={960} y={880} h={240} eyes="happy" closed="smile" fin={40} />
        <div style={{ position: "absolute", left: 880, top: 640 + Math.sin(f / 6) * 8, fontSize: 120, filter: `drop-shadow(0 0 ${20 + 10 * Math.sin(f / 4)}px #FDE047)` }}>🧠</div>
      </Win>
      <Stamp text="BERBULAN-BULAN 🧠" at={T.berbulan} x={540} y={1775} rot={-5} size={74} />
    </>
  );
};

const S10a: React.FC = () => {
  const f = useCurrentFrame();
  const px = interpolate(f, [T.t10, T.ikan10], [1350, 640], clamp);
  return (
    <Win cx={960} z={1.1} ay={1065} sy={1900} light="pagi" bg={<LivingRoom />}>
      <Room walker={<Walker from={T.t10} to={T.ikan10} x0={1350} x1={640} />}>
        <Fish x={interpolate(f, [T.t10, T.ikan10], [440, 160], clamp)} y={210} h={150} eyes="side" lookX={px < 960 ? -10 : 10} flip={false} />
      </Room>
    </Win>
  );
};
const S10b: React.FC<{ note?: boolean }> = ({ note }) => {
  const f0 = useCurrentFrame(); void f0;
  const fc = FOCUS(280, 200);
  return (
    <>
      <Win cx={fc.cx} z={note ? 2.4 : 2.1} ay={fc.ay} sy={1250} punch={note ? [[T.nyatet, 0.08]] : []} light="air" bg={<LivingRoom />}>
        <Room>
          <Fish x={280} y={200} h={160} eyes="half" closed="smirk" fin={note ? 80 : 0} hold={note ? <NoteSvg /> : undefined} />
        </Room>
      </Win>
      {note ? <Stamp text="DICATET 📝" at={T.nyatet} x={540} y={1775} rot={-6} size={84} /> : null}
    </>
  );
};

/* =================== THE SHORT =================== */
export const IkanShort: React.FC = () => {
  const f = useCurrentFrame();
  const { t02, t03, t04, t05, t06, t07, t08, t09, t10 } = T;
  const expr = (fr: number): Expr => {
    if (fr < t02) return "kaget";
    if (fr < t03) return "semangat";
    if (fr < t05) return "ngakak";
    if (fr < t06) return "malu";
    if (fr < t07) return "bingung";
    if (fr < t08) return "kaget";
    if (fr < t10) return "mikir";
    if (fr < T.dan) return "curiga";
    return "takut";
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={T.gue} type="cut"><S1a /></Shot>
      <Shot from={T.gue} to={t02} type="cut"><S1b /></Shot>
      <Shot from={t02} to={t03} type="whip"><S2 /></Shot>
      <Shot from={t03} to={T.sekarang} type="zoom"><S3a /></Shot>
      <Shot from={T.sekarang} to={t04} type="cut"><S3b /></Shot>
      <Shot from={t04} to={T.ikanArw} type="whip"><S4a /></Shot>
      <Shot from={T.ikanArw} to={t05} type="whip"><S4b /></Shot>
      <Shot from={t05} to={T.gue5} type="cut"><S5a /></Shot>
      <Shot from={T.gue5} to={t06} type="fade"><S5b /></Shot>
      <Shot from={t06} to={T.bukannye} type="flash">
        <Freeze at={t06 - 1} from={t06} to={T.bukannye}><S5b /></Freeze>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
        <Stamp text="⏸ PAUSE" at={T.tunggu} x={540} y={1775} rot={-4} size={90} color="#fff" />
      </Shot>
      <Shot from={T.bukannye} to={t07} type="cut"><S6b /></Shot>
      <Shot from={t07} to={T.di7} type="cut"><S7a /></Shot>
      <Shot from={T.di7} to={t08} type="zoom"><S7b /></Shot>
      <Shot from={t08} to={T.masih} type="whip"><S8a /></Shot>
      <Shot from={T.masih} to={t09} type="cut"><S8b /></Shot>
      <Shot from={t09} to={t10} type="zoom"><S9 /></Shot>
      <Shot from={t10} to={T.ikan10} type="whip"><S10a /></Shot>
      <Shot from={T.ikan10} to={T.die10} type="cut"><S10b /></Shot>
      <Shot from={T.die10} to={T.dan} type="cut"><S10b note /></Shot>
      <Shot from={T.dan} to={K.frames + 1} type="cut"><S1a end /></Shot>
      {f >= T.di7 && f < t10 ? <Source at={T.di7 + 6} text="Live Science; Discover Wildlife (Culum Brown)" /> : null}

      <ReadGrad />
      <VNarrator d={D} x={955} y={430} size={210} expr={expr} />
      <Tag text={f >= t07 && f < t10 ? "fakta penelitian" : "cerita khayalan"} />
      <Speaker k={K} names={NAMES} top={1440} />
      <VCaptions d={D} y={1610} />
      <GiveFront />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("ikan/short.wav")} />
    </AbsoluteFill>
  );
};
