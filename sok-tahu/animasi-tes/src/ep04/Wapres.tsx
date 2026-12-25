import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useCurrentFrame } from "./frame";
import { C, DISPLAY, FONT, HAND, pop, clamp, Layer, Dust } from "./lib";
import { Sky, Ground, House, Tree, SkyMode } from "./Sets";

/* ---------- small props ---------- */
export const Remote: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg width={70 * s} height={190 * s} viewBox="0 0 70 190" style={{ position: "absolute", left: x - 35 * s, top: y - 95 * s, rotate: `${rot}deg`, overflow: "visible" }}>
    <rect x={4} y={4} width={62} height={182} rx={22} fill="#2B2D35" stroke={C.ink} strokeWidth={5} />
    <circle cx={35} cy={34} r={11} fill="#E63946" />
    {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={18 + c * 17} cy={70 + r * 24} r={6} fill="#9CA3AF" />))}
  </svg>
);

export const Sandal: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg width={120 * s} height={220 * s} viewBox="0 0 120 220" style={{ position: "absolute", left: x - 60 * s, top: y - 110 * s, rotate: `${rot}deg`, overflow: "visible" }}>
    <path d="M 60 6 Q 112 10 108 100 Q 104 200 60 214 Q 16 200 12 100 Q 8 10 60 6 Z" fill="#3B82F6" stroke={C.ink} strokeWidth={6} />
    <path d="M 60 40 L 22 110 M 60 40 L 98 110" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
  </svg>
);

export const Kaos: React.FC<{ x: number; y: number; s?: number; text: string; color?: string; rot?: number }> = ({ x, y, s = 1, text, color = "#F8FAFC", rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 230 * s, top: y - 230 * s, width: 460 * s, height: 460 * s, rotate: `${rot}deg` }}>
    <svg viewBox="0 0 460 460" width="100%" height="100%" style={{ overflow: "visible" }}>
      <path d="M 150 30 Q 230 80 310 30 L 440 100 L 390 190 L 350 170 L 350 440 L 110 440 L 110 170 L 70 190 L 20 100 Z" fill={color} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 150 30 Q 230 80 310 30" fill="none" stroke={C.ink} strokeWidth={8} />
    </svg>
    <div style={{ position: "absolute", left: 120 * s, top: 170 * s, width: 220 * s, textAlign: "center", fontFamily: DISPLAY, fontSize: 44 * s, lineHeight: 1.05, color: C.ink }}>{text}</div>
  </div>
);

export const Book: React.FC<{ x: number; y: number; w?: number; title: string; sub?: string; at?: number; color?: string }> = ({ x, y, w = 420, title, sub, at = 0, color = "#7A1E2C" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.66, width: w, height: w * 1.32, scale: String(pop(f, at, 11)), rotate: "-4deg", background: `linear-gradient(90deg, ${color} 0 8%, #9B2C3C 8% 100%)`, borderRadius: 18, border: `7px solid ${C.ink}`, boxShadow: `14px 16px 0 ${C.ink}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div style={{ fontFamily: DISPLAY, fontSize: w * 0.22, color: "#FDE68A", letterSpacing: 3 }}>{title}</div>
      {sub ? <div style={{ fontFamily: HAND, fontSize: w * 0.1, color: "#fff", textAlign: "center", padding: "0 20px" }}>{sub}</div> : null}
    </div>
  );
};

export const Clipboard: React.FC<{ x: number; y: number; at: number; items: string[]; every?: number; title?: string; w?: number }> = ({ x, y, at, items, every = 8, title = "JADWAL HARI INI", w = 560 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, scale: String(pop(f, at, 12)), transformOrigin: "50% 0", background: "#FFFDF5", border: `7px solid ${C.ink}`, borderRadius: 22, padding: "60px 34px 30px", boxShadow: `0 14px 0 ${C.ink}`, rotate: "2deg" }}>
      <div style={{ position: "absolute", left: "50%", top: -26, translate: "-50% 0", width: 200, height: 52, background: "#9CA3AF", border: `6px solid ${C.ink}`, borderRadius: 14 }} />
      <div style={{ fontFamily: DISPLAY, fontSize: 52, color: "#B91C1C", marginBottom: 10 }}>{title}</div>
      {items.map((t, i) =>
        f >= at + 6 + i * every ? (
          <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.ink, borderBottom: "3px dashed #CBD5E1", padding: "8px 0", opacity: interpolate(f, [at + 6 + i * every, at + 10 + i * every], [0, 1], clamp) }}>
            {t}
          </div>
        ) : null,
      )}
    </div>
  );
};

export const OrgBox: React.FC<{ x: number; y: number; at: number; text: string; color?: string; w?: number }> = ({ x, y, at, text, color = "#60A5FA", w = 340 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - 60, width: w, height: 120, scale: String(pop(f, at, 10)), background: color, border: `6px solid ${C.ink}`, borderRadius: 24, boxShadow: `0 10px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 58, color: "#fff", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill" }}>
      {text}
    </div>
  );
};

