import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, DISPLAY, FONT, HAND, wf, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Dust, LightLeak, Kinetic, Stamp, Neon, InfoCard, SceneWrap, Vignette } from "./lib";
import { Mascot } from "./Mascot";
import { Person, LO, DINDA, JALI, PERAWAT, PersonStyle } from "./People";
import { IcedCoffee, HotGlass, Laptop, WallClock, Phone, Steam, SugarCube, BodyScale } from "./Props";
import { Shot, DayTag, Bubble, Narrator, Spotlight, BigNum, Bar, OfficeEnv, WarkopEnv, BedroomEnv, ClinicEnv, Burst, Envelope, Snack, SubscribeBtn, rnd } from "./kit";
import { Bench } from "./Sets";
import { SP, MiniIced, MiniHot } from "./Scenes1";

const LOFAT = (b: number): PersonStyle => ({ ...LO, belly: b });

/* ================= SUBSCRIBE (s06 / s12) ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  return (
    <SceneWrap seg={seg} inType="iris">
      <Camera keys={[[0, 1.2, 0, 0, 0, 1], [W("Subscribe"), 1, 0, 0, 0, 1], [313, 1.08, 0, 0, 3, 1]]}>
        <Layer depth={0.3}>
          <Burst a="#C0392B" b="#E74C3C" speed={0.35} />
        </Layer>
        <Layer depth={0.6}>
          <Bokeh n={16} seed="sub1" color="#fff" opacity={0.4} />
        </Layer>
        <Layer depth={1}>
          <Mascot gStart={g} x={960} y={720} size={600} expr={f > W("Subscribe") ? "nyengir" : "songong"} hand="tunjuk" />
          <SubscribeBtn at={W("Subscribe")} x={960} y={830} />
        </Layer>
      </Camera>
    </SceneWrap>
  );
};

export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tT = W("Tapi");
  return (
    <SceneWrap seg={seg} inType="zoom">
      {f < tT ? (
        <>
          <Burst a="#C0392B" b="#E74C3C" speed={0.35} />
          <Mascot gStart={g} x={960} y={720} size={600} expr="nyengir" hand="tunjuk" />
          <SubscribeBtn at={W("Subscribe")} x={960} y={830} />
        </>
      ) : (
        <Camera keys={[[tT, 1, 0, 0, 0, 1], [307, 1.3, 120, -40, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 50%, #2D2440, #050409 70%)" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ filter: "brightness(0)", position: "absolute", inset: 0 }}>
              <IcedCoffee x={1200} y={860} h={520} />
            </div>
            <Mascot gStart={g} x={520} y={1100} size={520} expr="songong" glassesDown={0.6} />
          </Layer>
          <Spotlight x={1200} y={600} r={420} dark={0.7} />
          <AbsoluteFill style={{ top: 80, alignItems: "center" }}>
            <Kinetic text="PELAKU PALING GEDE" at={W("Pelaku")} size={120} accent={["GEDE"]} />
          </AbsoluteFill>
        </Camera>
      )}
    </SceneWrap>
  );
};

/* ================= S07 JAM EMPAT ================= */
export const S07: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tB = W("Bang"), tT = W("Tapi"), tBes = W("Besoknya"), tJ4 = W("Jam", 5);
  const hour = f < W("Jam", 3) ? 22.5 : f < W("Jam", 4) ? 23 + interpolate(f, [W("Jam", 2), W("Jam", 3)], [0, 0.9], clamp) : f < W("Besoknya") ? 24 + interpolate(f, [W("Jam", 3), W("Jam", 4)], [0, 0.9], clamp) : 25;
  const h = f < W("Jam", 2) ? 22.6 : hour;
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tB} type="cut">
        <Camera keys={[[0, 1.4, 0, -60, 0, 1], [tB, 1.05, 0, 0, 0, 1]]}>
          <OfficeEnv mode="sunset" desk>
            <WallClock x={960} y={330} r={170} hour={16} minute={interpolate(f, [0, tB], [0, 5])} />
            <Person p={{ ...LO, shirt: "#34495E", shirtShade: "#22313F", tie: "#F1C40F" }} x={interpolate(f, [W("pulang"), W("pulang") + 40], [1400, 2200], clamp)} y={1040} h={600} armR={30} mouth="smile" />
          </OfficeEnv>
          <LightLeak color="#FF9F43" strength={0.4} />
        </Camera>
        <Stamp text="JAM 4 SORE" at={W("sore.")} x={500} y={200} rot={-8} color={C.orange} />
      </Shot>
      <Shot from={tB} to={tT} type="whip">
        <Camera keys={[[tB, 1.3, 0, 60, 0, 1], [W("nongkrong"), 1.05, 0, 30, 0, 1], [tT, 1.15, -150, 30, 0, 1]]}>
          <WarkopEnv
            mode="sunset"
            fg={
              <>
                <Bench x={960} y={1080} w={900} />
                <Person p={LO} x={760} y={1040} h={430} eyes={f > W("ketawa-ketawa,") ? "happy" : "open"} mouth={f > W("ngobrol,") ? "grin" : "smile"} armR={100} holdR={<MiniHot />} talking={f > W("ngobrol,") && f < W("ketawa-ketawa,")} />
                <Person p={JALI} x={1160} y={1040} h={440} eyes={f > W("ketawa-ketawa,") ? "happy" : "open"} mouth="grin" flip />
              </>
            }
          >
            <HotGlass x={900} y={720} h={110} />
          </WarkopEnv>
        </Camera>
      </Shot>
      {/* night: insomnia */}
      <Shot from={tT} to={tBes} type="fade">
        <Camera keys={[[tT, 1, 0, 0, 0, 1], [W("Jam", 2), 1.15, 0, 40, 0, 1], [W("Jam", 4), 1.35, 200, 80, 0, 1], [tBes, 1.4, 240, 100, 0, 1]]}>
          <BedroomEnv>
            <WallClock x={560} y={230} r={90} hour={h % 12} minute={(h % 1) * 60} dark />
            {/* LO lying: rotated person */}
            <div style={{ position: "absolute", inset: 0, rotate: "-90deg", transformOrigin: "760px 780px" }}>
              <Person p={LOFAT(0.5)} x={760} y={1190} h={560} eyes="wide" mouth="flat" bob={false} armR={f > W("scroll") ? 150 : 10} />
            </div>
            {f > W("scroll") ? <Phone x={860} y={620} h={180} rot={-15} /> : null}
            {f > W("kucing.") ? <div style={{ position: "absolute", left: 950, top: 430, fontFamily: HAND, fontSize: 50, color: "#fff", scale: String(pop(f, W("kucing."))) }}>meong~</div> : null}
          </BedroomEnv>
          <Vignette strength={0.7} />
        </Camera>
        <div style={{ position: "absolute", left: 90, top: 70, fontFamily: DISPLAY, fontSize: 110, color: "#9FB0FF", textShadow: "0 0 30px #5865F2" }}>
          {f < W("Jam", 2) ? "MALEMNYE..." : f < W("Jam", 3) ? "23:00" : f < W("Jam", 4) ? "24:00" : "01:00"}
        </div>
      </Shot>
      {/* next day hunger */}
      <Shot from={tBes} to={tJ4} type="whip">
        <Camera keys={[[tBes, 1.1, 0, 0, 0, 1], [tJ4, 1.2, 0, 60, 0, 1]]}>
          <OfficeEnv desk={false} tint="rgba(200,200,220,0.4)">
            <Person p={LOFAT(interpolate(f, [tBes, tJ4], [0.5, 0.8], clamp))} x={960} y={1060} h={660} eyes="sleepy" mouth={f > W("Gorengan,") ? "open" : "flat"} armR={f > W("Gorengan,") ? 130 : 20} />
            {[
              ["gorengan", "Gorengan,"],
              ["roti", "roti,"],
              ["biskuit", "biskuit,"],
            ].map(([k, w], i) => {
              const at = W(w);
              if (f < at) return null;
              const p = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: easeOut });
              return <Snack key={k} kind={k as "gorengan"} x={[500, 1420, 700][i] + (960 - [500, 1420, 700][i]) * p * 0.85} y={-100 + p * 640} s={1.3 - p * 0.5} r={p * 200} />;
            })}
          </OfficeEnv>
        </Camera>
        <Stamp text="LAPER TERUS" at={W("laper")} x={420} y={250} rot={-8} />
      </Shot>
      <Shot from={tJ4} to={1340} type="zoom">
        <Camera keys={[[tJ4, 1, 0, 0, 0, 1], [1338, 1.35, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle,#3A2A1A,#0E0905 75%)" }} />
          </Layer>
          <Layer depth={1}>
            <WallClock x={960} y={500} r={260} hour={16} minute={0} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              <circle cx={960} cy={500} r={310} fill="none" stroke={C.red} strokeWidth={18} strokeDasharray={1950} strokeDashoffset={interpolate(f, [W("Inget"), W("Inget") + 25], [1950, 0], clamp)} strokeLinecap="round" />
            </svg>
          </Layer>
        </Camera>
        <AbsoluteFill style={{ top: 860, alignItems: "center" }}>
          <Kinetic text="INGET JAMNYE" at={W("Inget")} size={110} accent={["JAMNYE"]} />
        </AbsoluteFill>
      </Shot>
    </SceneWrap>
  );
};

/* ================= S08 SAINS ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tDi = W("Di"), tNah = W("Nah,"), tTapi = W("Tapi"), tTer = W("Terus"), tPant = W("Pantesan");
  const open = interpolate(f, [W("kebuka,"), W("kebuka,") + 15], [0, 1], clamp);
  const pile = Math.max(0, Math.floor((f - W("Makin")) / 7));
  return (
    <SceneWrap seg={seg} inType="iris" bg="#1B1035">
      <Shot from={0} to={tDi} type="cut">
        <AbsoluteFill style={{ background: "#2F4F3A" }} />
        <AbsoluteFill style={{ border: "40px solid #8D5B3A", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 160, top: 160, fontFamily: HAND, fontSize: 120, color: "#F5F5DC", opacity: 0.9 }}>Sains Singkat</div>
        <div style={{ position: "absolute", left: 180, top: 330, fontFamily: HAND, fontSize: 64, color: "#F5F5DC", opacity: appear(f, W("jelasin")) }}>(versi pelan-pelan)</div>
        <Mascot gStart={g} x={1380} y={1080} size={620} expr="songong" hand="tunjuk" />
      </Shot>
      {/* brain office */}
      <Shot from={tDi} to={tTer} type="zoom">
        <Camera
          keys={[
            [tDi, 1.1, 0, 0, 0, 1],
            [tNah, 1, 0, 0, 0, 1],
            [W("Jadi"), 1.15, 180, 40, 0, 1],
            [tTapi, 1.05, 0, 0, 0, 1],
            [W("kebuka,"), 1.25, 120, 60, 0, 1],
            [tTer, 1.0, 0, 0, 0, 1],
          ]}
          shake={[{ at: W("kebuka,"), len: 20, amp: 12 }]}
        >
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #FF9FC7, #B03A75 80%)" }} />
            {new Array(9).fill(0).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: rnd(`bx${i}`, 0, 1800), top: rnd(`by${i}`, 0, 900), width: 300, height: 120, border: "10px solid rgba(255,255,255,0.15)", borderRadius: 60, rotate: `${rnd(`br${i}`, -40, 40)}deg` }} />
            ))}
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 80, top: 70, fontFamily: DISPLAY, fontSize: 90, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>KANTOR OTAK LO</div>
            {/* door */}
            <div style={{ position: "absolute", left: 1150, top: 260, width: 360, height: 640, background: "#3A2416", borderRadius: "16px 16px 0 0" }} />
            <div style={{ position: "absolute", left: 1160, top: 270, width: 340, height: 630, background: "linear-gradient(90deg,#A0673E,#7A4A28)", transformOrigin: "left center", transform: `perspective(1200px) rotateY(${-open * 75}deg)`, borderRadius: 10 }}>
              <div style={{ position: "absolute", right: 30, top: 320, width: 26, height: 26, borderRadius: 13, background: C.yellow }} />
            </div>
            <div style={{ position: "absolute", left: 1205, top: 200, fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", background: C.ink, padding: "6px 18px", borderRadius: 10 }}>RUANG NGANTUK</div>
            {/* adenosine letters */}
            {new Array(Math.min(pile, 26)).fill(0).map((_, i) => {
              const inside = open > 0.5;
              const baseX = 600 + (i % 6) * 95 + rnd(`ex${i}`, -20, 20);
              const baseY = 880 - Math.floor(i / 6) * 55;
              const flyP = inside ? interpolate(f, [W("kebuka,") + i, W("kebuka,") + i + 25], [0, 1], clamp) : 0;
              const blocked = f > W("satpam") && !inside;
              const x = blocked ? Math.min(baseX, 1080) : baseX;
              return <Envelope key={i} x={x + flyP * (1330 - x)} y={baseY - flyP * 200 + Math.sin(flyP * 3) * -80} r={rnd(`er${i}`, -25, 25) + flyP * 200} s={1 - flyP * 0.6} />;
            })}
            {/* satpam = kafein */}
            {f > W("kafein") && open < 0.5 ? (
              <>
                <Mascot gStart={g} x={1120} y={960} size={360} expr="songong" hand="tunjuk" enterAt={W("kafein")} />
                <div style={{ position: "absolute", left: 1010, top: 560, background: "#2C3E50", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, padding: "6px 16px", borderRadius: 10, scale: String(pop(f, W("satpam"))) }}>SATPAM: KAFEIN</div>
              </>
            ) : null}
            {/* sleepiness meter */}
            <div style={{ position: "absolute", left: 90, top: 260, width: 90, height: 560, background: "rgba(255,255,255,0.3)", borderRadius: 45, overflow: "hidden", border: "6px solid #fff" }}>
              <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${f > W("kebuka,") ? interpolate(f, [W("kebuka,"), W("kebuka,") + 30], [10, 98], clamp) : f > W("satpam") ? 10 : Math.min(80, pile * 4)}%`, background: "#5F27CD" }} />
            </div>
            <div style={{ position: "absolute", left: 60, top: 840, fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#fff" }}>NGANTUK</div>
          </Layer>
        </Camera>
        <InfoCard at={W("adenosin.")} x={260} y={200} w={520} title="ADENOSIN" sub="= surat lembur ngantuk" color="#5F27CD" out={tNah - 10} />
        <Stamp text="SEGER!" at={W("seger.")} x={560} y={320} rot={-8} color="#27AE60" />
        {f > W("ngantuk", 1) ? <Stamp text="NGANTUK BERAT" at={W("ngantuk", 1)} x={760} y={420} rot={6} color="#5F27CD" size={90} /> : null}
      </Shot>
      {/* half-life chart */}
      <Shot from={tTer} to={1450} type="whip">
        <Camera keys={[[tTer, 1, 0, 0, 0, 1], [tPant, 1.12, 120, 0, 0, 1], [1448, 1.2, 160, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(180deg,#0F2027,#203A43 60%,#2C5364)" }} />
          </Layer>
          <Layer depth={1}>
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
              {(() => {
                const X = (hr: number) => 260 + (hr - 16) * 140;
                const Y = (pct: number) => 860 - pct * 5.4;
                const p = interpolate(f, [W("Artinya,"), W("separo")], [0, 1], clamp);
                const pts = new Array(81).fill(0).map((_, i) => {
                  const hr = 16 + i * 0.125;
                  return [X(hr), Y(100 * Math.pow(0.5, (hr - 16) / 5))];
                });
                const n = Math.max(2, Math.floor(pts.length * p));
                return (
                  <>
                    <line x1={260} y1={860} x2={1700} y2={860} stroke="#fff" strokeWidth={5} />
                    {[16, 18, 20, 22, 24, 26].map((hr) => (
                      <text key={hr} x={X(hr)} y={910} textAnchor="middle" fill="#fff" fontFamily={FONT} fontSize={34} fontWeight={700}>
                        {`${String(hr % 24).padStart(2, "0")}:00`}
                      </text>
                    ))}
                    <polyline points={pts.slice(0, n).map((q) => q.join(",")).join(" ")} fill="none" stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />
                    {p > 0.6 ? (
                      <g opacity={appear(f, W("separo"))}>
                        <line x1={X(21)} y1={Y(50)} x2={X(21)} y2={860} stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />
                        <circle cx={X(21)} cy={Y(50)} r={20} fill={C.red} />
                        <text x={X(21) + 30} y={Y(50) - 30} fill="#fff" fontFamily={DISPLAY} fontSize={90}>50%</text>
                      </g>
                    ) : null}
                  </>
                );
              })()}
            </svg>
            <HotGlass x={260} y={300} h={130} />
          </Layer>
        </Camera>
        <InfoCard at={W("Waktu")} x={1000} y={90} w={720} title="Waktu paruh ±5 jam" sub="kopi jam 4 sore, jam 9 malem masih separo" color={C.yellow} />
        {f > tPant ? (
          <svg viewBox="0 0 200 120" width={360} height={216} style={{ position: "absolute", left: 1450, top: 520, scale: String(pop(f, tPant)) }}>
            <ellipse cx={100} cy={70} rx={95} ry={50} fill="#8B5A2B" />
            <circle cx={60} cy={60} r={34} fill="#fff" />
            <circle cx={140} cy={60} r={34} fill="#fff" />
            <circle cx={60} cy={60} r={14} fill="#111" />
            <circle cx={140} cy={60} r={14} fill="#111" />
            <path d="M 92 78 L 100 96 L 108 78 Z" fill={C.orange} />
          </svg>
        ) : null}
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 KESALAHAN ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tHari = W("Hari"), tPagi = W("Pagi"), tCuma = W("Cuma", 1);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Shot from={0} to={tHari} type="cut">
        <Camera keys={[[0, 1.3, 0, 100, 0, 1], [tHari, 1.05, 0, 20, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LOFAT(0.65)} x={960} y={1060} h={680} eyes="happy" mouth="grin" armL={40} armR={f > W("Gue", 2) ? 120 : 40} holdR={f > W("Gue", 2) ? <MiniIced s={1.2} /> : undefined} />
          </OfficeEnv>
        </Camera>
        {[
          ["Jajan sembarangan", "jajan"],
          ["Gorengan tiap hari", "gorengan"],
        ].map(([t, w], i) => (f > W(w) ? <div key={t} style={{ position: "absolute", left: i ? 1250 : 150, top: 260, padding: "18px 28px", background: "#fff", borderRadius: 20, fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.ink, scale: String(pop(f, W(w))), textDecoration: "line-through", textDecorationColor: C.red, textDecorationThickness: 8 }}>{t}</div> : null))}
      </Shot>
      <Shot from={tHari} to={tPagi} type="zoom">
        <Burst a="#16A085" b="#1ABC9C" speed={0.2} />
        {[
          [40, W("Hari")],
          [50, W("Hari", 1)],
        ].map(([d, at], i) =>
          f > at ? (
            <div key={d} style={{ position: "absolute", left: 340 + i * 700, top: 200, width: 520, height: 600, background: "#fff", borderRadius: 30, borderTop: `120px solid ${C.red}`, scale: String(pop(f, at)), rotate: `${i ? 4 : -4}deg`, boxShadow: "0 20px 0 rgba(0,0,0,0.25)", textAlign: "center", fontFamily: DISPLAY, fontSize: 260, color: C.ink, lineHeight: "420px" }}>
              {d}
            </div>
          ) : null,
        )}
        <Stamp text="AMAN" at={W("aman.")} x={600} y={720} color="#27AE60" />
        <Stamp text="AMAN" at={W("aman.", 1)} x={1300} y={720} color="#27AE60" rot={8} />
      </Shot>
      <Shot from={tPagi} to={tCuma} type="whip">
        <Camera keys={[[tPagi, 1, 0, 0, 0, 1], [tCuma, 1.1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(135deg,#FCE38A,#F38181)" }} />
          </Layer>
          <Layer depth={1}>
            {[
              ["PAGI", "Pagi", <HotGlass key="a" x={300} y={720} h={200} />, "sachet"],
              ["SIANG", "siang", <IcedCoffee key="b" x={720} y={740} h={300} />, "gula aren"],
              ["SORE", "sore", <HotGlass key="c" x={1140} y={720} h={200} />, "kopi item"],
              ["LEMBUR", "lembur,", <IcedCoffee key="d" x={1580} y={780} h={400} glow={16} />, "LARGE + extra sirup"],
            ].map(([t, w, el, sub], i) =>
              f > W(String(w)) ? (
                <div key={i} style={{ position: "absolute", inset: 0, scale: String(pop(f, W(String(w)))), transformOrigin: `${300 + i * 427}px 600px` }}>
                  {el}
                  <div style={{ position: "absolute", left: 300 + i * 427 - 190, width: 380, top: 220, textAlign: "center", fontFamily: DISPLAY, fontSize: 80, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>{t}</div>
                  <div style={{ position: "absolute", left: 300 + i * 427 - 190, width: 380, top: 820, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.ink }}>{sub}</div>
                </div>
              ) : null,
            )}
          </Layer>
        </Camera>
      </Shot>
      <Shot from={tCuma} to={850} type="zoom">
        <Camera keys={[[tCuma, 1.2, 0, 60, 0, 1], [845, 1, 0, 0, 0, 1]]}>
          <OfficeEnv desk={false}>
            <Person p={LOFAT(0.75)} x={760} y={1060} h={660} eyes="happy" mouth="grin" armL={60} armR={120} holdR={<MiniIced s={1.2} />} />
          </OfficeEnv>
        </Camera>
        <Bubble at={W("Apa")} x={1000} y={200} w={560} text="Apa salahnye?" tail="left" />
        {f > W("dua.") ? (
          <div style={{ position: "absolute", left: 1350, top: 520, scale: String(pop(f, W("dua."))) }}>
            <Neon text="2 kkal" color="#2BD2FF" size={120} />
          </div>
        ) : null}
      </Shot>
    </SceneWrap>
  );
};

/* ================= S10 TWIST ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tLo = W("Lo", 1), tJar = W("Jarumnye"), tDan = W("Dan"), tLah = W("Lah,"), tAh = W("Ah,");
  const kg = f < tJar ? 0 : interpolate(f, [tJar, W("kilo.")], [62, 65], { ...clamp, easing: easeOut });
  const reweigh = (f > W("naik", 2) && f < W("naik", 2) + 12) || (f > W("Geser") && f < W("Geser") + 14);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tLo} type="cut">
        <Camera keys={[[0, 1.15, -200, 0, 0, 1], [tLo, 1.05, 100, 0, 0, 1]]}>
          <ClinicEnv>
            {[0, 1, 2].map((i) => (
              <Person key={i} p={i === 1 ? LOFAT(0.8) : { ...LO, shirt: ["#6AB04C", "", "#F0932B"][i] || LO.shirt, shirtShade: "#555" }} x={700 + i * 300} y={1020} h={560} eyes={i === 1 ? "happy" : "open"} mouth={i === 1 ? "grin" : "flat"} />
            ))}
          </ClinicEnv>
        </Camera>
        <DayTag text="HARI 60: CEK KESEHATAN" at={4} color={C.teal} />
      </Shot>
      <Shot from={tLo} to={tDan} type="whip">
        <Camera
          keys={[
            [tLo, 1, 0, 0, 0, 1],
            [tJar, 1.7, 0, 330, 0, 1],
            [W("kilo.") + 20, 1.9, 0, 360, 0, 1],
            [W("Perawatnye"), 1.1, 0, 60, 0, 1],
            [tDan, 1.15, 200, 60, 0, 1],
          ]}
          shake={[{ at: W("kilo."), len: 24, amp: 22 }]}
        >
          <ClinicEnv>
            <Person p={LOFAT(0.8)} x={900} y={reweigh ? 960 : 1000} h={620} eyes={f > W("kilo.") ? "wide" : "happy"} mouth={f > W("kilo.") ? "o" : "grin"} />
            <BodyScale x={900} y={1080} w={460} kg={kg || 40} />
            <Person p={PERAWAT} x={1520} y={1010} h={600} eyes={f > W("Perawatnye") ? "side" : "open"} mouth="flat" flip lookX={-10} armR={f > W("Gula") ? 90 : 20} />
          </ClinicEnv>
        </Camera>
        <Stamp text="+3 KG" at={W("kilo.")} x={1350} y={300} rot={10} size={140} />
        <InfoCard at={W("Gula")} x={90} y={180} w={600} title="Gula darah" sub="mepet batas" color={C.red} />
      </Shot>
      <Shot from={tDan} to={tLah} type="zoom">
        <Camera keys={[[tDan, 1, 0, 0, 0, 1], [tLah, 1.15, 0, 40, 0, 1]]}>
          <OfficeEnv fg={<Laptop x={620} y={810} w={330} />}>
            <WallClock x={1450} y={300} r={95} hour={10} />
            <Person p={LOFAT(0.8)} x={960} y={960} h={620} eyes="sleepy" mouth="yawn" armL={150} />
          </OfficeEnv>
        </Camera>
      </Shot>
      <Shot from={tLah} to={tAh} type="flash">
        <Camera keys={[[tLah, 1.3, 0, 0, 0, 1], [tAh, 1, 0, 0, 0, 1]]} shake={[{ at: W("bisa?!"), len: 20, amp: 20 }]}>
          <Layer depth={0.3}>
            <Burst a="#2B1D14" b="#4A2F1E" speed={0.7} />
          </Layer>
          <Layer depth={1}>
            <AbsoluteFill style={{ top: 120, alignItems: "center" }}>
              <Neon text="LAH, KOK BISA?!" color={C.red} size={160} />
            </AbsoluteFill>
            <Mascot gStart={g} x={960} y={1150} size={640} expr="kaget" />
          </Layer>
        </Camera>
        {f > W("Kopi") ? <Bubble at={W("Kopi")} x={1280} y={420} w={520} text="Kalorinye cuma DUA!" tail="left" /> : null}
      </Shot>
      {/* sok tahu: the scale is broken */}
      <Shot from={tAh} to={1220} type="whip">
        <Camera keys={[[tAh, 1.1, 0, 120, 0, 1], [W("Kagak,"), 1.3, 0, 200, 0, 1], [1211, 1.05, 0, 60, 0, 1]]}>
          <ClinicEnv>
            <Person p={LOFAT(0.8)} x={reweigh ? 860 : 900} y={f > W("turun,") && f < W("naik", 2) ? 1060 : 1000} h={620} eyes="side" mouth="flat" />
            <BodyScale x={f > W("Geser") ? 860 : 900} y={1080} w={460} kg={65} />
          </ClinicEnv>
        </Camera>
        <Narrator g={g} at={tAh} x={1600} y={1110} size={440} expr={(ff) => (ff > W("Kagak,") ? "kaget" : "marah")} hand={f < W("Kagak,") ? "tunjuk" : null} />
        <DayTag text="SOK TAHU MOMENT" at={tAh} color="#8E44AD" />
        <Stamp text="SAMA" at={W("Sama.")} x={450} y={360} rot={-8} />
        <Stamp text="SAMA LAGI" at={W("sama", 1)} x={520} y={540} rot={6} />
        <Stamp text="TIMBANGANNYE BENER" at={W("bener.")} x={960} y={220} rot={-4} color="#27AE60" size={90} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S11 JAWABAN (cycle) ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tNanti = W("Nanti"), tKopi2 = W("Kopi", 2);
  const steps = [
    ["Kopi sore", W("Kopi", 2), "#6B4226"],
    ["Tidur pendek", W("pendek."), "#5F27CD"],
    ["Laper naik", W("laper"), "#E67E22"],
    ["Ngemil", W("ngemil."), "#E74C3C"],
    ["Ngantuk", W("ngantuk"), "#7F8C8D"],
    ["Ngopi lagi", W("ngopi"), "#2C3E50"],
  ] as const;
  const spin = f > W("Muter") ? (f - W("Muter")) * 1.2 : 0;
  return (
    <SceneWrap seg={seg} inType="iris">
      <Shot from={0} to={tNanti} type="cut">
        <Camera keys={[[0, 1.1, 0, 0, 0, 1], [tNanti, 1.25, -100, 0, 0, 1]]}>
          <Layer depth={0.4}>
            <AbsoluteFill style={{ background: "#B5835A", backgroundImage: "radial-gradient(rgba(0,0,0,0.12) 2px, transparent 2px)", backgroundSize: "26px 26px" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 220, top: 160, width: 620, height: 520, background: "#FFF9C4", rotate: "-3deg", boxShadow: "0 18px 30px rgba(0,0,0,0.35)", padding: 40, fontFamily: HAND, color: C.ink }}>
              <div style={{ position: "absolute", left: 290, top: -18, width: 40, height: 40, borderRadius: 20, background: C.red }} />
              <div style={{ fontSize: 70 }}>Kopi item:</div>
              <div style={{ fontSize: 170, color: "#27AE60" }}>2 kkal</div>
              {f > W("Bener") ? <div style={{ position: "absolute", right: 40, bottom: 30, fontSize: 160, color: "#27AE60", scale: String(pop(f, W("Bener"))) }}>✓</div> : null}
            </div>
            <div style={{ position: "absolute", left: 1000, top: 220, width: 700, height: 440, background: "#fff", rotate: "4deg", boxShadow: "0 18px 30px rgba(0,0,0,0.35)", padding: 40, fontFamily: HAND, color: C.ink, opacity: appear(f, W("Tapi")) }}>
              <div style={{ position: "absolute", left: 330, top: -18, width: 40, height: 40, borderRadius: 20, background: "#2980B9" }} />
              <div style={{ fontSize: 60 }}>Kopi item cuma</div>
              <div style={{ fontSize: 110, color: C.red }}>1x sehari</div>
              {f > W("Sisanye") ? <div style={{ fontSize: 70, color: "#8E44AD", scale: String(pop(f, W("Sisanye"))) }}>Sisanye apaan??</div> : null}
            </div>
          </Layer>
        </Camera>
      </Shot>
      <Shot from={tNanti} to={W("Dan") || 1080} type="zoom">
        <Camera keys={[[tNanti, 1, 0, 0, 0, 1], [W("Muter"), 1.08, 0, 0, 0, 1], [W("Dan"), 1.2, 0, 0, 6, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle,#3E2C5E,#120A22 80%)" }} />
          </Layer>
          <Layer depth={0.6}>
            <Bokeh n={20} seed="carousel" color="#FFD27A" opacity={0.4} />
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 960 - 330, top: 470 - 330, width: 660, height: 660, borderRadius: "50%", border: "10px dashed rgba(255,255,255,0.4)", rotate: `${spin}deg` }} />
            {f > W("Muter") ? <div style={{ position: "absolute", left: 960 - 130, top: 470 - 130, width: 260, height: 260, borderRadius: "50%", background: `conic-gradient(${C.red} 0 60deg, ${C.yellow} 60deg 120deg, ${C.teal} 120deg 180deg, ${C.red} 180deg 240deg, ${C.yellow} 240deg 300deg, ${C.teal} 300deg 360deg)`, rotate: `${spin * 2}deg`, scale: String(pop(f, W("Muter"))) }} /> : null}
            {steps.map(([t, at, col], i) => {
              const a = ((i * 60 - 90 + spin) * Math.PI) / 180;
              if (f < at) return null;
              return (
                <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * 430, top: 470 + Math.sin(a) * 300, translate: "-50% -50%", scale: String(pop(f, at)), background: col, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "18px 28px", borderRadius: 26, border: "5px solid #fff", whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(0,0,0,0.3)" }}>
                  {i + 1}. {t}
                </div>
              );
            })}
          </Layer>
        </Camera>
        <InfoCard at={W("komidi")} x={90} y={70} w={540} title="KOMIDI PUTER" sub="muter terus, kagak berenti" color={C.yellow} />
      </Shot>
      <Shot from={W("Dan") || 1080} to={1180} type="flash">
        <Camera keys={[[W("Dan"), 1.4, 0, 300, 0, 1], [1172, 1.6, 0, 340, 0, 1]]}>
          <ClinicEnv>
            <BodyScale x={960} y={1060} w={560} kg={interpolate(f, [W("naik", 1), W("naik", 1) + 25], [65, 67], clamp)} />
          </ClinicEnv>
        </Camera>
      </Shot>
      <Narrator g={g} at={tKopi2 - 30} x={1720} y={1110} size={360} expr="normal" out={W("Muter")} />
    </SceneWrap>
  );
};

/* ================= S13 REVEAL ================= */
export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tSatu = W("Satu"), tKem = W("Kementerian"), tGA = W("Gula", 4), tYang = W("Yang"), tItu = W("Itu", 2);
  const cubes = Math.max(0, Math.min(5, Math.floor((f - W("dua")) / 6)));
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      {/* spotlight reveal */}
      <Shot from={0} to={tSatu} type="fade">
        <Camera keys={[[0, 1.4, 0, -60, 0, 1], [W("Es"), 1.05, 0, 0, 0, 1], [tSatu, 1.12, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #3A2A1A, #050302 70%)" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ filter: `brightness(${interpolate(f, [20, 70], [0, 1], clamp)})`, position: "absolute", inset: 0 }}>
              <IcedCoffee x={960} y={900} h={620} glow={interpolate(f, [60, 100], [0, 30], clamp)} rot={Math.sin(f / 25) * 2} />
            </div>
            {[
              ["gelas plastik", "Gelas", 560, 560],
              ["sedotan item", "sedotan", 1250, 250],
              ["embun dingin", "embun", 1300, 700],
            ].map(([t, w, x, y]) =>
              f > W(String(w)) ? (
                <div key={String(t)} style={{ position: "absolute", left: Number(x) - 200, top: Number(y), width: 400, textAlign: "center", fontFamily: HAND, fontSize: 52, color: "#FFE7A8", scale: String(pop(f, W(String(w)))) }}>
                  {t}
                </div>
              ) : null,
            )}
          </Layer>
          <Spotlight x={960} y={560} r={520} dark={0.6} />
        </Camera>
        <AbsoluteFill style={{ top: 60, alignItems: "center" }}>
          <Kinetic text="ES KOPI SUSU GULA AREN" at={W("Es")} size={110} accent={["GULA", "AREN"]} stagger={5} />
        </AbsoluteFill>
      </Shot>
      {/* 25 g sugar */}
      <Shot from={tSatu} to={tKem} type="zoom">
        <Camera keys={[[tSatu, 1, 0, 0, 0, 1], [tKem, 1.15, -150, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(160deg,#6B4226,#2B1D14)" }} />
          </Layer>
          <Layer depth={1}>
            <IcedCoffee x={620} y={950} h={560} />
            {new Array(cubes).fill(0).map((_, i) => {
              const at = W("dua") + i * 6;
              const p = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: easeOut });
              return <SugarCube key={i} x={1100 + (i % 3) * 170} y={-100 + p * (720 - Math.floor(i / 3) * 170)} s={130} rx={-25} ry={30 + i * 15 + f} />;
            })}
          </Layer>
        </Camera>
        <AbsoluteFill style={{ left: 1050, top: 90 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <div style={{ fontFamily: HAND, fontSize: 60, color: "#fff" }}>±</div>
            <BigNum at={W("dua")} to={25} dur={30} suffix=" g" size={200} />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#FFE7A8", opacity: appear(f, W("kalorinya")) }}>gula / gelas • kalori bisa ratusan</div>
          <div style={{ fontFamily: FONT, fontSize: 34, color: "#ccc", opacity: appear(f, W("tergantung")) }}>(tergantung resep)</div>
        </AbsoluteFill>
      </Shot>
      {/* bars vs limit */}
      <Shot from={tKem} to={tGA} type="whip">
        <Camera keys={[[tKem, 1, 0, 0, 0, 1], [W("Lewat"), 1.1, 0, 0, 0, 1], [tGA, 1.15, 0, 30, 0, 1]]} shake={[{ at: W("Lewat"), len: 16, amp: 14 }]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E2A38,#3B4F68)" }} />
          </Layer>
          <Layer depth={1}>
            <Bar at={W("Kementerian")} x={260} y={230} w={1400} value={50} max={110} color="#27AE60" label="Saran Kemenkes: maks. gula sehari" />
            <Bar at={W("Lo")} x={260} y={470} w={1400} value={75} max={110} color={C.red} label="3 gelas manis sehari" mark={50} dur={40} />
            {f > W("Belom") ? <Bar at={W("Belom")} x={260} y={710} w={1400} value={100} max={110} color="#8E44AD" label="+ gorengan, + roti..." mark={50} dur={30} /> : null}
          </Layer>
        </Camera>
        <InfoCard at={W("termasuk")} x={1150} y={70} w={620} title="Itu udah termasuk" sub="gula di makanan lain" color={C.yellow} out={W("Lo") - 5} />
        <Stamp text="LEWAT JAUH" at={W("Lewat")} x={1450} y={640} rot={-10} />
      </Shot>
      {/* sok tahu: aren is natural */}
      <Shot from={tGA} to={tYang} type="flash">
        <Camera keys={[[tGA, 1, 0, 0, 0, 1], [W("Tetep") - 2, 1.2, 0, 60, 0, 1], [W("Tetep"), 1, 0, 0, 0, 1]]} shake={[{ at: W("Tetep"), len: 14, amp: 12 }]}>
          <Layer depth={0.3}>{f < W("Tetep") ? <Burst a="#27AE60" b="#2ECC71" speed={0.6} /> : <AbsoluteFill style={{ background: "#ECF0F1" }} />}</Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={760} y={1120} size={720} expr={f < W("Tetep") ? "songong" : "kaget"} hand={f < W("Tetep") ? "gelas" : null} />
            <IcedCoffee x={1420} y={900} h={420} />
          </Layer>
        </Camera>
        {f < W("Tetep") ? <Bubble at={tGA} x={1100} y={120} w={620} text="Gula aren mah alami, SEHAT!" tail="left" /> : <Stamp text="TETEP GULA" at={W("Tetep")} x={960} y={250} size={150} rot={-5} />}
        {f < W("Tetep") ? <DayTag text="SOK TAHU MOMENT" at={tGA} color="#8E44AD" /> : null}
        {f > W("baca") ? <div style={{ position: "absolute", left: 1220, top: 520, fontFamily: HAND, fontSize: 50, color: C.ink, rotate: "-6deg", opacity: appear(f, W("baca")) }}>badan kagak baca label</div> : null}
      </Shot>
      {/* final reveal */}
      <Shot from={tYang} to={1400} type="zoom">
        <Camera keys={[[tYang, 1.4, 0, -40, 0, 1], [tItu, 1.1, 0, 0, 0, 1], [1393, 1.2, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <Burst a="#4A2C17" b="#5E3920" speed={0.3} />
          </Layer>
          <Layer depth={0.7}>
            <Bokeh n={18} color="#FFD27A" seed="reveal" opacity={0.45} />
          </Layer>
          <Layer depth={1}>
            <IcedCoffee x={960} y={1000} h={600} label={f > W("es", 0) && f > tItu ? "GULA" : "AREN"} glow={f > tItu ? 40 : 0} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ top: 60, alignItems: "center" }}>
          {f < tItu ? <Kinetic text="BUKAN KOPI." at={W("bukan")} size={130} /> : <Kinetic text="ES GULA RASA KOPI" at={tItu + 4} size={140} accent={["GULA"]} accentColor={C.red} />}
        </AbsoluteFill>
      </Shot>
    </SceneWrap>
  );
};

/* ================= S14 SOLUSI ================= */
export const S14: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tMulai = W("Mulai"), tLo = W("Lo"), tDinda = W("Dinda"), tPel = W("Pelan-pelan,");
  const items: [string, string][] = [
    ["Less sugar / kopi item", "Pesen"],
    ["Cukup 2-3 gelas sehari", "Cukup"],
    ["Lewat jam 2 siang: stop kafein", "Lewat"],
    ["Tidur minimal 7 jam", "tidur"],
  ];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tMulai} type="cut">
        <Camera keys={[[0, 1.2, 0, 0, 0, 1], [tMulai, 1, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <Burst a="#2980B9" b="#3498DB" speed={0.2} />
          </Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={960} y={1100} size={680} expr={f > W("Kagak.") ? "nyengir" : "normal"} hand={f > W("Caranya") ? "tunjuk" : "gelas"} />
          </Layer>
        </Camera>
        <AbsoluteFill style={{ top: 80, alignItems: "center" }}>
          {f < W("Kagak.") ? <Kinetic text="KOPI ITU MUSUH?" at={W("kopi")} size={120} /> : <Kinetic text="CARANYE NYANG SALAH" at={W("Caranya")} size={110} accent={["SALAH"]} accentColor={C.red} />}
        </AbsoluteFill>
      </Shot>
      <Shot from={tMulai} to={tLo} type="whip">
        <Camera keys={[[tMulai, 1.05, 0, 0, 0, 1], [tLo, 1.12, 0, 40, 0, 1]]}>
          <Layer depth={0.3}>
            <AbsoluteFill style={{ background: "linear-gradient(135deg,#E8F8F5,#A3E4D7)" }} />
          </Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 260, top: 120, width: 1100, background: "#fff", borderRadius: 40, padding: "40px 60px", boxShadow: "0 24px 0 rgba(0,0,0,0.12)" }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 90, color: C.ink, letterSpacing: 3 }}>MULAI BESOK:</div>
              {items.map(([t, w], i) => {
                const at = W(w, w === "tidur" ? 0 : 0);
                return f > at ? (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 26, translate: `${(1 - pop(f, at)) * -200}px 0px`, opacity: appear(f, at) }}>
                    <div style={{ width: 70, height: 70, borderRadius: 16, background: "#27AE60", color: "#fff", fontFamily: DISPLAY, fontSize: 64, textAlign: "center", lineHeight: "74px" }}>✓</div>
                    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.ink }}>{t}</div>
                  </div>
                ) : null;
              })}
            </div>
          </Layer>
        </Camera>
        <Narrator g={g} at={tMulai} x={1680} y={1110} size={420} expr="nyengir" hand="tunjuk" flip />
      </Shot>
      <Shot from={tLo} to={tDinda} type="whip">
        <Camera keys={[[tLo, 1.05, 0, 0, 0, 1], [W("Besoknye,"), 1.25, 60, -60, 0, 1], [W("Kopi", 2), 1.5, 80, -120, 0, 1], [tDinda, 1.3, 40, -60, 0, 1]]}>
          <WarkopEnv mode="day" newSign={f > W("tulisan") ? pop(f, W("tulisan")) : 0}>
            <Person p={JALI} x={700} y={760} h={430} mouth={f > W("ketawa") && f < W("Besoknye,") ? "open" : "grin"} eyes={f > W("ketawa") && f < W("Besoknye,") ? "happy" : "open"} headTilt={f > W("ketawa") && f < W("Besoknye,") ? Math.sin(f / 3) * 6 : 0} armR={f > W("pasang") ? 140 : 30} />
          </WarkopEnv>
        </Camera>
      </Shot>
      <Shot from={tDinda} to={1230} type="zoom">
        <Camera keys={[[tDinda, 1, 0, 0, 0, 1], [tPel, 1.05, 0, 0, 0, 1], [1226, 1.12, 0, 30, 0, 1]]}>
          {f < tPel ? (
            <OfficeEnv desk={false}>
              <Person p={DINDA} x={960} y={1050} h={640} mouth={f > W("akhirnya") ? "smile" : "sad"} eyes={f > W("akhirnya") ? "happy" : "side"} armR={f > W("ganti") ? 120 : 30} holdR={f > W("ganti") ? <MiniIced s={1.2} /> : undefined} />
              {f > W("less", 1) ? <div style={{ position: "absolute", left: 1200, top: 360, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 18, padding: "10px 22px", fontFamily: HAND, fontSize: 52, color: "#27AE60", scale: String(pop(f, W("less", 1))) }}>LESS SUGAR</div> : null}
            </OfficeEnv>
          ) : (
            <BedroomEnv>
              <div style={{ position: "absolute", inset: 0, rotate: "-90deg", transformOrigin: "760px 780px" }}>
                <Person p={LOFAT(interpolate(f, [tPel, 1226], [0.8, 0.35], clamp))} x={760} y={1190} h={560} eyes="closed" mouth="smile" bob={false} />
              </div>
              <div style={{ position: "absolute", left: 980, top: 420 - ((f * 1.5) % 60), fontFamily: DISPLAY, fontSize: 80, color: "#9FB0FF" }}>z z Z</div>
            </BedroomEnv>
          )}
        </Camera>
        {f > W("timbangan") ? (
          <div style={{ position: "absolute", inset: 0 }}>
            <BodyScale x={1580} y={1040} w={420} kg={interpolate(f, [W("timbangan"), W("lagi", 1) + 20], [67, 63], clamp)} />
          </div>
        ) : null}
      </Shot>
    </SceneWrap>
  );
};

/* ================= S15 ENDING ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = (t: string, o = 0) => wf(seg, t, o);
  const tMen = W("Menurut"), tSampe = W("Sampe");
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <Shot from={0} to={tMen} type="fade">
        <Camera keys={[[0, 1.35, 0, -150, 0, 0.5], [W("Satu"), 1.1, 0, 0, 0, 1], [W("Bang", 1), 1.4, -200, 0, 0, 1], [W("Ngopi", 1), 1.55, 0, 40, 0, 1], [tMen, 1.3, 0, 20, 0, 1]]}>
          <WarkopEnv
            mode="morning"
            fg={
              <>
                <Bench x={960} y={1080} w={900} />
                <Person p={{ ...LO, belly: 0.3 }} x={1150} y={1040} h={440} eyes={f > W("Ngopi", 1) ? "happy" : "open"} mouth={f > W("Ngopi", 1) ? "smile" : f > W("nyeruput") && f < W("terus") ? "sip" : "flat"} armR={f > W("nyeruput") ? 110 : 40} holdR={f > W("nyeruput") ? <MiniHot /> : undefined} flip />
              </>
            }
          >
            <Person p={JALI} x={700} y={760} h={430} mouth="grin" eyes={f > W("senyum.") ? "happy" : "open"} talking={f > W("Ngopi") && f < W("waras?") + 10} />
            {f < W("nyeruput") ? <HotGlass x={1000} y={720} h={120} /> : null}
          </WarkopEnv>
        </Camera>
        <Bubble at={W("Ngopi")} out={W("Lo") - 4} x={560} y={120} w={560} text="Ngopi dulu, biar waras?" tail="left" />
        {f > W("Ngopi", 1) ? (
          <AbsoluteFill style={{ top: 80, alignItems: "center" }}>
            <Kinetic text="NGOPI BOLEH." at={W("Ngopi", 1)} size={130} />
            <Kinetic text="TAPI WARAS DULU." at={W("Tapi")} size={130} accent={["WARAS"]} />
          </AbsoluteFill>
        ) : null}
      </Shot>
      <Shot from={tMen} to={960} type="zoom">
        <Camera keys={[[tMen, 1.1, 0, 0, 0, 1], [tSampe, 1, 0, 0, 0, 1], [956, 1.05, 0, 0, 0, 1]]}>
          <Layer depth={0.3}>
            <Burst a="#F28C28" b="#F7A440" speed={0.2} />
          </Layer>
          <Layer depth={0.6}>
            <Bokeh n={16} seed="end" color="#fff" opacity={0.4} />
          </Layer>
          <Layer depth={1}>
            <Mascot gStart={g} x={560} y={1100} size={680} expr={f > tSampe ? "nyengir" : "songong"} hand={f < tSampe ? "tunjuk" : "gelas"} />
            <div style={{ position: "absolute", left: 1000, top: 260, width: 800, background: "#fff", borderRadius: 30, padding: 34, boxShadow: "0 18px 0 rgba(0,0,0,0.2)", opacity: appear(f, W("Tulis")), fontFamily: FONT }}>
              <div style={{ fontWeight: 900, fontSize: 40, color: C.ink }}>Komentar</div>
              <div style={{ marginTop: 18, border: "4px solid #ddd", borderRadius: 16, padding: "18px 22px", fontSize: 40, color: "#555", minHeight: 60 }}>
                {"100 hari tanpa HP, bang!".slice(0, Math.max(0, Math.floor((f - W("Tulis") - 10) / 2)))}
                <span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>|</span>
              </div>
              <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
                <div style={{ background: "#065FD4", color: "#fff", fontWeight: 700, fontSize: 34, padding: "10px 28px", borderRadius: 30 }}>KIRIM</div>
              </div>
            </div>
          </Layer>
        </Camera>
        {f > tSampe ? (
          <AbsoluteFill style={{ top: 760, left: 900, width: 1000, alignItems: "center" }}>
            <Kinetic text="SAMPE KETEMU LAGI!" at={tSampe} size={100} />
          </AbsoluteFill>
        ) : null}
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B1D14,#4A2F1E)" }} />
      <Bokeh n={20} seed="es" color="#FFB347" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div>
      </AbsoluteFill>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />
      ))}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <Mascot gStart={g} x={1617} y={760} size={420} expr="nyengir" talk={false} enterAt={30} />
      <div style={{ position: "absolute", left: 170, top: 680, width: 1200, fontFamily: FONT, fontSize: 30, color: "rgba(255,255,255,0.75)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Video ini ilustrasi fiksi untuk hiburan &amp; edukasi umum, bukan saran medis. Batas kafein ±400 mg/hari (dewasa sehat) dan saran gula maks. 50 g/hari mengacu pada panduan kesehatan umum (FDA &amp; Kemenkes RI). Kandungan gula minuman bervariasi tergantung resep. Ada kondisi khusus? Konsultasi ke tenaga kesehatan ye.
      </div>
    </SceneWrap>
  );
};
