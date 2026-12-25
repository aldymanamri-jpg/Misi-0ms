import React from "react";
import { AbsoluteFill, interpolate, staticFile, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../ep04/frame";
import { Grain, clamp, Stamp, pop, FONT, DISPLAY } from "../ep04/lib";
import { Person } from "../ep04/People";
import { Shot } from "../ep04/kit";
import { VCaptions, VNarrator, VChrome } from "../ep04/shorts/VKit";
import { Mascot, Expr } from "../ep04/Mascot";
import { makeData, Speaker, Win, Speed, ReadGrad } from "./Kit";
import { Kampung } from "./Kebun";
import { EMAK } from "./Sets25";
import { ODIN, BOS, PEGAWAI, WARGA, Notes, Poof, Flash, KitiwWord, Chat, Virus, NewsRoom, Space, Office, Table, Jalan, OjekK, MonasK, Planet, AlienGeneral, UFO, Kardus } from "./Invasi";
import raw from "../freekitiw/data.json";

const { K, W, D, talk, a } = makeData(raw);
export const FREEKITIW_FRAMES = K.frames;
const KT = ((raw as unknown as { kitiw: number[] }).kitiw ?? []).map((t) => Math.round(t * 30));
const [k1, k2, k3, k4, k5] = KT;
const T = {
  t02: a("l02"), t03: a("l03"), t04: a("l04"), t05: a("l05"), t06: a("l06"), t07: a("l07"), t08: a("l08"), t09: a("l09"), t10: a("l10"), t11: a("l11"), t12: a("l12"), t13: a("l13"), t14: a("l14"),
  virus: W("virus,"), botak: W("botak,"), monyong: W("monyong,"), siul: W("siul"),
  motor: W("motornye"), silau: W("silau."),
  monas: W("monas"), kena1: W("kena.", a("l08")), bulan: W("bulan"), kena2: W("kena.", W("bulan")), alien: W("alien"),
  putar: W("putar"), tiba: W("tiba-tiba,"), chat: W("chat"),
  mending: W("mending"), ngumpet: W("ngumpet."),
  like: W("like,"), seratus: W("seratus"),
};
const NAMES: Record<string, [string, string]> = {
  jupri: ["📱 BANG JUPRI", "#FCD34D"], emak: ["🧕 EMAK", "#F9A8D4"], bos: ["👔 PAK BOS", "#93C5FD"], alien: ["👽 JENDERAL ALIEN", "#86EFAC"], mars: ["🔴 PLANET MARS", "#FCA5A5"],
};
const mo = (f: number, who: string) => talk(f, who).mouth;

/* ---------- 1. berita ---------- */
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const vir = [[760, 300], [1160, 330], [820, 560], [1120, 600], [960, 230]];
  return (
    <Win cx={960} z={interpolate(f, [0, T.t02], [1, 1.12])} punch={[[T.virus, 0.06]]} light="biru">
      <NewsRoom />
      <Planet x={960} y={420} R={170} kind="bumi" mood={f < T.virus ? "flat" : "shock"} />
      {f >= T.virus ? vir.map(([x, y], i) => <Virus key={i} x={x} y={y} s={0.5 + (i % 2) * 0.15} seed={i} />) : null}
    </Win>
  );
};

