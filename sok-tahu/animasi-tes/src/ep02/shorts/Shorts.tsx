import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, easeOut, Camera, Layer, Bokeh, Dust, Stamp, Neon, InfoCard, Grain } from "../lib";
import { Person, LO, JALI } from "../People";
import { HotGlass, WallClock } from "../Props";
import { Shot, Bubble, WarkopEnv, Burst } from "../kit";
import { IndoMap, SeaBg, Globe, Crowd, Seismo, Atom, Monas, TollJam, Car, Ship, Stadium, Count, ZCOL } from "../World";
import { VBig, VCaptions, VNarrator, VChrome, Janji, SD } from "./VKit";
import d1 from "./short1.json";
import d2 from "./short2.json";
import d3 from "./short3.json";
import d4 from "./short4.json";
import d5 from "./short5.json";

export const SDATA = [d1, d2, d3, d4, d5] as unknown as SD[];

const Sky: React.FC<{ c1?: string; c2?: string }> = ({ c1 = "#5EC8FF", c2 = "#CFEFFF" }) => <AbsoluteFill style={{ background: `linear-gradient(${c1}, ${c2})` }} />;
const Space: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #152B55, #050A18 75%)" }} />
    <Bokeh n={40} seed="vsp" color="#fff" opacity={0.6} size={[2, 6]} />
  </>
);
const BoardBg: React.FC = () => (
  <AbsoluteFill style={{ background: "#2F4F3A" }}>
    <div style={{ position: "absolute", left: 30, right: 30, top: 380, bottom: 760, border: "20px solid #8D5B3A", borderRadius: 16 }} />
  </AbsoluteFill>
);
const Chalk: React.FC<{ at: number; y: number; size?: number; color?: string; children: React.ReactNode }> = ({ at, y, size = 80, color = "#F5F5F0", children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 14], [0, 1], clamp);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: HAND, fontSize: size, color, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{children}</div>;
};
const Countdown: React.FC<{ marks: [number, string][]; y?: number }> = ({ marks, y = 560 }) => {
  const f = useCurrentFrame();
  const cur = [...marks].reverse().find(([at]) => f >= at);
  if (!cur) return null;
  const big = cur[1].length > 2;
  return (
    <div key={cur[0]} style={{ position: "absolute", left: 0, right: 0, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, cur[0], 8)), fontFamily: DISPLAY, fontSize: big ? 200 : 300, color: big ? "#FF6B6B" : "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${C.ink}` }}>{cur[1]}</div>
  );
};
/** crowd occupying the lower visual band of a vertical frame */
const VCrowd: React.FC<{ seed: string; jumps?: number[]; spread?: number; zoneDelay?: number; cheer?: boolean; top?: number; bottom?: number; rows?: number }> = ({ seed, jumps, spread, zoneDelay, cheer, top = 700, bottom = 1120, rows = 8 }) => (
  <Crowd rows={rows} perRow={18} top={top} bottom={bottom} jumps={jumps} spread={spread} zoneDelay={zoneDelay} cheer={cheer} seed={seed} width={1080} />
);
const Map: React.FC<{ y?: number; zones?: number; pins?: string[]; pinAt?: number; gray?: boolean }> = ({ y = 560, zones, pins, pinAt, gray }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: gray ? "grayscale(1) brightness(0.8)" : undefined }}>
    <IndoMap x={20} y={y} w={1040} zones={zones} pins={pins} pinAt={pinAt} />
  </div>
);

const Wrap: React.FC<{ d: SD; n: number; children: React.ReactNode }> = ({ d, n, children }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {children}
    <VCaptions d={d} />
    <Janji d={d} />
    <VChrome d={d} />
    <Grain />
    <Audio src={staticFile(`ep02/shorts/short${n}.wav`)} />
  </AbsoluteFill>
);

