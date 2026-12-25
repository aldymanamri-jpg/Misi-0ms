import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { DISPLAY, FONT, clamp } from "../ep04/lib";
import type { PersonStyle } from "../ep04/People";
import { lighten } from "./Critters";
import type { Vis } from "./Kit";

const INK = "#2B1D14";
export const ENGKONG: PersonStyle = { skin: "#C98E63", skinShade: "#A8744E", hair: "peci", hairColor: "#141414", shirt: "#F2F2F2", shirtShade: "#CFCFCF", mustache: true, sarung: "#7A2E2E", glasses: true };
export const JUPRI: PersonStyle = { skin: "#D7A47C", skinShade: "#B5825A", hair: "short", hairColor: "#141414", shirt: "#F59E0B", shirtShade: "#B45309", collar: "#FDE68A", mustache: true, belly: 0.7 };
const ANT = "#C2410C";

/** tiny marching ant glyph (scene px), facing +x */
export const AntDot: React.FC<{ x: number; y: number; a?: number; s?: number; f: number; i: number }> = ({ x, y, a = 0, s = 1, f, i }) => {
  const k = Math.sin(f / 1.5 + i) * 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d={`M -4 0 l -3 ${6 + k} M 0 0 l 0 ${7 - k} M 4 0 l 3 ${6 + k} M -4 0 l -3 ${-6 - k} M 0 0 l 0 ${-7 + k} M 4 0 l 3 ${-6 - k}`} stroke={INK} strokeWidth={1.6} />
      <ellipse cx={-9} cy={0} rx={6} ry={4.2} fill={ANT} stroke={INK} strokeWidth={1.5} />
      <ellipse cx={0} cy={0} rx={4} ry={2.6} fill={ANT} stroke={INK} strokeWidth={1.5} />
      <circle cx={7} cy={0} r={3.6} fill={ANT} stroke={INK} strokeWidth={1.5} />
      <path d={`M 9 -2 q 5 -6 9 -4 M 9 2 q 5 6 9 4`} stroke={INK} strokeWidth={1.4} fill="none" />
    </g>
  );
};

/** sagging raffia rope between two scene points, with an optional ant line marching along it */
export const Rope: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number; ants?: number; speed?: number; color?: string; grow?: number; s?: number }> = ({ x1, y1, x2, y2, sag = 60, ants = 0, speed = 1, color = "#EC4899", grow = 1, s = 1.3 }) => {
  const f = useCurrentFrame();
  const P = (t: number) => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + sag * 4 * t * (1 - t) });
  const n = 40;
  const pts = Array.from({ length: n + 1 }).map((_, i) => P((i / n) * grow));
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      {Array.from({ length: ants }).map((_, i) => {
        const t = (i / ants + (f * 0.004 * speed)) % 1;
        if (t > grow) return null;
        const p = P(t), q = P(Math.min(1, t + 0.01));
        const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        return <AntDot key={i} x={p.x} y={p.y - 6} a={a} s={s} f={f} i={i} />;
      })}
    </svg>
  );
};