/* ---------- 2. Odin ditanya ---------- */
const OdinScene: React.FC<{ close?: boolean }> = ({ close }) => {
  const f = useCurrentFrame();
  const on = f >= k1;
  const z = close ? interpolate(f, [T.t03, T.t04], [1.5, 1.7]) : interpolate(f, [T.t02, k1], [1, 1.12], clamp);
  return (
    <Win cx={960} z={z} ay={close ? 654 : 1080} sy={close ? 1150 : 1920} punch={close ? [[T.botak, 0.08], [T.monyong, 0.08]] : [[k1, 0.1]]} shake={on && !close ? [[k1, 14]] : []} light="siang" bg={<Kampung />}>
      <Person p={ODIN} x={960} y={1065} h={600} eyes={on ? "open" : f > T.t02 + 20 ? "side" : "open"} mouth={on ? "smile" : "flat"} armR={on ? 150 : 95} armL={on ? 120 : 15} kitiw={on} headTilt={on ? Math.sin(f / 6) * 4 : 0} />
      {!on ? <div style={{ position: "absolute", left: 1040, top: 700, width: 70, height: 120, borderRadius: 14, background: "#111827", border: "5px solid #1B1B1B", rotate: "-10deg" }} /> : null}
      <Poof at={k1} x={960} y={650} r={260} />
      {on ? <Notes x={1080} y={560} at={k1 + 4} s={close ? 0.8 : 1} /> : null}
    </Win>
  );
};

/* ---------- 4. ojol ---------- */
const OjolScene: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= k2;
  return (
    <Win cx={980} z={interpolate(f, [T.t04, T.t05], [1, 1.1])} punch={[[k2, 0.1]]} shake={on ? [[k2, 12]] : []} light="siang" bg={<Jalan />}>
      <Person p={EMAK} x={790} y={1065} h={560} eyes="open" mouth="smile" talking={mo(f, "emak") > 0} armR={70} lookX={10} />
      <OjekK x={1130} y={1065} s={1.7} kitiw={on} />
      <Poof at={k2} x={1130} y={620} r={220} />
      {on ? <Notes x={1180} y={520} at={k2 + 4} /> : null}
    </Win>
  );
};
const NyebarScene: React.FC = () => {
  const f = useCurrentFrame();
  const xs = [700, 880, 1060, 1240];
  return (
    <Win cx={970} z={interpolate(f, [T.t05, T.motor], [1, 1.06])} light="siang" bg={<Jalan />}>
      {xs.map((x, i) => {
        const at = T.t05 + 6 + i * 10;
        const on = f >= at;
        return (
          <React.Fragment key={i}>
            <Person p={WARGA[i]} x={x} y={1065} h={500} kitiw={on} eyes={on ? "open" : "wide"} mouth={on ? "smile" : "o"} flip={i % 2 === 1} armR={on ? 140 : 30} />
            <Poof at={at} x={x} y={720} r={150} />
          </React.Fragment>
        );
      })}
      <Notes x={900} y={560} at={T.t05 + 30} />
    </Win>
  );
};
const MotorScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={1120} z={1.45} ay={760} sy={1150} punch={[[T.motor + 8, 0.08]]} light="siang" bg={<Jalan />}>
      <OjekK x={interpolate(f, [T.motor, T.t06], [880, 1000])} y={1065} s={1.8} kitiw moving />
      <Speed at={T.motor} cy={1100} color="#fff" op={0.35} />
    </Win>
  );
};

/* ---------- 6. kantor ---------- */
const KantorScene: React.FC<{ after?: boolean }> = ({ after }) => {
  const f = useCurrentFrame();
  const on = f >= k3;
  const glare = after ? interpolate(f, [T.t07, T.silau, T.silau + 10], [0.15, 0.4, 0.85], clamp) : on ? interpolate(f, [k3, k3 + 12], [0, 0.25], clamp) : 0;
  const xs = [930, 1090, 1250];
  return (
    <Win cx={after ? 1060 : 960} z={after ? interpolate(f, [T.t07, T.t08], [1.05, 1.2]) : 1} punch={[[T.t06, 0.06], [k3, 0.08]]} shake={on && !after ? [[k3, 10]] : []} light="none" bg={<Office glare={glare} />}>
      <Person p={after ? { ...BOS, shades: true, glasses: false } : BOS} x={790} y={1065} h={640} eyes={on ? "wide" : "open"} mouth={on ? "o" : "open"} talking={mo(f, "bos") > 0} armR={on ? 165 : 120 + Math.sin(f / 3) * 10} armL={on ? 150 : 20} />
      {xs.map((x, i) => (
        <React.Fragment key={i}>
          <Person p={PEGAWAI[i]} x={x} y={1000} h={500} kitiw={on} eyes={on ? "open" : "side"} mouth={on ? "smile" : "flat"} armR={on ? 150 : 10} flip={i === 1} />
          <Poof at={k3 + i * 2} x={x} y={660} r={160} />
        </React.Fragment>
      ))}
      <Table y={860} />
      {on ? <Notes x={1100} y={500} at={k3 + 4} /> : null}
      {after ? <AbsoluteFill style={{ background: "#FFFDE7", opacity: interpolate(f, [T.silau, T.silau + 8], [0, 0.35], clamp), mixBlendMode: "screen" }} /> : null}
    </Win>
  );
};