/** police-line style tape */
export const Tape: React.FC<{ y: number; at: number; text?: string; rot?: number }> = ({ y, at, text = "AREA STERIL", rot = -4 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const w = interpolate(f, [at, at + 12], [0, 2400], clamp);
  return (
    <div style={{ position: "absolute", left: -240, top: y, width: w, height: 90, rotate: `${rot}deg`, overflow: "hidden", background: "repeating-linear-gradient(135deg,#FACC15 0 60px,#111 60px 120px)", border: `5px solid ${C.ink}` }}>
      <div style={{ position: "absolute", inset: 10, background: "#FACC15", display: "flex", alignItems: "center", gap: 120, paddingLeft: 300, fontFamily: DISPLAY, fontSize: 56, color: "#111", whiteSpace: "nowrap" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i}>{text}</span>
        ))}
      </div>
    </div>
  );
};

/** camera flashes */
export const Flashes: React.FC<{ at: number; n?: number; seed?: string }> = ({ at, n = 10, seed = "fl" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const per = 18 + Math.floor(random(`${seed}p${i}`) * 22);
        const ph = Math.floor(random(`${seed}o${i}`) * per);
        const on = (f - at + ph) % per < 3;
        if (!on) return null;
        const x = random(`${seed}x${i}${Math.floor((f - at + ph) / per)}`) * 1920;
        const y = 300 + random(`${seed}y${i}${Math.floor((f - at + ph) / per)}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle,#fff 0 18%,rgba(255,255,255,0.5) 30%,rgba(255,255,255,0) 70%)" }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- sets ---------- */
/** kampung gang: row of small houses either side */
export const Gang: React.FC<{ mode?: SkyMode; children?: React.ReactNode; paved?: number; fg?: React.ReactNode }> = ({ mode = "morning", children, paved = 0, fg }) => (
  <>
    <Layer depth={0.12}>
      <Sky mode={mode} />
    </Layer>
    <Layer depth={0.5}>
      {[-120, 380, 1460, 1960].map((x, i) => (
        <House key={i} x={x} y={860} s={0.6} night={mode === "night"} doorOpen={i === 1 ? 0.3 : 0} />
      ))}
      <Tree x={980} y={820} s={0.8} />
    </Layer>
    <Layer depth={0.8}>
      <Ground y={840} color="#B89A72" color2="#A2865F" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, height: 220, background: "linear-gradient(#8A8F98,#6B7079)", opacity: paved }} />
      {paved > 0.5 ? [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 60 + i * 330, top: 960, width: 180, height: 14, background: "#F8FAFC", borderRadius: 6 }} />) : null}
    </Layer>
    <Layer depth={1}>{children}</Layer>
    {fg ? <Layer depth={1.25}>{fg}</Layer> : null}
    <Dust n={18} color="#FFF6D0" />
  </>
);

export const MangoTree: React.FC<{ x: number; y: number; s?: number; dark?: boolean }> = ({ x, y, s = 1, dark }) => (
  <>
    <Tree x={x} y={y} s={s} dark={dark} />
    {[[-60, -330], [40, -380], [90, -290], [-20, -250], [-110, -280]].map(([dx, dy], i) => (
      <div key={i} style={{ position: "absolute", left: x + dx * s - 16 * s, top: y + dy * s, width: 32 * s, height: 44 * s, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: dark ? "#8A6A2A" : "#F59E0B", border: `3px solid ${C.ink}` }} />
    ))}
  </>
);

/** big white official residence (generic, fictional) */
export const RumahDinas: React.FC<{ x: number; y: number; s?: number; night?: boolean }> = ({ x, y, s = 1, night }) => {
  const win = night ? "#FFD98A" : "#BFE6FF";
  return (
    <svg viewBox="0 0 1200 620" width={1200 * s} height={620 * s} style={{ position: "absolute", left: x - 600 * s, top: y - 620 * s, overflow: "visible" }}>
      <rect x={60} y={200} width={1080} height={400} fill={night ? "#C9CCD6" : "#F8FAFC"} stroke={C.ink} strokeWidth={8} />
      <path d="M 30 210 L 600 40 L 1170 210 Z" fill={night ? "#7C2D2D" : "#B4533C"} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 380 210 L 600 110 L 820 210 Z" fill={night ? "#B9BCC6" : "#E5E7EB"} stroke={C.ink} strokeWidth={6} />
      {[400, 480, 560, 640, 720, 800].map((cx) => (
        <rect key={cx} x={cx - 16} y={210} width={32} height={380} fill={night ? "#DADDE5" : "#fff"} stroke={C.ink} strokeWidth={5} />
      ))}
      {[120, 230, 900, 1010].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={270} width={80} height={110} fill={win} stroke={C.ink} strokeWidth={5} />
          <rect x={wx} y={430} width={80} height={110} fill={win} stroke={C.ink} strokeWidth={5} />
        </g>
      ))}
      <rect x={555} y={430} width={90} height={160} fill="#6B4226" stroke={C.ink} strokeWidth={5} />
      <rect x={300} y={590} width={600} height={24} fill="#D1D5DB" stroke={C.ink} strokeWidth={5} />
    </svg>
  );
};

export const Podium: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg viewBox="0 0 400 420" width={400 * s} height={420 * s} style={{ position: "absolute", left: x - 200 * s, top: y - 420 * s, overflow: "visible" }}>
    <path d="M 150 60 L 170 0 M 250 60 L 230 0" stroke="#222" strokeWidth={8} />
    <ellipse cx={170} cy={0} rx={14} ry={18} fill="#333" />
    <ellipse cx={230} cy={0} rx={14} ry={18} fill="#333" />
    <path d="M 30 60 L 370 60 L 340 420 L 60 420 Z" fill="#8B5A2B" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <rect x={20} y={50} width={360} height={28} rx={8} fill="#A0703F" stroke={C.ink} strokeWidth={6} />
    <circle cx={200} cy={210} r={56} fill="#D4A74A" stroke={C.ink} strokeWidth={6} />
    <circle cx={200} cy={210} r={30} fill="#8B5A2B" />
  </svg>
);

/** formal hall: curtain + audience rows */
export const Hall: React.FC<{ seats?: number; laugh?: number; children?: React.ReactNode; tint?: string }> = ({ seats = 3, laugh = 0, children, tint = "#7F1D1D" }) => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(${tint}, #3B0A0A)` }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 40px, rgba(255,255,255,0.05) 40px 80px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(#B8860B,#8B6508)", borderBottom: `8px solid ${C.ink}` }} />
      {children}
      {Array.from({ length: seats }).map((_, r) => (
        <div key={r} style={{ position: "absolute", left: 0, right: 0, top: 860 + r * 80 }}>
          {Array.from({ length: 13 }).map((__, i) => {
            const bob = laugh > 0 ? Math.abs(Math.sin(f / 3 + i * 1.7 + r)) * 14 * laugh : 0;
            return <div key={i} style={{ position: "absolute", left: (r % 2 ? 70 : 0) + i * 150, top: -bob, width: 110, height: 130, borderRadius: "55px 55px 20px 20px", background: r === seats - 1 ? "#0B0B0E" : "#1F2937", border: `4px solid ${C.ink}` }} />;
          })}
        </div>
      ))}
    </>
  );
};

/** semicircle chamber for the MPR vote (generic) */
export const Chamber: React.FC<{ at: number; voteAt?: number }> = ({ at, voteAt = 99999 }) => {
  const f = useCurrentFrame();
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < 5; r++) {
    const R = 260 + r * 90;
    const n = 14 + r * 5;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (Math.PI * i) / (n - 1);
      const k = r * 100 + i;
      const lit = f > voteAt + (k % 37) * 0.8;
      dots.push(<circle key={k} cx={960 + Math.cos(a) * R} cy={900 + Math.sin(a) * R} r={22} fill={lit ? "#4ADE80" : "#64748B"} stroke={C.ink} strokeWidth={4} opacity={f >= at ? 1 : 0} />);
    }
  }
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {dots}
      <rect x={860} y={830} width={200} height={90} rx={12} fill="#8B5A2B" stroke={C.ink} strokeWidth={6} />
    </svg>
  );
};

export const TV: React.FC<{ x: number; y: number; w?: number; children?: React.ReactNode }> = ({ x, y, w = 520, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.36, width: w, height: w * 0.62, background: "#111", border: `8px solid ${C.ink}`, borderRadius: 24, padding: 16 }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 12, overflow: "hidden", background: "linear-gradient(#1E3A8A,#0F172A)" }}>{children}</div>
  </div>
);

export const Coin: React.FC<{ x: number; y: number; s?: number; at: number }> = ({ x, y, s = 1, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const yy = interpolate(f, [at, at + 14], [y - 300, y], { ...clamp, easing: (t) => t * t });
  return <div style={{ position: "absolute", left: x - 40 * s, top: yy - 40 * s, width: 80 * s, height: 80 * s, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#FDE68A,#D97706)", border: `5px solid ${C.ink}` }} />;
};
