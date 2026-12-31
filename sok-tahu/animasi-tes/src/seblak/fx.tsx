/**
 * FX 2,5D "render look" — versi SVG/CSS dari 12 teknik render 3D:
 *  1 procedural noise   → <Noise>, tekstur feTurbulence (permukaan kayu/keramik/kuah)
 *  2 normal mapping     → filter #fx-normal: bump dari noise → feDiffuseLighting (permukaan "timbul")
 *  3 roughness map      → filter #fx-rough / #fx-gloss: feSpecularLighting, exponent beda = kasar vs licin
 *  4 displacement       → <Heat>: feDisplacementMap animasi (udara panas di atas seblak)
 *  5 refraction         → <Refract>: isi air/kuah dibiaskan (displacement di dalam masker bak/ember)
 *  6 soft shadows       → <Shadow> bayangan kontak blur + drop-shadow lembut di plane subjek
 *  7 water caustics     → <Caustics>: pola cahaya air bergerak (turbulence → threshold → screen)
 *  8 subsurface scatter → <SSS>: rim hangat tembus-cahaya di tahu, kulit, kerupuk
 *  9 planar reflection  → <Reflect>: pantulan terbalik + fade di lantai basah
 * 10 volumetric fog     → <Fog>: lapisan kabut/uap + berkas cahaya
 * 11 emissive bloom     → <Bloom>: salinan blur terang di-screen (api, neon, kuah)
 * 12 ACES tone mapping  → <ToneDefs> #fx-aces: kurva filmic ACES per kanal, dipasang di root
 */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { useCurrentFrame } from "../ep04/frame";

/** kurva ACES (Narkowicz) → tabel feComponentTransfer, exposure 1.0 */
const aces = (x: number, e = 1.15) => {
  const v = x * e * 0.85;
  const y = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14);
  return Math.max(0, Math.min(1, y));
};
const TABLE = Array.from({ length: 33 }, (_, i) => {
  // input sRGB → linear → ACES → sRGB
  const s = i / 32;
  const lin = Math.pow(s, 2.2);
  return Math.pow(aces(lin), 1 / 2.2).toFixed(4);
}).join(" ");

