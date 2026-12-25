import React from "react";
import { AbsoluteFill, random } from "remotion";
import { useCurrentFrame, useRealFrame } from "./frame";
import { C, DISPLAY, FONT } from "./lib";
import { Sachets } from "./Props";

/* ---------- Sky ---------- */
export type SkyMode = "day" | "sunset" | "night" | "morning";
const SKY: Record<SkyMode, [string, string, string]> = {
  day: ["#5FB8F0", "#A9DDF7", "#E8F7FF"],
  sunset: ["#3B2A6B", "#E26D5C", "#FFC371"],
  night: ["#070A1F", "#151B45", "#2B2F6B"],
  morning: ["#7FC6F0", "#FFD9A0", "#FFF1D6"],
};
export const Sky: React.FC<{ mode: SkyMode; sun?: boolean }> = ({ mode, sun = true }) => {
  const frame = useCurrentFrame();
  const [a, b, c] = SKY[mode];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 100%)` }}>
      {mode === "night"
        ? new Array(70).fill(0).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: random(`st${i}`) * 1920, top: random(`sy${i}`) * 600, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 20 + i)) }} />
          ))
        : null}
      {sun ? (
        mode === "night" ? (
          <div style={{ position: "absolute", left: 1450, top: 110, width: 150, height: 150, borderRadius: "50%", background: "#F4F1DE", boxShadow: "0 0 80px 30px rgba(244,241,222,0.35), inset -30px -10px 0 #D8D3B8" }} />
        ) : (
          <div
            style={{
              position: "absolute",
              left: mode === "sunset" ? 1250 : mode === "morning" ? 300 : 1450,
              top: mode === "sunset" ? 520 : mode === "morning" ? 420 : 120,
              width: 230,
              height: 230,
              borderRadius: "50%",
              background: mode === "sunset" ? "#FFB24D" : "#FFE27A",
              boxShadow: `0 0 120px 60px ${mode === "sunset" ? "rgba(255,140,60,0.55)" : "rgba(255,230,120,0.5)"}`,
            }}
          />
        )
      ) : null}
      {mode !== "night"
        ? [0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 90 + i * 85,
                left: ((random(`cl${i}`) * 2200 + frame * (0.4 + i * 0.15)) % 2400) - 300,
                width: 260 + i * 40,
                height: 70 + i * 6,
                borderRadius: 60,
                background: mode === "sunset" ? "rgba(255,190,170,0.75)" : "rgba(255,255,255,0.9)",
                boxShadow: mode === "sunset" ? "40px -20px 0 10px rgba(255,190,170,0.75)" : "40px -20px 0 10px rgba(255,255,255,0.9)",
              }}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};

/* ---------- City skyline (two parallax rows) ---------- */
export const City: React.FC<{ mode: SkyMode; row: 0 | 1; base?: number }> = ({ mode, row, base = 900 }) => {
  const frame = useCurrentFrame();
  const col = row === 0 ? (mode === "night" ? "#1A1E4A" : mode === "sunset" ? "#7A4A7C" : "#8FB4D6") : mode === "night" ? "#10132E" : mode === "sunset" ? "#4E2C55" : "#5E86AE";
  const n = row === 0 ? 16 : 11;
  return (
    <AbsoluteFill>
      {new Array(n).fill(0).map((_, i) => {
        const w = (row === 0 ? 110 : 170) + random(`bw${row}${i}`) * 90;
        const h = (row === 0 ? 260 : 200) + random(`bh${row}${i}`) * (row === 0 ? 380 : 260);
        const x = -100 + i * (2200 / n) + random(`bx${row}${i}`) * 40;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: base - h, width: w, height: h + 300, background: col, borderRadius: "6px 6px 0 0" }}>
            {row === 1 || mode === "night"
              ? new Array(Math.floor(h / 46)).fill(0).map((_, r) =>
                  new Array(Math.floor(w / 40)).fill(0).map((_, c) => {
                    const on = random(`w${row}${i}${r}${c}`) > (mode === "night" ? 0.45 : 0.7);
                    const flick = mode === "night" && random(`f${i}${r}${c}`) > 0.97 && Math.sin(frame / 7 + c) > 0.6;
                    return (
                      <div
                        key={`${r}-${c}`}
                        style={{
                          position: "absolute",
                          left: 12 + c * 40,
                          top: 18 + r * 46,
                          width: 20,
                          height: 26,
                          borderRadius: 3,
                          background: on && !flick ? (mode === "night" ? "#FFD98A" : "rgba(255,255,255,0.35)") : "rgba(0,0,0,0.12)",
                          boxShadow: on && mode === "night" ? "0 0 10px rgba(255,200,100,0.6)" : undefined,
                        }}
                      />
                    );
                  }),
                )
              : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Office ---------- */
export const OfficeWall: React.FC<{ night?: boolean }> = ({ night }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? "#3A3F5C" : "#F3E3C8"} />
          <stop offset="100%" stopColor={night ? "#2A2E44" : "#E2CBA6"} />
        </linearGradient>
        <mask id="win">
          <rect width={1920} height={1080} fill="#fff" />
          <rect x={260} y={130} width={1400} height={560} rx={8} fill="#000" />
        </mask>
      </defs>
      <rect width={1920} height={1080} fill="url(#wall)" mask="url(#win)" />
      {/* window frame */}
      <g fill="none" stroke={night ? "#6B7194" : "#FFFFFF"} strokeWidth={22}>
        <rect x={260} y={130} width={1400} height={560} rx={8} />
        <line x1={727} y1={130} x2={727} y2={690} />
        <line x1={1193} y1={130} x2={1193} y2={690} />
      </g>
      <rect x={240} y={690} width={1440} height={30} rx={8} fill={night ? "#555B7E" : "#FFFFFF"} />
      {/* baseboard / floor */}
      <rect x={0} y={880} width={1920} height={200} fill={night ? "#23263A" : "#B98E63"} />
      <rect x={0} y={872} width={1920} height={14} fill={night ? "#191B2A" : "#8E6A47"} />
      {/* ceiling lights */}
      {[460, 960, 1460].map((x) => (
        <g key={x}>
          <rect x={x - 120} y={0} width={240} height={34} rx={8} fill="#fff" />
          <path d={`M ${x - 120} 34 L ${x + 120} 34 L ${x + 330} 560 L ${x - 330} 560 Z`} fill="rgba(255,255,240,0.08)" />
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

/** Desk in the foreground: top edge at y=topY */
export const Desk: React.FC<{ topY?: number; color?: string }> = ({ topY = 780, color = "#8D5B3A" }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor="#5E3A22" />
        </linearGradient>
      </defs>
      <path d={`M -50 ${topY} L 1970 ${topY} L 1970 1100 L -50 1100 Z`} fill="url(#desk)" />
      <rect x={-50} y={topY - 14} width={2020} height={22} rx={6} fill="#A9744C" />
      {new Array(6).fill(0).map((_, i) => (
        <path key={i} d={`M ${-50 + i * 400} ${topY + 30 + i * 8} Q ${200 + i * 400} ${topY + 20} ${400 + i * 400} ${topY + 40 + i * 4}`} stroke="rgba(0,0,0,0.12)" strokeWidth={4} fill="none" />
      ))}
    </svg>
  </AbsoluteFill>
);

export const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={240 * s} height={360 * s} viewBox="0 0 240 360" style={{ position: "absolute", left: x - 120 * s, top: y - 360 * s, overflow: "visible" }}>
      {[-50, -20, 10, 40, 65].map((a, i) => (
        <path key={i} d="M 120 250 Q 110 150 120 40" stroke="#2E8B57" strokeWidth={26} strokeLinecap="round" fill="none" transform={`rotate(${a + Math.sin(frame / 30 + i) * 3} 120 250)`} />
      ))}
      <path d="M 60 240 L 180 240 L 165 350 L 75 350 Z" fill="#E07A5F" />
      <rect x={52} y={230} width={136} height={24} rx={8} fill="#C8664D" />
    </svg>
  );
};

/* ---------- Warkop (2.5D stall) ---------- */
export const Warkop: React.FC<{ x?: number; y?: number; s?: number; sign?: string; lights?: boolean; newSign?: number }> = ({ x = 960, y = 900, s = 1, sign = "WARKOP BANG JALI", lights = true, newSign = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x - 700 * s, top: y - 700 * s, width: 1400 * s, height: 760 * s }}>
      <svg viewBox="0 0 1400 760" width={1400 * s} height={760 * s} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="wkfront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3E8E7E" />
            <stop offset="100%" stopColor="#2C6B5E" />
          </linearGradient>
          <linearGradient id="wkside" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#245A4F" />
            <stop offset="100%" stopColor="#1B453C" />
          </linearGradient>
          <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B33A3A" />
            <stop offset="100%" stopColor="#7E2424" />
          </linearGradient>
          <pattern id="seng" width="34" height="40" patternUnits="userSpaceOnUse">
            <rect width="34" height="40" fill="url(#roof)" />
            <rect width="6" height="40" fill="rgba(255,255,255,0.12)" />
          </pattern>
        </defs>
        {/* side wall (depth) */}
        <path d="M 1160 210 L 1330 150 L 1330 640 L 1160 700 Z" fill="url(#wkside)" />
        {/* back wall + interior */}
        <rect x={140} y={210} width={1020} height={490} fill="url(#wkfront)" />
        <rect x={190} y={300} width={920} height={300} fill="#1F2A26" />
        {/* shelves with jars */}
        {[340, 440].map((sy, r) => (
          <g key={sy}>
            <rect x={210} y={sy} width={880} height={12} fill="#8D5B3A" />
            {new Array(9).fill(0).map((_, i) => (
              <g key={i}>
                <rect x={230 + i * 96} y={sy - 62} width={56} height={62} rx={10} fill={["#F2C14E", "#E76F51", "#2A9D8F", "#F4A261", "#E9C46A"][(i + r) % 5]} opacity={0.9} />
                <rect x={226 + i * 96} y={sy - 70} width={64} height={12} rx={4} fill="#ddd" />
              </g>
            ))}
          </g>
        ))}
        {/* counter (front, 2.5D) */}
        <path d="M 120 560 L 1180 560 L 1340 500 L 1340 520 L 1180 590 L 120 590 Z" fill="#C58B5A" />
        <rect x={120} y={590} width={1060} height={150} fill="#9C6B43" />
        <path d="M 1180 590 L 1340 520 L 1340 670 L 1180 740 Z" fill="#7A522F" />
        {new Array(8).fill(0).map((_, i) => (
          <rect key={i} x={140 + i * 130} y={605} width={110} height={120} rx={8} fill="rgba(0,0,0,0.12)" />
        ))}
        {/* roof (perspective) */}
        <path d="M 60 220 L 1240 220 L 1390 140 L 230 140 Z" fill="url(#seng)" />
        <path d="M 60 220 L 1240 220 L 1240 250 L 60 250 Z" fill="#6E1E1E" />
        {/* awning stripes */}
        <path d="M 100 250 L 1220 250 L 1220 300 L 100 300 Z" fill="#fff" />
        {new Array(14).fill(0).map((_, i) => (
          <path key={i} d={`M ${100 + i * 80} 250 L ${140 + i * 80} 250 L ${140 + i * 80} 300 Q ${120 + i * 80} 320 ${100 + i * 80} 300 Z`} fill={C.red} />
        ))}
        {/* poles */}
        <rect x={120} y={250} width={22} height={480} fill="#5A3A22" />
        <rect x={1158} y={250} width={22} height={480} fill="#5A3A22" />
        {/* sign board */}
        <g transform="translate(330 40)">
          <rect x={0} y={0} width={640} height={110} rx={14} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
          <text x={320} y={78} textAnchor="middle" fontFamily={DISPLAY} fontSize={66} fill={C.ink} letterSpacing={3}>
            {sign}
          </text>
        </g>
        {/* string lights */}
        {lights
          ? new Array(15).fill(0).map((_, i) => {
              const lx = 90 + i * 80;
              const ly = 262 + Math.sin((i / 14) * Math.PI) * 30;
              const on = 0.6 + 0.4 * Math.sin(frame / 9 + i * 1.3);
              return (
                <g key={i}>
                  <circle cx={lx} cy={ly} r={10} fill="#FFE39A" opacity={on} />
                  <circle cx={lx} cy={ly} r={26} fill="#FFD36B" opacity={on * 0.25} />
                </g>
              );
            })
          : null}
      </svg>
      <Sachets x={260 * s} y={300 * s} n={5} />
      <Sachets x={1000 * s} y={300 * s} n={4} colors={["#6D4C41", "#F9A825", "#C62828"]} />
      {newSign > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 760 * s,
            top: 380 * s,
            scale: String(newSign),
            rotate: "4deg",
            background: "#fff",
            border: `6px solid ${C.ink}`,
            borderRadius: 12,
            padding: "14px 22px",
            fontFamily: "Permanent Marker",
            fontSize: 34 * s,
            color: C.ink,
            lineHeight: 1.2,
            boxShadow: "0 10px 25px rgba(0,0,0,0.35)",
          }}
        >
          KOPI ITEM + CERITA
          <br />
          <span style={{ color: C.red }}>GULA: REQUEST</span>
        </div>
      ) : null}
    </div>
  );
};

export const Street: React.FC<{ mode?: SkyMode }> = ({ mode = "day" }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect x={0} y={860} width={1920} height={60} fill={mode === "night" ? "#3A3D52" : "#C9C3B6"} />
      <rect x={0} y={920} width={1920} height={160} fill={mode === "night" ? "#22243A" : mode === "sunset" ? "#5A4A5E" : "#6E6E78"} />
      {new Array(8).fill(0).map((_, i) => (
        <rect key={i} x={i * 280 + 40} y={990} width={150} height={14} rx={6} fill="rgba(255,255,255,0.6)" />
      ))}
      <rect x={0} y={852} width={1920} height={12} fill="rgba(0,0,0,0.15)" />
    </svg>
  </AbsoluteFill>
);

export const Bench: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 520 }) => (
  <svg viewBox="0 0 520 160" width={w} height={(w * 160) / 520} style={{ position: "absolute", left: x - w / 2, top: y - (w * 160) / 520, overflow: "visible" }}>
    <rect x={10} y={40} width={500} height={34} rx={8} fill="#A0673E" />
    <rect x={10} y={30} width={500} height={14} rx={6} fill="#C1844F" />
    <rect x={40} y={74} width={24} height={86} fill="#6E4527" />
    <rect x={456} y={74} width={24} height={86} fill="#6E4527" />
  </svg>
);

export const Motor: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#E63946" }) => (
  <svg viewBox="0 0 300 180" width={300 * s} height={180 * s} style={{ position: "absolute", left: x, top: y - 180 * s, overflow: "visible" }}>
    <circle cx={60} cy={140} r={36} fill="#222" />
    <circle cx={240} cy={140} r={36} fill="#222" />
    <circle cx={60} cy={140} r={14} fill="#999" />
    <circle cx={240} cy={140} r={14} fill="#999" />
    <path d="M 60 140 L 110 80 L 200 80 L 240 140 Z" fill={color} />
    <rect x={110} y={66} width={90} height={18} rx={9} fill="#222" />
    <path d="M 230 60 L 250 120" stroke="#444" strokeWidth={10} />
    <circle cx={150} cy={30} r={26} fill="#F4C430" />
    <rect x={128} y={50} width={44} height={40} rx={10} fill="#2D6A4F" />
  </svg>
);

/* ---------- House (2.5D) ---------- */
export const House: React.FC<{ x: number; y: number; s?: number; night?: boolean; doorOpen?: number }> = ({ x, y, s = 1, night = false, doorOpen = 0 }) => {
  const win = night ? "#FFD98A" : "#BFE6FF";
  return (
    <svg viewBox="0 0 1000 760" width={1000 * s} height={760 * s} style={{ position: "absolute", left: x - 500 * s, top: y - 760 * s, overflow: "visible" }}>
      <defs>
        <linearGradient id="hfront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? "#C7B8A6" : "#FFF3E0"} />
          <stop offset="100%" stopColor={night ? "#9C8E7E" : "#F1D9B5"} />
        </linearGradient>
        <linearGradient id="hside" x1="0" x2="1">
          <stop offset="0%" stopColor={night ? "#8C7F70" : "#E2C49A"} />
          <stop offset="100%" stopColor={night ? "#6F6458" : "#C9A779"} />
        </linearGradient>
        <linearGradient id="roofA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C2553B" />
          <stop offset="100%" stopColor="#8E3A26" />
        </linearGradient>
        <pattern id="genteng" width="40" height="26" patternUnits="userSpaceOnUse">
          <rect width="40" height="26" fill="url(#roofA)" />
          <path d="M 0 26 Q 20 10 40 26" stroke="rgba(0,0,0,0.25)" strokeWidth="3" fill="none" />
        </pattern>
      </defs>
      <ellipse cx={500} cy={745} rx={520} ry={24} fill="rgba(0,0,0,0.2)" />
      {/* side wall (depth) */}
      <path d="M 620 330 L 900 250 L 900 650 L 620 740 Z" fill="url(#hside)" />
      {/* side windows */}
      <path d="M 680 420 L 820 380 L 820 500 L 680 540 Z" fill={win} stroke="#fff" strokeWidth={10} />
      {/* front gable */}
      <path d="M 100 330 L 620 330 L 620 740 L 100 740 Z" fill="url(#hfront)" />
      <path d="M 80 340 L 360 120 L 640 340 Z" fill={night ? "#B9AA98" : "#FBE7C9"} />
      {/* roof planes */}
      <path d="M 360 100 L 660 350 L 940 260 L 640 30 Z" fill="url(#genteng)" />
      <path d="M 360 100 L 50 350 L 100 356 L 362 140 Z" fill="#7A2E1D" />
      <path d="M 360 100 L 660 350 L 640 360 L 360 132 Z" fill="#6A2616" />
      {/* door */}
      <rect x={300} y={520} width={130} height={220} rx={8} fill="#6B4226" />
      <rect x={300} y={520} width={130 * (1 - doorOpen * 0.8)} height={220} rx={8} fill="#8A5A36" />
      <circle cx={300 + 130 * (1 - doorOpen * 0.8) - 20} cy={640} r={7} fill="#F2C14E" />
      {/* front windows */}
      {[150, 470].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={470} width={110} height={120} rx={6} fill={win} stroke="#fff" strokeWidth={10} />
          <line x1={wx + 55} y1={470} x2={wx + 55} y2={590} stroke="#fff" strokeWidth={6} />
          {night ? <rect x={wx - 20} y={450} width={150} height={160} fill="rgba(255,210,120,0.25)" style={{ filter: "blur(12px)" }} /> : null}
        </g>
      ))}
      {/* round attic window */}
      <circle cx={360} cy={250} r={40} fill={win} stroke="#fff" strokeWidth={8} />
      {/* steps + porch */}
      <rect x={270} y={738} width={190} height={14} fill="#9C9C9C" />
    </svg>
  );
};

export const Tree: React.FC<{ x: number; y: number; s?: number; dark?: boolean }> = ({ x, y, s = 1, dark }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 400 600" width={400 * s} height={600 * s} style={{ position: "absolute", left: x - 200 * s, top: y - 600 * s, overflow: "visible" }}>
      <path d="M 180 600 L 190 330 L 210 330 L 222 600 Z" fill="#6B4226" />
      <g transform={`rotate(${Math.sin(frame / 40) * 1.5} 200 600)`}>
        {[
          [200, 230, 150],
          [120, 310, 110],
          [285, 300, 115],
          [200, 330, 120],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={dark ? ["#1F4D3A", "#1A4232", "#24573F", "#1C4836"][i] : ["#4CAF50", "#43A047", "#66BB6A", "#388E3C"][i]} />
        ))}
      </g>
    </svg>
  );
};

export const Fence: React.FC<{ y: number; dark?: boolean }> = ({ y, dark }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect x={0} y={y - 90} width={1920} height={14} fill={dark ? "#6E6E6E" : "#FFFFFF"} />
      <rect x={0} y={y - 40} width={1920} height={14} fill={dark ? "#6E6E6E" : "#FFFFFF"} />
      {new Array(40).fill(0).map((_, i) => (
        <path key={i} d={`M ${i * 50 + 10} ${y} L ${i * 50 + 10} ${y - 120} L ${i * 50 + 25} ${y - 140} L ${i * 50 + 40} ${y - 120} L ${i * 50 + 40} ${y} Z`} fill={dark ? "#888" : "#FAFAFA"} stroke={dark ? "#555" : "#DDD"} strokeWidth={2} />
      ))}
    </svg>
  </AbsoluteFill>
);

export const Ground: React.FC<{ y: number; color?: string; color2?: string }> = ({ y, color = "#7CC46B", color2 = "#5DA34F" }) => (
  <div style={{ position: "absolute", left: -200, top: y, width: 2320, height: 1080 - y + 300, background: `linear-gradient(180deg, ${color}, ${color2})` }} />
);

/* ---------- Bedroom (night) ---------- */
export const Bedroom: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="bw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#262B55" />
          <stop offset="100%" stopColor="#1A1D3D" />
        </linearGradient>
        <mask id="bwin">
          <rect width={1920} height={1080} fill="#fff" />
          <rect x={1250} y={160} width={480} height={380} rx={10} fill="#000" />
        </mask>
      </defs>
      <rect width={1920} height={1080} fill="url(#bw)" mask="url(#bwin)" />
      <rect x={1250} y={160} width={480} height={380} rx={10} fill="none" stroke="#4A5090" strokeWidth={20} />
      <line x1={1490} y1={160} x2={1490} y2={540} stroke="#4A5090" strokeWidth={14} />
      <rect x={0} y={860} width={1920} height={220} fill="#14162E" />
      {/* poster */}
      <rect x={180} y={220} width={240} height={320} rx={8} fill="#3A3F7A" />
      <circle cx={300} cy={340} r={70} fill="#F28C28" opacity={0.7} />
    </svg>
  </AbsoluteFill>
);

export const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg viewBox="0 0 1100 420" width={1100} height={420} style={{ position: "absolute", left: x - 550, top: y - 420, overflow: "visible" }}>
    <rect x={20} y={60} width={60} height={360} rx={14} fill="#5B3C2A" />
    <rect x={60} y={230} width={1020} height={150} rx={24} fill="#EDE7F6" />
    <rect x={60} y={340} width={1020} height={60} rx={10} fill="#5B3C2A" />
    <ellipse cx={230} cy={225} rx={150} ry={55} fill="#FFFFFF" />
    <path d="M 330 230 Q 700 150 1080 240 L 1080 350 L 330 350 Z" fill="#5C6BC0" />
    <path d="M 330 230 Q 700 150 1080 240" stroke="#7986CB" strokeWidth={16} fill="none" />
  </svg>
);

/* ---------- Clinic ---------- */
export const Clinic: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E3F4F7" />
          <stop offset="100%" stopColor="#C6E6EC" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#cw)" />
      <rect x={0} y={820} width={1920} height={260} fill="#9FC8D0" />
      {new Array(12).fill(0).map((_, i) => (
        <rect key={i} x={i * 170} y={820} width={168} height={260} fill={i % 2 ? "#97C0C8" : "#A7D0D8"} />
      ))}
      <rect x={140} y={170} width={360} height={460} rx={16} fill="#fff" stroke="#7FB3BD" strokeWidth={8} />
      <text x={320} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#2B6C78">
        CEK
      </text>
      <text x={320} y={305} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#2B6C78">
        KESEHATAN
      </text>
      <path d="M 280 400 L 360 400 M 320 360 L 320 440" stroke={C.red} strokeWidth={26} strokeLinecap="round" />
      <rect x={1380} y={200} width={360} height={540} rx={10} fill="#fff" stroke="#7FB3BD" strokeWidth={8} />
      {new Array(6).fill(0).map((_, i) => (
        <rect key={i} x={1420} y={250 + i * 80} width={280 - (i % 3) * 50} height={24} rx={12} fill="#CFE7EC" />
      ))}
    </svg>
  </AbsoluteFill>
);