/* ---------- 8. monas, bulan ---------- */
const MonasScene: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= T.kena1 + 6;
  return (
    <Win cx={960} z={1} punch={[[T.kena1 + 6, 0.1]]} light="siang" bg={<Jalan />}>
      <MonasK x={960} y={1065} h={950} kitiw={on} />
      <Poof at={T.kena1 + 6} x={960} y={300} r={220} />
      {on ? <Notes x={1040} y={260} at={T.kena1 + 10} /> : null}
    </Win>
  );
};
const BulanScene: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= T.kena2 + 6;
  return (
    <Win cx={960} z={1} punch={[[T.kena2 + 6, 0.1]]}>
      <Space />
      <Planet x={960} y={560} R={250} kind="bulan" mood="flat" kitiw={on} />
      <Poof at={T.kena2 + 6} x={960} y={520} r={260} />
      {on ? <Notes x={1080} y={300} at={T.kena2 + 10} /> : null}
    </Win>
  );
};

/* ---------- 9. alien ---------- */
const Fleet: React.FC<{ on: boolean; leave?: number }> = ({ on, leave = 0 }) => {
  const P = [[720, 260, 0.7], [960, 200, 0.85], [1200, 260, 0.7], [820, 420, 0.55], [1100, 420, 0.55]];
  return (
    <>
      {P.map(([x, y, s], i) => (
        <UFO key={i} x={x + leave * 900} y={y - leave * 250} s={s * (1 - leave * 0.6)} kitiw={on} seed={i} tilt={leave * -18} />
      ))}
    </>
  );
};
const AlienScene: React.FC<{ part: 1 | 2 | 3 }> = ({ part }) => {
  const f = useCurrentFrame();
  const on = f >= k4;
  const leave = part === 3 ? interpolate(f, [T.putar, T.putar + 26], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  return (
    <Win cx={960} z={part === 2 ? interpolate(f, [T.t09, k4], [1.1, 1.25], clamp) : 1} punch={part === 2 ? [[k4, 0.1]] : part === 1 ? [[T.alien, 0.06]] : []} shake={part === 2 && on ? [[k4, 14]] : []}>
      <Space tint="#3B0764" />
      <Fleet on={on} leave={leave} />
      {part === 2 ? [[720, 260], [960, 200], [1200, 260]].map(([x, y], i) => <Poof key={i} at={k4 + i * 2} x={x} y={y} r={140} />) : null}
      <AlienGeneral x={960} y={1065} h={640} kitiw={on} talk={mo(f, "alien")} arm={on ? 150 : part === 2 ? 120 : 40} mood="angry" />
      <Poof at={k4} x={960} y={600} r={240} />
      {on ? <Notes x={1080} y={520} at={k4 + 4} /> : null}
    </Win>
  );
};

/* ---------- 11. bumi & mars ---------- */
const BumiScene: React.FC = () => {
  const f = useCurrentFrame();
  const shock = f >= T.tiba;
  const marsIn = interpolate(f, [T.chat - 10, T.chat + 10], [0, 1], clamp);
  return (
    <Win cx={960} z={interpolate(f, [T.t11, T.t12], [1, 1.1])} punch={[[T.tiba, 0.08]]}>
      <Space />
      <Planet x={960} y={600} R={260} kind="bumi" mood={shock ? "shock" : "happy"} lookX={shock ? 18 : 0} />
      <Planet x={690 + marsIn * 40} y={250} R={80} kind="mars" mood="smug" />
    </Win>
  );
};
const MarsScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Win cx={960} z={1.05}>
      <Space tint="#450A0A" />
      <Planet x={960} y={560} R={250} kind="mars" mood="smug" talk={mo(f, "mars")} />
    </Win>
  );
};
const BumiKitiw: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= k5;
  return (
    <Win cx={960} z={interpolate(f, [k5, T.t13], [1.0, 1.08], clamp)} punch={[[k5, 0.1]]} shake={on ? [[k5, 14]] : []}>
      <Space />
      <Planet x={960} y={600} R={190} kind="bumi" mood="shock" kitiw={on} />
      <Poof at={k5} x={960} y={520} r={280} />
      {on ? <Notes x={1100} y={280} at={k5 + 4} /> : null}
    </Win>
  );
};