/** semua definisi filter global; taruh SEKALI di root komposisi */
export const ToneDefs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        {/* 12 ACES */}
        <filter id="fx-aces" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feComponentTransfer>
            <feFuncR type="table" tableValues={TABLE} />
            <feFuncG type="table" tableValues={TABLE} />
            <feFuncB type="table" tableValues={TABLE} />
          </feComponentTransfer>
          <feColorMatrix type="saturate" values="1.08" />
        </filter>
        {/* 2 normal map: bump dari noise, cahaya kiri-atas */}
        <filter id="fx-normal" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={7} result="n" />
          <feDiffuseLighting in="n" surfaceScale={1.1} lightingColor="#fff" result="d">
            <feDistantLight azimuth={225} elevation={70} />
          </feDiffuseLighting>
          <feComposite in="d" in2="SourceGraphic" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="m" />
          <feComposite in="m" in2="SourceGraphic" operator="in" />
        </filter>
        {/* 3a roughness kasar (kayu, tembok) */}
        <filter id="fx-rough" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={4} seed={3} result="n" />
          <feDiffuseLighting in="n" surfaceScale={2} lightingColor="#fff" result="d">
            <feDistantLight azimuth={225} elevation={58} />
          </feDiffuseLighting>
          <feSpecularLighting in="n" surfaceScale={2} specularConstant={0.35} specularExponent={4} lightingColor="#FFF3DC" result="s">
            <feDistantLight azimuth={225} elevation={50} />
          </feSpecularLighting>
          <feComposite in="d" in2="SourceGraphic" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="m" />
          <feComposite in="s" in2="m" operator="arithmetic" k1={0} k2={0.35} k3={1} k4={0} result="ms" />
          <feComposite in="ms" in2="SourceGraphic" operator="in" />
        </filter>
        {/* 3b licin/glossy (keramik, mangkok, ember plastik) */}
        <filter id="fx-gloss" x="0" y="0" width="100%" height="100%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={10} result="b" />
          <feSpecularLighting in="b" surfaceScale={6} specularConstant={0.9} specularExponent={28} lightingColor="#ffffff" result="s">
            <fePointLight x={300} y={-200} z={420} />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1={0} k2={1} k3={0.55} k4={0} />
        </filter>
        {/* 4 displacement: udara panas (seed animasi) */}
        <filter id="fx-heat" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="turbulence" baseFrequency={`0.012 ${0.05 + 0.004 * Math.sin(f / 9)}`} numOctaves={2} seed={Math.floor(f / 2) % 50} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={14} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* 5 refraction: biasan air (lebih halus, lebih lebar) */}
        <filter id="fx-refract" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={`${0.018 + 0.002 * Math.sin(f / 13)} 0.04`} numOctaves={2} seed={Math.floor(f / 3) % 40} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={26} xChannelSelector="R" yChannelSelector="B" />
        </filter>
        {/* 7 caustics: noise → garis terang */}
        <filter id="fx-caustic" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.018" numOctaves={2} seed={Math.floor(f / 2) % 60} result="t" />
          <feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -2.2 -2.2 0 0 1.25" result="c" />
          <feGaussianBlur in="c" stdDeviation={1.2} />
        </filter>
        {/* 8 SSS: alpha dikikis + blur → rim hangat di dalam tepi */}
        <filter id="fx-sss" x="-5%" y="-5%" width="110%" height="110%">
          <feMorphology in="SourceAlpha" operator="erode" radius={7} result="er" />
          <feGaussianBlur in="er" stdDeviation={9} result="eb" />
          <feComposite in="SourceAlpha" in2="eb" operator="out" result="rim" />
          <feFlood floodColor="#FF6A3D" floodOpacity={0.55} />
          <feComposite in2="rim" operator="in" result="rc" />
          <feGaussianBlur in="rc" stdDeviation={3} result="rcb" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="rcb" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
};

/** 1 procedural noise sebagai tekstur permukaan */
export const Noise: React.FC<{ id: string; freq?: number; oct?: number; opacity?: number; blend?: React.CSSProperties["mixBlendMode"]; style?: React.CSSProperties; color?: string }> = ({ id, freq = 0.8, oct = 3, opacity = 0.18, blend = "multiply", style, color }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: blend, opacity, pointerEvents: "none", ...style }}>
    <filter id={`nz-${id}`}>
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={oct} seed={id.length * 7} />
      {color ? <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.25  0 0 0 0 0.1  0 0 0 1.2 0" /> : <feColorMatrix type="saturate" values="0" />}
    </filter>
    <rect width="100%" height="100%" filter={`url(#nz-${id})`} />
  </svg>
);

/** 4 udara panas bergelombang di atas sesuatu (pasang sebagai wrapper latar) */
export const Heat: React.FC<{ on?: boolean; children: React.ReactNode }> = ({ on = true, children }) => (on ? <AbsoluteFill style={{ filter: "url(#fx-heat)" }}>{children}</AbsoluteFill> : <>{children}</>);

/** 5 refraction: konten (mis. keramik di balik air) dibiaskan, dipotong ke kotak air */
export const Refract: React.FC<{ x: number; y: number; w: number; h: number; tint?: string; children: React.ReactNode; r?: number }> = ({ x, y, w, h, tint = "rgba(56,189,248,0.35)", children, r = 10 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: r }}>
    <div style={{ position: "absolute", left: -x, top: -y, width: 1920, height: 1080, filter: "url(#fx-refract)", scale: "1.03", transformOrigin: `${x + w / 2}px ${y + h / 2}px` }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, background: tint }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "linear-gradient(180deg,rgba(255,255,255,0.7),rgba(255,255,255,0))" }} />
  </div>
);