/* ===================== SHORT 1: bumi geser? ===================== */
export const Short1: React.FC = () => {
  const d = SDATA[0];
  const f = useCurrentFrame();
  return (
    <Wrap d={d} n={1}>
      <Shot from={0} to={128} type="cut">
        <Burst a="#1E6FB0" b="#2D86C9" speed={0.25} />
        <VBig text="KALO SEMUA ORANG LOMPAT BARENGAN..." at={16} y={300} size={100} color="#fff" />
        <Globe x={540} y={640} R={200} shiftY={f > 109 ? Math.sin(f * 2) * interpolate(f, [109, 128], [14, 0], clamp) : 0} />
        <VCrowd seed="v1a" jumps={[63, 74]} spread={5} top={880} bottom={1080} rows={4} />
        <VBig text="BUMI GESER?" at={109} y={470} size={140} color="#FF6B6B" rot={4} />
      </Shot>
      <Shot from={128} to={190} type="whip">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <VBig text="SINI GUE BUKTIIN!" at={128} y={330} size={120} />
        <VNarrator d={d} expr="semangat" x={540} y={1000} size={600} acts={[["hop", 134], ["hop", 166]]} />
      </Shot>
      <Shot from={190} to={284} type="zoom">
        <SeaBg />
        <Map y={560} />
        <Count at={201} dur={60} to={284670000} size={110} x={540} y={420} color={C.yellow} />
        <VNarrator d={d} expr="semangat" />
      </Shot>
      <Shot from={284} to={345} type="flash">
        <Camera keys={[[284, 1.15, 0, 40, 0, 1], [345, 1, 0, 0, 0, 1]]} shake={[{ at: 310, len: 20, amp: 16 }]}>
          <Layer depth={0.2}>
            <Sky />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={540} y={760} h={480} />
          </Layer>
          <Layer depth={1}>
            <VCrowd seed="v1b" jumps={[295]} spread={3} top={640} bottom={1120} rows={10} />
          </Layer>
        </Camera>
        <VBig text="DI DETIK NYANG SAMA" at={303} y={330} size={100} />
      </Shot>
      <Shot from={345} to={401} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B3A55,#16213A)" }} />
        <Seismo x={50} y={520} w={980} h={420} amp={(fr) => interpolate(fr, [345, 370, 390, 420], [0.03, 0.9, 0.4, 0.05], clamp)} />
        <VBig text="NYATET GETARAN" at={365} y={340} size={100} color="#fff" rot={0} />
      </Shot>
      <Shot from={401} to={505} type="zoom">
        <Space />
        <Globe x={540} y={720} R={260} face spin={0.4} />
        <VBig text="TAPI BUMI?" at={401} y={330} size={110} color="#fff" rot={0} />
        <Stamp text="KAGAK GESER" at={425} x={540} y={470} rot={-6} size={110} />
      </Shot>
      <Shot from={505} to={609} type="flash">
        <AbsoluteFill style={{ background: "linear-gradient(#1B1F3B 0%, #3B2A5A 40%, #F28C28 100%)" }} />
        <div style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, scale: "1", transformOrigin: "50% 0" }}>
          <div style={{ position: "absolute", left: 0, top: 120, width: 1920, height: 1080 }}>
            <TollJam night />
          </div>
        </div>
        <VBig text="3 HARI KEMUDIAN..." at={508} y={330} size={110} color="#FF6B6B" />
        <VBig text="MASIH KEJEBAK DI JALAN" at={567} y={460} size={70} color="#fff" rot={0} />
      </Shot>
      <Shot from={609} to={658} type="flash">
        <Burst a="#2B1D14" b="#3D2A1E" speed={0.6} />
        <AbsoluteFill style={{ top: 260, alignItems: "center" }}>
          <Neon text="LAH," color={C.yellow} size={150} />
          <Neon text="KOK BISA?" color={C.yellow} size={130} />
        </AbsoluteFill>
        <VNarrator d={d} expr="kaget" x={540} y={1120} size={380} acts={[["recoil", 612], ["shake", 625]]} />
      </Shot>
      <Shot from={658} to={732} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1E6FB0, #0B2A55 80%)" }} />
        <Globe x={540} y={700} R={250} face spin={0.5} glow="#9CFFB0" />
        <VBig text="BUMI AMAN ✓" at={692} y={360} size={130} color="#9CFFB0" />
      </Shot>
      <Shot from={732} to={871} type="whip">
        <SeaBg night />
        <Map y={560} gray={f > 803} />
        <AbsoluteFill style={{ background: "#B00020", opacity: f > 803 ? 0.2 + Math.sin(f / 4) * 0.06 : 0, mixBlendMode: "multiply" }} />
        <VBig text="TAPI ADA SATU HAL..." at={741} y={330} size={100} color="#fff" rot={0} />
        <Stamp text="LUMPUH TOTAL" at={803} x={540} y={720} rot={-8} size={120} />
        <VNarrator d={d} expr="curiga" />
      </Shot>
      {/* s03 */}
      <Shot from={871} to={968} type="cut">
        <Burst a="#2F4F3A" b="#3E6A4E" speed={0.3} />
        <VBig text="EITS, BENTAR!" at={890} y={330} size={140} />
        <VNarrator d={d} expr="mikir" x={540} y={1050} size={560} acts={[["recoil", 892]]} />
      </Shot>
      <Shot from={968} to={1329} type="fade">
        <BoardBg />
        <Chalk at={1031} y={440} size={90}>
          ± 55 kg / orang
        </Chalk>
        <Chalk at={1075} y={550} size={44} color="#FFD23F">
          (asumsi, termasuk anak-anak)
        </Chalk>
        <Chalk at={1119} y={640} size={80}>
          × 284,7 juta
        </Chalk>
        <Chalk at={1242} y={760} size={96} color="#9CFFB0">
          ≈ 15,6 MILIAR kg
        </Chalk>
        <VBig text="KITE ITUNG DULU" at={928} y={290} size={90} color="#fff" rot={0} />
        <VNarrator d={d} expr="mikir" />
      </Shot>
      <Shot from={1329} to={1506} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#0B1A3A, #1E3A6B)" }} />
        <Bokeh n={24} seed="vbal" color="#fff" opacity={0.5} size={[2, 5]} />
        {(() => {
          const tilt = interpolate(f, [1374, 1400], [0, -16], { ...clamp, easing: easeOut });
          return (
            <div style={{ position: "absolute", left: 60, top: 860, width: 960, height: 26, background: "#C68B59", border: `6px solid ${C.ink}`, borderRadius: 12, rotate: `${tilt}deg` }}>
              <div style={{ position: "absolute", left: 20, bottom: 26, width: 200, height: 100 }}>
                <Crowd rows={3} perRow={6} top={40} bottom={96} seed="vmini" width={200} />
              </div>
              <Globe x={760} y={-200} R={f > 1374 ? 190 : 90} face />
            </div>
          );
        })()}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d="M 480 1100 L 600 1100 L 540 880 Z" fill="#8D5B3A" stroke={C.ink} strokeWidth={6} />
        </svg>
        <VBig text="380 TRILIUN KALI" at={1438} y={330} size={120} />
        <VBig text="LEBIH BERAT" at={1460} y={460} size={80} color="#fff" rot={0} />
      </Shot>
      <Shot from={1506} to={1616} type="flash">
        <Burst a="#E4572E" b="#F07A4A" speed={0.4} />
        <VBig text="TRILIUN, BOS." at={1506} y={330} size={140} />
        <Stamp text="BUKAN JUTA" at={1541} x={540} y={560} rot={-8} size={120} />
        <VNarrator d={d} expr="songong" x={540} y={1060} size={440} />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 2: lompat di rumah percuma ===================== */
