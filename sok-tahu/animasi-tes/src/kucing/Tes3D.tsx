import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { C, DISPLAY, FONT, pop, clamp, Grain } from "../ep04/lib";
import raw from "./data.json";

type KD = { frames: number; words: { t: string; s: number; e: number; who: string }[]; mouthC: number[] };
const K = raw as unknown as KD;
/** test clip = original frames 0..79 + 189..283 */
const CUT = 79;
const orig = (tf: number) => (tf < CUT ? tf : tf - CUT + 189);
export const TES3D_FRAMES = CUT + (283 - 189);
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");

type Vis = "A" | "E" | "I" | "O" | "U" | "M";
const talk = (f: number): { open: number; vis: Vis } => {
  const t = f / 30;
  const w = K.words.find((q) => q.who === "oren" && t >= q.s - 0.02 && t <= q.e + 0.02);
  if (!w) return { open: 0, vis: "M" };
  const s = norm(w.t);
  const vs = s.match(/[aiueo]/g) ?? ["a"];
  const p = (t - w.s) / Math.max(0.05, w.e - w.s);
  if (/^[mbp]/.test(s) && p < 0.15) return { open: 0, vis: "M" };
  return { open: (K.mouthC[f] ?? 0) / 3, vis: vs[Math.min(vs.length - 1, Math.max(0, Math.floor(p * vs.length)))].toUpperCase() as Vis };
};
// test-local word times
const WORDS = K.words
  .filter((w) => w.who === "oren" && (w.s < CUT / 30 || (w.s >= 189 / 30 && w.s < 283 / 30)))
  .map((w) => (w.s < CUT / 30 ? w : { ...w, s: w.s - 189 / 30 + CUT / 30, e: w.e - 189 / 30 + CUT / 30 }));

/* ---------- palette / materials ---------- */
const ORANGE = "#F39A3D";
const ORANGE_D = "#C96A1C";
const CREAM = "#FFE9CC";
const PINK = "#F49AAE";
const INK = "#2B1D14";
const Mat: React.FC<{ c: string; r?: number }> = ({ c, r = 0.55 }) => <meshStandardMaterial color={c} roughness={r} metalness={0} />;