/** 6 bayangan kontak lembut di lantai */
export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.38 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.07, width: w, height: w * 0.14, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(20,10,5,${o}) 0%, rgba(20,10,5,${o * 0.5}) 45%, rgba(20,10,5,0) 72%)`, filter: "blur(6px)", pointerEvents: "none" }} />
);

/** plane subjek: tajam + bayangan lembut ke latar (6) */
export const Subject: React.FC<{ children: React.ReactNode; sss?: boolean }> = ({ children, sss }) => (
  <AbsoluteFill style={{ filter: `${sss ? "url(#fx-sss) " : ""}drop-shadow(10px 18px 14px rgba(25,12,4,0.32))` }}>{children}</AbsoluteFill>
);

/** 7 caustics bergerak di area air / lantai */
export const Caustics: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number; r?: number }> = ({ x, y, w, h, opacity = 0.55, r = 0 }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, mixBlendMode: "screen", opacity, borderRadius: r, pointerEvents: "none" }}>
    <rect width={w} height={h} filter="url(#fx-caustic)" />
  </svg>
);

/** 8 subsurface scattering wrapper */
export const SSS: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ filter: "url(#fx-sss)" }}>{children}</AbsoluteFill>;

/** 9 planar reflection: render ulang konten, dibalik terhadap garis lantai `floor`, fade + blur */
export const Reflect: React.FC<{ floor: number; children: React.ReactNode; o?: number; blur?: number }> = ({ floor, children, o = 0.3, blur = 2.5 }) => (
  <div style={{ position: "absolute", left: 0, top: floor, width: 1920, height: 1080 - floor, overflow: "hidden", pointerEvents: "none", WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.9), rgba(0,0,0,0) 85%)" }}>
    <div style={{ position: "absolute", left: 0, top: -floor, width: 1920, height: 1080, transform: "scaleY(-1)", transformOrigin: `50% ${floor}px`, opacity: o, filter: `blur(${blur}px) url(#fx-refract)` }}>{children}</div>
  </div>
);

/** 10 kabut volumetrik + berkas cahaya */
export const Fog: React.FC<{ color?: string; n?: number; y?: number; beams?: boolean; o?: number; seed?: string }> = ({ color = "255,245,235", n = 7, y = 520, beams = true, o = 0.5, seed = "fg" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {beams ? (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
          <defs><linearGradient id={`bmg${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgba(${color},1)`} /><stop offset="1" stopColor={`rgba(${color},0)`} /></linearGradient></defs>
          {[0, 1, 2, 3].map((i) => (
            <polygon key={i} points={`${120 + i * 260},-40 ${260 + i * 260},-40 ${980 + i * 300},1100 ${700 + i * 300},1100`} fill={`url(#bmg${seed})`} opacity={(0.1 + 0.05 * Math.sin(f / 25 + i)) * o * 2} />
          ))}
        </svg>
      ) : null}
      {Array.from({ length: n }, (_, i) => {
        const w = 700 + random(`${seed}w${i}`) * 700;
        const x = ((random(`${seed}x${i}`) * 2400 + f * (0.4 + random(`${seed}s${i}`) * 0.6)) % 2600) - 600;
        const yy = y + random(`${seed}y${i}`) * (1080 - y) - w * 0.2;
        return <div key={i} style={{ position: "absolute", left: x, top: yy, width: w, height: w * 0.4, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(${color},${0.3 * o}) 0%, rgba(${color},0) 70%)` }} />;
      })}
    </AbsoluteFill>
  );
};

/** 11 emissive bloom: salinan blur terang di atas konten */
export const Bloom: React.FC<{ children: React.ReactNode; r?: number; k?: number }> = ({ children, r = 16, k = 0.9 }) => (
  <>
    {children}
    <AbsoluteFill style={{ filter: `blur(${r}px) brightness(1.6) saturate(1.3)`, mixBlendMode: "screen", opacity: k, pointerEvents: "none" }}>{children}</AbsoluteFill>
  </>
);

/** 12 tone map dipasang di root */
export const Tone: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ filter: "url(#fx-aces)" }}>{children}</AbsoluteFill>;
