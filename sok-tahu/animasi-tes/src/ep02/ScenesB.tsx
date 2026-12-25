import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Dust, Kinetic, Stamp, Neon, InfoCard, SceneWrap } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, NYAK } from "./People";
import { HotGlass, WallClock } from "./Props";
import { Shot, Bubble, Narrator, HouseEnv, WarkopEnv, Burst, SubscribeBtn } from "./kit";
import { House, Ground, Sky } from "./Sets";
import { IndoMap, SeaBg, Globe, Crowd, Seismo, Atom, Monas, PhoneUI, Notif, TollJam, Car, Ship, Stadium, Big, Count, ZCOL } from "./World";
import type { SP } from "./ScenesA";

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; color?: string; w?: number; label?: string }> = ({ x1, y1, x2, y2, at, color = C.yellow, w = 18, label }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: easeOut });
  const ex = x1 + (x2 - x1) * p,
    ey = y1 + (y2 - y1) * p;
  const id = `a${x1}${y1}${at}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <marker id={id} markerWidth={4} markerHeight={4} refX={2} refY={2} orient="auto">
          <path d="M0,0 L4,2 L0,4 Z" fill={color} />
        </marker>
      </defs>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={C.ink} strokeWidth={w + 10} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={w} markerEnd={`url(#${id})`} strokeLinecap="round" />
      {label ? (
        <text x={(x1 + x2) / 2 + 40} y={(y1 + y2) / 2} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      ) : null}
    </svg>
  );
};

/* ================= S08 SAINS ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const jp = (fr: number, at: number) => {
    const p = (fr - at) / 40;
    return p > 0 && p < 1 ? Math.sin(p * Math.PI) * 260 : 0;
  };
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={146} type="cut">
        <Burst a="#2BC4B6" b="#4AD6C9" speed={0.3} />
        <Mascot gStart={g} x={960} y={950} size={560} expr={f > 82 ? "mikir" : "malu"} />
        <Big text="PELAN-PELAN AJE" at={88} y={160} size={120} />
      </Shot>
      {/* newton push */}
      <Shot from={146} to={334} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4, #CFEFFF)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute", top: f > 193 && f < 230 ? 4 : 0 }}>
          <ellipse cx={960} cy={2600} rx={2400} ry={1880} fill="#6CC56C" stroke="#3E8E41" strokeWidth={14} />
          <ellipse cx={960} cy={2650} rx={2300} ry={1800} fill="#8D5B3A" />
        </svg>
        <Person p={LO} x={960} y={740 - jp(f, 157) - jp(f, 250)} h={420} eyes="happy" mouth="grin" armL={jp(f, 157) + jp(f, 250) > 20 ? 160 : 20} armR={jp(f, 157) + jp(f, 250) > 20 ? 160 : 20} />
        <Arrow x1={760} y1={700} x2={760} y2={900} at={193} label="DORONG BUMI" />
        <Arrow x1={1160} y1={760} x2={1160} y2={440} at={252} color="#9CFFB0" label="BUMI DORONG BALIK" />
        <Narrator g={g} at={150} expr="semangat" />
      </Shot>
      <Shot from={334} to={454} type="zoom">
        <AbsoluteFill style={{ background: "#2F4F3A" }}>
          <div style={{ position: "absolute", inset: 30, border: "22px solid #8D5B3A", borderRadius: 16 }} />
        </AbsoluteFill>
        <Big text="HUKUM NEWTON III" at={369} y={300} size={130} color="#fff" rot={0} />
        <Big text="AKSI = REAKSI" at={404} y={560} size={170} />
        <div style={{ position: "absolute", left: 1500, top: 700, fontSize: 160, scale: String(pop(f, 404)) }}>🍎</div>
      </Shot>
      <Shot from={454} to={790} type="whip">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #152B55, #050A18 75%)" }} />
        <Bokeh n={30} seed="st8" color="#fff" opacity={0.6} size={[2, 5]} />
        <Globe x={960} y={500} R={280} face shiftY={f > 504 && f < 540 ? Math.sin((f - 504) / 36 * Math.PI) * 6 : 0} />
        <Big text="IYE, BENERAN KEDORONG" at={504} y={110} size={90} color="#fff" rot={0} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: DISPLAY, fontSize: 96, color: C.yellow, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", opacity: appear(f, 736), scale: String(pop(f, 736)) }}>
          0,000 000 000 001 mm
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", opacity: appear(f, 674) }}>GESERANNYA ±</div>
        <Narrator g={g} at={460} expr="kaget" acts={[["recoil", 504]]} />
      </Shot>
      <Shot from={790} to={868} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #102040, #02050C 75%)" }} />
        <Atom x={960} y={500} s={1.3} nucleusGlow={1} />
        <Big text="≈ SEUKURAN INTI ATOM" at={824} y={820} size={100} />
      </Shot>
      {/* returns */}
      <Shot from={868} to={1066} type="whip">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <line x1={200} y1={540} x2={1720} y2={540} stroke="#bbb" strokeWidth={4} strokeDasharray="12 12" />
          <line x1={200} y1={200} x2={200} y2={880} stroke={C.ink} strokeWidth={6} />
          <line x1={200} y1={880} x2={1720} y2={880} stroke={C.ink} strokeWidth={6} />
          {(() => {
            const pts: string[] = [];
            const maxX = interpolate(f, [880, 1040], [200, 1720], clamp);
            for (let x = 200; x <= maxX; x += 8) {
              const t = (x - 200) / 1520;
              const y = 540 + (t > 0.25 && t < 0.65 ? Math.sin(((t - 0.25) / 0.4) * Math.PI) * 220 : 0);
              pts.push(`${x},${y}`);
            }
            return <polyline points={pts.join(" ")} fill="none" stroke={C.red} strokeWidth={10} strokeLinejoin="round" />;
          })()}
          <text x={220} y={180} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink}>
            posisi bumi
          </text>
          <text x={1500} y={930} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink}>
            waktu →
          </text>
          <text x={700} y={820} fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.red} opacity={appear(f, 922)}>
            (skala digedein triliunan kali)
          </text>
        </svg>
        <Big text="MENDARAT → BALIK LAGI" at={987} y={120} size={90} />
        <Narrator g={g} at={870} expr="mikir" />
      </Shot>
      <Shot from={1066} to={1283} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3B2A5A, #0B0818 75%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
          <div style={{ scale: String(pop(f, 1118, 8)) }}>
            <Neon text="0" color="#2BD2FF" size={460} />
          </div>
        </AbsoluteFill>
        <Big text="HASIL AKHIRNYE?" at={1066} y={110} size={90} color="#fff" rot={0} />
        <Stamp text="KAGAK ADA NYANG GESER" at={1175} x={960} y={820} rot={-4} size={100} />
        <Narrator g={g} at={1070} expr="songong" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 ZONA WAKTU ================= */
