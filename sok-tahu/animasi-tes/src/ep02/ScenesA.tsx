import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, Seg, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Kinetic, Stamp, Neon, InfoCard, SceneWrap, Vignette } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, NYAK } from "./People";
import { HotGlass, BodyScale } from "./Props";
import { Shot, Bubble, Narrator, HouseEnv, WarkopEnv, BedroomEnv, Burst, SubscribeBtn } from "./kit";
import { Motor } from "./Sets";
import { IndoMap, SeaBg, Globe, Crowd, Seismo, Atom, Monas, PhoneUI, Notif, TollJam, Plane, Ship, Balance, Big, Count } from "./World";

export type SP = { seg: Seg; g: number };

const jt = (n: number) => `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 0 })} JUTA`;

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#F28C28" b="#F7A440" />
      <Bokeh n={18} color="#FFF3C4" seed="intro" opacity={0.5} />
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
  const col = label === "PULANG" ? "#FF6B6B" : label === "HARI H" ? "#FFD23F" : "#2BD2FF";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1F2A4A, #070A14 75%)" }} />
      <Bokeh n={22} color={col} seed={`card${label}`} opacity={0.35} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <Crowd rows={4} perRow={30} top={880} bottom={1120} jumps={label === "PULANG" ? [] : [20, 52]} spread={4} seed={label} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 80 }}>
        <div style={{ scale: String(interpolate(f, [0, 90], [0.92, 1.06])) }}>
          <Neon text={label} color={col} size={label.length > 8 ? 170 : 220} />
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
  return (
    <SceneWrap seg={seg} inType="zoom">
      {/* 1. question */}
      <Shot from={0} to={166} type="cut">
        <Burst a="#1E6FB0" b="#2D86C9" speed={0.25} />
        <Bokeh n={14} seed="h1" color="#fff" opacity={0.3} />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 80, paddingBottom: 160 }}>
          <div style={{ width: 1050 }}>
            <Kinetic text="SEMUA ORANG LOMPAT BARENGAN," at={30} size={130} accent={["LOMPAT"]} stagger={6} />
            <Kinetic text="BUMI GESER?" at={124} size={170} accent={["GESER?"]} accentColor="#FF6B6B" />
          </div>
        </AbsoluteFill>
        <Globe x={1480} y={470} R={250} shiftY={f > 151 ? Math.sin(f * 2) * interpolate(f, [151, 166], [14, 0], clamp) : 0} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.95 }}>
          <Crowd rows={3} perRow={20} top={950} bottom={1120} jumps={[75, 101]} spread={5} seed="h1c" />
        </div>
      </Shot>
      {/* 2. sini gue buktiin */}
      <Shot from={166} to={227} type="whip">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <Mascot gStart={g} x={960} y={900} size={560} expr="semangat" acts={[["hop", 170], ["hop", 198]]} />
        <Big text="SINI GUE BUKTIIN!" at={170} y={170} size={130} />
      </Shot>
      {/* 3. 285 juta orang */}
      <Shot from={227} to={393} type="zoom">
        <Camera keys={[[227, 1.15, 0, 0, 0, 1], [393, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={320} light={{ WIB: (f % 30) / 30, WITA: ((f + 10) % 30) / 30, WIT: ((f + 20) % 30) / 30 }} />
          </Layer>
        </Camera>
        <Count at={239} dur={110} to={284670000} size={150} x={960} y={190} color={C.yellow} />
        <Big text="ORANG INDONESIA" at={350} y={320} size={80} color="#fff" rot={0} />
        <Narrator g={g} at={230} expr="semangat" />
      </Shot>
      {/* 4. all jump same second */}
      <Shot from={393} to={475} type="flash">
        <Camera keys={[[393, 1.2, 0, 40, 0, 1], [475, 1, 0, 0, 0, 1]]} shake={[{ at: 432, len: 20, amp: 16 }]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4, #CFEFFF)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={700} h={560} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={10} perRow={30} top={560} bottom={1150} jumps={[405]} spread={3} seed="s1j" />
          </Layer>
        </Camera>
        <Big text="DI DETIK NYANG SAMA" at={411} y={130} size={110} />
      </Shot>
      {/* 5. seismometer */}
      <Shot from={475} to={531} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B3A55,#16213A)" }} />
        <Seismo x={360} y={250} w={1200} h={420} amp={(fr) => interpolate(fr, [470, 498, 520, 560], [0.03, 0.9, 0.4, 0.05], clamp)} />
        <Big text="NYATET GETARAN" at={498} y={140} size={90} color="#fff" rot={0} />
      </Shot>
      {/* 6. but earth? */}
      <Shot from={531} to={659} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #152B55, #050A18 75%)" }} />
        <Bokeh n={30} seed="stars" color="#fff" opacity={0.6} size={[2, 6]} />
        <Globe x={960} y={500} R={300} face spin={0.4} />
        <Stamp text="KAGAK GESER" at={585} x={960} y={130} rot={-6} />
        <div style={{ position: "absolute", left: 1330, top: 260, fontFamily: HAND, fontSize: 56, color: "#fff", opacity: appear(f, 614), rotate: "6deg" }}>...seujung kuku pun!</div>
        <Narrator g={g} at={540} expr="songong" x={320} flip />
      </Shot>
      {/* 7. 3 days later stuck */}
      <Shot from={659} to={828} type="flash">
        <Camera keys={[[659, 1.25, 0, 60, 0, 1], [828, 1.05, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#1B1F3B 0%, #3B2A5A 45%, #F28C28 100%)" }} />
          </Layer>
          <Layer depth={1}>
            <TollJam night />
          </Layer>
        </Camera>
        <Big text="3 HARI KEMUDIAN..." at={664} y={160} size={120} color="#FF6B6B" />
        <InfoCard at={742} x={110} y={300} w={520} title="Jutaan orang" sub="...masih kejebak di jalan" color={C.red} />
      </Shot>
      {/* 8. LAH KOK BISA */}
      <Shot from={828} to={872} type="flash">
        <Camera keys={[[828, 1.3, 0, 0, 0, 1], [872, 1, 0, 0, 0, 1]]} shake={[{ at: 842, len: 20, amp: 18 }]}>
          <Layer depth={0.3}>
            <Burst a="#2B1D14" b="#3D2A1E" speed={0.6} />
          </Layer>
          <Layer depth={1}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300 }}>
              <Neon text="LAH, KOK BISA?" color={C.yellow} size={170} />
            </AbsoluteFill>
          </Layer>
        </Camera>
        <Mascot gStart={g} x={960} y={1060} size={500} expr="kaget" acts={[["recoil", 832], ["shake", 842]]} />
      </Shot>
      {/* 9. earth safe, Indonesia paralysed */}
      <Shot from={872} to={963} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1E6FB0, #0B2A55 80%)" }} />
        <Globe x={960} y={470} R={270} face spin={0.5} glow="#9CFFB0" />
        <Big text="BUMI AMAN ✓" at={910} y={820} size={130} color="#9CFFB0" />
      </Shot>
      <Shot from={963} to={1136} type="whip">
        <Camera keys={[[963, 1, 0, 0, 0, 1], [1136, 1.18, 0, 0, 0, 1]]} shake={[{ at: 1061, len: 26, amp: 14 }]}>
          <Layer depth={0.3}>
            <SeaBg night />
          </Layer>
          <Layer depth={1}>
            <div style={{ filter: f > 1061 ? `grayscale(${interpolate(f, [1061, 1080], [0, 1], clamp)})` : undefined, position: "absolute", inset: 0 }}>
              <IndoMap x={160} y={320} />
            </div>
          </Layer>
        </Camera>
        <AbsoluteFill style={{ background: "#B00020", opacity: f > 1061 ? 0.22 + Math.sin(f / 4) * 0.08 : 0, mixBlendMode: "multiply" }} />
        <Big text="SATU HAL..." at={997} y={170} size={110} color="#fff" rot={0} />
        <Stamp text="LUMPUH TOTAL" at={1061} x={960} y={560} rot={-8} size={150} />
        <Narrator g={g} at={968} expr="curiga" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 PEMICU ================= */
const Newspaper: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 24], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: "absolute", left: 960, top: 520, width: 1100, height: 700, translate: "-50% -50%", rotate: `${(1 - p) * 720 - 3}deg`, scale: String(0.1 + p * 0.9), background: "#F5F0E1", border: `6px solid ${C.ink}`, borderRadius: 10, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", padding: 40, fontFamily: "Georgia, serif", color: "#222" }}>
      <div style={{ textAlign: "center", fontSize: 54, fontWeight: 900, borderBottom: "5px double #222", paddingBottom: 10, letterSpacing: 6 }}>KABAR SOK TAHU</div>
      <div style={{ fontFamily: DISPLAY, fontSize: 108, lineHeight: 1, marginTop: 24, textAlign: "center" }}>ANAK JAKARTA BIKIN BUMI GESER!</div>
      <div style={{ display: "flex", gap: 30, marginTop: 30 }}>
        <div style={{ width: 380, height: 260, background: "#ccc", position: "relative", overflow: "hidden", border: "4px solid #222" }}>
          <Person p={LO} x={190} y={300} h={300} mouth="grin" eyes="happy" armL={150} armR={150} bob={false} />
        </div>
        <div style={{ flex: 1, fontSize: 26, lineHeight: 1.5, color: "#555" }}>{"Lorem ipsum dolor sit amet, para ilmuwan sedunia kaget berat. ".repeat(4)}</div>
      </div>
    </div>
  );
};

export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="whip">
      {/* 1. one video */}
      <Shot from={0} to={130} type="cut">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
        <PhoneUI x={960} y={520} h={820} rot={Math.sin(f / 20) * 2}>
          <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", scale: String(pop(f, 30)) }}>
              <div style={{ width: 0, height: 0, borderLeft: "50px solid #E62117", borderTop: "30px solid transparent", borderBottom: "30px solid transparent", marginLeft: 12 }} />
            </div>
          </AbsoluteFill>
        </PhoneUI>
        <Big text="SATU VIDEO" at={59} x={460} y={300} size={120} rot={-8} />
        <Narrator g={g} at={10} expr="curiga" />
      </Shot>
      {/* 2. bedroom scrolling */}
      <Shot from={130} to={246} type="fade">
        <Camera keys={[[130, 1, 0, 0, 0, 1], [246, 1.3, -60, 120, 0, 1]]}>
          <BedroomEnv>
            <Person p={LO} x={900} y={930} h={520} sitting eyes="sleepy" mouth="flat" armR={95} armL={60} holdR={<g transform="translate(-22 -70)"><rect width={44} height={80} rx={8} fill="#111" /><rect x={4} y={6} width={36} height={66} rx={5} fill="#7FD1FF" /></g>} headTilt={8} />
          </BedroomEnv>
        </Camera>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(127,209,255,0.0), rgba(10,10,40,0.45) 70%)" }} />
      </Shot>
      {/* 3. the video claim */}
      <Shot from={246} to={436} type="zoom">
        <AbsoluteFill style={{ background: "#05060F" }} />
        <Bokeh n={40} seed="stars2" color="#fff" opacity={0.7} size={[2, 5]} />
        {(() => {
          const a = interpolate(f, [246, 392], [0, 1.6], clamp);
          const out = interpolate(f, [392, 430], [0, 1], { ...clamp, easing: (t) => t * t });
          const R = 360;
          const gx = 960 + Math.cos(a) * R + out * 1400;
          const gy = 560 + Math.sin(a) * R * 0.45 - out * 500;
          return (
            <>
              <svg width={1920} height={1080} style={{ position: "absolute" }}>
                <ellipse cx={960} cy={560} rx={R} ry={R * 0.45} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={4} strokeDasharray="14 14" />
              </svg>
              <div style={{ position: "absolute", left: 860, top: 460, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, #FFF6A0, #FFB300 60%, #FF6A00)", boxShadow: "0 0 120px #FFB300" }} />
              <Globe x={gx} y={gy} R={90} spin={1.5} />
            </>
          );
        })()}
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", opacity: appear(f, 250), textShadow: "0 4px 0 #000" }}>"KALO SEMUA LOMPAT BARENGAN..."</div>
        <Big text="BUMI KELUAR ORBIT!" at={392} y={820} size={120} color="#FF6B6B" />
        <div style={{ position: "absolute", right: 40, top: 40, background: "#E62117", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, padding: "6px 18px", borderRadius: 8 }}>VIRAL 🔥</div>
      </Shot>
      {/* 4. lo panas -> challenge */}
      <Shot from={436} to={545} type="flash">
        <Burst a="#C0392B" b="#E74C3C" speed={0.5} />
        <Person p={LO} x={560} y={1060} h={700} eyes="wide" mouth="grin" armL={f > 470 ? 160 : 30} armR={f > 470 ? 120 : 30} />
        <PhoneUI x={1330} y={540} h={760} rot={4}>
          <div style={{ padding: "70px 26px", fontFamily: FONT, color: "#fff" }}>
            <div style={{ fontWeight: 900, fontSize: 30, opacity: 0.7 }}>Postingan baru</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 72, color: C.yellow, marginTop: 20, scale: String(pop(f, 481)) }}>TANTANGAN:</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 64, marginTop: 8, opacity: appear(f, 498) }}>LOMPAT BARENG INDONESIA!</div>
            <div style={{ fontWeight: 900, fontSize: 34, color: "#2BD2FF", marginTop: 24, opacity: appear(f, 515) }}>#LOMPATBARENG</div>
          </div>
        </PhoneUI>
        <Big text="PANAS!" at={441} x={520} y={200} size={140} color="#FFD23F" rot={-10} />
      </Shot>
      {/* 5. Dinda shares */}
      <Shot from={545} to={679} type="whip">
        <Camera keys={[[545, 1.1, 0, 30, 0, 1], [679, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(160deg,#FF9AC1,#FFD6E7)" }} />
          </Layer>
          <Layer depth={0.6}>
            <Bokeh n={20} seed="dinda" color="#fff" opacity={0.6} />
          </Layer>
          <Layer depth={1}>
            <Person p={DINDA} x={760} y={1060} h={720} eyes="happy" mouth="open" armR={100} talking holdR={<g transform="translate(-22 -70)"><rect width={44} height={80} rx={8} fill="#111" /><rect x={4} y={6} width={36} height={66} rx={5} fill="#FF9AC1" /></g>} />
          </Layer>
        </Camera>
        <InfoCard at={568} x={1150} y={220} w={560} title="Dinda" sub="ratu medsos kantor lo" color="#E86A92" />
        <Notif at={629} x={1150} y={520} text="Dinda membagikan #LOMPATBARENG" icon="🔁" />
      </Shot>
      {/* 6. notifications explode */}
      <Shot from={679} to={952} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
        <PhoneUI x={560} y={540} h={880} rot={-3}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            {new Array(24).fill(0).map((_, i) => {
              const at = 725 + i * 9;
              if (f < at) return null;
              const yy = 70 + i * 90 - Math.max(0, f - 760) * 3.2;
              return (
                <div key={i} style={{ position: "absolute", left: 18, right: 18, top: yy, height: 76, background: "#fff", borderRadius: 18, display: "flex", alignItems: "center", gap: 12, padding: "0 14px", fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.ink, scale: String(pop(f, at, 12)) }}>
                  <span style={{ fontSize: 30 }}>{["❤️", "🔁", "💬", "➕"][i % 4]}</span> {["@budi", "@sri_ayu", "@kevin.j", "@mamah_dedeh", "@ucok88", "@nengsih"][i % 6]} ikut #LOMPATBARENG
                </div>
              );
            })}
          </div>
        </PhoneUI>
        <Big text="MELEDAK!" at={758} x={560} y={120} size={110} color="#FF6B6B" rot={-6} />
        <div style={{ position: "absolute", left: 1000, top: 200, width: 820 }}>
          {[
            [808, "1 JUTA"],
            [859, "10 JUTA"],
            [912, "100 JUTA"],
          ].map(([at, t], i) => (
            <div key={i} style={{ fontFamily: DISPLAY, fontSize: 110 + i * 40, color: i === 2 ? C.yellow : "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}`, scale: String(pop(f, at as number, 9)), opacity: f >= (at as number) ? 1 : 0, lineHeight: 1.1 }}>
              {t}
            </div>
          ))}
        </div>
      </Shot>
      {/* 7. yakin banget */}
      <Shot from={952} to={1198} type="flash">
        <Camera keys={[[952, 1, 0, 0, 0, 1], [1198, 1.12, 0, 0, 0, 1]]} shake={[{ at: 1155, len: 30, amp: 14 }]}>
          <Layer depth={0.3}>
            <Burst a="#F28C28" b="#FFB347" speed={0.35} />
          </Layer>
          <Layer depth={1}>
            <Globe x={1450} y={520} R={230} shiftY={f > 1155 ? Math.sin(f * 2.5) * 10 : 0} />
            <Mascot gStart={g} x={560} y={900} size={560} expr={f > 1118 ? "semangat" : "songong"} acts={[["jump", 1118], ["hop", 1155]]} />
          </Layer>
        </Camera>
        <Count at={1011} dur={90} from={100000000} to={280000000} fmt={(n) => jt(n)} size={130} x={1300} y={170} color={C.yellow} />
        <Big text="BUMI PASTI GESER!" at={1155} x={1300} y={820} size={100} color="#FF6B6B" />
      </Shot>
      {/* 8. newspaper */}
      <Shot from={1198} to={1409} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #3B2A5A, #120D20 80%)" }} />
        <Bokeh n={20} seed="np" color="#FFD23F" opacity={0.3} />
        <Newspaper at={1248} />
        <Narrator g={g} at={1200} expr="cinta" />
      </Shot>
      {/* 9. TV + fame */}
      <Shot from={1409} to={1611} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#16213A,#2B3A55)" }} />
        <div style={{ position: "absolute", left: 360, top: 120, width: 1200, height: 700, background: "#111", borderRadius: 40, border: "18px solid #333", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", overflow: "hidden" }}>
          <AbsoluteFill style={{ background: "linear-gradient(#3D7DD8,#9ED0FF)" }} />
          <Person p={LO} x={600} y={760} h={640} mouth="grin" eyes="happy" armR={f > 1478 ? 120 : 20} talking />
          <div style={{ position: "absolute", left: 30, top: 30, background: "#E62117", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 34, padding: "4px 18px", borderRadius: 6 }}>● LIVE</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: C.yellow, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "12px 30px", opacity: appear(f, 1478) }}>WAWANCARA EKSKLUSIF: SI PENGGESER BUMI</div>
        </div>
        {[1430, 1470, 1510, 1540, 1570].map((t) => (f >= t && f < t + 5 ? <AbsoluteFill key={t} style={{ background: "#fff", opacity: 0.6 }} /> : null))}
        {[0, 1, 2].map((i) => {
          const at = 1534 + i * 10;
          return f >= at ? (
            <div key={i} style={{ position: "absolute", left: [90, 1580, 1500][i], top: [700, 640, 120][i], width: 260, height: 300, background: "#fff", padding: 12, rotate: `${[-10, 8, -6][i]}deg`, scale: String(pop(f, at)), boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }}>
              <div style={{ position: "relative", width: "100%", height: 220, background: "#9ED0FF", overflow: "hidden" }}>
                <Person p={LO} x={118} y={250} h={240} mouth="grin" eyes="happy" bob={false} />
              </div>
              <div style={{ fontFamily: HAND, fontSize: 26, textAlign: "center", color: C.ink }}>pahlawan!</div>
            </div>
          ) : null;
        })}
      </Shot>
    </SceneWrap>
  );
};

/* ================= S03 FAKTA BERAT ================= */
const Board: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#2F4F3A", backgroundImage: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.08), transparent 60%)" }}>
    <div style={{ position: "absolute", inset: 30, border: "22px solid #8D5B3A", borderRadius: 16 }} />
    {children}
  </AbsoluteFill>
);
const Chalk: React.FC<{ at: number; x: number; y: number; size?: number; color?: string; children: React.ReactNode }> = ({ at, x, y, size = 80, color = "#F5F5F0", children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 14], [0, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontSize: size, color, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, whiteSpace: "nowrap", textShadow: "0 0 2px rgba(255,255,255,0.5)" }}>{children}</div>;
};

export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={80} type="cut">
        <Burst a="#2F4F3A" b="#3E6A4E" speed={0.3} />
        <Mascot gStart={g} x={960} y={900} size={560} expr="mikir" acts={[["recoil", 8]]} />
        <Big text="EITS, BENTAR!" at={10} y={170} size={140} />
      </Shot>
      <Shot from={80} to={583} type="fade">
        <Camera keys={[[80, 1, 0, 0, 0, 1], [345, 1.04, 0, 0, 0, 1], [583, 1.1, -40, 0, 0, 1]]}>
          <Layer depth={1}>
            <Board>
              <div style={{ position: "absolute", left: 140, top: 200 }}>
                <Person p={LO} x={170} y={560} h={460} bob={false} mouth="smile" />
              </div>
              <BodyScale x={310} y={830} w={360} kg={f > 181 ? 55 : 0} />
              <Chalk at={181} x={560} y={240} size={110}>
                ± 55 kg / orang
              </Chalk>
              <Chalk at={259} x={580} y={370} size={56} color="#FFD23F">
                (ASUMSI, udah termasuk anak-anak)
              </Chalk>
              <Chalk at={345} x={560} y={500} size={100}>
                × 284,7 juta orang
              </Chalk>
              <div style={{ position: "absolute", left: 560, top: 630, width: 1100, height: 8, background: "#F5F5F0", opacity: appear(f, 484), borderRadius: 4 }} />
              <Chalk at={500} x={560} y={660} size={120} color="#9CFFB0">
                ≈ 15,6 MILIAR kg
              </Chalk>
            </Board>
          </Layer>
        </Camera>
        <Narrator g={g} at={90} expr="mikir" />
      </Shot>
      {/* balance */}
      <Shot from={583} to={860} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#0B1A3A, #1E3A6B)" }} />
        <Bokeh n={24} seed="bal" color="#fff" opacity={0.5} size={[2, 5]} />
        <Balance
          tilt={interpolate(f, [600, 640, 700], [0, 0, -18], { ...clamp, easing: easeOut })}
          left={
            <div style={{ position: "absolute", bottom: 0, left: 120, width: 160, height: 120 }}>
              <Crowd rows={3} perRow={6} top={50} bottom={110} seed="mini" width={160} />
            </div>
          }
          right={<Globe x={200} y={300} R={f > 615 ? 230 : 120} face />}
        />
        <div style={{ position: "absolute", left: 230, top: 560, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", opacity: appear(f, 600) }}>KITE SEMUA</div>
        <Big text="380 TRILIUN KALI" at={705} y={150} size={150} />
        <Big text="LEBIH BERAT" at={789} y={290} size={90} color="#fff" rot={0} />
      </Shot>
      <Shot from={860} to={960} type="flash">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <Big text="TRILIUN, BOS." at={860} y={280} size={180} />
        <Stamp text="BUKAN JUTA" at={899} x={960} y={520} rot={-8} size={130} />
        <Mascot gStart={g} x={960} y={1060} size={420} expr="songong" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S04 PERSIAPAN ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const spoon = Math.sin(f / 6) * 22;
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={73} type="cut">
        <Burst a="#3D7DD8" b="#5A95E6" speed={0.4} />
        <Person p={LO} x={960} y={1080} h={760} eyes="open" mouth="grin" armL={150} armR={20} />
        <Big text="KAGAK MUNDUR!" at={42} y={160} size={140} />
      </Shot>
      {/* Nyak panic */}
      <Shot from={73} to={309} type="zoom">
        <Camera keys={[[73, 1, 0, 0, 0, 1], [233, 1.2, 160, 60, 0, 1], [309, 1.25, 160, 60, 0, 1]]} shake={[{ at: 278, len: 26, amp: 16 }]}>
          <HouseEnv mode="day" doorOpen={0.8}>
            <div style={{ position: "absolute", inset: 0, translate: `${Math.sin(f * 1.5) * (f > 122 ? 4 : 0)}px 0` }}>
              <Person p={NYAK} x={760} y={1010} h={560} eyes="wide" mouth="o" armL={f > 122 ? 150 + Math.sin(f / 3) * 15 : 20} armR={f > 122 ? 150 + Math.cos(f / 3) * 15 : 20} />
            </div>
          </HouseEnv>
        </Camera>
        <Bubble at={158} out={300} x={980} y={150} w={640} text="Lantai rumah kite kuat kagak nih? Ntar ambrol!" />
        {f > 278 ? (
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d="M 600 1060 L 680 1000 L 650 960 L 760 920 L 740 880 L 840 860" stroke={C.ink} strokeWidth={8} fill="none" strokeDasharray={600} strokeDashoffset={interpolate(f, [278, 292], [600, 0], clamp)} />
          </svg>
        ) : null}
        <Narrator g={g} at={80} expr="takut" />
      </Shot>
      {/* warkop Jali */}
      <Shot from={309} to={736} type="whip">
        <Camera keys={[[309, 1, 0, 0, 0, 1], [440, 1, 0, 0, 0, 1], [565, 1.35, -280, 40, 0, 1], [736, 1.4, -300, 40, 0, 1]]}>
          <WarkopEnv mode="sunset">
            <Person p={LO} x={1250} y={1030} h={560} eyes="happy" mouth="smile" armR={f > 393 ? 70 : 10} flip />
            <Person p={JALI} x={640} y={1020} h={600} eyes={f > 580 ? "happy" : "sleepy"} mouth={f > 580 && f < 690 ? "open" : "smile"} talking={f > 580 && f < 690} armR={60 + spoon * 0.3} />
            <HotGlass x={760} y={870} h={140} steam />
            <div style={{ position: "absolute", left: 742, top: 690, width: 8, height: 120, background: "#C0C0C0", rotate: `${spoon}deg`, transformOrigin: "50% 100%", borderRadius: 4 }} />
          </WarkopEnv>
        </Camera>
        <InfoCard at={366} x={90} y={120} w={480} title="Bang Jali" sub="juragan warkop" color={C.coffee} out={520} />
        <Bubble at={580} out={730} x={900} y={160} w={720} size={58} text="Lompat mah gampang, Tong. Pulangnye nyang susah." color="#FFF4DE" />
      </Shot>
      {/* laugh it off */}
      <Shot from={736} to={1024} type="zoom">
        <Camera keys={[[736, 1.1, 0, 0, 0, 1], [1024, 1, 0, 0, 0, 1]]}>
          <WarkopEnv mode="sunset">
            <div style={{ position: "absolute", inset: 0, translate: `0 ${Math.abs(Math.sin(f / 4)) * -10}px` }}>
              <Person p={LO} x={960} y={1050} h={680} eyes="happy" mouth="grin" armL={40 + Math.abs(Math.sin(f / 4)) * 30} armR={140} />
            </div>
          </WarkopEnv>
        </Camera>
        <Big text="HAHAHA!" at={764} x={500} y={250} size={130} rot={-10} />
        <Bubble at={847} out={1020} x={1150} y={150} w={620} text="Orang mau bikin sejarah, die mikirin pulang." />
        <Narrator g={g} at={740} expr="ngakak" />
      </Shot>
      {/* announcement */}
      <Shot from={1024} to={1268} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#14183A,#2B2F6A)" }} />
        <Bokeh n={20} seed="ann" color="#2BD2FF" opacity={0.4} />
        <PhoneUI x={960} y={540} h={900}>
          <div style={{ padding: "80px 30px", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
            <div style={{ fontWeight: 900, fontSize: 34, color: "#2BD2FF" }}>📢 PENGUMUMAN</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 90, marginTop: 30, opacity: appear(f, 1098) }}>MINGGU</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, opacity: appear(f, 1156) }}>12.00</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 56, marginTop: 20, opacity: appear(f, 1203) }}>SEMUA LOMPAT BARENGAN!</div>
            <div style={{ fontWeight: 900, fontSize: 30, color: "#2BD2FF", marginTop: 20, opacity: appear(f, 1235) }}>#LOMPATBARENG</div>
          </div>
        </PhoneUI>
      </Shot>
      {/* remember 3 */}
      <Shot from={1268} to={1463} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3B2A5A, #0B0818 75%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
          <div style={{ scale: String(pop(f, 1326, 8) * (1 + Math.sin(f / 8) * 0.03)) }}>
            <Neon text="3" color="#FFD23F" size={480} />
          </div>
        </AbsoluteFill>
        <Big text="INGET ANGKA INI" at={1268} y={120} size={90} color="#fff" rot={0} />
        <Big text="NTAR KEPAKE." at={1372} y={820} size={80} color="#FFD23F" rot={2} />
        <Narrator g={g} at={1280} expr="curiga" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S05 SOK TAHU 1 ================= */