/* ---------- 3D cat built from primitives (original design) ---------- */
const Cat3D: React.FC<{ f: number }> = ({ f }) => {
  const o = orig(f);
  const { open, vis } = talk(o);
  const secondLine = f >= CUT;
  const angry = !secondLine || o >= 255; // diva first, angry again on "murahan"
  // body language
  const breathe = 1 + Math.sin(f / 12) * 0.015;
  const headBob = open * 0.04 + Math.sin(f / 20) * 0.01;
  const headTiltZ = secondLine && !angry ? 0.12 : Math.sin(f / 25) * 0.03;
  const headUp = secondLine && !angry ? -0.18 : 0.04; // chin up when bragging
  const earBack = angry ? 0.9 : 0.0;
  const blink = (f % 95) < 4;
  const lid = blink ? 1 : angry ? 0.5 : secondLine ? 0.35 : 0.05; // eyelid coverage 0..1
  const tailSpeed = angry ? 3.2 : 8;
  const tailAmp = angry ? 0.5 : 0.25;
  const tap = angry ? Math.abs(Math.sin(f / 3.2)) * 0.35 : 0; // impatient paw tap
  const pawUp = secondLine && !angry ? interpolate(f, [CUT + 4, CUT + 14], [0, 2.3], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;
  // landing squash at the cut
  const k = f - CUT;
  const sq = k >= 0 && k < 25 ? 0.12 * Math.exp(-k / 5) * Math.cos(k * 0.9) : 0;

  // mouth shape
  const MS: Record<Vis, [number, number]> = { A: [0.09, 0.07], E: [0.11, 0.045], I: [0.12, 0.03], O: [0.065, 0.065], U: [0.045, 0.045], M: [0, 0] };
  const [mw, mh] = MS[vis];
  const mo = open > 0.05 && vis !== "M" ? open : 0;

  // tail curve
  const tailGeo = useMemo(() => {
    const s = Math.sin(f / tailSpeed) * tailAmp;
    const pts = [
      new THREE.Vector3(0.0, 0.25, -0.42),
      new THREE.Vector3(0.25 + s * 0.3, 0.2, -0.6),
      new THREE.Vector3(0.45 + s * 0.6, 0.55, -0.6),
      new THREE.Vector3(0.45 + s, 1.0, -0.45),
      new THREE.Vector3(0.3 + s * 1.2, 1.25, -0.35),
    ];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.075, 12, false);
  }, [f, tailSpeed, tailAmp]);

  const Eye: React.FC<{ side: 1 | -1 }> = ({ side }) => (
    <group position={[0.19 * side, 0.08, 0.4]} rotation={[0, 0.28 * side, 0]}>
      <group scale={[1, Math.max(0.08, 1 - lid * 0.9), 1]} rotation={[0, 0, angry ? -0.25 * side : 0]}>
      <mesh scale={[1, 1.12, 0.55]}>
        <sphereGeometry args={[0.115, 32, 24]} />
        <Mat c="#8BD45A" r={0.25} />
      </mesh>
      <mesh position={[side * -0.01, -0.005, 0.05]} scale={[0.42, 0.85, 0.4]}>
        <sphereGeometry args={[0.1, 24, 16]} />
        <Mat c="#111" r={0.2} />
      </mesh>
      <mesh position={[-0.035, 0.05, 0.09]}>
        <sphereGeometry args={[0.022, 12, 8]} />
        <meshBasicMaterial color="#fff" />
      </mesh>
      </group>
      {angry ? (
        <mesh position={[0, 0.1, 0.05]} rotation={[0, 0, -0.45 * side]}>
          <capsuleGeometry args={[0.025, 0.13, 6, 12]} />
          <Mat c={INK} />
        </mesh>
      ) : null}
    </group>
  );
  const Ear: React.FC<{ side: 1 | -1 }> = ({ side }) => (
    <group position={[0.3 * side, 0.36, -0.02]} rotation={[-earBack * 0.6, 0, -0.35 * side - earBack * 0.55 * side]}>
      <mesh position={[0, 0.14, 0]}>
        <coneGeometry args={[0.13, 0.27, 24]} />
        <Mat c={ORANGE} />
      </mesh>
      <mesh position={[0, 0.12, 0.06]} scale={[1, 1, 0.4]}>
        <coneGeometry args={[0.08, 0.19, 24]} />
        <Mat c={PINK} />
      </mesh>
    </group>
  );
  const Stripe: React.FC<{ p: [number, number, number]; r: [number, number, number]; s?: [number, number, number] }> = ({ p, r, s = [0.035, 0.14, 0.02] }) => (
    <mesh position={p} rotation={r} scale={s}>
      <sphereGeometry args={[1, 12, 8]} />
      <Mat c={ORANGE_D} />
    </mesh>
  );

  return (
    <group scale={[1 + sq * 0.6, (1 - sq) * breathe, 1 + sq * 0.6]}>
      {/* body */}
      <mesh position={[0, 0.5, 0]} scale={[0.5, 0.56, 0.46]} castShadow>
        <sphereGeometry args={[1, 48, 32]} />
        <Mat c={ORANGE} />
      </mesh>
      <mesh position={[0, 0.5, 0.28]} scale={[0.3, 0.42, 0.22]}>
        <sphereGeometry args={[1, 32, 24]} />
        <Mat c={CREAM} />
      </mesh>
      <Stripe p={[0.43, 0.6, 0.05]} r={[0, 0, 0.3]} />
      <Stripe p={[0.46, 0.42, 0.05]} r={[0, 0, 0.2]} />
      <Stripe p={[-0.43, 0.6, 0.05]} r={[0, 0, -0.3]} />
      <Stripe p={[-0.46, 0.42, 0.05]} r={[0, 0, -0.2]} />
      {/* back legs */}
      {[1, -1].map((sd) => (
        <mesh key={sd} position={[0.33 * sd, 0.18, 0.05]} scale={[0.2, 0.18, 0.3]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <Mat c={ORANGE} />
        </mesh>
      ))}
      {/* front legs: left resting, right taps / raises */}
      <group position={[-0.15, 0.62, 0.28]}>
        <mesh position={[0, -0.3, 0.05]} castShadow>
          <capsuleGeometry args={[0.085, 0.42, 8, 16]} />
          <Mat c={ORANGE} />
        </mesh>
        <mesh position={[0, -0.57, 0.1]} scale={[1, 0.7, 1.2]}>
          <sphereGeometry args={[0.1, 16, 12]} />
          <Mat c={CREAM} />
        </mesh>
      </group>
      <group position={[0.15, 0.62, 0.28]} rotation={[-tap - pawUp, 0, pawUp * 0.15]}>
        <mesh position={[0, -0.3, 0.05]} castShadow>
          <capsuleGeometry args={[0.085, 0.42, 8, 16]} />
          <Mat c={ORANGE} />
        </mesh>
        <mesh position={[0, -0.57, 0.1]} scale={[1, 0.7, 1.2]}>
          <sphereGeometry args={[0.1, 16, 12]} />
          <Mat c={CREAM} />
        </mesh>
      </group>
      {/* tail */}
      <mesh geometry={tailGeo} castShadow>
        <Mat c={ORANGE} />
      </mesh>
      {/* head */}
      <group position={[0, 1.27 + headBob, 0.02]} rotation={[headUp, Math.sin(f / 30) * 0.08, headTiltZ]}>
        <mesh scale={[1.12, 0.92, 0.95]} castShadow>
          <sphereGeometry args={[0.45, 48, 32]} />
          <Mat c={ORANGE} />
        </mesh>
        {/* forehead stripes */}
        <Stripe p={[0, 0.33, 0.25]} r={[-0.6, 0, 0]} s={[0.03, 0.09, 0.02]} />
        <Stripe p={[-0.1, 0.31, 0.26]} r={[-0.6, 0, 0.15]} s={[0.03, 0.08, 0.02]} />
        <Stripe p={[0.1, 0.31, 0.26]} r={[-0.6, 0, -0.15]} s={[0.03, 0.08, 0.02]} />
        <Ear side={1} />
        <Ear side={-1} />
        <Eye side={1} />
        <Eye side={-1} />
        {/* muzzle */}
        {[1, -1].map((sd) => (
          <mesh key={sd} position={[0.09 * sd, -0.1, 0.36]} scale={[1, 0.85, 0.8]}>
            <sphereGeometry args={[0.13, 24, 16]} />
            <Mat c={CREAM} />
          </mesh>
        ))}
        <mesh position={[0, -0.17, 0.33]} scale={[1, 0.7, 0.8]}>
          <sphereGeometry args={[0.1, 20, 12]} />
          <Mat c={CREAM} />
        </mesh>
        <mesh position={[0, -0.02, 0.47]} rotation={[Math.PI, 0, 0]} scale={[1.2, 0.8, 0.8]}>
          <coneGeometry args={[0.04, 0.05, 3]} />
          <Mat c="#E86A8A" r={0.3} />
        </mesh>
        {/* mouth: dark cavity that opens with the voice */}
        {mo > 0 ? (
          <mesh position={[0, -0.215, 0.4]} scale={[mw * (0.6 + mo * 0.4), mh * (0.5 + mo * 0.9), 0.05]}>
            <sphereGeometry args={[1, 24, 16]} />
            <Mat c="#6E1A28" r={0.4} />
          </mesh>
        ) : (
          <mesh position={[0, -0.2, 0.42]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.008, 0.07, 4, 8]} />
            <Mat c={INK} />
          </mesh>
        )}
        {/* whiskers */}
        {[1, -1].flatMap((sd) =>
          [0.02, -0.04].map((dy, i) => (
            <mesh key={`${sd}${i}`} position={[0.3 * sd, -0.08 + dy, 0.36]} rotation={[0, 0, sd * (Math.PI / 2 + (i ? 0.12 : -0.08))]}>
              <cylinderGeometry args={[0.004, 0.004, 0.28, 6]} />
              <meshBasicMaterial color={INK} />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
};

const Room: React.FC<{ f: number }> = ({ f }) => {
  const kick = f >= 255 - 189 + CUT ? Math.min(1, (f - (255 - 189 + CUT)) / 12) : 0;
  return (
    <>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <Mat c="#E9C9A0" r={0.9} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 2.5, -1.6]} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <Mat c="#9ED3C7" r={0.95} />
      </mesh>
      {/* door */}
      <mesh position={[-0.9, 1.15, -1.55]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 2.3, 0.08]} />
        <Mat c="#8A5A3B" r={0.7} />
      </mesh>
      <mesh position={[-0.55, 1.1, -1.49]}>
        <sphereGeometry args={[0.05, 16, 12]} />
        <meshStandardMaterial color="#E9C46A" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* skirting */}
      <mesh position={[0, 0.06, -1.55]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <Mat c="#F3F1EA" />
      </mesh>
      {/* wall clock showing 7:07 */}
      <group position={[0.9, 2.0, -1.52]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.06, 40]} />
          <Mat c="#FFFFFF" r={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.04]} rotation={[0, 0, -(7 / 12) * Math.PI * 2 - (7 / 60) * (Math.PI / 6)]}>
          <boxGeometry args={[0.03, 0.15, 0.01]} />
          <Mat c={INK} />
        </mesh>
        <mesh position={[0, 0, 0.045]} rotation={[0, 0, -(7 / 60) * Math.PI * 2]}>
          <boxGeometry args={[0.02, 0.22, 0.01]} />
          <Mat c="#E4572E" />
        </mesh>
      </group>
      {/* bowl: kicked away on "murahan" */}
      <group position={[0.75 + kick * 2.2, kick * Math.sin(kick * Math.PI) * 0.6, 0.35]} rotation={[0, 0, -kick * 4]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.17, 0.14, 40, 1, true]} />
          <meshStandardMaterial color="#E4572E" roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.17, 32]} />
          <Mat c="#C8431F" />
        </mesh>
      </group>
    </>
  );
};