/* ---------- 13. ngumpet ---------- */
const NgumpetScene: React.FC = () => {
  const f = useCurrentFrame();
  const duck = interpolate(f, [T.ngumpet - 4, T.ngumpet + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const flap = interpolate(f, [T.ngumpet + 4, T.ngumpet + 12], [0, 1], clamp);
  return (
    <Win cx={960} z={interpolate(f, [T.t13, T.t14], [1, 1.12])} light="siang" bg={<Kampung />}>
      <div style={{ position: "absolute", inset: 0, translate: `0 ${duck * 330}px` }}>
        <Person p={ODIN} x={960} y={1015} h={560} eyes="side" mouth="flat" lookX={interpolate(f, [T.t13, T.t13 + 30, T.t13 + 60], [-12, 12, -12], { extrapolateRight: "extend" }) % 24 - 12} />
      </div>
      <Kardus x={960} y={1065} w={560} peek={flap} />
    </Win>
  );
};

/* ---------- 14. giveaway ---------- */
const GiveEnd: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T.t14;
  const card = pop(f, t0 + 4, 10);
  const like = pop(f, T.like, 9);
  const rp = pop(f, T.seratus, 9);
  const wob = Math.sin(f / 6) * 2;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #FDE68A, #F97316 70%, #9A3412)" }} />
      <Speed at={t0} cy={900} color="#FFF7ED" op={0.4} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 210, scale: String(card), rotate: `${-2 + wob * 0.5}deg`, background: "#fff", border: "8px solid #1B1B1B", borderRadius: 40, padding: "30px 26px", textAlign: "center", boxShadow: "0 18px 0 rgba(0,0,0,0.3)", fontFamily: FONT }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 92, color: "#1B1B1B", lineHeight: 1 }}>🎁 GIVEAWAY!</div>
        <div style={{ marginTop: 16, fontWeight: 900, fontSize: 46, color: "#1B1B1B" }}>
          Komen <span style={{ background: "#FDE047", padding: "0 12px", borderRadius: 12 }}>FREEKITIW</span> 👇
        </div>
        <div style={{ marginTop: 20, display: "flex", justifyContent: "center", gap: 18, alignItems: "center" }}>
          <div style={{ scale: String(like), fontFamily: DISPLAY, fontSize: 70, color: "#DC2626" }}>1.000 LIKE</div>
          <div style={{ scale: String(like), fontFamily: DISPLAY, fontSize: 64, color: "#1B1B1B" }}>=</div>
          <div style={{ scale: String(rp), fontFamily: DISPLAY, fontSize: 70, color: "#16A34A" }}>Rp100.000</div>
        </div>
        <div style={{ marginTop: 8, fontWeight: 700, fontSize: 30, color: "#475569" }}>buat 1 orang beruntung nyang komen</div>
      </div>
      <Mascot gStart={0} mouthArr={D.mouth} x={540} y={1430} size={620} expr={f >= T.seratus ? "ngakak" : "semangat"} acts={[["jump", T.seratus]]} />
    </AbsoluteFill>
  );
};