/** mango tree. (x,y) = ground point. nests/mangoes in tree-local px (0..600 x, 0..900 y, ground at 900) */
export const MangoTree: React.FC<{ x: number; y: number; s?: number; nests?: [number, number][]; burnt?: number; ants?: number; ripe?: number; mangoes?: number; seed?: number; spray?: number; big?: boolean; fire?: number }> = ({ x, y, s = 1, nests = [], burnt = 0, ants = 0, ripe = 0, mangoes = 9, seed = 0, spray = 0, big, fire = 0 }) => {
  const f = useCurrentFrame();
  const W = 600, H = 900;
  const id = `mt${seed}`;
  const sway = Math.sin(f / 40 + seed) * 1.2;
  const M = Array.from({ length: mangoes }).map((_, i) => ({ mx: 130 + random(`mx${seed}${i}`) * 340, my: 280 + random(`my${seed}${i}`) * 230 }));
  const mcol = ripe > 0.5 ? "#FBBF24" : ripe > 0.2 ? "#A3C84A" : "#65A30D";
  return (
    <div style={{ position: "absolute", left: x - (W * s) / 2, top: y - H * s, width: W * s, height: H * s, rotate: `${sway}deg`, transformOrigin: "50% 100%" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W * s} height={H * s} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id={`${id}c`} cx="38%" cy="30%" r="75%">
            <stop offset="0" stopColor={lighten("#2F9E44", 0.35)} />
            <stop offset="0.6" stopColor="#2F9E44" />
            <stop offset="1" stopColor="#1B5E2B" />
          </radialGradient>
          <linearGradient id={`${id}t`} x1="0" x2="1">
            <stop offset="0" stopColor="#5B3A1E" />
            <stop offset="0.45" stopColor="#8A5A30" />
            <stop offset="1" stopColor="#4A2E16" />
          </linearGradient>
        </defs>
        <ellipse cx={300} cy={895} rx={230} ry={22} fill="rgba(30,20,5,0.35)" />
        <path d="M 260 900 C 270 760 250 620 230 520 L 270 510 C 290 600 300 640 305 600 C 320 560 350 520 380 500 L 400 520 C 350 570 335 700 345 900 Z" fill={`url(#${id}t)`} stroke={INK} strokeWidth={7} />
        {/* ants up the trunk */}
        {Array.from({ length: Math.round(ants * 14) }).map((_, i) => {
          const t = (i / 14 + f * 0.006) % 1;
          return <AntDot key={i} x={290 + Math.sin(t * 9 + i) * 10} y={890 - t * 360} a={-90} s={1.2} f={f} i={i} />;
        })}
        {[[170, 330, 170], [430, 330, 170], [300, 230, 200], [220, 470, 160], [400, 470, 160], [300, 420, 190]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r * (big ? 1.08 : 1)} fill={`url(#${id}c)`} stroke={INK} strokeWidth={7} />
        ))}
        {[[170, 330, 170], [430, 330, 170], [300, 230, 200], [220, 470, 160], [400, 470, 160], [300, 420, 190]].map(([cx, cy, r], i) => (
          <circle key={`i${i}`} cx={cx} cy={cy} r={r * (big ? 1.08 : 1) - 4} fill={`url(#${id}c)`} />
        ))}
        {Array.from({ length: 26 }).map((_, i) => (
          <path key={i} d={`M ${80 + random(`lx${seed}${i}`) * 440} ${120 + random(`ly${seed}${i}`) * 450} q 18 -14 34 0`} stroke="#1B5E2B" strokeWidth={5} fill="none" opacity={0.6} />
        ))}
        {/* nests (woven leaf balls) */}
        {nests.map(([nx, ny], i) => (
          <g key={i} opacity={1 - burnt}>
            <ellipse cx={nx} cy={ny} rx={52} ry={40} fill="#4D7C0F" stroke={INK} strokeWidth={6} />
            {[-30, -10, 10, 30].map((o, j) => <path key={j} d={`M ${nx + o - 10} ${ny - 34} q 10 34 0 68`} stroke="#365314" strokeWidth={4} fill="none" />)}
            {Array.from({ length: 6 }).map((_, j) => {
              const t = f / 20 + j;
              return <AntDot key={j} x={nx + Math.cos(t) * 56} y={ny + Math.sin(t) * 44} a={(t * 180) / Math.PI + 90} s={1.1} f={f} i={j} />;
            })}
          </g>
        ))}
        {burnt > 0 ? nests.map(([nx, ny], i) => <ellipse key={`b${i}`} cx={nx} cy={ny + 6} rx={48} ry={30} fill="#292524" opacity={burnt} />) : null}
        {fire > 0 ? nests.map(([nx, ny], i) => (
          <g key={`fi${i}`} transform={`translate(${nx} ${ny - 10}) scale(${fire * (1 + Math.sin(f / 2) * 0.1)})`}>
            <path d="M 0 -90 C 30 -50 50 -20 40 10 C 30 40 -30 40 -40 10 C -50 -20 -20 -40 0 -90 Z" fill="#F97316" stroke={INK} strokeWidth={5} />
            <path d="M 0 -50 C 16 -30 24 -10 18 8 C 10 24 -14 24 -18 8 C -22 -10 -10 -24 0 -50 Z" fill="#FDE047" />
          </g>
        )) : null}
        {/* mangoes */}
        {M.map(({ mx, my }, i) => (
          <g key={i} transform={`rotate(${Math.sin(f / 30 + i) * 4} ${mx} ${my - 30})`}>
            <path d={`M ${mx} ${my - 34} L ${mx} ${my - 18}`} stroke="#3F2A14" strokeWidth={4} />
            <ellipse cx={mx} cy={my} rx={big ? 26 : 20} ry={big ? 34 : 27} fill={mcol} stroke={INK} strokeWidth={5} />
            <ellipse cx={mx - 7} cy={my - 9} rx={6} ry={9} fill="#fff" opacity={0.35} />
            {ants > 0 && i % 2 === 0 ? <AntDot x={mx + Math.cos(f / 12 + i) * 18} y={my + Math.sin(f / 12 + i) * 22} a={(f / 12 + i) * 57 + 90} s={1} f={f} i={i} /> : null}
          </g>
        ))}
      </svg>
      {spray > 0 ? (
        <svg width={W * s} height={H * s} style={{ position: "absolute", left: 0, top: 0, opacity: spray }}>
          {Array.from({ length: 40 }).map((_, i) => {
            const t = ((f * 2 + i * 13) % 60) / 60;
            return <circle key={i} cx={(0.15 + 0.7 * random(`sp${i}`)) * W * s} cy={(0.2 + 0.45 * random(`sq${i}`)) * H * s + t * 30} r={(6 + random(`sr${i}`) * 10) * s} fill="#E0F2FE" opacity={0.7 * (1 - t)} />;
          })}
        </svg>
      ) : null}
    </div>
  );
};