const MiniHouse: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#F4A261" }) => (
  <svg width={120 * s} height={110 * s} viewBox="0 0 120 110" style={{ position: "absolute", left: x - 60 * s, top: y - 110 * s }}>
    <path d="M 10 50 L 60 8 L 110 50 Z" fill="#C0392B" stroke={C.ink} strokeWidth={5} />
    <rect x={20} y={50} width={80} height={56} fill={c} stroke={C.ink} strokeWidth={5} />
    <rect x={50} y={70} width={20} height={36} fill="#6B4226" />
  </svg>
);

export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="iris">
      {/* question split */}
      <Shot from={0} to={190} type="cut">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, background: "#8FD3F4", overflow: "hidden" }}>
          <Crowd rows={6} perRow={14} top={560} bottom={1000} seed="split" width={960} />
          <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", opacity: appear(f, 81) }}>NGUMPUL?</div>
        </div>
        <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, background: "#9CDB8F", overflow: "hidden" }}>
          {new Array(9).fill(0).map((_, i) => (
            <MiniHouse key={i} x={130 + (i % 3) * 300} y={480 + Math.floor(i / 3) * 220} s={1.3} c={["#F4A261", "#E9C46A", "#F7F7F7"][i % 3]} />
          ))}
          <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", opacity: appear(f, 150) }}>DI RUMAH?</div>
        </div>
        <div style={{ position: "absolute", left: 950, top: 0, width: 20, height: 1080, background: C.ink }} />
        <Mascot gStart={g} x={960} y={760} size={380} expr="bingung" />
      </Shot>
      {/* sabang-merauke */}
      <Shot from={190} to={448} type="whip">
        <Camera keys={[[190, 1, 0, 0, 0, 1], [448, 1.08, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={300} pins={f > 358 ? ["Sabang", "Merauke"] : f > 337 ? ["Sabang"] : []} pinAt={337} />
          </Layer>
        </Camera>
        <Big text="NGAPAIN REPOT NGUMPUL!" at={208} y={150} size={100} />
        <Big text="PASTI LEBIH DAHSYAT!" at={400} y={820} size={110} color="#FF6B6B" />
        <Narrator g={g} at={195} expr="songong" acts={[["hop", 269]]} />
      </Shot>
      {/* eh kagak ding */}
      <Shot from={448} to={487} type="flash">
        <Burst a="#E86A92" b="#F49AB8" speed={0.3} />
        <Mascot gStart={g} x={960} y={950} size={560} expr="malu" acts={[["squash", 452]]} />
        <Big text="EH, KAGAK DING." at={450} y={170} size={130} />
      </Shot>
      {/* round earth cancels out */}
      <Shot from={487} to={922} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #152B55, #050A18 75%)" }} />
        <Bokeh n={30} seed="st5" color="#fff" opacity={0.6} size={[2, 5]} />
        <Globe x={960} y={540} R={300} spin={0.3} />
        {new Array(8).fill(0).map((_, i) => {
          const at = i < 1 ? 545 : i < 2 ? 635 : 680 + i * 6;
          if (f < at) return null;
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const cx = 960 + Math.cos(a) * 345,
            cy = 540 + Math.sin(a) * 345;
          const cancel = interpolate(f, [841, 898], [1, 0.15], clamp);
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: cx - 30, top: cy - 40, width: 60, height: 80, rotate: `${(a * 180) / Math.PI + 90}deg`, scale: String(pop(f, at)) }}>
                <svg width={60} height={80} viewBox="0 0 60 80">
                  <circle cx={30} cy={16} r={14} fill="#E7B48A" stroke={C.ink} strokeWidth={3} />
                  <rect x={14} y={30} width={32} height={46} rx={12} fill={["#E63946", "#F4A261", "#2A9D8F", "#457B9D"][i % 4]} stroke={C.ink} strokeWidth={3} />
                </svg>
              </div>
              <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: appear(f, at + 6) }}>
                <defs>
                  <marker id={`ar${i}`} markerWidth={6} markerHeight={6} refX={3} refY={3} orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill={C.yellow} />
                  </marker>
                </defs>
                <line x1={960 + Math.cos(a) * 290} y1={540 + Math.sin(a) * 290} x2={960 + Math.cos(a) * (290 - 150 * cancel)} y2={540 + Math.sin(a) * (290 - 150 * cancel)} stroke={C.yellow} strokeWidth={14} markerEnd={`url(#ar${i})`} />
              </svg>
            </React.Fragment>
          );
        })}
        <Big text="ARAHNYE BEDA-BEDA" at={761} y={110} size={90} color="#fff" rot={0} />
        <Stamp text="SALING NGEBATALIN" at={881} x={960} y={820} rot={-5} size={100} />
        <Narrator g={g} at={490} expr="mikir" />
      </Shot>
      {/* converge to one place */}
      <Shot from={922} to={1074} type="whip">
        <Camera keys={[[922, 1, 0, 0, 0, 1], [1074, 1.15, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={300} pins={["Jakarta"]} pinAt={1004} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              {new Array(26).fill(0).map((_, i) => {
                const sx = 200 + ((i * 397) % 1500),
                  sy = 340 + ((i * 211) % 420);
                const p = interpolate(f, [940 + (i % 9) * 6, 1000 + (i % 9) * 6], [0, 1], { ...clamp, easing: easeOut });
                return <circle key={i} cx={sx + (610 - sx) * p} cy={sy + (690 - sy) * p} r={12} fill={["#E63946", "#FFD23F", "#2A9D8F", "#fff"][i % 4]} stroke={C.ink} strokeWidth={3} />;
              })}
            </svg>
          </Layer>
        </Camera>
        <Big text="KUDU KUMPUL DI SATU TEMPAT" at={974} y={150} size={96} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S06 SUBSCRIBE 1 ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="iris">
      <Shot from={0} to={539} type="cut">
        <Camera keys={[[0, 1.2, 0, 0, 0, 1], [419, 1, 0, 0, 0, 1], [539, 1.06, 0, 0, 2, 1]]}>
          <Layer depth={0.3}>
            <Burst a="#C0392B" b="#E74C3C" speed={0.35} />
          </Layer>
          <Layer depth={0.6}>
            <Bokeh n={16} seed="sub1" color="#fff" opacity={0.4} />
          </Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={960} y={700} size={520} expr={f > 419 ? "happy" : f > 342 ? "malu" : "songong"} acts={[["jump", 425]]} />
            <SubscribeBtn at={419} x={960} y={820} />
          </Layer>
        </Camera>
        <Big text="380 TRILIUN KALI?!" at={78} y={130} size={110} />
        <Big text="SAMA SOK TAHUNYE KAYA GUE" at={342} y={250} size={70} color="#fff" rot={0} />
      </Shot>
      <Shot from={539} to={721} type="zoom">
        <Camera keys={[[539, 1.2, 0, 60, 0, 1], [721, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4, #CFEFFF)" }} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={10} perRow={30} top={540} bottom={1150} seed="muat" />
          </Layer>
        </Camera>
        <Big text="EMANG MUAT?" at={609} y={200} size={160} />
        <Narrator g={g} at={545} expr="penasaran" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S07 NGUMPULIN ================= */
export const S07: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [519, 572], [0, 1], { ...clamp, easing: easeOut });
  return (
    <SceneWrap seg={seg} inType="whip">
      {/* concert density */}
      <Shot from={0} to={295} type="cut">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B1A4A,#5A2A7A)" }} />
        {new Array(12).fill(0).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 960 + Math.sin(f / 20 + i) * 700, top: -200, width: 60, height: 1300, background: `linear-gradient(${["#FF6EC7", "#2BD2FF", "#FFD23F"][i % 3]}55, transparent)`, rotate: `${Math.sin(f / 30 + i) * 25}deg`, transformOrigin: "top" }} />
        ))}
        <Crowd rows={8} perRow={30} top={600} bottom={1150} cheer seed="konser" phones />
        {f > 152 ? (
          <div style={{ position: "absolute", left: 1200, top: 180, width: 360, height: 360, border: `10px dashed ${C.yellow}`, borderRadius: 20, scale: String(pop(f, 152)), display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
            <svg width={120} height={200} viewBox="0 0 60 100">
              <circle cx={30} cy={20} r={16} fill="#E7B48A" stroke={C.ink} strokeWidth={3} />
              <rect x={12} y={38} width={36} height={58} rx={14} fill="#E63946" stroke={C.ink} strokeWidth={3} />
            </svg>
          </div>
        ) : null}
        <Big text="½ m² / ORANG" at={217} x={1380} y={620} size={90} />
        <Big text="DESAK-DESAKAN KAYA KONSER" at={72} y={110} size={80} color="#fff" rot={0} />
      </Shot>
      {/* calc */}
      <Shot from={295} to={508} type="zoom">
        <AbsoluteFill style={{ background: "#2F4F3A" }}>
          <div style={{ position: "absolute", inset: 30, border: "22px solid #8D5B3A", borderRadius: 16 }} />
        </AbsoluteFill>
        <Big text="½ m² × 284,7 JUTA" at={300} y={330} size={110} color="#fff" rot={0} />
        <Count at={407} dur={60} from={0} to={142} fmt={(n) => `± ${Math.round(n)} km²`} size={200} x={960} y={600} color="#9CFFB0" />
        <Narrator g={g} at={300} expr="mikir" />
      </Shot>
      {/* Jakarta 1/5 */}
      <Shot from={508} to={629} type="whip">
        <AbsoluteFill style={{ background: "#CFEFFF" }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <clipPath id="jkt">
              <path d="M 560 300 L 760 250 L 980 280 L 1220 240 L 1380 320 L 1350 520 L 1400 720 L 1180 820 L 900 800 L 700 840 L 560 700 L 600 520 Z" />
            </clipPath>
          </defs>
          <path d="M 560 300 L 760 250 L 980 280 L 1220 240 L 1380 320 L 1350 520 L 1400 720 L 1180 820 L 900 800 L 700 840 L 560 700 L 600 520 Z" fill="#F7E9C9" stroke={C.ink} strokeWidth={8} />
          <g clipPath="url(#jkt)">
            <rect x={540} y={220} width={880 * 0.2 * fill + 0.01} height={640} fill="#FF6B6B" opacity={0.85} />
          </g>
          <text x={980} y={560} textAnchor="middle" fontFamily={DISPLAY} fontSize={110} fill={C.ink}>
            JAKARTA
          </text>
          <text x={980} y={660} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink}>
            ±662 km²
          </text>
        </svg>
        <Big text="CUMA SEPERLIMA!" at={544} y={130} size={110} color="#FF6B6B" />
        <Big text="MUAT, BOS!" at={609} y={820} size={120} />
      </Shot>
      {/* how to get there */}
      <Shot from={629} to={792} type="zoom">
        <Camera keys={[[629, 1, 0, 0, 0, 1], [792, 1.1, 120, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <IndoMap x={160} y={300} pins={["Jakarta"]} pinAt={750} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              {[
                [230, 370],
                [800, 440],
                [1000, 600],
                [1500, 560],
                [1650, 700],
                [700, 400],
              ].map(([sx, sy], i) => {
                const p = interpolate(f, [668 + i * 6, 740 + i * 6], [0, 1], clamp);
                const ex = 610,
                  ey = 690;
                return <path key={i} d={`M ${sx} ${sy} Q ${(sx + ex) / 2} ${Math.min(sy, ey) - 160} ${ex} ${ey}`} fill="none" stroke={C.yellow} strokeWidth={10} strokeLinecap="round" strokeDasharray="20 18" pathLength={1000} strokeDashoffset={0} style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />;
              })}
            </svg>
          </Layer>
        </Camera>
        <Big text="GIMANE CARANYE NYAMPE?" at={668} y={140} size={96} />
        <Narrator g={g} at={640} expr="bingung" />
      </Shot>
      {/* transport */}
      <Shot from={792} to={1025} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4 0%, #CFEFFF 55%, #2D86C9 56%, #1E6FB0 100%)" }} />
        {f > 819 ? <Plane x={interpolate(f, [819, 900], [-200, 2100])} y={230 - Math.sin((f - 819) / 30) * 40} s={1.4} rot={-6} /> : null}
        {f > 860 ? <Ship x={interpolate(f, [860, 1025], [2100, 900])} y={720} s={1.3} /> : null}
        {f > 912 ? (
          <div style={{ position: "absolute", inset: 0, translate: `${interpolate(f, [912, 1025], [-300, 700])}px 0` }}>
            <div style={{ position: "absolute", left: 0, top: 860, width: 1920, height: 220, background: "#5C6370" }} />
            <Motor x={300} y={1010} s={1.3} />
            <Person p={LO} x={300} y={920} h={300} mouth="grin" eyes="happy" armR={90} bob={false} />
            <div style={{ position: "absolute", left: 170, top: 780, fontSize: 70 }}>🍱</div>
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 60, top: 60, display: "flex", gap: 20 }}>
          {[
            [825, "✈️ PESAWAT"],
            [865, "🚢 KAPAL"],
            [917, "🏍️ MOTOR"],
          ].map(([at, t]) => (
            <div key={t as string} style={{ background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 18, padding: "8px 20px", fontFamily: FONT, fontWeight: 900, fontSize: 40, scale: String(pop(f, at as number)), opacity: f >= (at as number) ? 1 : 0 }}>
              {t}
            </div>
          ))}
        </div>
        <InfoCard at={940} x={1250} y={300} w={560} title="Dari Surabaya" sub="sambil bawa bekel 🍱" color={C.orange} />
      </Shot>
      {/* dense Monas crowd */}
      <Shot from={1025} to={1195} type="zoom">
        <Camera keys={[[1025, 1.3, 0, 120, 0, 1], [1195, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.2}>
            <AbsoluteFill style={{ background: "linear-gradient(#8FD3F4, #E7F7FF)" }} />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={960} y={720} h={620} />
          </Layer>
          <Layer depth={1}>
            <Crowd rows={12} perRow={34} top={520} bottom={1160} seed="monas" />
          </Layer>
        </Camera>
        <Big text="DEMPET-DEMPETAN!" at={1065} y={140} size={120} />
      </Shot>
      {/* atom teaser */}
      <Shot from={1195} to={1465} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #102040, #02050C 75%)" }} />
        <div style={{ scale: String(interpolate(f, [1329, 1420], [0.6, 1.4], { ...clamp, easing: easeOut })), position: "absolute", inset: 0 }}>
          <Atom x={960} y={520} s={1.2} nucleusGlow={f > 1393 ? 1 : 0} />
        </div>
        <Big text="INGET SATU HAL" at={1290} y={120} size={100} color="#fff" rot={0} />
        <Big text="SEKECIL INTI ATOM" at={1378} y={820} size={110} />
        <Narrator g={g} at={1200} expr="penasaran" />
      </Shot>
    </SceneWrap>
  );
};