/* =================== THE SHORT =================== */
export const FreekitiwShort: React.FC = () => {
  const f = useCurrentFrame();
  const { t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13, t14 } = T;
  const expr = (fr: number): Expr => {
    if (fr < t02) return "kaget";
    if (fr < t03) return "penasaran";
    if (fr < t05) return "ngakak";
    if (fr < t07) return "kaget";
    if (fr < t08) return "ngakak";
    if (fr < t10) return "takut";
    if (fr < t11) return "songong";
    if (fr < t13) return "kaget";
    return "curiga";
  };
  const KW = (k: number) => <KitiwWord at={k} out={k + 32} y={340} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot from={0} to={t02} type="cut"><S1 /></Shot>
      <Shot from={t02} to={t03} type="whip"><OdinScene /></Shot>
      <Shot from={t03} to={t04} type="zoom"><OdinScene close /></Shot>
      <Shot from={t04} to={t05} type="whip"><OjolScene /></Shot>
      <Shot from={t05} to={T.motor} type="cut"><NyebarScene /></Shot>
      <Shot from={T.motor} to={t06} type="cut"><MotorScene /></Shot>
      <Shot from={t06} to={t07} type="whip"><KantorScene /></Shot>
      <Shot from={t07} to={t08} type="cut"><KantorScene after /></Shot>
      <Shot from={t08} to={T.bulan} type="whip"><MonasScene /></Shot>
      <Shot from={T.bulan} to={T.alien} type="cut"><BulanScene /></Shot>
      <Shot from={T.alien} to={t09} type="zoom"><AlienScene part={1} /></Shot>
      <Shot from={t09} to={t10} type="cut"><AlienScene part={2} /></Shot>
      <Shot from={t10} to={t11} type="cut"><AlienScene part={3} /></Shot>
      <Shot from={t11} to={t12} type="whip"><BumiScene /></Shot>
      <Shot from={t12} to={k5} type="cut"><MarsScene /></Shot>
      <Shot from={k5} to={t13} type="cut"><BumiKitiw /></Shot>
      <Shot from={t13} to={t14} type="whip"><NgumpetScene /></Shot>
      <Shot from={t14} to={K.frames + 1} type="flash"><GiveEnd /></Shot>

      <Chat at={t02} out={k1 - 1} from="Bang Jupri" avatar="🧔" text="Din, lagi free ga?" y={300} />
      <Chat at={T.chat} out={t12 + 20} from="Planet Mars" avatar="🔴" text="Bumi, lagi free ga?" y={300} />
      <Chat at={T.t13 + 10} out={t14 - 1} from="Bang Jupri" avatar="🧔" text="Lagi free ga?" y={250} />
      <Chat at={T.t13 + 30} out={t14 - 1} from="Pak Bos" avatar="👔" text="Siape nyang free?" y={430} />
      <Chat at={T.t13 + 50} out={t14 - 1} from="Emak" avatar="🧕" text="Free ga, Nak?" y={610} />
      {KT.map((k) => <React.Fragment key={k}>{KW(k)}</React.Fragment>)}
      {[k1, k2, k3, k4, k5].map((k) => <Flash key={k} at={k} />)}
      {f < T.t04 ? <Stamp text="PASIEN #1" at={T.botak} x={540} y={1775} rot={-4} size={86} color="#DC2626" /> : null}

      <ReadGrad />
      {f < t14 ? <VNarrator d={D} x={955} y={430} size={210} expr={expr} /> : null}
      <Speaker k={K} names={NAMES} top={1440} />
      <VCaptions d={D} y={1610} />
      <VChrome d={D} />
      <Grain />
      <Audio src={staticFile("freekitiw/short.wav")} />
    </AbsoluteFill>
  );
};