/** big cartoon weaver ant standing upright ("satpam"). (x,y) floor. */
export const AntGuard: React.FC<{ x: number; y: number; h?: number; angry?: boolean; cap?: boolean; flip?: boolean; arm?: number; dy?: number; mouth?: number; vis?: Vis }> = ({ x, y, h = 300, angry, cap = true, flip, arm = 20, dy = 0, mouth = 0 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 5) * 3;
  return (
    <svg viewBox="0 0 300 400" width={(h * 300) / 400} height={h} style={{ position: "absolute", left: x - (h * 150) / 400, top: y - h + dy, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <radialGradient id="antg" cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#FB923C" />
          <stop offset="0.55" stopColor={ANT} />
          <stop offset="1" stopColor="#7C2D12" />
        </radialGradient>
      </defs>
      <ellipse cx={150} cy={396} rx={100} ry={10} fill="rgba(30,15,5,0.35)" />
      <g transform={`translate(0 ${bob})`}>
        {[110, 150, 190].map((lx, i) => (
          <path key={i} d={`M ${lx} 300 L ${lx + (i - 1) * 40} 340 L ${lx + (i - 1) * 50} 392`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <ellipse cx={150} cy={300} rx={70} ry={60} fill="url(#antg)" stroke={INK} strokeWidth={6} />
        <ellipse cx={150} cy={215} rx={34} ry={42} fill="url(#antg)" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${-arm} 180 200)`}>
          <path d="M 180 200 L 232 214 L 250 180" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <path d="M 120 200 L 80 226 L 78 262" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M 128 90 L 100 40 L ${60 + Math.sin(f / 5) * 8} 20`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M 172 90 L 200 40 L ${240 + Math.cos(f / 6) * 8} 20`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={150} cy={125} rx={62} ry={54} fill="url(#antg)" stroke={INK} strokeWidth={6} />
        {[124, 176].map((ex, i) => (
          <g key={i}>
            <ellipse cx={ex} cy={118} rx={17} ry={angry ? 12 : 19} fill="#fff" stroke={INK} strokeWidth={5} />
            <circle cx={ex + 3} cy={120} r={8} fill={INK} />
          </g>
        ))}
        {angry ? <path d="M 100 92 L 142 108 M 200 92 L 158 108" stroke={INK} strokeWidth={7} strokeLinecap="round" /> : null}
        <path d={`M 126 160 q -10 16 6 22 M 174 160 q 10 16 -6 22`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {mouth > 0 ? <ellipse cx={150} cy={160} rx={10} ry={4 + mouth * 3} fill="#7A1C2C" stroke={INK} strokeWidth={4} /> : <path d={angry ? "M 136 162 L 164 162" : "M 136 156 Q 150 168 164 156"} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
        {cap ? (
          <g>
            <path d="M 92 84 C 96 40 204 40 208 84 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} />
            <path d="M 88 84 L 222 84 L 210 96 L 92 96 Z" fill="#111827" stroke={INK} strokeWidth={4} />
            <circle cx={150} cy={62} r={9} fill="#FACC15" stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/** cartoon fruit fly villain (x,y centre), facing left */
export const FruitFly: React.FC<{ x: number; y: number; h?: number; flip?: boolean; grin?: boolean; scared?: boolean; poke?: number }> = ({ x, y, h = 220, flip, grin = true, scared, poke = 0 }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f * 2.2) * 18;
  return (
    <svg viewBox="0 0 400 300" width={(h * 400) / 300} height={h} style={{ position: "absolute", left: x - (h * 200) / 300, top: y - h / 2 + Math.sin(f / 4) * 6, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <g transform={`rotate(${-20 + flap} 210 120)`}>
        <ellipse cx={250} cy={60} rx={90} ry={38} fill="rgba(220,240,255,0.65)" stroke={INK} strokeWidth={4} />
        <path d="M 200 52 Q 260 30 320 50" stroke="#78350F" strokeWidth={10} fill="none" opacity={0.6} />
      </g>
      {[150, 195, 240].map((lx, i) => <path key={i} d={`M ${lx} 170 L ${lx - 20 + i * 10} 230 L ${lx - 30 + i * 14} 262`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      {/* abdomen with stripes + ovipositor */}
      <ellipse cx={275} cy={160} rx={75} ry={48} fill="#D97706" stroke={INK} strokeWidth={6} />
      {[245, 275, 305].map((sx, i) => <path key={i} d={`M ${sx} 116 Q ${sx + 8} 160 ${sx} 204`} stroke="#78350F" strokeWidth={9} fill="none" />)}
      <path d={`M 345 170 L ${385 + poke * 30} ${185 + poke * 10}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={180} cy={150} rx={52} ry={44} fill="#92400E" stroke={INK} strokeWidth={6} />
      <path d="M 160 120 L 168 170 M 190 116 L 196 172" stroke="#FDE68A" strokeWidth={6} />
      <g transform={`rotate(${-20 - flap} 200 120)`}>
        <ellipse cx={250} cy={70} rx={90} ry={34} fill="rgba(220,240,255,0.75)" stroke={INK} strokeWidth={4} />
        <path d="M 210 64 Q 260 50 310 68" stroke="#78350F" strokeWidth={9} fill="none" opacity={0.55} />
      </g>
      <circle cx={110} cy={140} r={46} fill="#B45309" stroke={INK} strokeWidth={6} />
      <ellipse cx={92} cy={124} rx={26} ry={30} fill="#DC2626" stroke={INK} strokeWidth={5} />
      <ellipse cx={130} cy={118} rx={20} ry={26} fill="#DC2626" stroke={INK} strokeWidth={5} />
      <circle cx={86} cy={114} r={7} fill="#fff" />
      <circle cx={126} cy={108} r={6} fill="#fff" />
      {scared ? <path d="M 80 92 L 104 100 M 140 92 L 120 100" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <path d="M 70 98 L 108 110 M 146 94 L 118 106" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      <path d={grin && !scared ? "M 84 164 Q 104 182 128 166" : "M 88 176 Q 104 164 124 176"} stroke={INK} strokeWidth={5} fill={grin && !scared ? "#fff" : "none"} strokeLinecap="round" />
      <path d="M 100 98 Q 90 70 70 64 M 116 96 Q 120 66 140 58" stroke={INK} strokeWidth={4} fill="none" />
    </svg>
  );
};

/** mango cut in half showing flesh; rot 0..1 adds brown mush + wriggling maggots. (x,y) centre */
export const MangoCut: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number }> = ({ x, y, s = 1, rot = 0, open = 1 }) => {
  const f = useCurrentFrame();
  const gap = open * 70;
  const Half: React.FC<{ side: -1 | 1 }> = ({ side }) => (
    <g transform={`translate(${side * gap} 0) rotate(${side * open * 8})`}>
      <path d={side < 0 ? "M 0 -150 C -120 -150 -150 -40 -140 40 C -130 120 -60 160 0 150 Z" : "M 0 -150 C 120 -150 150 -40 140 40 C 130 120 60 160 0 150 Z"} fill="#FBBF24" stroke="#65A30D" strokeWidth={14} />
      <path d={side < 0 ? "M 0 -150 C -120 -150 -150 -40 -140 40 C -130 120 -60 160 0 150" : "M 0 -150 C 120 -150 150 -40 140 40 C 130 120 60 160 0 150"} fill="none" stroke={INK} strokeWidth={6} />
      <ellipse cx={side * 20} cy={0} rx={36} ry={90} fill="#FDE68A" stroke="#D97706" strokeWidth={5} />
      {rot > 0 ? (
        <g opacity={rot}>
          <path d={`M ${side * 40} -80 C ${side * 110} -60 ${side * 120} 40 ${side * 60} 100 C ${side * 40} 60 ${side * 70} -20 ${side * 40} -80 Z`} fill="#92400E" opacity={0.75} />
          {Array.from({ length: 5 }).map((_, i) => {
            const wx = side * (60 + (i % 3) * 22), wy = -70 + i * 34;
            const w = Math.sin(f / 3 + i * 1.7) * 8;
            return (
              <g key={i} transform={`translate(${wx} ${wy}) rotate(${w * 3})`}>
                <path d={`M -16 0 Q -8 ${w} 0 0 T 16 0`} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" />
                <path d={`M -16 0 Q -8 ${w} 0 0 T 16 0`} stroke="#FFF7ED" strokeWidth={10} fill="none" strokeLinecap="round" />
                <circle cx={16} cy={0} r={2.5} fill={INK} />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
  return (
    <svg viewBox="-260 -200 520 400" width={520 * s} height={400 * s} style={{ position: "absolute", left: x - 260 * s, top: y - 200 * s, overflow: "visible" }}>
      <Half side={-1} />
      <Half side={1} />
    </svg>
  );
};

/** cross-section diagram of a mango: stage 0 whole, 1 fly pokes eggs, 2 maggots inside, spray = droplets on skin (screen space) */
export const MangoDiagram: React.FC<{ x: number; y: number; s?: number; stage: number; spray?: number }> = ({ x, y, s = 1, stage, spray = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="-300 -260 600 520" width={600 * s} height={520 * s} style={{ position: "absolute", left: x - 300 * s, top: y - 260 * s, overflow: "visible" }}>
      <ellipse cx={0} cy={20} rx={230} ry={200} fill="#84CC16" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={20} rx={206} ry={176} fill="#FCD34D" />
      <ellipse cx={0} cy={20} rx={70} ry={120} fill="#FEF3C7" stroke="#D97706" strokeWidth={6} />
      <path d="M 0 -180 L 0 -230" stroke="#3F2A14" strokeWidth={10} />
      {stage >= 1 ? Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={150 + (i % 2) * 14} cy={-60 + i * 12} rx={7} ry={4} fill="#fff" stroke={INK} strokeWidth={2} />) : null}
      {stage >= 2 ? Array.from({ length: 5 }).map((_, i) => {
        const w = Math.sin(f / 3 + i) * 7;
        const wx = 100 - i * 18 + Math.sin(f / 20 + i) * 10, wy = -40 + i * 40;
        return (
          <g key={i} transform={`translate(${wx} ${wy})`}>
            <path d={`M -18 0 Q -9 ${w} 0 0 T 18 0`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={`M -18 0 Q -9 ${w} 0 0 T 18 0`} stroke="#FFF7ED" strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
        );
      }) : null}
      {stage >= 2 ? <path d="M 60 -80 C 130 -40 140 60 60 120 C 90 40 80 -20 60 -80 Z" fill="#92400E" opacity={0.5} /> : null}
      {spray > 0 ? Array.from({ length: 16 }).map((_, i) => {
        const a = (-150 + i * 9) * (Math.PI / 180);
        return <path key={i} transform={`translate(${Math.cos(a) * 240} ${20 + Math.sin(a) * 210})`} d="M 0 -14 C 8 -2 9 5 0 9 C -9 5 -8 -2 0 -14 Z" fill="#7DD3FC" stroke={INK} strokeWidth={2} opacity={spray} />;
      }) : null}
    </svg>
  );
};

/** ancient scroll card with an ink drawing (screen space) */
export const Scroll: React.FC<{ x: number; y: number; w?: number; at: number }> = ({ x, y, w = 760, at }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [at, at + 16], [0.05, 1], clamp);
  const h = 520;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h }}>
      <div style={{ position: "absolute", left: (w * (1 - open)) / 2, width: w * open, top: 30, bottom: 30, background: "linear-gradient(#F5E6C4, #E8D3A6)", border: `6px solid ${INK}`, overflow: "hidden" }}>
        <svg width={w} height={h - 60} style={{ position: "absolute", left: -(w * (1 - open)) / 2 }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <g key={i}>
              {Array.from({ length: 5 }).map((_, j) => <path key={j} d={`M ${w - 60 - i * 40} ${40 + j * 70} l 0 30 m -10 -18 l 20 0`} stroke="#3B2A1A" strokeWidth={6} strokeLinecap="round" opacity={0.75} />)}
            </g>
          ))}
          <g transform="translate(200 270)">
            <path d="M 0 150 L 0 40" stroke="#3B2A1A" strokeWidth={14} />
            <circle cx={0} cy={0} r={90} fill="none" stroke="#3B2A1A" strokeWidth={8} />
            {[[-40, -20], [30, -40], [20, 30], [-30, 40], [50, 10]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={16} fill="#F97316" stroke="#3B2A1A" strokeWidth={4} />)}
          </g>
          <text x={200} y={60} textAnchor="middle" fontFamily={DISPLAY} fontSize={64} fill="#B91C1C">304 M</text>
        </svg>
      </div>
      <div style={{ position: "absolute", left: (w * (1 - open)) / 2 - 22, top: 0, bottom: 0, width: 36, background: "#7A2E2E", border: `5px solid ${INK}`, borderRadius: 12 }} />
      <div style={{ position: "absolute", right: (w * (1 - open)) / 2 - 22, top: 0, bottom: 0, width: 36, background: "#7A2E2E", border: `5px solid ${INK}`, borderRadius: 12 }} />
    </div>
  );
};

/** simple bar comparison card (screen space) */
export const BarCard: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 18], [0, 1], clamp);
  const rows: [string, number, string][] = [["🐜 banyak", 0.15, "#16A34A"], ["🚫 kagak ada", 0.85, "#DC2626"]];
  return (
    <div style={{ position: "absolute", left: x - 400, top: y, width: 800, background: "rgba(255,255,255,0.95)", border: `6px solid ${INK}`, borderRadius: 24, padding: "18px 26px" }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 44, color: INK, textAlign: "center" }}>MANGGA KENA LALAT BUAH</div>
      {rows.map(([l, v, c], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
          <div style={{ width: 230, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: INK }}>{l}</div>
          <div style={{ flex: 1, height: 44, background: "#E5E7EB", borderRadius: 22, overflow: "hidden" }}>
            <div style={{ width: `${v * p * 100}%`, height: "100%", background: c, borderRadius: 22 }} />
          </div>
        </div>
      ))}
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: "#6B7280", textAlign: "center", marginTop: 8 }}>ilustrasi tren, bukan angka asli</div>
    </div>
  );
};

