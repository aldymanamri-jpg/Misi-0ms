import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/900.css";
import "@fontsource/bangers";
import "@fontsource/permanent-marker";
import "@fontsource/press-start-2p";

const poppins = "Poppins";
const bangers = "Bangers";
const marker = "Permanent Marker";
const pixel = "'Press Start 2P'";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useSpring = (delay: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

/* 1. Kinetic typography */
export const Kinetik: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["KATE", "SIAPE", "KOPI", "BIKIN", "GENDUT?"];
  const hl = interpolate(frame, [40, 55], [0, 100], clamp);
  return (
    <AbsoluteFill style={{ background: "#111", justifyContent: "center", alignItems: "center", fontFamily: bangers }}>
      <div style={{ display: "flex", flexWrap: "wrap", width: 1500, justifyContent: "center", gap: 30 }}>
        {words.map((w, i) => {
          const s = spring({ frame: frame - i * 6, fps: 30, config: { damping: 9 } });
          const isKopi = w === "KOPI";
          return (
            <span
              key={w}
              style={{
                fontSize: 210,
                color: isKopi ? "#111" : i === 4 ? "#FFD23F" : "white",
                scale: String(s),
                rotate: `${(1 - s) * (i % 2 ? 20 : -20)}deg`,
                position: "relative",
                padding: "0 20px",
                background: isKopi
                  ? `linear-gradient(90deg, #FFD23F ${hl}%, transparent ${hl}%)`
                  : undefined,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 2. Infografis / data */
export const Infografis: React.FC = () => {
  const frame = useCurrentFrame();
  const bars = [
    { label: "Kopi item", g: 0, c: "#6B4226" },
    { label: "Kopi sachet", g: 14, c: "#C98B4B" },
    { label: "Es kopi gula aren", g: 25, c: "#E9A23B" },
    { label: "3 gelas sehari", g: 75, c: "#E4572E" },
  ];
  return (
    <AbsoluteFill style={{ background: "#FFF8EC", fontFamily: poppins, padding: 120 }}>
      <div style={{ fontSize: 72, fontWeight: 900, color: "#2B2118" }}>Gula per hari (gram)</div>
      <div style={{ position: "relative", marginTop: 70, height: 640 }}>
        <div
          style={{
            position: "absolute",
            left: 420 + (50 / 80) * 1100,
            top: -20,
            bottom: 0,
            borderLeft: "6px dashed #E4572E",
            opacity: interpolate(frame, [50, 60], [0, 1], clamp),
          }}
        >
          <div style={{ fontSize: 36, color: "#E4572E", fontWeight: 700, marginLeft: 16 }}>Batas Kemenkes 50 g</div>
        </div>
        {bars.map((b, i) => {
          const p = interpolate(frame, [i * 8, i * 8 + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={b.label} style={{ display: "flex", alignItems: "center", height: 140, marginTop: i ? 20 : 60 }}>
              <div style={{ width: 420, fontSize: 40, fontWeight: 700, color: "#2B2118" }}>{b.label}</div>
              <div style={{ height: 100, width: Math.max(8, (b.g / 80) * 1100 * p), background: b.c, borderRadius: 20 }} />
              <div style={{ fontSize: 56, fontWeight: 900, marginLeft: 24, color: b.c }}>{Math.round(b.g * p)} g</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 3. Flat motion graphics (ilustrasi flat) */
export const Flat: React.FC = () => {
  const frame = useCurrentFrame();
  const steam = (d: number) => interpolate((frame + d) % 40, [0, 40], [0, -120]);
  const sun = useSpring(0, 14);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#7FD1F7, #C9EEFF)", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "#FFD23F", right: 220, top: 120, scale: String(sun) }} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: 160 + i * 140, left: interpolate(frame, [0, 90], [100 + i * 600, 260 + i * 600]), width: 300, height: 90, borderRadius: 60, background: "white" }} />
      ))}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 300, background: "#4CAF50" }} />
      {/* warung */}
      <div style={{ position: "absolute", left: 260, bottom: 260, width: 700, height: 380, background: "#E4572E", borderRadius: 20 }} />
      <div style={{ position: "absolute", left: 220, bottom: 620, width: 780, height: 90, background: "repeating-linear-gradient(90deg,#fff 0 80px,#E4572E 80px 160px)", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 330, bottom: 470, fontFamily: poppins, fontWeight: 900, fontSize: 80, color: "white" }}>WARKOP</div>
      {/* gelas kopi */}
      <div style={{ position: "absolute", left: 1150, bottom: 260, width: 300, height: 380, background: "#6B4226", borderRadius: "20px 20px 80px 80px", border: "16px solid white" }} />
      {[0, 14, 28].map((d, i) => (
        <div key={i} style={{ position: "absolute", left: 1210 + i * 70, bottom: 680, width: 30, height: 120, borderRadius: 30, background: "white", opacity: 0.8, translate: `0px ${steam(d)}px` }} />
      ))}
    </AbsoluteFill>
  );
};

/* 4. Paper cut-out / kolase */
export const Kertas: React.FC = () => {
  const frame = useCurrentFrame();
  const paper = (bg: string): React.CSSProperties => ({
    position: "absolute",
    background: bg,
    boxShadow: "10px 14px 0 rgba(0,0,0,0.25)",
    backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)",
    backgroundSize: "6px 6px",
  });
  const wob = (i: number) => `${Math.sin((frame + i * 10) / 8) * 3}deg`;
  return (
    <AbsoluteFill style={{ background: "#F3E6CF" }}>
      <div style={{ ...paper("#F4B942"), left: 140, top: 140, width: 760, height: 520, rotate: wob(0), borderRadius: 30 }} />
      <div style={{ ...paper("#FFFFFF"), left: 210, top: 210, width: 620, padding: 40, rotate: wob(2), fontFamily: marker, fontSize: 86, color: "#2B2118" }}>
        HARI KE-60
        <div style={{ fontSize: 50, marginTop: 20 }}>timbangan naik?!</div>
      </div>
      <div style={{ ...paper("#E4572E"), left: 1060, top: 220, width: 300, height: 420, rotate: wob(4), borderRadius: "20px 20px 90px 90px" }} />
      <div style={{ ...paper("#FFFFFF"), left: 1020, top: 180, width: 380, height: 70, rotate: wob(5), borderRadius: 20 }} />
      <div style={{ ...paper("#2B2118"), left: 1420, top: 520, width: 340, height: 340, rotate: wob(6), borderRadius: "50%" }} />
      <div style={{ ...paper("#8FC93A"), left: 300, top: 760, width: 900, height: 160, rotate: wob(8), fontFamily: marker, fontSize: 70, color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
        gaya kolase kertas
      </div>
    </AbsoluteFill>
  );
};

/* 5. Doodle / papan tulis */
export const Doodle: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = (start: number, len: number) => interpolate(frame, [start, start + 25], [len, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#FDFDF8" }}>
      <svg width={1920} height={1080}>
        <defs>
          <filter id="rough">
            <feTurbulence baseFrequency="0.03" numOctaves={2} seed={3} />
            <feDisplacementMap in="SourceGraphic" scale={6} />
          </filter>
        </defs>
        <g filter="url(#rough)" fill="none" stroke="#222" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={420} cy={520} r={190} strokeDasharray={1200} strokeDashoffset={draw(0, 1200)} />
          <path d="M 640 520 C 800 420, 980 620, 1140 520" strokeDasharray={600} strokeDashoffset={draw(20, 600)} />
          <path d="M 1100 470 L 1150 520 L 1095 570" strokeDasharray={200} strokeDashoffset={draw(40, 200)} />
          <rect x={1220} y={340} width={420} height={360} rx={30} strokeDasharray={1600} strokeDashoffset={draw(45, 1600)} />
        </g>
        <text x={420} y={545} textAnchor="middle" fontFamily={marker} fontSize={70} fill="#222" opacity={interpolate(frame, [20, 30], [0, 1], clamp)}>KOPI</text>
        <text x={1430} y={545} textAnchor="middle" fontFamily={marker} fontSize={70} fill="#E4572E" opacity={interpolate(frame, [65, 75], [0, 1], clamp)}>NGANTUK?</text>
        <text x={890} y={430} textAnchor="middle" fontFamily={marker} fontSize={46} fill="#555" opacity={interpolate(frame, [35, 45], [0, 1], clamp)}>kafein ±5 jam</text>
      </svg>
    </AbsoluteFill>
  );
};

/* 6. Neon / gelap */
export const Neon: React.FC = () => {
  const frame = useCurrentFrame();
  const day = Math.round(interpolate(frame, [0, 45], [1, 60], clamp));
  const flick = frame % 23 === 0 ? 0.6 : 1;
  const glow = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 80px ${c}`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(#1b1036, #05030c)", justifyContent: "center", alignItems: "center", fontFamily: poppins }}>
      <div style={{ fontSize: 80, color: "#fff", textShadow: glow("#FF3CAC"), opacity: flick, letterSpacing: 20 }}>HARI KE</div>
      <div style={{ fontSize: 320, fontWeight: 900, color: "#fff", textShadow: glow("#2BD2FF"), lineHeight: 1 }}>{day}</div>
      <div style={{ width: 900, height: 24, borderRadius: 20, border: "4px solid #2BD2FF", marginTop: 50, boxShadow: glow("#2BD2FF") }}>
        <div style={{ height: "100%", width: `${day}%`, background: "#2BD2FF" }} />
      </div>
    </AbsoluteFill>
  );
};

/* 7. 3D / isometrik */
export const Iso: React.FC = () => {
  const frame = useCurrentFrame();
  const cube = (x: number, y: number, z: number, i: number) => {
    const drop = interpolate(frame, [i * 4, i * 4 + 20], [-600, 0], { ...clamp, easing: Easing.bounce });
    const S = 120;
    const face = (t: string, bg: string): React.CSSProperties => ({ position: "absolute", width: S, height: S, background: bg, transform: t, border: "2px solid rgba(0,0,0,0.08)" });
    return (
      <div key={i} style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x * S}px, ${y * S}px, ${z * S + -drop}px)` }}>
        <div style={face(`translateZ(${S}px)`, "#ffffff")} />
        <div style={face(`rotateX(-90deg) translateZ(0px) translateY(${S / 2}px) translateZ(${S / 2}px)`, "#e6e6e6")} />
        <div style={face(`rotateY(90deg) translateZ(${S / 2}px) translateX(${S / 2}px)`, "#cfcfcf")} />
      </div>
    );
  };
  const cubes: [number, number, number][] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cubes.push([i, j, 0]);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) cubes.push([i, j, 1]);
  cubes.push([0, 0, 2]);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#FFE1A8, #F4A259)", fontFamily: poppins }}>
      <div style={{ position: "absolute", left: 900, top: 380, perspective: 2000 }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(60deg) rotateZ(${45 + frame * 0.3}deg)` }}>
          {cubes.map(([x, y, z], i) => cube(x, y, z, i))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 380, fontSize: 90, fontWeight: 900, color: "#2B2118", width: 700 }}>
        14 kotak gula
        <div style={{ fontSize: 44, fontWeight: 400 }}>= gula 3 gelas kopi kekinian</div>
      </div>
    </AbsoluteFill>
  );
};

/* 8. Pixel art / retro */
export const Pixel: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 10) % 2;
  const px = 24;
  const cup = [
    "..WWWWWW..",
    ".WBBBBBBW.",
    ".WBBBBBBWW",
    ".WBBBBBBW.W",
    ".WBBBBBBWW",
    ".WBBBBBBW.",
    "..WBBBBW..",
    "...WWWW...",
  ];
  return (
    <AbsoluteFill style={{ background: "#2E2A4F", fontFamily: pixel, imageRendering: "pixelated" }}>
      <div style={{ position: "absolute", left: 220, top: 300 }}>
        {cup.map((row, y) =>
          row.split("").map((c, x) =>
            c === "." ? null : (
              <div key={`${x}-${y}`} style={{ position: "absolute", left: x * px * 2, top: y * px * 2, width: px * 2, height: px * 2, background: c === "W" ? "#F5F5F5" : "#7A4B2A" }} />
            ),
          ),
        )}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 90 + i * 110, top: -60 - ((frame + i * 6) % 18) * 4, width: px, height: px * 3, background: "#ddd", opacity: 0.7 }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 900, top: 330, color: "#FFD23F", fontSize: 56, lineHeight: 1.6 }}>
        LEVEL 60
        <div style={{ color: "white", fontSize: 36 }}>KAFEIN: ████████░░</div>
        <div style={{ color: "#FF6B6B", fontSize: 36 }}>GULA: ██████████ MAX!</div>
        <div style={{ color: "white", fontSize: 32, marginTop: 30, opacity: blink }}>▶ PRESS START</div>
      </div>
    </AbsoluteFill>
  );
};