const MiniHouse: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#F4A261" }) => (
  <svg width={120 * s} height={110 * s} viewBox="0 0 120 110" style={{ position: "absolute", left: x - 60 * s, top: y - 110 * s }}>
    <path d="M 10 50 L 60 8 L 110 50 Z" fill="#C0392B" stroke={C.ink} strokeWidth={5} />
    <rect x={20} y={50} width={80} height={56} fill={c} stroke={C.ink} strokeWidth={5} />
    <rect x={50} y={70} width={20} height={36} fill="#6B4226" />
  </svg>
);
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; color?: string; label?: string }> = ({ x1, y1, x2, y2, at, color = C.yellow, label }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: easeOut });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <marker id={`m${at}`} markerWidth={4} markerHeight={4} refX={2} refY={2} orient="auto">
          <path d="M0,0 L4,2 L0,4 Z" fill={color} />
        </marker>
      </defs>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={20} strokeLinecap="round" markerEnd={`url(#m${at})`} />
      {label ? (
        <text x={(x1 + x2) / 2 + 30} y={(y1 + y2) / 2} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" stroke={C.ink} strokeWidth={8} paintOrder="stroke">
          {label}
        </text>
      ) : null}
    </svg>
  );
};

export const Short2: React.FC = () => {
  const d = SDATA[1];
  const f = useCurrentFrame();
  const jp = (at: number) => {
    const p = (f - at) / 40;
    return p > 0 && p < 1 ? Math.sin(p * Math.PI) * 220 : 0;
  };
  return (
    <Wrap d={d} n={2}>
      <Shot from={0} to={178} type="cut">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, background: "#8FD3F4", overflow: "hidden" }}>
          <Crowd rows={5} perRow={12} top={440} bottom={690} seed="v2a" width={1080} />
          <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 100, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", opacity: appear(f, 86) }}>NGUMPUL?</div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 700, width: 1080, height: 420, background: "#9CDB8F", overflow: "hidden" }}>
          {new Array(6).fill(0).map((_, i) => (
            <MiniHouse key={i} x={160 + (i % 3) * 380} y={260 + Math.floor(i / 3) * 140} s={1.1} c={["#F4A261", "#E9C46A", "#F7F7F7"][i % 3]} />
          ))}
          <div style={{ position: "absolute", top: 20, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontSize: 90, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", opacity: appear(f, 141) }}>DI RUMAH?</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1120, bottom: 0, background: "#FFF4DE" }} />
        <VNarrator d={d} expr="bingung" />
      </Shot>
      <Shot from={178} to={370} type="whip">
        <SeaBg />
        <Map y={600} pins={f > 298 ? ["Sabang", "Merauke"] : f > 280 ? ["Sabang"] : []} pinAt={280} />
        <VBig text="NGAPAIN REPOT NGUMPUL!" at={184} y={330} size={100} />
        <VBig text="PASTI LEBIH DAHSYAT!" at={324} y={980} size={90} color="#FF6B6B" />
        <VNarrator d={d} expr="songong" acts={[["hop", 239]]} />
      </Shot>
      <Shot from={370} to={416} type="flash">
        <Burst a="#E86A92" b="#F49AB8" speed={0.3} />
        <VBig text="EH, KAGAK DING." at={370} y={330} size={130} />
        <VNarrator d={d} expr="malu" x={540} y={1050} size={560} acts={[["squash", 374]]} />
      </Shot>
      <Shot from={416} to={706} type="zoom">
        <Space />
        <Globe x={540} y={760} R={250} spin={0.3} />
        {new Array(8).fill(0).map((_, i) => {
          const at = i < 1 ? 478 : i < 2 ? 539 : 560 + i * 5;
          if (f < at) return null;
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const cx = 540 + Math.cos(a) * 290,
            cy = 760 + Math.sin(a) * 290;
          const k = interpolate(f, [664, 700], [1, 0.15], clamp);
          return (
            <React.Fragment key={i}>
              <svg width={60} height={80} viewBox="0 0 60 80" style={{ position: "absolute", left: cx - 30, top: cy - 40, rotate: `${(a * 180) / Math.PI + 90}deg`, scale: String(pop(f, at)) }}>
                <circle cx={30} cy={16} r={14} fill="#E7B48A" stroke={C.ink} strokeWidth={3} />
                <rect x={14} y={30} width={32} height={46} rx={12} fill={["#E63946", "#F4A261", "#2A9D8F", "#457B9D"][i % 4]} stroke={C.ink} strokeWidth={3} />
              </svg>
              <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
                <line x1={540 + Math.cos(a) * 240} y1={760 + Math.sin(a) * 240} x2={540 + Math.cos(a) * (240 - 130 * k)} y2={760 + Math.sin(a) * (240 - 130 * k)} stroke={C.yellow} strokeWidth={14} strokeLinecap="round" />
              </svg>
            </React.Fragment>
          );
        })}
        <VBig text="BUMI ITU BULET" at={416} y={330} size={110} color="#fff" rot={0} out={574} />
        <VBig text="ARAHNYE BEDA-BEDA" at={575} y={330} size={100} color="#fff" rot={0} />
        <Stamp text="SALING NGEBATALIN" at={664} x={540} y={470} rot={-5} size={80} />
      </Shot>
      <Shot from={706} to={826} type="whip">
        <SeaBg />
        <Map y={600} pins={["Jakarta"]} pinAt={762} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {new Array(22).fill(0).map((_, i) => {
            const sx = 80 + ((i * 397) % 920),
              sy = 640 + ((i * 211) % 300);
            const p = interpolate(f, [720 + (i % 9) * 5, 770 + (i % 9) * 5], [0, 1], { ...clamp, easing: easeOut });
            return <circle key={i} cx={sx + (310 - sx) * p} cy={sy + (840 - sy) * p} r={11} fill={["#E63946", "#FFD23F", "#2A9D8F", "#fff"][i % 4]} stroke={C.ink} strokeWidth={3} />;
          })}
        </svg>
        <VBig text="KUDU KUMPUL DI SATU TEMPAT" at={740} y={340} size={100} />
      </Shot>
      {/* s08 */}
      <Shot from={826} to={977} type="whip">
        <Sky c1="#8FD3F4" c2="#CFEFFF" />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <ellipse cx={540} cy={2700} rx={1600} ry={1680} fill="#6CC56C" stroke="#3E8E41" strokeWidth={14} />
          <ellipse cx={540} cy={2760} rx={1540} ry={1620} fill="#8D5B3A" />
        </svg>
        <Person p={LO} x={540} y={1040 - jp(836) - jp(914)} h={380} eyes="happy" mouth="grin" armL={jp(836) + jp(914) > 20 ? 160 : 20} armR={jp(836) + jp(914) > 20 ? 160 : 20} />
        <Arrow x1={300} y1={980} x2={300} y2={1120} at={871} label="DORONG" />
        <Arrow x1={800} y1={1060} x2={800} y2={780} at={923} color="#9CFFB0" label="DORONG BALIK" />
        <VBig text="KAKI DORONG BUMI" at={858} y={330} size={100} />
      </Shot>
      <Shot from={977} to={1068} type="zoom">
        <BoardBg />
        <VBig text="HUKUM NEWTON III" at={1005} y={520} size={100} color="#fff" rot={0} />
        <VBig text="AKSI = REAKSI" at={1032} y={720} size={130} />
      </Shot>
      <Shot from={1068} to={1336} type="whip">
        <Space />
        <Globe x={540} y={720} R={250} face shiftY={f > 1118 && f < 1150 ? 6 : 0} />
        <VBig text="IYE, BENERAN KEDORONG" at={1092} y={330} size={90} color="#fff" rot={0} />
        {f >= 1277 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: DISPLAY, fontSize: 76, color: C.yellow, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, 1277)) }}>0,000 000 000 001 mm</div>
        ) : null}
        <VNarrator d={d} expr="kaget" acts={[["recoil", 1118]]} />
      </Shot>
      <Shot from={1336} to={1406} type="zoom">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #102040, #02050C 75%)" }} />
        <Atom x={540} y={720} s={1.1} nucleusGlow={1} />
        <VBig text="≈ SEUKURAN INTI ATOM" at={1365} y={330} size={100} />
      </Shot>
      <Shot from={1406} to={1542} type="whip">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={90} y1={760} x2={1000} y2={760} stroke="#bbb" strokeWidth={4} strokeDasharray="12 12" />
          <line x1={90} y1={480} x2={90} y2={1060} stroke={C.ink} strokeWidth={6} />
          <line x1={90} y1={1060} x2={1000} y2={1060} stroke={C.ink} strokeWidth={6} />
          {(() => {
            const pts: string[] = [];
            const mx = interpolate(f, [1410, 1530], [90, 1000], clamp);
            for (let x = 90; x <= mx; x += 6) {
              const t = (x - 90) / 910;
              pts.push(`${x},${760 + (t > 0.25 && t < 0.65 ? Math.sin(((t - 0.25) / 0.4) * Math.PI) * 200 : 0)}`);
            }
            return <polyline points={pts.join(" ")} fill="none" stroke={C.red} strokeWidth={10} />;
          })()}
          <text x={110} y={470} fontFamily={FONT} fontWeight={900} fontSize={38} fill={C.ink}>
            posisi bumi
          </text>
        </svg>
        <VBig text="MENDARAT → BALIK LAGI" at={1480} y={330} size={90} />
      </Shot>
      <Shot from={1542} to={1715} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3B2A5A, #0B0818 75%)" }} />
        <AbsoluteFill style={{ top: 480, alignItems: "center" }}>
          <div style={{ scale: String(pop(f, 1579, 8)) }}>
            <Neon text="0" color="#2BD2FF" size={420} />
          </div>
        </AbsoluteFill>
        <VBig text="HASIL AKHIRNYE?" at={1542} y={330} size={100} color="#fff" rot={0} />
        <Stamp text="KAGAK ADA NYANG GESER" at={1640} x={540} y={1000} rot={-4} size={70} />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 3: zona waktu ===================== */