/** ground strip + sky for the orchard (bg plane) */
export const Kampung: React.FC<{ night?: boolean }> = ({ night }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id={`ks${night ? "n" : "d"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#0F172A" : "#7DD3FC"} />
          <stop offset="1" stopColor={night ? "#312E81" : "#E0F2FE"} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#ks${night ? "n" : "d"})`} />
      {night ? <circle cx={1500} cy={180} r={60} fill="#F1F5F9" /> : <circle cx={1550} cy={160} r={80} fill="#FDE047" />}
      {[[100, 560, 300], [420, 590, 260], [1300, 580, 280], [1650, 560, 300]].map(([hx, hy, hw], i) => (
        <g key={i}>
          <rect x={hx} y={hy} width={hw} height={1000 - hy} fill={night ? "#334155" : ["#FDE68A", "#FCA5A5", "#BFDBFE", "#D9F99D"][i]} stroke={INK} strokeWidth={5} />
          <path d={`M ${hx - 30} ${hy} L ${hx + hw / 2} ${hy - 120} L ${hx + hw + 30} ${hy} Z`} fill={night ? "#1E293B" : "#B45309"} stroke={INK} strokeWidth={5} />
          <rect x={hx + hw / 2 - 40} y={hy + 80} width={80} height={80} fill={night ? "#FDE68A" : "#7DD3FC"} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <rect y={920} width={1920} height={160} fill={night ? "#14532D" : "#84CC16"} />
      <rect y={900} width={1920} height={30} fill={night ? "#1C1917" : "#A16207"} />
    </svg>
  </AbsoluteFill>
);