const Countdown: React.FC<{ marks: [number, string][] }> = ({ marks }) => {
  const f = useCurrentFrame();
  const cur = [...marks].reverse().find(([at]) => f >= at);
  if (!cur) return null;
  const big = cur[1].length > 2;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300 }}>
      <div key={cur[0]} style={{ scale: String(pop(f, cur[0], 8)), fontFamily: DISPLAY, fontSize: big ? 260 : 360, color: big ? "#FF6B6B" : "#fff", WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 18px 0 ${C.ink}` }}>{cur[1]}</div>
    </AbsoluteFill>
  );
};

export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={244} type="cut">
        <Camera keys={[[0, 1.25, 0, 100, 0, 1], [150, 1, 0, 0, 0, 1]]} shake={[{ at: 228, len: 22, amp: 16 }]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#5EC8FF, #CFEFFF)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={700} h={600} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={11} perRow={32} top={540} bottom={1160} jumps={[203]} spread={4} seed="hari" hands={f < 160} />
          </Layer>
        </Camera>
        <div style={{ position: "absolute", left: 80, top: 60, opacity: appear(f, 50) }}>
          <WallClock x={110} y={110} r={100} hour={12} />
        </div>
        <Big text="MINGGU, 12.00" at={63} x={1350} y={130} size={110} />
        <Countdown marks={[[165, "1"], [180, "2"], [188, "3"], [203, "LOMPAT!"]]} />
      </Shot>
      <Shot from={244} to={430} type="flash">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <div style={{ position: "absolute", left: 60, top: 140, width: 1100, height: 760, borderRadius: 30, overflow: "hidden", border: `8px solid ${C.ink}` }}>
          <AbsoluteFill style={{ background: "linear-gradient(#5EC8FF, #CFEFFF)" }} />
          <Crowd rows={6} perRow={16} top={360} bottom={760} seed="jktw" width={1100} />
          <div style={{ position: "absolute", left: 20, top: 16, fontFamily: DISPLAY, fontSize: 64, color: C.ink }}>JAKARTA: "Lho?"</div>
        </div>
        <div style={{ position: "absolute", left: 1200, top: 140, width: 660, height: 760, borderRadius: 30, overflow: "hidden", border: `8px solid ${C.ink}`, scale: String(pop(f, 311)) }}>
          <AbsoluteFill style={{ background: "linear-gradient(#FFB36B, #FFE1B5)" }} />
          <Crowd rows={5} perRow={10} top={360} bottom={760} jumps={[250, 280, 310, 340, 370, 400]} seed="papua" width={660} cheer />
          <div style={{ position: "absolute", left: 20, top: 16, fontFamily: DISPLAY, fontSize: 64, color: C.ink }}>PAPUA 🦜</div>
        </div>
        <Big text="KOK UDAH LOMPAT DARI TADI?" at={304} y={820} size={90} />
        <Mascot gStart={g} x={1760} y={1070} size={300} expr="bingung" />
      </Shot>
      <Shot from={430} to={681} type="zoom">
        <Camera keys={[[430, 1.1, 0, 0, 0, 1], [681, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={330} zones={f > 610 ? 1 : 0} light={f > 610 ? { WIB: 0.5, WITA: 0.5, WIT: 0.5 } : {}} />
          </Layer>
        </Camera>
        <Big text="INGET ANGKA 3?" at={430} y={130} size={120} />
        {f > 623 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", gap: 40 }}>
            {(["WIB", "WITA", "WIT"] as const).map((z, i) => (
              <div key={z} style={{ background: ZCOL[z], border: `6px solid ${C.ink}`, borderRadius: 20, padding: "6px 34px", fontFamily: DISPLAY, fontSize: 80, color: C.ink, scale: String(pop(f, 623 + i * 6)) }}>
                {z}
              </div>
            ))}
          </div>
        ) : null}
        <Narrator g={g} at={440} expr="curiga" />
      </Shot>
      <Shot from={681} to={856} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
        {(
          [
            ["WIB", 12, 723, 380],
            ["WITA", 13, 801, 960],
            ["WIT", 14, 846, 1540],
          ] as const
        ).map(([z, h, at, x]) =>
          f >= at - 20 ? (
            <div key={z} style={{ position: "absolute", left: x - 230, top: 250, width: 460, height: 560, scale: String(pop(f, at - 20)) }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 460, background: ZCOL[z], borderRadius: 40, border: `8px solid ${C.ink}` }} />
              <WallClock x={230} y={230} r={170} hour={h} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>
                {h}.00 {z}
              </div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={856} to={1005} type="zoom">
        <Camera keys={[[856, 1, 0, 0, 0, 1], [1005, 1.1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(90deg, #FF6B6B55, #FFD23F55, #3DDC9755), linear-gradient(#5EC8FF,#CFEFFF)" }} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={9} perRow={30} top={520} bottom={1150} jumps={[870, 940]} zoneDelay={22} seed="desync" />
          </Layer>
        </Camera>
        <Stamp text="KAGAK BARENGAN" at={943} x={960} y={300} rot={-6} size={130} />
      </Shot>
      <Shot from={1005} to={1212} type="flash">
        <Burst a="#E86A92" b="#F49AB8" speed={0.4} />
        <Mascot gStart={g} x={960} y={1000} size={600} expr={f > 1109 ? "bete" : "malu"} acts={[["shake", 1109]]} />
        <Bubble at={1013} x={1180} y={180} w={600} text="Maksud gue juga jam 12 WIB!" />
        <Big text="SEMUA ORANG JUGA TAU!" at={1120} x={760} y={150} size={80} color="#fff" rot={-4} />
        <div style={{ position: "absolute", left: 1220, top: 520, fontSize: 90, opacity: appear(f, 1040), translate: `0 ${Math.sin(f / 5) * 8}px` }}>💦</div>
      </Shot>
    </SceneWrap>
  );
};

/* ================= S10 TWIST ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={110} type="cut">
        <Burst a="#F28C28" b="#FFB347" speed={0.4} />
        <Mascot gStart={g} x={960} y={950} size={560} expr="semangat" acts={[["hop", 25]]} />
        <Big text="ULANG!" at={25} y={170} size={180} />
      </Shot>
      <Shot from={110} to={251} type="zoom">
        <Camera keys={[[110, 1.1, 0, 40, 0, 1], [251, 1, 0, 0, 0, 1]]} shake={[{ at: 183, len: 40, amp: 30 }]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#5EC8FF, #CFEFFF)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={700} h={600} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={11} perRow={32} top={540} bottom={1160} jumps={[159]} spread={1} seed="ulang" />
          </Layer>
          <Dust n={f > 183 ? 60 : 0} color="#D9C3A0" />
        </Camera>
        <Countdown marks={[[116, "1"], [134, "2"], [141, "3"], [159, "LOMPAT!"]]} />
        {f >= 183 && f < 230 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 340, color: C.yellow, WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, 183, 7)), rotate: "-8deg" }}>BRAK!</div>
          </AbsoluteFill>
        ) : null}
        {f >= 183 && f < 189 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.7 }} /> : null}
      </Shot>
      <Shot from={251} to={464} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B3A55,#16213A)" }} />
        <Seismo x={360} y={230} w={1200} h={440} amp={(fr) => interpolate(fr, [250, 380, 400, 430, 470], [0.04, 0.05, 0.95, 0.5, 0.15], clamp)} label="SEISMOMETER — DEKET LOKASI" />
        <Big text="JARUMNYE GERAK!" at={398} y={130} size={110} />
        <Narrator g={g} at={260} expr="kaget" />
      </Shot>
      <Shot from={464} to={656} type="flash">
        <Camera keys={[[464, 1, 0, 0, 0, 1], [656, 1.1, 0, 0, 0, 1]]} shake={[{ at: 496, len: 24, amp: 12 }, { at: 572, len: 24, amp: 12 }]}>
          <Layer depth={0.3}>
            <Burst a="#C0392B" b="#E74C3C" speed={0.6} />
          </Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={960} y={1000} size={600} expr="semangat" acts={[["jump", 470], ["jump", 545], ["hop", 605]]} />
          </Layer>
        </Camera>
        <Big text="GEMPA!" at={496} x={420} y={260} size={170} rot={-10} />
        <Big text="BUMI GESER!" at={572} x={1480} y={300} size={140} rot={8} color="#FF6B6B" />
        <Big text="GUE BILANG JUGA APA!" at={604} y={820} size={90} color="#fff" rot={0} />
      </Shot>
      <Shot from={656} to={830} type="zoom">
        <Camera keys={[[656, 1, 0, 0, 0, 1], [830, 1.6, 420, -120, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={300} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              {[0, 1, 2].map((i) => {
                const p = ((f - 700 + i * 15) % 45) / 45;
                return f > 700 ? <circle key={i} cx={610} cy={690} r={10 + p * 70} fill="none" stroke="#FF6B6B" strokeWidth={6} opacity={1 - p} /> : null;
              })}
            </svg>
          </Layer>
        </Camera>
        <Big text="CUMA DI SEKITAR SITU DOANG" at={770} y={130} size={90} />
        <Narrator g={g} at={660} expr="malu" />
      </Shot>
      <Shot from={830} to={1135} type="whip">
        <Camera keys={[[830, 1.1, 0, 0, 0, 1], [1135, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#0B1A3A, #2B4A7A)" }} />
          </Layer>
          <Layer depth={1}>
            <Stadium jumpAt={[900, 930, 960, 990, 1020, 1050]} />
          </Layer>
        </Camera>
        <InfoCard at={840} x={80} y={60} w={620} title="Amerika, 2011" sub="penonton football satu stadion" color="#3D7DD8" />
        <div style={{ position: "absolute", left: 1240, top: 40, width: 620, height: 260, scale: String(pop(f, 978)) }}>
          <Seismo x={0} y={0} w={620} h={200} amp={(fr) => (fr > 990 ? 0.6 : 0.05)} label="KECATET" />
        </div>
        <Big text="± MAGNITUDO 2" at={1086} y={820} size={120} />
      </Shot>
      <Shot from={1135} to={1359} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #152B55, #050A18 75%)" }} />
        <Bokeh n={30} seed="st10" color="#fff" opacity={0.6} size={[2, 5]} />
        <Globe x={960} y={520} R={300} face spin={0.3} shiftY={f > 1270 ? Math.sin(f) * 3 : 0} />
        {f > 1270 ? (
          <div style={{ position: "absolute", left: interpolate(f, [1270, 1359], [700, 1100]), top: 210 + Math.sin(f / 3) * 4, fontSize: 70, rotate: "15deg" }}>🐜</div>
        ) : null}
        <Big text="KERASA SAMA ALAT" at={1135} y={110} size={90} color="#fff" rot={0} />
        <Big text="BUAT BUMI? DIGELITIKIN SEMUT" at={1235} y={820} size={90} />
        <Narrator g={g} at={1140} expr="ngakak" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S11 KESALAHAN (party) ================= */
const Confetti: React.FC<{ n?: number; from?: number }> = ({ n = 80, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const t = f - from - (i % 20) * 3;
        if (t < 0) return null;
        const x = ((i * 137) % 1920) + Math.sin(t / 10 + i) * 40;
        const y = -40 + ((t * (4 + (i % 5))) % 1200);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 28, background: ["#FF6B6B", "#FFD23F", "#2BD2FF", "#9CFFB0", "#FF6EC7"][i % 5], rotate: `${t * (i % 2 ? 9 : -7)}deg` }} />;
      })}
    </AbsoluteFill>
  );
};
const Kaos: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <svg width={380} height={360} viewBox="0 0 380 360" style={{ position: "absolute", left: x - 190, top: y - 180, scale: String(pop(f, at)), rotate: `${Math.sin(f / 15) * 4}deg` }}>
      <path d="M 120 20 L 70 30 L 10 90 L 60 140 L 90 115 L 90 340 L 290 340 L 290 115 L 320 140 L 370 90 L 310 30 L 260 20 Q 190 70 120 20 Z" fill="#fff" stroke={C.ink} strokeWidth={8} />
      <text x={190} y={190} textAnchor="middle" fontFamily={DISPLAY} fontSize={50} fill={C.red}>
        AKU IKUT
      </text>
      <text x={190} y={250} textAnchor="middle" fontFamily={DISPLAY} fontSize={60} fill={C.ink}>
        LOMPAT
      </text>
    </svg>
  );
};

export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={320} type="cut">
        <Camera keys={[[0, 1.15, 0, 40, 0, 1], [320, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#5EC8FF, #CFEFFF)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={700} h={600} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={10} perRow={30} top={560} bottom={1160} cheer phones seed="party" />
          </Layer>
        </Camera>
        <Confetti from={60} />
        <Big text="SEJARAH, BOS!" at={79} y={150} size={150} />
        {f > 272 ? <div style={{ position: "absolute", left: 1450, top: 260, fontSize: 200, scale: String(pop(f, 272)), rotate: `${Math.sin(f / 6) * 10}deg` }}>🏆</div> : null}
        <Narrator g={g} at={10} expr="happy" acts={[["jump", 79]]} />
      </Shot>
      <Shot from={320} to={429} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#FF9AC1,#FFD6E7)" }} />
        <Person p={DINDA} x={520} y={1060} h={680} eyes="happy" mouth="open" talking armR={120} />
        <PhoneUI x={1300} y={540} h={820} rot={3}>
          <AbsoluteFill style={{ background: "linear-gradient(#3D7DD8,#9ED0FF)" }}>
            <Crowd rows={4} perRow={8} top={400} bottom={700} jumps={[340, 380]} seed="dv" width={380} />
          </AbsoluteFill>
          <div style={{ position: "absolute", left: 16, bottom: 30, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff", textShadow: "0 2px 4px #000" }}>
            👁️ {Math.round(interpolate(f, [370, 420], [0, 3.4], clamp) * 10) / 10} jt views
          </div>
        </PhoneUI>
        <Big text="JUTAAN VIEWS SEJAM" at={382} x={960} y={120} size={90} />
      </Shot>
      <Shot from={429} to={677} type="zoom">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        {[
          [454, 330, "NANGIS TERHARU", "😭"],
          [525, 960, "JOGET", "💃"],
        ].map(([at, x, t, e]) =>
          f >= (at as number) ? (
            <div key={t as string} style={{ position: "absolute", left: (x as number) - 270, top: 200, width: 540, height: 600, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, scale: String(pop(f, at as number)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 260, rotate: t === "JOGET" ? `${Math.sin(f / 4) * 15}deg` : undefined }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 70, color: C.ink }}>{t}</div>
            </div>
          ) : null,
        )}
        <Kaos x={1600} y={480} at={563} />
        <div style={{ position: "absolute", left: 1420, top: 700, fontFamily: DISPLAY, fontSize: 60, color: C.red, opacity: appear(f, 575) }}>JUALAN KAOS</div>
      </Shot>
      <Shot from={677} to={932} type="flash">
        <Burst a="#F28C28" b="#FFD23F" speed={0.3} />
        <Person p={LO} x={760} y={1060} h={760} eyes="happy" mouth="grin" armL={160} armR={20} />
        <svg width={200} height={260} style={{ position: "absolute", left: 660, top: 520, scale: String(pop(f, 723)) }}>
          <path d="M 60 0 L 100 90 L 140 0 Z" fill="#E63946" />
          <circle cx={100} cy={150} r={80} fill="#FFD23F" stroke="#C88A00" strokeWidth={10} />
          <text x={100} y={175} textAnchor="middle" fontFamily={DISPLAY} fontSize={70} fill="#C88A00">
            1
          </text>
        </svg>
        <Big text="PAHLAWAN NASIONAL" at={723} x={1320} y={200} size={100} rot={4} />
        <Big text="NYANG PENTING RAME!" at={900} x={1320} y={820} size={90} color="#fff" />
        <Mascot gStart={g} x={1430} y={760} size={420} expr={f > 868 ? "songong" : "happy"} />
      </Shot>
      <Shot from={932} to={1173} type="zoom">
        <Camera keys={[[932, 1, 0, 0, 0, 1], [1173, 1.15, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#F7A440, #FFE1B5)" }} />
          </Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={960} y={900} size={560} expr={f > 1068 ? "songong" : "happy"} />
          </Layer>
        </Camera>
        <Big text="TINGGAL SATU LANGKAH" at={952} y={130} size={100} />
        <Big text="PULANG. GAMPANG." at={1008} y={280} size={90} color="#fff" rot={0} />
        <Big text="±30 MENIT?" at={1080} x={1500} y={700} size={100} color="#9CFFB0" rot={6} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S12 SUBSCRIBE 2 ================= */
export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="iris">
      <Shot from={0} to={264} type="cut">
        <Burst a="#C0392B" b="#E74C3C" speed={0.35} />
        <Bokeh n={16} seed="sub2" color="#fff" opacity={0.4} />
        <Mascot gStart={g} x={960} y={700} size={520} expr={f > 181 ? "happy" : "semangat"} acts={[["jump", 190]]} />
        <SubscribeBtn at={181} x={960} y={820} />
        <Big text="TIAP MINGGU GUE COBAIN" at={30} y={130} size={90} />
      </Shot>
      <Shot from={264} to={487} type="fade">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #2A0A10, #000 75%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
          <Kinetic text="NYANG PALING KACAU" at={332} size={130} accent={["KACAU"]} accentColor="#FF6B6B" />
          <Kinetic text="BELOM KEJADIAN..." at={413} size={110} />
        </AbsoluteFill>
        <Mascot gStart={g} x={960} y={1060} size={360} expr="takut" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S13 REVEAL ================= */
const Panel: React.FC<{ at: number; x: number; label: string; children: React.ReactNode; stamp: number }> = ({ at, x, label, children, stamp }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 180, width: 560, height: 640, scale: String(pop(f, at)), borderRadius: 30, border: `8px solid ${C.ink}`, overflow: "hidden", background: "#CFEFFF" }}>
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: DISPLAY, fontSize: 70, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <Stamp text="PENUH" at={stamp} x={280} y={420} rot={-12} size={100} />
    </div>
  );
};

export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      {/* flashback Jali */}
      <Shot from={0} to={128} type="fade">
        <div style={{ position: "absolute", inset: 0, filter: "sepia(0.7) contrast(1.05)" }}>
          <Camera keys={[[0, 1.3, -300, 40, 0, 1], [128, 1.45, -320, 40, 0, 1]]}>
            <WarkopEnv mode="sunset">
              <Person p={JALI} x={640} y={1020} h={600} eyes="happy" mouth="smile" talking={f > 60} />
              <HotGlass x={760} y={870} h={140} steam />
            </WarkopEnv>
          </Camera>
        </div>
        <Bubble at={69} x={900} y={180} w={640} text="Pulangnye nyang susah." color="#FFF4DE" />
        <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(0,0,0,0.8)" }} />
      </Shot>
      {/* mudik */}
      <Shot from={128} to={463} type="whip">
        <Camera keys={[[128, 1, 0, 0, 0, 1], [463, 1.15, 0, 40, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#FFB36B, #FFE1B5)" }} />
          </Layer>
          <Layer depth={1}>
            <TollJam moving={0.2} />
          </Layer>
        </Camera>
        <InfoCard at={172} x={80} y={60} w={640} title="Mudik Lebaran 2025" sub="±154,6 juta orang bergerak (Kemenhub)" color={C.orange} />
        <InfoCard at={312} x={1180} y={60} w={600} title="Kesebar ±2 minggu" sub="...tetep macet" color="#3D7DD8" />
        <Big text="MACET DI MANA-MANA" at={411} y={820} size={100} color="#FF6B6B" />
      </Shot>
      {/* same day */}
      <Shot from={463} to={722} type="zoom">
        <Camera keys={[[463, 1, 0, 0, 0, 1], [722, 1.2, 0, 60, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#F28C28, #FFD6A0)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={700} h={600} />
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", inset: 0, translate: `${Math.sin(f / 3) * 3}px 0` }}>
              <Crowd rows={12} perRow={34} top={520} bottom={1160} seed="pulang" />
            </div>
          </Layer>
        </Camera>
        <Count at={481} dur={80} to={284670000} size={130} x={960} y={150} color={C.yellow} />
        <Big text="HARI NYANG SAMA" at={627} x={560} y={330} size={90} color="#fff" rot={-4} />
        <Big text="TEMPAT NYANG SAMA" at={676} x={1360} y={330} size={90} color="#fff" rot={4} />
      </Shot>
      {/* tol bandara pelabuhan */}
      <Shot from={722} to={834} type="whip">
        <AbsoluteFill style={{ background: "#16213A" }} />
        <Panel at={722} x={60} label="TOL" stamp={727}>
          <div style={{ position: "absolute", inset: 0, scale: "0.5", transformOrigin: "0 0", width: 1120, height: 1280 }}>
            <TollJam />
          </div>
        </Panel>
        <Panel at={754} x={680} label="BANDARA" stamp={770}>
          <div style={{ position: "absolute", left: -80, top: 0, width: 760, height: 640 }}>
            <Crowd rows={6} perRow={12} top={330} bottom={640} seed="bdr" width={760} />
          </div>
          <div style={{ position: "absolute", left: 120, top: 120, fontSize: 120 }}>✈️</div>
        </Panel>
        <Panel at={784} x={1300} label="PELABUHAN" stamp={816}>
          <AbsoluteFill style={{ background: "linear-gradient(#CFEFFF 0 55%, #1E6FB0 55%)" }} />
          <Ship x={280} y={380} s={1.2} />
          <div style={{ position: "absolute", left: -60, top: 0, width: 700, height: 640 }}>
            <Crowd rows={3} perRow={10} top={520} bottom={640} seed="plb" width={700} />
          </div>
        </Panel>
      </Shot>
      {/* water toilet food */}
      <Shot from={834} to={994} type="zoom">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        {[
          [845, 400, "💧", "AIR MINUM"],
          [924, 960, "🚽", "TOILET"],
          [958, 1520, "🍚", "MAKAN"],
        ].map(([at, x, e, t]) =>
          f >= (at as number) ? (
            <div key={t as string} style={{ position: "absolute", left: (x as number) - 220, top: 230, width: 440, height: 520, scale: String(pop(f, at as number)), textAlign: "center" }}>
              <div style={{ fontSize: 260 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 80, color: C.ink }}>{t}</div>
              <svg width={440} height={440} style={{ position: "absolute", left: 0, top: 0 }}>
                <path d={`M 60 60 L ${60 + 320 * appear(f, (at as number) + 8, 8)} ${60 + 320 * appear(f, (at as number) + 8, 8)}`} stroke={C.red} strokeWidth={30} strokeLinecap="round" />
                <path d={`M 380 60 L ${380 - 320 * appear(f, (at as number) + 14, 8)} ${60 + 320 * appear(f, (at as number) + 14, 8)}`} stroke={C.red} strokeWidth={30} strokeLinecap="round" />
              </svg>
            </div>
          ) : null,
        )}
        <Big text="BELOM..." at={834} y={110} size={100} />
        <Narrator g={g} at={840} expr="takut" />
      </Shot>
      {/* giant parking lot */}
      <Shot from={994} to={1115} type="whip">
        <Camera keys={[[994, 1.4, 0, 120, 0, 1], [1115, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#8a8f99, #CFD3DA)" }} />
          </Layer>
          <Layer depth={1}>
            <TollJam rows={9} />
          </Layer>
        </Camera>
        <Big text="PARKIRAN RAKSASA" at={1049} y={150} size={130} color="#FF6B6B" />
      </Shot>
      {/* Medan & Papua */}
      <Shot from={1115} to={1273} type="zoom">
        <Camera keys={[[1115, 1, 0, 0, 0, 1], [1273, 1.06, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={300} pins={f > 1182 ? ["Medan", "Jakarta", "Papua"] : ["Medan", "Jakarta"]} pinAt={1115} />
          </Layer>
        </Camera>
        <InfoCard at={1137} x={100} y={720} w={520} title="Orang Medan" sub="belom nyampe rumah" color={C.red} />
        <InfoCard at={1221} x={1260} y={720} w={560} title="Orang Papua" sub="masih nunggu kapal ⛴️" color="#2A9D8F" />
      </Shot>
      {/* lo in the car */}
      <Shot from={1273} to={1476} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#FFB36B, #FFE1B5)" }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.6 }}>
          <TollJam />
        </div>
        <div style={{ position: "absolute", left: 160, top: 150, width: 1600, height: 900, background: "#2B2F3A", borderRadius: "80px 80px 0 0", border: `10px solid ${C.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 80, top: 40, right: 80, height: 380, background: "linear-gradient(#FFD6A0,#FFB36B)", borderRadius: 40, overflow: "hidden" }}>
            <Car x={400} y={360} s={1.6} color="#457B9D" brake />
            <Car x={1100} y={380} s={1.7} color="#E9C46A" brake />
          </div>
          <Person p={LO} x={560} y={980} h={560} eyes="sleepy" mouth={f > 1462 ? "o" : "flat"} armL={80} armR={80} sitting />
          <div style={{ position: "absolute", left: 360, top: 760, width: 400, height: 400, borderRadius: "50%", border: "34px solid #111", opacity: 0.85 }} />
          <div style={{ position: "absolute", left: 1040, top: 500, width: 340, height: 220, background: "#111", borderRadius: 20, border: "6px solid #555", scale: String(pop(f, 1383)) }}>
            <div style={{ position: "absolute", left: 20, top: 14, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#FFD23F" }}>⛽ BENSIN</div>
            <svg width={340} height={180} style={{ position: "absolute", top: 30 }}>
              <path d="M 60 150 A 110 110 0 0 1 280 150" fill="none" stroke="#444" strokeWidth={18} />
              <line x1={170} y1={150} x2={170 + Math.cos(Math.PI * (1 - interpolate(f, [1383, 1420], [0.9, 0.5], clamp))) * 100} y2={150 - Math.sin(Math.PI * (1 - interpolate(f, [1383, 1420], [0.9, 0.5], clamp))) * 100} stroke="#FF6B6B" strokeWidth={8} strokeLinecap="round" />
              <text x={50} y={176} fill="#fff" fontFamily={FONT} fontSize={24}>
                E
              </text>
              <text x={276} y={176} fill="#fff" fontFamily={FONT} fontSize={24}>
                F
              </text>
            </svg>
          </div>
        </div>
        <Big text="MOBIL KAGAK GERAK" at={1349} y={110} size={90} />
        {f > 1462 ? <div style={{ position: "absolute", left: 760, top: 720, fontFamily: HAND, fontSize: 90, color: C.yellow, scale: String(pop(f, 1462)), rotate: "-8deg", textShadow: "0 4px 0 #000" }}>*kruuuk*</div> : null}
      </Shot>
      {/* Jali smiles */}
      <Shot from={1476} to={1612} type="zoom">
        <Camera keys={[[1476, 1.2, -260, 40, 0, 1], [1612, 1.4, -300, 40, 0, 1]]}>
          <WarkopEnv mode="sunset">
            <Person p={JALI} x={640} y={1020} h={600} eyes="happy" mouth="smile" />
            <HotGlass x={760} y={870} h={140} steam />
          </WarkopEnv>
        </Camera>
        <Big text="PANTESAN SENYUM-SENYUM..." at={1540} y={140} size={90} />
      </Shot>
      {/* final */}
      <Shot from={1612} to={1778} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 45%, #1E6FB0, #0B2A55 80%)" }} />
        <Globe x={460} y={460} R={220} face glow="#9CFFB0" />
        <Big text="BUMI AMAN ✓" at={1612} x={460} y={800} size={90} color="#9CFFB0" />
        <div style={{ position: "absolute", left: 860, top: 220, width: 1000, height: 450, filter: f > 1660 ? "grayscale(1) brightness(0.8)" : undefined }}>
          <IndoMap x={0} y={0} w={1000} />
        </div>
        <Stamp text="INDONESIA LUMPUH" at={1660} x={1360} y={780} rot={-6} size={110} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S14 REALISTIS ================= */
const Got: React.FC<{ y: number; water: number; trash: number }> = ({ y, water, trash }) => (
  <svg width={1920} height={260} style={{ position: "absolute", left: 0, top: y }}>
    <rect x={0} y={0} width={1920} height={30} fill="#9AA0A6" />
    <rect x={0} y={30} width={1920} height={200} fill="#5C6370" />
    <rect x={0} y={230 - water * 180} width={1920} height={water * 180} fill="#6B8E5A" opacity={0.85} />
    {new Array(Math.round(trash * 24)).fill(0).map((_, i) => (
      <rect key={i} x={40 + i * 78} y={160 - (i % 3) * 30} width={40} height={30} rx={6} fill={["#E63946", "#F7F7F7", "#457B9D", "#E9C46A"][i % 4]} rotate={i * 20} />
    ))}
  </svg>
);

export const S14: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const clean = interpolate(f, [1000, 1120], [0, 1], clamp);
  return (
    <SceneWrap seg={seg} inType="iris">
      <Shot from={0} to={189} type="cut">
        <Burst a="#2BC4B6" b="#4AD6C9" speed={0.3} />
        <Mascot gStart={g} x={960} y={950} size={560} expr="penasaran" />
        <Big text="MAU NGERASAIN GETARANNYE?" at={31} y={150} size={96} />
      </Shot>
      <Shot from={189} to={376} type="whip">
        <Camera keys={[[189, 1.1, 0, 0, 0, 1], [376, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#0B1A3A, #2B4A7A)" }} />
          </Layer>
          <Layer depth={1}>
            <Stadium jumpAt={[230, 255, 280, 305]} />
          </Layer>
        </Camera>
        <div style={{ position: "absolute", left: 1240, top: 40, width: 620, height: 260, scale: String(pop(f, 321)) }}>
          <Seismo x={0} y={0} w={620} h={200} amp={(fr) => (fr > 330 ? 0.55 : 0.05)} label="KEREKAM ALAT" />
        </div>
        <Big text="SATU STADION AJE CUKUP" at={201} x={640} y={130} size={80} />
      </Shot>
      <Shot from={376} to={576} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#F28C28,#FFD23F)" }} />
        <Mascot gStart={g} x={1400} y={980} size={520} expr="mikir" />
        <div style={{ position: "absolute", left: 120, top: 260, width: 1000 }}>
          <Kinetic text="ADA CARA NYANG LEBIH AMPUH" at={467} size={110} accent={["AMPUH"]} accentColor="#fff" />
        </div>
      </Shot>
      <Shot from={576} to={889} type="whip">
        <Camera keys={[[576, 1, 0, 0, 0, 1], [889, 1.1, 0, 30, 0, 1]]}>
          <Layer depth={0.12}>
            <Sky mode="morning" />
          </Layer>
          <Layer depth={0.8}>
            <Ground y={760} />
            <House x={420} y={760} s={0.7} />
            <House x={1000} y={760} s={0.7} />
            <House x={1580} y={760} s={0.7} />
          </Layer>
          <Layer depth={1}>
            <Got y={820} water={0.3} trash={f > 713 ? 0.3 : 1} />
            {[
              [600, LO, 602],
              [960, DINDA, 636],
              [1320, NYAK, 667],
            ].map(([x, p, at], i) =>
              f >= (at as number) ? (
                <Person key={i} p={p as typeof LO} x={x as number} y={860} h={380} eyes="happy" mouth="smile" armR={60 + Math.sin(f / 4 + i) * 30} armL={20} holdR={<rect x={-6} y={-10} width={12} height={150} fill="#8D5B3A" />} />
              ) : null,
            )}
          </Layer>
        </Camera>
        <Big text="GOTONG ROYONG" at={576} y={120} size={140} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", gap: 30 }}>
          {[
            [602, "🧹 BERSIHIN GOT"],
            [636, "🤝 BANTU TETANGGA"],
            [667, "💪 KERJA BAKTI"],
          ].map(([at, t]) => (
            <div key={t as string} style={{ background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 18, padding: "8px 22px", fontFamily: FONT, fontWeight: 900, fontSize: 38, scale: String(pop(f, at as number)), opacity: f >= (at as number) ? 1 : 0 }}>
              {t}
            </div>
          ))}
        </div>
        <Big text="KAMPUNG BERUBAH BENERAN" at={809} y={820} size={80} color="#fff" rot={0} />
      </Shot>
      <Shot from={889} to={1131} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4, #CFEFFF)" }} />
        <Ground y={700} />
        <Got y={760} water={0.85 - clean * 0.6} trash={1 - clean} />
        {f < 988 ? (
          <Person p={LO} x={960} y={800} h={360} eyes="sleepy" mouth="flat" armR={60 + Math.sin(f / 4) * 20} />
        ) : (
          new Array(9).fill(0).map((_, i) => <Person key={i} p={[LO, DINDA, NYAK, JALI][i % 4]} x={140 + i * 205} y={800} h={340} eyes="happy" mouth="grin" armR={60 + Math.sin(f / 4 + i) * 30} />)
        )}
        <Big text={f < 988 ? "1 ORANG: KAGAK KERASA" : "1 KAMPUNG: BANJIR BERKURANG"} at={f < 988 ? 900 : 988} y={150} size={96} color={f < 988 ? "#fff" : "#9CFFB0"} />
      </Shot>
      <Shot from={1131} to={1272} type="flash">
        <Burst a="#27AE60" b="#2ECC71" speed={0.3} />
        <Mascot gStart={g} x={960} y={950} size={560} expr="terharu" />
        <Big text="EFEK NYANG BENERAN KERASA" at={1143} y={150} size={100} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S15 ENDING ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Shot from={0} to={216} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [216, 1.2, -60, 40, 0, 1]]}>
          <HouseEnv mode="sunset" doorOpen={f > 118 ? 1 : 0.2}>
            <Person p={LO} x={interpolate(f, [0, 110], [1500, 1150], clamp)} y={1020} h={520} eyes="sleepy" mouth="flat" flip />
            {f > 118 ? <Person p={NYAK} x={760} y={1000} h={520} eyes="happy" mouth="smile" armL={140} armR={140} /> : null}
          </HouseEnv>
        </Camera>
        <Big text="3 HARI KEMUDIAN..." at={18} y={130} size={110} color="#fff" />
        <InfoCard at={180} x={80} y={250} w={480} title="Lantai rumah" sub="masih utuh ✓" color="#27AE60" />
      </Shot>
      <Shot from={216} to={381} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
        <PhoneUI x={960} y={540} h={900} bg="#ECE5DD">
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 90, background: "#075E54", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, paddingTop: 44, paddingLeft: 24 }}>Grup Kantor 🔥</div>
          <Notif at={270} x={20} y={130} w={380} text="Dinda: TANTANGAN BARU!" icon="📣" />
          <Notif at={298} x={20} y={250} w={380} text="Dinda: hitung bareng ya..." icon="💬" />
          <Notif at={340} x={20} y={370} w={380} text="Semua: SIAP! 🙌" icon="👥" />
        </PhoneUI>
        <Narrator g={g} at={220} expr="curiga" />
      </Shot>
      <Shot from={381} to={475} type="flash">
        <Burst a="#F28C28" b="#FFB347" speed={0.5} />
        <Countdown marks={[[381, "1"], [394, "2"], [412, "3"], [424, "PULANG!"]]} />
        <Confetti from={424} n={60} />
        <Mascot gStart={g} x={960} y={1060} size={380} expr="ngakak" acts={[["jump", 426]]} />
      </Shot>
      <Shot from={475} to={751} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#3D7DD8,#9ED0FF)" }} />
        <Bokeh n={18} seed="q" color="#fff" opacity={0.5} />
        <div style={{ position: "absolute", left: 90, top: 200, width: 1150 }}>
          <Kinetic text="APA JADINYA KALO SEMUA ORANG INDONESIA" at={526} size={96} stagger={5} accent={["SEMUA"]} />
          <Kinetic text="NGELAKUIN HAL NYANG SAMA BARENGAN?" at={663} size={96} stagger={5} accent={["BARENGAN?"]} />
        </div>
        <Mascot gStart={g} x={1530} y={980} size={520} expr="penasaran" />
      </Shot>
      <Shot from={751} to={872} type="whip">
        <AbsoluteFill style={{ background: "#F7F7F7" }} />
        <div style={{ position: "absolute", left: 260, top: 300, width: 1400, height: 300, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 30, padding: 40, fontFamily: FONT, fontSize: 52, color: "#777", boxShadow: "0 16px 0 rgba(0,0,0,0.15)" }}>
          💬 Tulis komentar...
          <span style={{ color: C.ink, fontWeight: 700 }}>{"Gimana kalo semua orang buang sampah barengan ke tempatnya?".slice(0, Math.max(0, Math.floor((f - 770) * 1.6)))}</span>
          <span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>|</span>
        </div>
        <Big text="TULIS DI KOMEN!" at={751} y={180} size={130} />
        <Big text="NYANG PALING RAME, GUE BAHAS!" at={787} y={760} size={80} color="#fff" rot={0} />
      </Shot>
      <Shot from={872} to={1015} type="zoom">
        <Burst a="#F28C28" b="#F7A440" />
        <Bokeh n={18} color="#FFF3C4" seed="bye" opacity={0.5} />
        <Mascot gStart={g} x={960} y={820} size={560} expr="happy" acts={[["hop", 883], ["hop", 932]]} />
        <AbsoluteFill style={{ alignItems: "center", top: 820 }}>
          <div style={{ scale: String(pop(f, 880, 9)), fontFamily: DISPLAY, fontSize: 130, color: "#fff", WebkitTextStroke: `9px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 10px 0 ${C.ink}` }}>SAMPE KETEMU LAGI!</div>
        </AbsoluteFill>
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#14183A,#2B2F6A)" }} />
      <Bokeh n={20} seed="es" color="#2BD2FF" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div>
      </AbsoluteFill>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />
      ))}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <Mascot gStart={g} x={1617} y={800} size={400} expr="happy" talk={false} enterAt={30} />
      <div style={{ position: "absolute", left: 170, top: 680, width: 1200, fontFamily: FONT, fontSize: 28, color: "rgba(255,255,255,0.75)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Cerita "lo" di video ini ilustrasi fiksi. Jumlah penduduk ±284,7 juta (proyeksi BPS 2025). Berat rata-rata 55 kg adalah asumsi. Pergeseran bumi: perkiraan kasar, jauh lebih kecil dari atom (Live Science, HowStuffWorks). Gempa "Beast Quake" Seattle 2011 ±M2. Mudik Lebaran 2025 ±154,6 juta orang (Kemenhub). Luas Jakarta ±662 km².
      </div>
    </SceneWrap>
  );
};