export const Short3: React.FC = () => {
  const d = SDATA[2];
  const f = useCurrentFrame();
  return (
    <Wrap d={d} n={3}>
      <Shot from={0} to={284} type="cut">
        <Camera keys={[[0, 1.2, 0, 80, 0, 1], [150, 1, 0, 0, 0, 1]]} shake={[{ at: 236, len: 22, amp: 16 }]}>
          <Layer depth={0.2}>
            <Sky />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={540} y={800} h={500} />
          </Layer>
          <Layer depth={1}>
            <VCrowd seed="v3a" jumps={[226]} spread={4} top={680} bottom={1120} rows={10} />
          </Layer>
        </Camera>
        <div style={{ position: "absolute", left: 60, top: 420, opacity: appear(f, 61) }}>
          <WallClock x={90} y={90} r={80} hour={12} />
        </div>
        <VBig text="MINGGU, 12.00" at={61} y={300} size={110} />
        <Countdown marks={[[169, "1"], [189, "2"], [209, "3"], [226, "LOMPAT!"]]} y={560} />
      </Shot>
      <Shot from={284} to={418} type="flash">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 420, height: 330, borderRadius: 30, overflow: "hidden", border: `8px solid ${C.ink}` }}>
          <Sky />
          <Crowd rows={4} perRow={12} top={170} bottom={330} seed="v3j" width={1000} />
          <div style={{ position: "absolute", left: 20, top: 10, fontFamily: DISPLAY, fontSize: 60, color: C.ink }}>JAKARTA: "LHO?"</div>
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 780, height: 330, borderRadius: 30, overflow: "hidden", border: `8px solid ${C.ink}`, scale: String(pop(f, 328)) }}>
          <Sky c1="#FFB36B" c2="#FFE1B5" />
          <Crowd rows={4} perRow={12} top={170} bottom={330} jumps={[290, 320, 350, 380, 410]} cheer seed="v3p" width={1000} />
          <div style={{ position: "absolute", left: 20, top: 10, fontFamily: DISPLAY, fontSize: 60, color: C.ink }}>PAPUA 🦜</div>
        </div>
        <VBig text="KOK PAPUA UDAH LOMPAT DARI TADI?" at={316} y={290} size={80} />
        <VNarrator d={d} expr="bingung" />
      </Shot>
      <Shot from={418} to={531} type="zoom">
        <SeaBg />
        <Map y={600} zones={f > 481 ? 1 : 0} />
        <VBig text="INGET ANGKA 3?" at={418} y={330} size={120} />
        {f > 492 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", gap: 24 }}>
            {(["WIB", "WITA", "WIT"] as const).map((z, i) => (
              <div key={z} style={{ background: ZCOL[z], border: `6px solid ${C.ink}`, borderRadius: 20, padding: "4px 26px", fontFamily: DISPLAY, fontSize: 70, color: C.ink, scale: String(pop(f, 492 + i * 5)) }}>
                {z}
              </div>
            ))}
          </div>
        ) : null}
      </Shot>
      <Shot from={531} to={682} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#1E1A3A,#3B2A5A)" }} />
        {(
          [
            ["WIB", 12, 553, 0],
            ["WITA", 13, 601, 1],
            ["WIT", 14, 657, 2],
          ] as const
        ).map(([z, h, at, i]) =>
          f >= at - 12 ? (
            <div key={z} style={{ position: "absolute", left: 90, right: 90, top: 330 + i * 270, height: 240, background: ZCOL[z], borderRadius: 30, border: `8px solid ${C.ink}`, scale: String(pop(f, at - 12)) }}>
              <WallClock x={120} y={112} r={90} hour={h} />
              <div style={{ position: "absolute", left: 250, top: 60, fontFamily: DISPLAY, fontSize: 100, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>
                {h}.00 {z}
              </div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={682} to={801} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(90deg, #FF6B6B55, #FFD23F55, #3DDC9755), linear-gradient(#5EC8FF,#CFEFFF)" }} />
        <VCrowd seed="v3d" jumps={[690, 750]} zoneDelay={20} top={620} bottom={1120} rows={9} />
        <Stamp text="KAGAK BARENGAN" at={738} x={540} y={420} rot={-6} size={100} />
      </Shot>
      <Shot from={801} to={963} type="flash">
        <Burst a="#E86A92" b="#F49AB8" speed={0.4} />
        <Bubble at={818} x={140} y={330} w={800} text="Maksud gue juga jam 12 WIB!" />
        <VBig text="SEMUA ORANG JUGA TAU!" at={882} y={640} size={90} color="#fff" />
        <VNarrator d={d} expr={(ff) => (ff > 867 ? "bete" : "malu")} x={540} y={1100} size={480} acts={[["shake", 867]]} />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 4: gempa? ===================== */
export const Short4: React.FC = () => {
  const d = SDATA[3];
  const f = useCurrentFrame();
  return (
    <Wrap d={d} n={4}>
      <Shot from={0} to={115} type="cut">
        <Burst a="#F28C28" b="#FFB347" speed={0.4} />
        <VBig text="ULANG!" at={40} y={330} size={200} />
        <VBig text="KALI INI BENERAN BARENGAN" at={81} y={520} size={80} color="#fff" rot={0} />
        <VNarrator d={d} expr="semangat" x={540} y={1100} size={500} acts={[["hop", 40]]} />
      </Shot>
      <Shot from={115} to={339} type="zoom">
        <Camera keys={[[115, 1.1, 0, 40, 0, 1], [339, 1, 0, 0, 0, 1]]} shake={[{ at: 241, len: 40, amp: 30 }]}>
          <Layer depth={0.2}>
            <Sky />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={540} y={800} h={500} />
          </Layer>
          <Layer depth={1}>
            <VCrowd seed="v4a" jumps={[203]} spread={1} top={680} bottom={1120} rows={10} />
          </Layer>
          <Dust n={f > 241 ? 60 : 0} color="#D9C3A0" />
        </Camera>
        <Countdown marks={[[123, "1"], [151, "2"], [179, "3"], [203, "LOMPAT!"]]} y={520} />
        {f >= 241 && f < 290 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, translate: "0 -50%", textAlign: "center", fontFamily: DISPLAY, fontSize: 280, color: C.yellow, WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, 241, 7)), rotate: "-8deg" }}>BRAK!</div>
        ) : null}
        {f >= 241 && f < 247 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.7 }} /> : null}
        <VBig text="SEMUA MENDARAT" at={305} y={330} size={100} color="#fff" rot={0} />
      </Shot>
      <Shot from={339} to={443} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(160deg,#2B3A55,#16213A)" }} />
        <Seismo x={50} y={520} w={980} h={420} amp={(fr) => interpolate(fr, [339, 390, 405, 430], [0.04, 0.05, 0.95, 0.4], clamp)} label="SEISMOMETER DEKET SITU" />
        <VBig text="JARUMNYE GERAK!" at={398} y={340} size={110} />
      </Shot>
      <Shot from={443} to={613} type="flash">
        <Camera keys={[[443, 1, 0, 0, 0, 1], [613, 1.08, 0, 0, 0, 1]]} shake={[{ at: 471, len: 24, amp: 12 }, { at: 517, len: 24, amp: 12 }]}>
          <Layer depth={0.3}>
            <Burst a="#C0392B" b="#E74C3C" speed={0.6} />
          </Layer>
          <Layer depth={1}>
            <VNarrator d={d} expr="semangat" x={540} y={1100} size={560} acts={[["jump", 450], ["jump", 501], ["hop", 560]]} />
          </Layer>
        </Camera>
        <VBig text="GEMPA!" at={471} y={330} size={190} rot={-8} />
        <VBig text="BUMI GESER!" at={517} y={540} size={130} color="#FF6B6B" rot={6} />
      </Shot>
      <Shot from={613} to={720} type="zoom">
        <Camera keys={[[613, 1, 0, 0, 0, 1], [720, 1.7, 260, -120, 0, 1]]}>
          <Layer depth={0.3}>
            <SeaBg />
          </Layer>
          <Layer depth={1}>
            <Map y={600} />
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              {[0, 1, 2].map((i) => {
                const p = ((f - 640 + i * 15) % 45) / 45;
                return f > 640 ? <circle key={i} cx={312} cy={840} r={8 + p * 60} fill="none" stroke="#FF6B6B" strokeWidth={6} opacity={1 - p} /> : null;
              })}
            </svg>
          </Layer>
        </Camera>
        <VBig text="CUMA DI SEKITAR SITU DOANG" at={680} y={330} size={90} />
        <VNarrator d={d} expr="malu" />
      </Shot>
      <Shot from={720} to={921} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(#0B1A3A, #2B4A7A)" }} />
        <div style={{ position: "absolute", left: -420, top: 420, width: 1920, height: 1080, scale: "0.62", transformOrigin: "50% 30%" }}>
          <Stadium jumpAt={[760, 790, 820, 850, 880]} />
        </div>
        <InfoCard at={724} x={60} y={250} w={600} title="Amerika, 2011" sub="penonton satu stadion" color="#3D7DD8" />
        <div style={{ position: "absolute", left: 140, top: 900, width: 800, height: 240, scale: String(pop(f, 800)) }}>
          <Seismo x={0} y={0} w={800} h={170} amp={(fr) => (fr > 820 ? 0.6 : 0.05)} label="KECATET" />
        </div>
        <VBig text="± MAGNITUDO 2" at={868} y={1330} size={110} />
      </Shot>
      <Shot from={921} to={1091} type="zoom">
        <Space />
        <Globe x={540} y={640} R={220} face spin={0.3} shiftY={f > 1010 ? Math.sin(f) * 3 : 0} />
        {f > 1010 ? <div style={{ position: "absolute", left: interpolate(f, [1010, 1091], [380, 640]), top: 405 + Math.sin(f / 3) * 4, fontSize: 70, rotate: "15deg" }}>🐜</div> : null}
        <VBig text="KERASA SAMA ALAT" at={921} y={300} size={100} color="#fff" rot={0} />
        <VBig text="BUAT BUMI? DIGELITIKIN SEMUT" at={1010} y={960} size={70} />
        <VNarrator d={d} expr="ngakak" />
      </Shot>
    </Wrap>
  );
};

/* ===================== SHORT 5: yang lumpuh itu Indonesia ===================== */
const VPanel: React.FC<{ at: number; i: number; label: string; stamp: number; children: React.ReactNode }> = ({ at, i, label, stamp, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300 + i * 270, height: 250, scale: String(pop(f, at)), borderRadius: 26, border: `7px solid ${C.ink}`, overflow: "hidden", background: "#CFEFFF" }}>
      {children}
      <div style={{ position: "absolute", left: 24, top: 10, fontFamily: DISPLAY, fontSize: 70, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill" }}>{label}</div>
      <Stamp text="PENUH" at={stamp} x={760} y={130} rot={-10} size={80} />
    </div>
  );
};

export const Short5: React.FC = () => {
  const d = SDATA[4];
  const f = useCurrentFrame();
  return (
    <Wrap d={d} n={5}>
      <Shot from={0} to={150} type="fade">
        <div style={{ position: "absolute", inset: 0, filter: "sepia(0.7)" }}>
          <div style={{ position: "absolute", left: -420, top: 200, width: 1920, height: 1080 }}>
            <Camera keys={[[0, 1.25, -240, 40, 0, 1], [150, 1.35, -260, 40, 0, 1]]}>
              <WarkopEnv mode="sunset">
                <Person p={JALI} x={640} y={1020} h={600} eyes="happy" mouth="smile" talking={f > 60} />
                <HotGlass x={760} y={870} h={140} steam />
              </WarkopEnv>
            </Camera>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1280, bottom: 0, background: "#2B1D14" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 200, background: "#2B1D14" }} />
        </div>
        <Bubble at={72} x={140} y={240} w={800} text="Pulangnye nyang susah." color="#FFF4DE" />
      </Shot>
      <Shot from={150} to={377} type="whip">
        <Sky c1="#FFB36B" c2="#FFE1B5" />
        <div style={{ position: "absolute", left: -420, top: 260, width: 1920, height: 1080 }}>
          <TollJam moving={0.2} />
        </div>
        <InfoCard at={157} x={60} y={250} w={640} title="Mudik Lebaran 2025" sub="±154,6 juta orang (Kemenhub)" color={C.orange} />
        <VBig text="KESEBAR ±2 MINGGU" at={303} y={610} size={70} color="#fff" rot={0} />
        <VBig text="UDAH MACET!" at={333} y={490} size={120} color="#FF6B6B" />
      </Shot>
      <Shot from={377} to={629} type="zoom">
        <Camera keys={[[377, 1, 0, 0, 0, 1], [629, 1.15, 0, 60, 0, 1]]}>
          <Layer depth={0.2}>
            <Sky c1="#F28C28" c2="#FFD6A0" />
          </Layer>
          <Layer depth={0.5}>
            <Monas x={540} y={800} h={500} />
          </Layer>
          <Layer depth={1}>
            <VCrowd seed="v5a" top={660} bottom={1120} rows={11} />
          </Layer>
        </Camera>
        <Count at={401} dur={70} to={284670000} size={100} x={540} y={300} color={C.yellow} />
        <VBig text="HARI NYANG SAMA" at={528} y={430} size={80} color="#fff" rot={-3} />
        <VBig text="TEMPAT NYANG SAMA" at={580} y={530} size={80} color="#fff" rot={3} />
      </Shot>
      <Shot from={629} to={739} type="whip">
        <AbsoluteFill style={{ background: "#16213A" }} />
        <VPanel at={629} i={0} label="TOL" stamp={638}>
          <div style={{ position: "absolute", left: -200, top: -300, width: 1920, height: 1080, scale: "0.6", transformOrigin: "0 0" }}>
            <TollJam />
          </div>
        </VPanel>
        <VPanel at={658} i={1} label="BANDARA" stamp={677}>
          <Crowd rows={3} perRow={14} top={150} bottom={250} seed="v5b" width={960} />
          <div style={{ position: "absolute", left: 420, top: 20, fontSize: 90 }}>✈️</div>
        </VPanel>
        <VPanel at={697} i={2} label="PELABUHAN" stamp={718}>
          <AbsoluteFill style={{ background: "linear-gradient(#CFEFFF 0 55%, #1E6FB0 55%)" }} />
          <Ship x={480} y={220} s={0.9} />
        </VPanel>
      </Shot>
      <Shot from={739} to={871} type="zoom">
        <AbsoluteFill style={{ background: "#FFF4DE" }} />
        <VBig text="BELOM..." at={739} y={300} size={110} />
        {(
          [
            [748, 0, "💧", "AIR MINUM"],
            [808, 1, "🚽", "TOILET"],
            [842, 2, "🍚", "MAKAN"],
          ] as const
        ).map(([at, i, e, t]) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 120, right: 120, top: 400 + i * 240, height: 220, display: "flex", alignItems: "center", gap: 30, scale: String(pop(f, at)) }}>
              <div style={{ position: "relative", fontSize: 160, width: 200, textAlign: "center" }}>
                {e}
                <svg width={200} height={200} style={{ position: "absolute", left: 0, top: 10 }}>
                  <path d={`M 20 20 L ${20 + 160 * appear(f, at + 6, 8)} ${20 + 160 * appear(f, at + 6, 8)}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                  <path d={`M 180 20 L ${180 - 160 * appear(f, at + 10, 8)} ${20 + 160 * appear(f, at + 10, 8)}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                </svg>
              </div>
              <div style={{ fontFamily: DISPLAY, fontSize: 96, color: C.ink }}>{t}</div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={871} to={972} type="whip">
        <Sky c1="#8a8f99" c2="#CFD3DA" />
        <div style={{ position: "absolute", left: -420, top: 200, width: 1920, height: 1080 }}>
          <TollJam rows={9} />
        </div>
        <VBig text="PARKIRAN RAKSASA" at={912} y={330} size={120} color="#FF6B6B" />
      </Shot>
      <Shot from={972} to={1082} type="zoom">
        <SeaBg />
        <Map y={600} pins={f > 1033 ? ["Medan", "Jakarta", "Papua"] : ["Medan", "Jakarta"]} pinAt={972} />
        <InfoCard at={979} x={60} y={300} w={500} title="Orang Medan" sub="belom nyampe rumah" color={C.red} />
        <InfoCard at={1033} x={480} y={830} w={540} title="Orang Papua" sub="masih nunggu kapal ⛴️" color="#2A9D8F" />
      </Shot>
      <Shot from={1082} to={1265} type="whip">
        <Sky c1="#FFB36B" c2="#FFE1B5" />
        <div style={{ position: "absolute", left: 40, right: 40, top: 300, height: 850, background: "#2B2F3A", borderRadius: "70px 70px 30px 30px", border: `10px solid ${C.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 30, height: 300, background: "linear-gradient(#FFD6A0,#FFB36B)", borderRadius: 30, overflow: "hidden" }}>
            <Car x={220} y={280} s={1.3} color="#457B9D" brake />
            <Car x={700} y={290} s={1.4} color="#E9C46A" brake />
          </div>
          <Person p={LO} x={330} y={900} h={480} eyes="sleepy" mouth={f > 1233 ? "o" : "flat"} armL={80} armR={80} sitting />
          <div style={{ position: "absolute", left: 600, top: 420, width: 340, height: 220, background: "#111", borderRadius: 20, border: "6px solid #555", scale: String(pop(f, 1174)) }}>
            <div style={{ position: "absolute", left: 20, top: 14, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#FFD23F" }}>⛽ BENSIN</div>
            <svg width={340} height={180} style={{ position: "absolute", top: 30 }}>
              <path d="M 60 150 A 110 110 0 0 1 280 150" fill="none" stroke="#444" strokeWidth={18} />
              {(() => {
                const v = interpolate(f, [1174, 1200], [0.9, 0.5], clamp);
                return <line x1={170} y1={150} x2={170 + Math.cos(Math.PI * (1 - v)) * 100} y2={150 - Math.sin(Math.PI * (1 - v)) * 100} stroke="#FF6B6B" strokeWidth={8} strokeLinecap="round" />;
              })()}
            </svg>
          </div>
        </div>
        <VBig text="MOBIL KAGAK GERAK" at={1138} y={240} size={90} />
        {f > 1233 ? <div style={{ position: "absolute", left: 560, top: 820, fontFamily: HAND, fontSize: 90, color: C.yellow, scale: String(pop(f, 1233)), rotate: "-8deg", textShadow: "0 4px 0 #000" }}>*kruuuk*</div> : null}
      </Shot>
      <Shot from={1265} to={1359} type="zoom">
        <div style={{ position: "absolute", left: -420, top: 200, width: 1920, height: 1080 }}>
          <Camera keys={[[1265, 1.25, -240, 40, 0, 1], [1359, 1.4, -260, 40, 0, 1]]}>
            <WarkopEnv mode="sunset">
              <Person p={JALI} x={640} y={1020} h={600} eyes="happy" mouth="smile" />
              <HotGlass x={760} y={870} h={140} steam />
            </WarkopEnv>
          </Camera>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1280, bottom: 0, background: "#2B1D14" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 200, background: "#2B1D14" }} />
        <VBig text="PANTESAN SENYUM-SENYUM..." at={1314} y={1380} size={80} />
      </Shot>
      <Shot from={1359} to={1543} type="flash">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #1E6FB0, #0B2A55 80%)" }} />
        <Globe x={540} y={560} R={180} face glow="#9CFFB0" />
        <VBig text="BUMI AMAN ✓" at={1372} y={290} size={100} color="#9CFFB0" />
        <Map y={800} gray={f > 1410} />
        <Stamp text="INDONESIA LUMPUH" at={1438} x={540} y={1060} rot={-6} size={90} />
      </Shot>
    </Wrap>
  );
};