const Rig: React.FC = () => {
  const f = useCurrentFrame();
  // slow orbit + push-in, snap closer on the second line
  const ang = interpolate(f, [0, CUT, TES3D_FRAMES], [-0.35, 0.05, 0.3]);
  const dist = interpolate(f, [0, CUT - 1, CUT, TES3D_FRAMES], [6.8, 6.2, 5.6, 5.2]);
  const camY = interpolate(f, [0, TES3D_FRAMES], [1.6, 1.5]);
  return (
    <>
      <PerspCam ang={ang} dist={dist} y={camY} />
      <hemisphereLight args={["#FFF4E0", "#8A6A50", 0.9]} />
      <directionalLight position={[2.5, 4, 3]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      <directionalLight position={[-2, 2.5, -2]} intensity={1.6} color="#9FD6FF" />
      <Room f={f} />
      <Cat3D f={f} />
    </>
  );
};
const PerspCam: React.FC<{ ang: number; dist: number; y: number }> = ({ ang, dist, y }) => {
  return <CamSetter pos={[Math.sin(ang) * dist, y, Math.cos(ang) * dist]} />;
};
const CamSetter: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const cam = useThree((s) => s.camera);
  cam.position.set(pos[0], pos[1], pos[2]);
  cam.lookAt(0, 1.7, 0);
  cam.updateProjectionMatrix();
  return null;
};

const Caps: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cur = WORDS.filter((w) => t >= w.s - 0.05).slice(-3);
  if (!cur.length || t > cur[cur.length - 1].e + 0.6) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 790, translate: "0 -50%", textAlign: "center" }}>
      {cur.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 12px", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: active ? "#FFB347" : "#fff", WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill" }}>
            {w.t.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

export const Tes3D: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#9ED3C7" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 32, near: 0.1, far: 50 }} gl={{ antialias: true }}>
        <Rig />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 30, right: 30, top: 300, textAlign: "center", scale: String(pop(f, 0, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: 84, color: f < CUT ? C.yellow : "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 6px 0 ${C.ink}` }}>
        {f < CUT ? "TELAT 7 MENIT?!" : "SALMON. TITIK."}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
        <span style={{ background: "#F59E3B", border: `5px solid ${C.ink}`, borderRadius: 30, padding: "4px 24px", fontFamily: DISPLAY, fontSize: 40, color: C.ink }}>🐱 SI OREN</span>
      </div>
      <Caps />
      <Grain />
      <Audio src={staticFile("kucing/tes3d.wav")} />
    </AbsoluteFill>
  );
};
