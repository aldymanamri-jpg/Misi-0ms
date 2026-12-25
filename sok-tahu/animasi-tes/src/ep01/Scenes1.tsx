import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, DISPLAY, FONT, HAND, Seg, wf, kf, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Dust, LightLeak, Kinetic, Stamp, Neon, InfoCard, SceneWrap, Vignette } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, NYAK, PersonStyle } from "./People";
import { IcedCoffee, HotGlass, Laptop, WallClock, Phone, Steam, Sachets } from "./Props";
import { Shot, DayTag, Bubble, Narrator, Spotlight, BigNum, OfficeEnv, WarkopEnv, HouseEnv, Burst, Bucket } from "./kit";
import { Bench } from "./Sets";

export type SP = { seg: Seg; g: number };

/* tiny in-hand props drawn in Person's SVG space (origin = hand) */
export const MiniIced: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) translate(-28 -100)`}>
    <path d="M 0 20 L 56 20 L 48 110 L 8 110 Z" fill="#B07A4F" stroke="#fff" strokeWidth={4} />
    <path d="M 2 20 L 54 20 L 52 45 L 4 45 Z" fill="#D9B08C" />
    <path d="M -4 20 Q 28 -6 60 20 Z" fill="rgba(255,255,255,0.7)" stroke="#fff" strokeWidth={3} />
    <rect x={30} y={-30} width={7} height={50} fill="#111" transform="rotate(12 33 20)" />
  </g>
);
export const MiniHot: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) translate(-26 -80)`}>
    <path d="M 0 10 L 52 10 L 46 80 L 6 80 Z" fill="#2B140A" stroke="#fff" strokeWidth={4} />
    <ellipse cx={26} cy={12} rx={24} ry={5} fill="#6B3A1E" />
  </g>
);
export const MiniPhone: React.FC = () => (
  <g transform="translate(-22 -70)">
    <rect width={44} height={80} rx={8} fill="#111" />
    <rect x={4} y={6} width={36} height={66} rx={5} fill="#7FD1FF" />
  </g>
);

const LOFAT = (b: number): PersonStyle => ({ ...LO, belly: b });

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#F28C28" b="#F7A440" />
      <Bokeh n={18} color="#FFF3C4" seed="intro" opacity={0.5} />
      <Mascot gStart={g} x={960} y={900} size={640} expr="songong" enterAt={4} talk={false} />
      <AbsoluteFill style={{ alignItems: "center", top: 690 }}>
        <div style={{ scale: String(pop(f, 26, 9)), fontFamily: DISPLAY, fontSize: 210, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}`, rotate: "-4deg" }}>SOK TAHU</div>
      </AbsoluteFill>
    </SceneWrap>
  );
};

/* ================= DISCLAIMER ================= */
export const Disclaimer: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="iris" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
      <Bokeh n={16} color="#9FB0FF" seed="disc" opacity={0.3} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ scale: String(pop(f, 6, 13)), width: 1250, background: "#FFF4DE", borderRadius: 40, padding: "50px 70px", border: `8px solid ${C.ink}`, boxShadow: `0 20px 0 ${C.ink}`, fontFamily: FONT, color: C.ink, textAlign: "center" }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 90, color: C.red, letterSpacing: 3 }}>CATETAN DIKIT</div>
          <div style={{ fontSize: 46, fontWeight: 700, marginTop: 10, lineHeight: 1.35 }}>
            Cerita "lo" di video ini <b>ilustrasi fiksi</b>, bukan eksperimen beneran.
            <br />
            Angka-angkanya buat edukasi umum, <b>bukan saran medis</b>.
          </div>
        </div>
      </AbsoluteFill>
      <Mascot gStart={g} x={1700} y={1100} size={380} expr="nyengir" talk={false} enterAt={20} />
    </SceneWrap>
  );
};

/* ================= DAY CARD ================= */
export const DayCard: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const day = seg.day ?? 1;
  const n = Math.round(interpolate(f, [4, 40], [Math.max(1, day - 19), day], { ...clamp, easing: easeOut }));
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #2A1E4A, #0B0818 75%)" }} />
      <Bokeh n={22} color="#FF6EC7" seed={`card${day}`} opacity={0.35} />
      {/* flying calendar pages */}
      {new Array(6).fill(0).map((_, i) => {
        const p = interpolate(f, [i * 5, i * 5 + 30], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 860 + p * (i % 2 ? 700 : -760), top: 380 - p * 300 + i * 30, width: 200, height: 240, background: "#fff", borderRadius: 14, borderTop: `46px solid ${C.red}`, rotate: `${p * (i % 2 ? 160 : -140)}deg`, opacity: 1 - p }} />
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ scale: String(interpolate(f, [0, 90], [0.92, 1.08])) }}>
          <Neon text={`HARI ${n}`} color="#FF3EA5" size={230} />
        </div>
        <div style={{ marginTop: 10, opacity: appear(f, 30), fontFamily: HAND, fontSize: 50, color: "#FFE0F2" }}>{day === 100 ? "dari 100 hari" : `${100 - day} hari lagi`}</div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </SceneWrap>
  );
};

/* ================= S01 HOOK ================= */
export const S01: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const h7 = W("Hari", 0), h30 = W("Hari", 1), h60 = W("Hari", 2), lah = W("Lah,"), ten = W("Tenang."), sr = W("Seratus");
  return (
    <SceneWrap seg={seg} inType="zoom">
      {/* 1. hook text */}
      <Shot from={0} to={130} type="cut">
        <Burst a="#E4572E" b="#F07A4A" speed={0.3} />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 90, paddingTop: 0 }}>
          <div style={{ width: 1150 }}>
            <Kinetic text="KATE SIAPE KOPI BIKIN GENDUT?" at={10} size={150} accent={["GENDUT?"]} stagger={7} />
          </div>
        </AbsoluteFill>
        <IcedCoffee x={1500} y={900} h={430} glow={20} rot={Math.sin(f / 10) * 4} />
        <Narrator g={g} at={70} x={1560} y={1120} size={420} expr="songong" hand="tunjuk" />
        <Bubble at={W("Kopi")} x={1100} y={170} w={560} text="Kopi mah sehat, bos!" />
      </Shot>
      {/* 2. ten of ten office people */}
      <Shot from={130} to={h7 - 8} type="whip">
        <Camera keys={[[130, 1.25, 0, 60, 0, 1], [300, 1, 0, 0, 0, 1]]}>
          <OfficeEnv desk={false}>
            {new Array(10).fill(0).map((_, i) => {
              const at = 160 + i * 8;
              const styles = [LO, DINDA, { ...LO, shirt: "#6AB04C", shirtShade: "#4E8A36", tie: undefined }, { ...DINDA, hairColor: "#5F27CD" }, { ...LO, shirt: "#F0932B", shirtShade: "#C97A1F", hair: "short" as const }];
              const p = styles[i % 5];
              return f >= at ? (
                <div key={i} style={{ scale: String(pop(f, at, 10)), transformOrigin: `${130 + i * 185}px 1000px`, position: "absolute", inset: 0 }}>
                  <Person p={p} x={130 + i * 185} y={1010} h={380} mouth={f > 233 ? "grin" : "smile"} armR={f > 247 ? 150 : 10} eyes={f > 247 ? "happy" : "open"} />
                </div>
              ) : null;
            })}
          </OfficeEnv>
        </Camera>
        <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
          <Kinetic text="10 DARI 10 SETUJU" at={170} size={120} accent={["10"]} />
        </AbsoluteFill>
      </Shot>
      {/* 3. day 7 productive */}
      <Shot from={h7 - 8} to={h30 - 6} type="zoom">
        <Camera keys={[[h7, 1.0, 0, 0, 0, 1], [h7 + 120, 1.15, 120, 40, 0, 1], [h30, 1.25, 160, 60, 0, 1]]}>
          <OfficeEnv fg={<Laptop x={760} y={810} w={380} />}>
            <Person p={LO} x={940} y={960} h={620} eyes="happy" mouth="grin" armL={60} armR={W("tepuk") < f ? 40 : 70} />
            <Person p={{ ...LO, shirt: "#34495E", shirtShade: "#22313F", tie: "#F1C40F", hair: "short" }} x={1450} y={1000} h={580} mouth="open" eyes="happy" armL={f > W("tepuk") ? 80 + Math.abs(Math.sin(f / 3)) * 25 : 10} armR={f > W("tepuk") ? 80 + Math.abs(Math.sin(f / 3)) * 25 : 10} />
          </OfficeEnv>
        </Camera>
        <DayTag text="HARI 7" at={h7} color="#27AE60" />
        <Stamp text="BERES!" at={W("beres")} x={520} y={330} color="#27AE60" />
      </Shot>
      {/* 4. day 30 pants tight */}
      <Shot from={h30 - 6} to={h60 - 6} type="whip">
        <Camera keys={[[h30, 1.4, 0, 260, 0, 1], [h60, 1.1, 0, 120, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LOFAT(interpolate(f, [h30, W("sesek.")], [0.1, 0.8], clamp))} x={960} y={1060} h={680} eyes="wide" mouth="o" armL={30} armR={30} />
          </OfficeEnv>
        </Camera>
        <DayTag text="HARI 30" at={h30} color={C.orange} />
        <Stamp text="SESEK!" at={W("sesek.")} x={1450} y={520} rot={8} />
        {f > W("sesek.") ? <div style={{ position: "absolute", left: 980, top: 760, fontFamily: DISPLAY, fontSize: 90, color: C.red, scale: String(pop(f, W("sesek."))), rotate: "-10deg" }}>*kretek*</div> : null}
      </Shot>
      {/* 5. day 60 yawning */}
      <Shot from={h60 - 6} to={lah - 4} type="zoom">
        <Camera keys={[[h60, 1, 0, 0, 0, 1], [lah, 1.2, -80, 30, -2, 1]]}>
          <OfficeEnv
            mode="day"
            fg={
              <>
                <HotGlass x={500} y={815} h={130} steam={false} />
                <HotGlass x={620} y={815} h={130} steam={false} />
                <HotGlass x={1330} y={815} h={130} steam />
              </>
            }
          >
            <WallClock x={1500} y={300} r={95} hour={10} minute={interpolate(f, [h60, lah], [0, 15])} />
            <Person p={LOFAT(0.6)} x={940} y={960} h={620} eyes={f > W("nguap") ? "closed" : "sleepy"} mouth={f > W("nguap") ? "yawn" : "flat"} armL={f > W("nguap") ? 150 : 15} armR={f > W("nguap") ? 150 : 15} headTilt={-6} />
          </OfficeEnv>
        </Camera>
        <DayTag text="HARI 60" at={h60} color={C.red} />
        {f > W("tiga") ? <InfoCard at={W("tiga")} x={90} y={200} w={520} title="3 gelas kopi" sub="...tetep nguap" color={C.coffee} /> : null}
      </Shot>
      {/* 6. LAH KOK BISA */}
      <Shot from={lah - 4} to={ten - 6} type="flash">
        <Camera keys={[[lah, 1.3, 0, 0, 0, 1], [ten, 1, 0, 0, 0, 1]]} shake={[{ at: W("bisa?"), len: 20, amp: 18 }]}>
          <Layer depth={0.3}>
            <Burst a="#2B1D14" b="#3D2A1E" speed={0.6} />
          </Layer>
          <Layer depth={1}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
              <Neon text="LAH, KOK BISA?" color={C.yellow} size={190} />
            </AbsoluteFill>
          </Layer>
        </Camera>
        <Narrator g={g} at={lah} x={960} y={1150} size={560} expr="kaget" />
      </Shot>
      {/* 7. mystery culprit */}
      <Shot from={ten - 6} to={sr - 4} type="fade">
        <Camera keys={[[ten, 1, 0, 0, 0, 1], [sr, 1.35, 150, -40, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 50%, #2D2440, #07060C 70%)" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ filter: "brightness(0)", position: "absolute", inset: 0 }}>
              <IcedCoffee x={1150} y={820} h={480} rot={Math.sin(f / 18) * 3} />
            </div>
            <div style={{ position: "absolute", left: 1290, top: 210, fontFamily: DISPLAY, fontSize: 260, color: C.yellow, scale: String(pop(f, W("Pelakunye", 1))), rotate: "12deg", textShadow: "0 0 40px rgba(255,210,63,0.7)" }}>?</div>
          </Layer>
          <Spotlight x={1150} y={600} r={430} dark={0.75} />
          <Dust n={30} color="#FFE7A8" />
        </Camera>
        <Stamp text="BUKAN KOPI" at={W("bukan")} x={500} y={300} rot={-8} />
        <Narrator g={g} at={ten} x={420} y={1100} size={480} expr={(ff) => (ff > W("Pelakunye", 1) ? "songong" : "normal")} hand="tunjuk" flip />
      </Shot>
      {/* 8. title */}
      <Shot from={sr - 4} to={1200} type="zoom">
        <Burst a="#F28C28" b="#FFB347" speed={0.25} />
        <Bokeh n={16} seed="t1" color="#fff" opacity={0.4} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = f / 30 + (i * Math.PI) / 3;
          return i % 2 ? (
            <IcedCoffee key={i} x={960 + Math.cos(a) * 720} y={600 + Math.sin(a) * 300} h={200} rot={Math.sin(a) * 20} />
          ) : (
            <HotGlass key={i} x={960 + Math.cos(a) * 720} y={620 + Math.sin(a) * 300} h={150} steam={false} />
          );
        })}
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 100 }}>
          <Kinetic text="100 HARI" at={sr} size={230} accentColor={C.yellow} accent={["100"]} />
          <Kinetic text="NGOPI TERUS" at={sr + 22} size={170} />
        </AbsoluteFill>
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 PEMICU ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tB = W("Berangkat"), tK = W("Kerjaan"), tJ = W("Tiap"), tD = W("Terus"), tNaro = W("Dia"), tSip = W("Lo", 0) > 0 ? W("nyeruput.") - 6 : 960, tDan = W("Dan"), tGue = W("Gue");
  const dindaX = interpolate(f, [tD, tD + 40], [2300, 1420], { ...clamp, easing: easeOut });
  return (
    <SceneWrap seg={seg} inType="whip">
      {/* intro "ini lo" */}
      <Shot from={0} to={tB} type="cut">
        <Camera keys={[[0, 1.35, 0, 120, 0, 1], [tB, 1.05, 0, 20, 0, 1]]}>
          <OfficeEnv fg={<Laptop x={700} y={810} w={360} />}>
            <Person p={LO} x={960} y={960} h={620} mouth="smile" armR={120} />
          </OfficeEnv>
        </Camera>
        <InfoCard at={W("Ini")} x={1180} y={240} w={600} title="INI LO." sub="Pegawai kantoran, Jakarta" color={C.teal} />
      </Shot>
      {/* commute day->night */}
      <Shot from={tB} to={tK} type="whip">
        {(() => {
          const night = f > W("pulang");
          return (
            <Camera keys={[[tB, 1.1, -200, 0, 0, 1], [tK, 1.1, 200, 0, 0, 1]]}>
              <Layer depth={0.2}>
                <AbsoluteFill style={{ background: night ? "linear-gradient(#0B1030,#2B2F6B)" : "linear-gradient(#1B2A55,#F7B267)" }} />
              </Layer>
              <Layer depth={0.4}>
                <AbsoluteFill>
                  {/* simple city via reuse */}
                </AbsoluteFill>
              </Layer>
              <Layer depth={1}>
                <WallClock x={960} y={420} r={200} hour={interpolate(f, [tB, tK], [4, 19])} minute={interpolate(f, [tB, tK], [30, 900]) % 60} dark={night} />
                <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: DISPLAY, fontSize: 110, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>{night ? "PULANG: ISYA" : "BERANGKAT: SUBUH"}</div>
              </Layer>
            </Camera>
          );
        })()}
      </Shot>
      {/* workload */}
      <Shot from={tK} to={tJ} type="zoom">
        <Camera keys={[[tK, 1, 0, 0, 0, 1], [tJ, 1.25, -60, 80, 0, 1]]}>
          <OfficeEnv
            fg={
              <>
                {new Array(Math.min(14, Math.max(0, Math.floor((f - tK) / 6)))).fill(0).map((_, i) => (
                  <div key={i} style={{ position: "absolute", left: 1220 + (i % 2) * 8, top: 790 - i * 26, width: 280, height: 24, background: i % 3 ? "#fff" : "#F7F1E3", border: "3px solid #BDB6A6", rotate: `${(i % 3) - 1}deg` }} />
                ))}
                <Laptop x={660} y={810} w={340} />
              </>
            }
          >
            <Person p={LO} x={940} y={960} h={620} eyes={f > W("mata") ? "sleepy" : "open"} mouth="flat" armL={20} armR={30} />
            <svg viewBox="0 0 100 140" width={120} height={170} style={{ position: "absolute", left: 900, top: 120, opacity: appear(f, W("lampu")) }}>
              <circle cx={50} cy={50} r={40} fill="#FFF3B0" opacity={0.4 + 0.2 * Math.sin(f / 3)} />
              <rect x={35} y={88} width={30} height={30} fill="#888" />
              <text x={50} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.ink}>5W</text>
            </svg>
          </OfficeEnv>
        </Camera>
        <Stamp text="LEMBUR" at={W("lembur")} x={420} y={260} rot={-10} />
      </Shot>
      {/* head on desk 2pm */}
      <Shot from={tJ} to={tD} type="cut">
        <Camera keys={[[tJ, 1.1, 0, 0, 0, 1], [tD, 1.3, 80, 100, 3, 1]]}>
          <OfficeEnv fg={<Laptop x={1260} y={810} w={360} />}>
            <WallClock x={1500} y={290} r={90} hour={14} minute={interpolate(f, [tJ, tD], [0, 10])} />
            <Person p={LO} x={900} y={1180} h={620} eyes="closed" mouth="flat" headTilt={interpolate(f, [tJ + 20, W("kepala") + 20], [0, 70], clamp)} armL={70} armR={70} />
            <div style={{ position: "absolute", left: 1000, top: 380 - ((f * 2) % 80), fontFamily: DISPLAY, fontSize: 90, color: "#5F6CAF", opacity: appear(f, W("nempel")) }}>z Z z</div>
          </OfficeEnv>
        </Camera>
      </Shot>
      {/* Dinda arrives + places cup */}
      <Shot from={tD} to={tSip} type="whip">
        <Camera keys={[[tD, 1, 0, 0, 0, 1], [W("story."), 1.1, 200, 0, 0, 1], [tNaro, 1.25, 260, 80, 0, 1], [tSip, 1.1, 120, 40, 0, 1]]}>
          <OfficeEnv
            fg={
              <>
                <Laptop x={600} y={810} w={340} />
                {f > W("naro") ? <IcedCoffee x={interpolate(f, [W("naro"), W("naro") + 20], [1300, 1100], { ...clamp, easing: easeOut })} y={812} h={260} glow={10} /> : null}
              </>
            }
          >
            <Person p={LO} x={860} y={960} h={620} eyes={f > W("naro") ? "side" : "sleepy"} mouth="flat" headTilt={f > W("Dinda,") ? 0 : 40} />
            <Person p={DINDA} x={dindaX} y={1010} h={600} mouth="smile" talking={f > W("bilang,") && f < W("waras.") + 15} armR={f > W("fotoin") && f < W("Dia") ? 150 : 40} holdR={f > W("fotoin") && f < W("Dia") ? <MiniPhone /> : undefined} eyes="happy" />
          </OfficeEnv>
        </Camera>
        <InfoCard at={W("ratu")} x={90} y={170} w={560} title="DINDA" sub="Ratu kopi kekinian" color="#E86A92" out={W("Dia") - 10} />
        {f >= W("story.") && f < W("story.") + 8 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.8 }} /> : null}
        <Bubble at={W("ngopi")} x={980} y={120} w={620} text="Ngopi dulu, biar waras." tail="right" />
      </Shot>
      {/* sip close-up */}
      <Shot from={tSip} to={tDan} type="zoom">
        <Camera keys={[[tSip, 1.5, 0, 220, 0, 1], [W("melek.") , 1.6, 0, 200, 0, 1], [tDan, 1.3, 0, 140, 0, 1]]} shake={[{ at: W("melek."), len: 12, amp: 10 }]}>
          <Layer depth={0.5}>
            <Burst a={f > W("melek.") ? "#FFB347" : "#9FD8E8"} b={f > W("melek.") ? "#FFD23F" : "#BDE6F1"} speed={0.4} />
          </Layer>
          <Layer depth={1}>
            <Person p={LO} x={960} y={1120} h={760} eyes={f > W("melek.") ? "wide" : "closed"} mouth={f < W("melek.") ? "sip" : "grin"} armR={115} holdR={<MiniIced s={1.3} />} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ top: 120, left: 80 }}>
          {[
            ["DINGIN", "Dingin,", "#7FD8FF"],
            ["MANIS", "manis,", "#FF9FC7"],
            ["WANGI", "wangi.", "#FFD23F"],
          ].map(([t, w, c], i) => (f > W(w) ? <div key={t} style={{ position: "absolute", left: [80, 1350, 200][i], top: [120, 220, 520][i], fontFamily: DISPLAY, fontSize: 130, color: c, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, W(w))), rotate: `${[-8, 6, -4][i]}deg` }}>{t}</div> : null))}
        </AbsoluteFill>
        {f > W("di-restart.") ? (
          <div style={{ position: "absolute", left: 1250, top: 650, width: 520, background: "#111", borderRadius: 20, padding: 24, color: "#7CFF8A", fontFamily: FONT, fontWeight: 700, fontSize: 36, scale: String(pop(f, W("di-restart."))) }}>
            OTAK.exe restarting...
            <div style={{ marginTop: 14, height: 26, background: "#333", borderRadius: 13 }}>
              <div style={{ height: "100%", width: `${interpolate(f, [W("di-restart."), W("di-restart.") + 40], [0, 100], clamp)}%`, background: "#7CFF8A", borderRadius: 13 }} />
            </div>
          </div>
        ) : null}
      </Shot>
      {/* the crazy promise */}
      <Shot from={tDan} to={1600} type="flash">
        <Camera keys={[[tDan, 1, 0, 0, 0, 1], [tGue, 1.2, -150, 0, 0, 1], [1579, 1.3, -200, 20, 0, 1]]}>
          <Layer depth={0.3}>
            <Burst a="#C0392B" b="#E74C3C" speed={0.5} />
          </Layer>
          <Layer depth={1}>
            <Person p={LO} x={600} y={1100} h={780} eyes="wide" mouth="open" armR={160} armL={30} holdR={<MiniIced s={1.2} />} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ left: 900, top: 120, width: 960 }}>
          <Kinetic text="100 HARI" at={W("Seratus")} size={170} accent={["100"]} />
          <Kinetic text="TIAP HARI" at={W("tiap", 2)} size={130} />
          <Kinetic text="KUDU NGOPI!" at={W("kudu")} size={150} accent={["NGOPI!"]} />
        </AbsoluteFill>
        <Narrator g={g} at={tGue} x={1680} y={1110} size={400} expr="songong" />
        <Stamp text="GAMPANG!" at={W("Gampang!")} x={1150} y={760} rot={-6} color={C.ink} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S03 FAKTA KAFEIN ================= */
export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tNah = W("Nah,");
  return (
    <SceneWrap seg={seg} inType="iris" bg="#0E2F33">
      <Camera keys={[[0, 1.15, 0, 0, 0, 1], [tNah, 1, 0, 0, 0, 1], [757, 1.08, 0, 30, 0, 1]]}>
        <Layer depth={0.3}>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1F6F78, #0B2528 80%)" }} />
          <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.06) 2px, transparent 2px)", backgroundSize: "80px 80px" }} />
        </Layer>
        <Layer depth={0.6}>
          <Bokeh n={14} color="#7FFFD4" seed="s03" opacity={0.25} />
        </Layer>
        <Layer depth={1}>
          <AbsoluteFill style={{ alignItems: "center", top: 90 }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#BFFFF5", opacity: appear(f, W("batas")) }}>BATAS AMAN KAFEIN (DEWASA SEHAT)</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
              <BigNum at={W("empat")} to={400} dur={35} size={250} />
              <div style={{ fontFamily: DISPLAY, fontSize: 120, color: "#fff", opacity: appear(f, W("miligram")) }}>mg/hari</div>
            </div>
          </AbsoluteFill>
          {[0, 1, 2, 3].map((i) => {
            const at = W("empat", 1) + i * 5;
            const ok = f > W("tiga") && i < 3;
            const over = f > W("tiga") && i === 3;
            return f > at ? (
              <div key={i} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", scale: String(pop(f, at)), transformOrigin: `${560 + i * 270}px 820px`, opacity: over ? 0.35 : 1 }}>
                <HotGlass x={560 + i * 270} y={840} h={230} steam={!over} />
                {ok ? <div style={{ position: "absolute", left: 530 + i * 270, top: 860, fontFamily: DISPLAY, fontSize: 80, color: "#7CFF8A", scale: String(pop(f, W("tiga") + i * 5)) }}>✓</div> : null}
              </div>
            ) : null;
          })}
          <InfoCard at={W("Ibu")} x={90} y={420} w={430} title="Ibu hamil" sub="batasnye lebih rendah" color="#FF9FC7" out={tNah - 10} />
        </Layer>
      </Camera>
      <Stamp text="LOLOS!" at={W("Lolos")} x={1450} y={500} rot={10} color="#27AE60" />
      <Narrator g={g} at={8} x={230} y={1110} size={380} flip expr={(ff) => (ff > W("Inget-inget") ? "songong" : "normal")} hand={f > W("Inget-inget") ? "tunjuk" : null} />
    </SceneWrap>
  );
};

/* ================= S04 BULAN MADU ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tPagi = W("Pagi,"), tSiang = W("Siang,"), tSore = W("Sore,"), tKer = W("Kerjaan"), tBang = W("Bang", 1), tTerus = W("Terus");
  return (
    <SceneWrap seg={seg} inType="zoom">
      {/* TV ad */}
      <Shot from={0} to={tPagi} type="cut">
        <Burst a="#5DADE2" b="#85C1E9" />
        <div style={{ position: "absolute", left: 360, top: 140, width: 1200, height: 720, borderRadius: 60, background: "#222", padding: 40, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 30, overflow: "hidden", background: "linear-gradient(#FFE29A,#FFA751)" }}>
            <Person p={LO} x={560} y={760} h={640} eyes="happy" mouth="grin" armR={150} armL={40} holdL={<MiniIced s={1.2} />} />
            {new Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: 100 + i * 130, top: 80 + ((i * 70 + f * 3) % 300), fontSize: 50, color: "#fff", opacity: 0.8, fontFamily: DISPLAY }}>✦</div>
            ))}
            <div style={{ position: "absolute", right: 40, top: 40, fontFamily: DISPLAY, fontSize: 80, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>MINGGU 1</div>
          </div>
        </div>
      </Shot>
      {/* morning at Nyak's house */}
      <Shot from={tPagi} to={tSiang} type="whip">
        <Camera keys={[[tPagi, 1.2, -200, 60, 0, 1], [tSiang, 1.05, 100, 0, 0, 1]]}>
          <HouseEnv mode="morning">
            <Person p={NYAK} x={1180} y={1020} h={520} mouth="open" talking eyes="open" armR={100} armL={f % 30 < 15 ? 60 : 90} holdR={<MiniHot />} />
            <Person p={LO} x={1480} y={1030} h={540} eyes="sleepy" mouth={f > W("kesiangan.") ? "yawn" : "flat"} armL={f > W("kesiangan.") ? 150 : 10} />
          </HouseEnv>
        </Camera>
        <DayTag text="PAGI: SACHET" at={tPagi} color={C.orange} />
        <Bubble at={W("ngomel")} x={760} y={190} w={420} text="Bangun, Tong! Udah siang!" size={44} tail="right" />
      </Shot>
      {/* noon with Dinda */}
      <Shot from={tSiang} to={tSore} type="whip">
        <Camera keys={[[tSiang, 1.1, 0, 0, 0, 1], [tSore, 1.25, 0, 60, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LO} x={760} y={1060} h={640} eyes="happy" mouth="grin" armR={f > W("Dinda.") ? 120 : 90} holdR={<MiniIced s={1.1} />} />
            <Person p={DINDA} x={1160} y={1050} h={620} eyes="happy" mouth="grin" flip armR={f > W("Dinda.") ? 120 : 90} holdR={<MiniIced s={1.1} />} />
          </OfficeEnv>
        </Camera>
        <DayTag text="SIANG: GULA AREN" at={tSiang} color={C.aren} />
        {f > W("Dinda.") ? <div style={{ position: "absolute", left: 900, top: 330, fontFamily: DISPLAY, fontSize: 100, color: C.yellow, scale: String(pop(f, W("Dinda."))), WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>CHEERS!</div> : null}
      </Shot>
      {/* afternoon warkop */}
      <Shot from={tSore} to={tKer} type="whip">
        <Camera keys={[[tSore, 1.25, 0, 50, 0, 1], [tKer, 1.05, 0, 0, 0, 1]]}>
          <WarkopEnv mode="sunset">
            <Person p={JALI} x={700} y={760} h={430} mouth="smile" armR={80} />
            <HotGlass x={1000} y={710} h={120} />
          </WarkopEnv>
        </Camera>
        <DayTag text="SORE: KOPI ITEM" at={tSore} color={C.ink} />
      </Shot>
      {/* productivity */}
      <Shot from={tKer} to={tBang} type="zoom">
        <Camera keys={[[tKer, 1, 0, 0, 0, 1], [tBang, 1.12, 60, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(135deg,#1ABC9C,#16A085)" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 140, top: 180, width: 820, background: "#fff", borderRadius: 30, padding: 40, boxShadow: "0 20px 0 rgba(0,0,0,0.2)" }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.ink }}>LAPORAN</div>
              {[
                ["Biasanya", 3, "#E74C3C"],
                ["Sekarang", 1, "#27AE60"],
              ].map(([l, d, c], i) => {
                const at = i ? W("sekarang") : W("Laporan");
                const p = interpolate(f, [at, at + 25], [0, 1], { ...clamp, easing: easeOut });
                return (
                  <div key={i} style={{ marginTop: 30 }}>
                    <div style={{ fontFamily: FONT, fontSize: 40, color: C.ink }}>
                      {l}: <b>{d} hari</b>
                    </div>
                    <div style={{ height: 50, width: (Number(d) / 3) * 700 * p, background: String(c), borderRadius: 25, marginTop: 8 }} />
                  </div>
                );
              })}
            </div>
            <div style={{ position: "absolute", left: 1080, top: 140, width: 640, height: 780, background: "#ECE5DD", borderRadius: 50, border: "18px solid #222", overflow: "hidden", opacity: appear(f, W("Bos")) }}>
              <div style={{ background: "#075E54", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 34, padding: 22 }}>Grup Kantor</div>
              {[
                ["Bos", "Mantap, laporan udah masuk!", W("muji")],
                ["Bos", "Contoh nih buat yang laen", W("grup") + 15],
                ["Lo", "Siap bos!", W("ngerasa")],
              ].map(([who, t, at], i) =>
                f > Number(at) ? (
                  <div key={i} style={{ margin: "18px 22px", padding: "14px 20px", background: who === "Lo" ? "#DCF8C6" : "#fff", borderRadius: 16, fontFamily: FONT, fontSize: 32, color: C.ink, marginLeft: who === "Lo" ? 160 : 22, scale: String(pop(f, Number(at))) }}>
                    <b style={{ color: who === "Lo" ? "#2E7D32" : "#C0392B" }}>{who}</b>
                    <br />
                    {t}
                  </div>
                ) : null,
              )}
            </div>
          </Layer>
        </Camera>
        <Stamp text="KARYAWAN TELADAN" at={W("teladan.")} x={560} y={830} rot={-5} color="#F39C12" size={80} />
      </Shot>
      {/* Bang Jali's wisdom */}
      <Shot from={tBang} to={1300} type="whip">
        <Camera keys={[[tBang, 1.1, 0, 0, 0, 1], [W("Pelan,"), 1.45, -230, -40, 0, 1], [tTerus, 1.6, -260, -60, 0, 1], [W("dua."), 1.15, 0, 0, 0, 1.4]]} shake={[{ at: W("dua."), len: 14, amp: 10 }]}>
          <WarkopEnv mode="sunset">
            <Person p={JALI} x={700} y={760} h={430} mouth={f > tTerus ? "open" : "smile"} talking={f > W("bilang,") && f < W("Tong.") + 10} eyes={f > W("Pelan,") && f < tTerus ? "closed" : "open"} armR={60 + Math.sin(f / 5) * 12} />
            <HotGlass x={860} y={720} h={110} />
            {f > W("Pelan,") && f < tTerus ? <div style={{ position: "absolute", left: 560, top: 300, width: 280, height: 280, borderRadius: "50%", border: "6px solid rgba(255,240,180,0.7)", scale: String(1 + ((f % 30) / 30) * 0.4), opacity: 1 - (f % 30) / 30 }} /> : null}
          </WarkopEnv>
        </Camera>
        <Bubble at={W("kopi", 4)} out={W("Kalorinye") - 5} x={1180} y={300} w={620} text="Kopi item mah kagak bikin gendut, Tong." size={46} tail="left" />
        {f > W("dua.") ? (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `rgba(10,5,20,${interpolate(f, [W("dua."), W("dua.") + 10], [0, 0.7], clamp)})` }}>
            <div style={{ scale: String(pop(f, W("dua.")) * (f > W("dua", 1) ? 1.35 : 1)) }}>
              <Neon text="2" color="#2BD2FF" size={480} />
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", opacity: appear(f, W("dua.") + 10) }}>kkal / gelas</div>
          </AbsoluteFill>
        ) : null}
        <Narrator g={g} at={W("Inget")} x={1700} y={1110} size={400} expr="songong" hand="tunjuk" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 TOLERANSI ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tLo = W("Lo"), tGue = W("Gue"), tEh = W("Eh,"), tTer = W("Ternyata"), tKaya = W("Kaya", 1);
  const sizeH = f < W("dua") ? 200 : f < W("gede.") ? 260 : f < W("gede.", 1) ? 340 : 420;
  return (
    <SceneWrap seg={seg} inType="zoom">
      {/* no kick */}
      <Shot from={0} to={tLo} type="cut">
        <Camera keys={[[0, 1, 0, 0, 0, 1], [tLo, 1.3, 0, 120, 0, 1]]}>
          <OfficeEnv tint="rgba(120,130,170,0.55)" fg={<Laptop x={620} y={810} w={330} />}>
            <Person p={LOFAT(0.25)} x={960} y={960} h={620} eyes="sleepy" mouth={f > W("Diminum,") && f < W("ya") ? "sip" : "flat"} armR={f > W("Diminum,") ? 110 : 30} holdR={<MiniIced />} />
          </OfficeEnv>
        </Camera>
        <DayTag text="HARI 20" at={4} color="#7F8C8D" />
        <div style={{ position: "absolute", left: 1300, top: 230, width: 420, background: "#fff", borderRadius: 24, padding: 24, border: `6px solid ${C.ink}`, opacity: appear(f, W("nendang.")) }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.ink }}>EFEK "NENDANG"</div>
          <div style={{ height: 40, background: "#eee", borderRadius: 20, marginTop: 12 }}>
            <div style={{ height: "100%", width: `${interpolate(f, [W("nendang."), W("doang.")], [100, 15], clamp)}%`, background: "#E74C3C", borderRadius: 20 }} />
          </div>
        </div>
      </Shot>
      {/* cup escalation */}
      <Shot from={tLo} to={tGue} type="whip">
        <Camera keys={[[tLo, 1.05, 0, 0, 0, 1], [W("Dinda"), 1.15, 120, 40, 0, 1], [tGue, 1.05, 60, 0, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LOFAT(0.35)} x={620} y={1060} h={640} eyes="open" mouth="smile" armR={100} />
            {f < W("ember") ? <IcedCoffee x={900} y={980} h={sizeH} level={1} /> : <Bucket x={930} y={1000} h={460} />}
            {f >= W("dua") && f < W("gede.") ? <IcedCoffee x={1060} y={980} h={200} /> : null}
            <Person p={DINDA} x={1480} y={1050} h={620} eyes={f > W("heran,") ? "wide" : "open"} mouth={f > W("heran,") ? "o" : "smile"} flip />
          </OfficeEnv>
        </Camera>
        <div style={{ position: "absolute", left: 900, top: 120, fontFamily: DISPLAY, fontSize: 120, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>{f < W("dua") ? "1 GELAS" : f < W("gede.") ? "2 GELAS" : f < W("gede.", 1) ? "GEDE" : f < W("ember") ? "PALING GEDE" : ""}</div>
        <Bubble at={W("itu")} x={1180} y={180} w={520} text="Itu ember apa gelas?!" tail="right" />
      </Shot>
      {/* SOK TAHU MOMENT */}
      <Shot from={tGue} to={tTer} type="flash">
        <Camera keys={[[tGue, 1, 0, 0, 0, 1], [tEh - 2, 1.25, 0, 60, 0, 1], [tEh, 1, 0, 0, 0, 1]]} shake={[{ at: W("dioplos!"), len: 16, amp: 14 }]}>
          <Layer depth={0.3}>{f < tEh ? <Burst a="#8E44AD" b="#9B59B6" speed={0.8} /> : <AbsoluteFill style={{ background: "#ECF0F1" }} />}</Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={960} y={1120} size={760} expr={f < tEh ? "marah" : "kaget"} hand={f < tEh ? "tunjuk" : null} />
          </Layer>
        </Camera>
        {f < tEh ? (
          <>
            <Stamp text="PALSU!" at={W("palsu!")} x={420} y={300} rot={-12} />
            <Stamp text="DIOPLOS!" at={W("dioplos!")} x={1500} y={360} rot={10} />
          </>
        ) : (
          <>
            <Stamp text="SALAH" at={tEh + 4} x={960} y={250} rot={-6} size={160} />
            <div style={{ position: "absolute", left: 1280, top: 500, fontFamily: HAND, fontSize: 60, color: C.ink, opacity: appear(f, W("ding.")), rotate: "6deg" }}>*kopinye asli*</div>
          </>
        )}
        {f < tEh ? <DayTag text="SOK TAHU MOMENT" at={tGue} color="#8E44AD" /> : null}
      </Shot>
      {/* tolerance explainer */}
      <Shot from={tTer} to={tKaya} type="zoom">
        <Camera keys={[[tTer, 1.1, 0, 0, 0, 1], [tKaya, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(160deg,#2C3E50,#4CA1AF)" }} />
          </Layer>
          <Layer depth={1}>
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
              <line x1={260} y1={880} x2={1700} y2={880} stroke="#fff" strokeWidth={6} />
              <line x1={260} y1={880} x2={260} y2={260} stroke="#fff" strokeWidth={6} />
              <text x={980} y={950} textAnchor="middle" fill="#fff" fontFamily={FONT} fontWeight={700} fontSize={40}>hari ngopi →</text>
              {(() => {
                const p = interpolate(f, [W("Kalo"), W("toleransi.")], [0, 1], clamp);
                const pts = new Array(30).fill(0).map((_, i) => [260 + i * 50, 320 + Math.pow(i / 29, 0.7) * 500]);
                const n = Math.max(2, Math.floor(pts.length * p));
                const cups = new Array(30).fill(0).map((_, i) => 880 - Math.pow(i / 29, 1.3) * 420);
                return (
                  <>
                    {cups.slice(0, n).map((y, i) => (
                      <rect key={i} x={240 + i * 50} y={y} width={36} height={880 - y} fill="rgba(255,179,71,0.55)" rx={6} />
                    ))}
                    <polyline points={pts.slice(0, n).map((q) => q.join(",")).join(" ")} fill="none" stroke="#7CFF8A" strokeWidth={12} strokeLinecap="round" />
                  </>
                );
              })()}
              <rect x={1260} y={200} width={36} height={36} fill="#7CFF8A" />
              <text x={1310} y={232} fill="#fff" fontFamily={FONT} fontSize={36}>efek melek</text>
              <rect x={1260} y={260} width={36} height={36} fill="rgba(255,179,71,0.9)" />
              <text x={1310} y={292} fill="#fff" fontFamily={FONT} fontSize={36}>gelas yang dibutuhin</text>
            </svg>
          </Layer>
        </Camera>
        <InfoCard at={W("toleransi.")} x={300} y={120} w={640} title="TOLERANSI" sub="badan kebiasa sama kafein" color={C.teal} />
      </Shot>
      {/* favorite song analogy */}
      <Shot from={tKaya} to={1500} type="whip">
        <Camera keys={[[tKaya, 1.2, 0, 40, 0, 1], [1478, 1.05, 0, 0, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LOFAT(0.4)} x={960} y={1050} h={640} eyes={f > W("Lama-lama") ? "sleepy" : "happy"} mouth={f > W("Lama-lama") ? "yawn" : "smile"} />
            <svg viewBox="0 0 200 120" width={420} height={250} style={{ position: "absolute", left: 750, top: 330 }}>
              <path d="M 30 100 Q 30 10 100 10 Q 170 10 170 100" fill="none" stroke="#333" strokeWidth={14} />
              <rect x={10} y={80} width={40} height={60} rx={14} fill={C.red} />
              <rect x={150} y={80} width={40} height={60} rx={14} fill={C.red} />
            </svg>
          </OfficeEnv>
        </Camera>
        <div style={{ position: "absolute", left: 1300, top: 200, fontFamily: DISPLAY, fontSize: 130, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>
          ♪ x{Math.round(interpolate(f, [W("seratus"), W("seratus") + 25], [1, 100], clamp))}
        </div>
      </Shot>
    </SceneWrap>
  );
};
