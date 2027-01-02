/** CONTOH 3D: adegan warung Bang Jali (s02–s04 video seblak), suara asli. */
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { Badge, Kartu, Count } from "../btsindo/kitb";
import TL from "../seblak/timeline.json";
import { useVrms, Person, type Move, type Emo } from "./vrm";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { useAssets, Thing, Cam, Tahu3D, useLabel, ease, clamp01, type Shot, type Key } from "./engine";

const SEGS = (TL.segments as unknown as (Seg & { id: string; start: number; dur: number })[]);
const S2 = SEGS.find((s) => s.id === "s02")!, S3 = SEGS.find((s) => s.id === "s03")!, S4 = SEGS.find((s) => s.id === "s04")!;
const T0 = S2.start;
export const DEMO3D_FROM = Math.round(T0 * 30);
export const DEMO3D_FRAMES = Math.round((S4.start + S4.dur) * 30) - DEMO3D_FROM;
const o3 = S3.start - T0, o4 = S4.start - T0;
const MOUTH = (TL as unknown as { mouth: number[]; mouthJ: number[] });

const GLB = ["man-with-dark-hair.glb", "man-with-a-beard.glb", "sunglasses.glb", "red-market-stall.glb", "bowl-of-soup.glb", "cardboard-box.glb", "wooden-crate.glb", "potted-plant.glb", "leafy-plant.glb", "old-street-lamp.glb", "wooden-fence.glb", "bar-stool.glb", "kick-scooter.glb", "round-tree.glb", "palm-tree.glb", "cooking-pot.glb", "crate-of-buns.glb"];
const TEX = ["seblak/aset/bg-gang.jpg"];

const World: React.FC<{ t: number; f: number; L: NonNullable<ReturnType<typeof useAssets>>; V: NonNullable<ReturnType<typeof useVrms>> }> = ({ t, f, L, V }) => {
  const g = L.g;
  const signA = useLabel(["GORENGAN"], { fg: "#B45309" });
  const signB = useLabel(["SEBLAK", "BANG JALI"], { fg: "#C1121F" });
  const flip = ease(clamp01((t - 2.9) / 0.5));
  // jadwal Bang Jali
  const jali: Move[] = [
    { t: 0, clip: "idle" }, { t: 1.7, clip: "reach", d: 1.2 }, { t: 4.6, clip: "shake", d: 1.1 },
    { t: o3 + 0.2, clip: "reach", d: 1.2 }, { t: o3 + 1.5, clip: "hold", d: 3.1 }, { t: o3 + 4.6, clip: "shake", d: 1.5 },
    { t: o3 + 6.2, clip: "arms", d: 1.2 }, { t: o3 + 7.4, clip: "nod", d: 1.5 }, { t: o3 + 9.1, clip: "hop", d: 0.9 }, { t: o3 + 10.2, clip: "idle" },
    { t: o4, clip: "walk" }, { t: o4 + 2.5, clip: "idle" }, { t: o4 + 2.85, clip: "reach", d: 1.6 }, { t: o4 + 4.5, clip: "idle" },
  ];
  const jaliE: Emo[] = [{ t: 0, e: "happy", w: 0.45 }, { t: 4.6, e: "sad", w: 0.6 }, { t: o3, e: "happy", w: 0.85 }, { t: o3 + 4.6, e: "angry", w: 0.55 }, { t: o3 + 7.4, e: "happy", w: 0.9 }, { t: o4 + 2.6, e: "happy", w: 1 }];
  const J0 = { x: 1.2, z: -0.9 };
  const jaliP: Key[] = [
    { t: 0, ...J0, ry: -0.35 }, { t: o3 + 1.0, ...J0, ry: -0.35 }, { t: o3 + 1.6, ...J0, ry: -0.95 }, { t: o4, ...J0, ry: -0.95 }, { t: o4 + 0.3, ...J0, ry: -2.3 },
    { t: o4 + 2.3, x: 0.55, z: -0.25, ry: -2.3 }, { t: o4 + 2.6, x: 0.55, z: -0.25, ry: -Math.PI / 2 }, { t: 99, x: 0.55, z: -0.25, ry: -Math.PI / 2 },
  ];
  // jadwal "lu"
  const lu: Move[] = [
    { t: 0, clip: "idle" }, { t: o3, clip: "walk" }, { t: o3 + 1.6, clip: "idle" }, { t: o3 + 3.7, clip: "nod", d: 1.2 }, { t: o3 + 5.0, clip: "idle" },
    { t: o3 + 8.3, clip: "nod", d: 1.2 }, { t: o3 + 9.5, clip: "idle" },
    { t: o4 + 1.9, clip: "hop", d: 0.8 }, { t: o4 + 2.7, clip: "reach", d: 1.8 }, { t: o4 + 4.5, clip: "idle" },
  ];
  const luE: Emo[] = [{ t: 0, e: "none" }, { t: o3 + 1.6, e: "surprised", w: 0.5 }, { t: o3 + 3.7, e: "happy", w: 0.7 }, { t: o3 + 4.8, e: "surprised", w: 0.7 }, { t: o3 + 7.4, e: "happy", w: 0.8 }, { t: o4 + 1.9, e: "happy", w: 1 }];
  const luP: Key[] = [
    { t: 0, x: -9, z: 0.3, ry: Math.PI / 2 }, { t: o3, x: -4.6, z: 0.3, ry: Math.PI / 2 }, { t: o3 + 1.6, x: -0.15, z: -0.05, ry: Math.PI / 2 },
    { t: o3 + 1.9, x: -0.15, z: -0.05, ry: 2.18 }, { t: o4 + 1.5, x: -0.15, z: -0.05, ry: 2.18 }, { t: o4 + 2.3, x: -0.15, z: -0.2, ry: Math.PI / 2 }, { t: 99, x: -0.15, z: -0.2, ry: Math.PI / 2 },
  ];
  const at = (P: Key[]) => (tt: number) => { let j = 0; for (let k = 0; k < P.length; k++) if (tt >= P[k].t) j = k; const a = P[j], b = P[Math.min(j + 1, P.length - 1)]; const p = b === a ? 0 : clamp01((tt - a.t) / Math.max(0.001, b.t - a.t)); return { x: a.x + (b.x - a.x) * p, z: a.z + (b.z - a.z) * p }; };
  const luAt = at(luP), jaliAt = at(jaliP);
  // kerupuk salah order: dus jatuh numpuk
  const tK = 5.75;
  const boxes = Array.from({ length: 34 }, (_, k) => {
    const col = k % 6, row = Math.floor(k / 6); const at = tK + k * 0.055;
    const x = 2.25 + (col % 3) * 0.33 + (row % 2) * 0.09, z = -2.3 + Math.floor(col / 3) * 0.33, yEnd = 0.14 + row * 0.27;
    const q = clamp01((t - at) / 0.42); const fall = q < 1 ? yEnd + (1 - q * q) * 4 : yEnd + Math.abs(Math.sin((t - at - 0.42) * 14)) * 0.08 * Math.exp(-(t - at - 0.42) * 7);
    return t >= at ? <Thing key={k} g={g["cardboard-box.glb"]} pos={[x, fall, z]} h={0.27} ry={(k * 0.7) % 0.5 - 0.25} /> : null;
  });
  const bowl = React.useMemo(() => { const o = SkeletonUtils.clone(g["bowl-of-soup.glb"].scene); const sz = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); const w = new THREE.Group(); o.scale.setScalar(0.24 / Math.max(sz.x, sz.z)); w.add(o); o.traverse((q) => { if ((q as THREE.Mesh).isMesh) (q as THREE.Mesh).castShadow = true; }); return w; }, [g]);
  const luHead = new THREE.Vector3(luAt(t).x, 1.0, luAt(t).z), jaliHead = new THREE.Vector3(jaliAt(t).x, 1.05, jaliAt(t).z);
  const talkNar = t < o3 || t >= o4 ? (MOUTH.mouth[DEMO3D_FROM + f] ?? 0) / 3 : 0;
  const talkJ = t >= o3 && t < o4 ? (MOUTH.mouthJ[DEMO3D_FROM + f] ?? 0) / 3 : 0;
  // kamera
  const shots: Shot[] = [
    { t: 0, p: [0.6, 1.6, 7.0], p2: [0.4, 1.25, 4.8], look: [0.3, 0.75, -1.3], fov: 34 },
    { t: 3.55, p: [2.2, 1.08, 1.5], p2: [2.0, 1.05, 1.15], look: [1.2, 0.95, -0.9], fov: 30 },
    { t: 5.7, p: [4.4, 0.4, 1.2], p2: [5.2, 1.3, 3.2], look: [2.7, 0.8, -1.9], fov: 36 },
    { t: o3, p: [-1.8, 1.2, 4.6], p2: [-1.1, 1.1, 3.7], look: [-1.0, 0.6, -0.4], fov: 34 },
    { t: o3 + 1.62, p: [-1.35, 1.6, 1.9], p2: [-1.2, 1.55, 1.65], look: [1.2, 0.85, -0.9], fov: 30 },
    { t: o3 + 4.62, p: [0.45, 1.05, 0.55], p2: [0.55, 1.04, 0.38], look: [1.2, 1.0, -0.9], fov: 30 },
    { t: o3 + 7.38, p: [2.1, 1.0, 1.7], p2: [1.8, 0.95, 1.35], look: [0.5, 0.65, -0.45], fov: 32 },
    { t: o3 + 9.18, p: [1.5, 1.0, 1.3], p2: [1.3, 1.0, 1.1], look: [0.5, 0.95, -0.5], fov: 34, shake: 0.012 },
    { t: o4, p: [-1.2, 1.0, 2.6], p2: [-1.4, 0.95, 2.2], look: [-2.2, 0.78, 0.55], fov: 34 },
    { t: o4 + 2.6, p: [-1.0, 1.05, 1.7], p2: [-0.8, 1.0, 1.4], look: [0.35, 0.65, -0.25], fov: 32 },
  ];
  return (
    <>
      <Cam t={t} shots={shots} end={o4 + 7} />
      <color attach="background" args={["#d9c9a8"]} />
      <fog attach="fog" args={["#e8d5b0", 9, 24]} />
      <hemisphereLight args={["#fff1d6", "#7a6247", 0.9]} />
      <directionalLight position={[5, 8, 4]} intensity={2.6} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
      <directionalLight position={[-4, 3, 5]} intensity={0.5} color="#c9dcff" />
      {/* latar lukisan jauh + tanah */}
      <mesh position={[0, 3.2, -11]}><planeGeometry args={[26, 14.6]} /><meshBasicMaterial map={L.t["seblak/aset/bg-gang.jpg"]} toneMapped={false} color="#d8d0c4" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#a48b6c" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.8]} receiveShadow><planeGeometry args={[24, 2.2]} /><meshStandardMaterial color="#8c7a64" roughness={1} /></mesh>
      {/* set warung */}
      <Thing g={g["red-market-stall.glb"]} pos={[0, 0, -1.45]} h={1.6} />
      <mesh position={[0, 1.76, -1.08]}><planeGeometry args={[1.6, 0.46]} /><meshStandardMaterial map={flip < 0.5 ? signA : signB} roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <group position={[0, 2.15, -1.02]} rotation={[Math.PI * flip, 0, 0]} />
      <Thing g={g["cooking-pot.glb"]} pos={[-0.4, 0.72, -1.2]} h={0.28} />
      <Thing g={g["crate-of-buns.glb"]} pos={[0.45, 0.72, -1.2]} h={0.22} />
      <Thing g={g["wooden-crate.glb"]} pos={[-2.25, 0, 0.55]} h={0.55} ry={0.3} />
      <Thing g={g["bar-stool.glb"]} pos={[-1.3, 0, 0.5]} h={0.55} />
      <Thing g={g["bar-stool.glb"]} pos={[1.9, 0, 0.5]} h={0.55} />
      <Thing g={g["potted-plant.glb"]} pos={[-3.2, 0, -2.6]} h={0.9} />
      <Thing g={g["leafy-plant.glb"]} pos={[3.6, 0, -2.4]} h={1.0} />
      <Thing g={g["old-street-lamp.glb"]} pos={[-3.9, 0, -1.2]} h={3.0} />
      {[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => <Thing key={x} g={g["wooden-fence.glb"]} pos={[x, 0, -4.4]} w={2.4} />)}
      <Thing g={g["round-tree.glb"]} pos={[-5.5, 0, -6]} h={4} />
      <Thing g={g["palm-tree.glb"]} pos={[6, 0, -6.5]} h={5} />
      {boxes}
      {/* tokoh */}
      <Person vrm={V["jali.vrm"]} t={t} h={1.12} moves={jali} emos={jaliE} path={jaliP} peci talk={talkJ} seed={1} look={t >= o3 + 1.6 ? luHead : "cam"} hold={[{ obj: bowl, from: o3 + 1.5, to: o3 + 4.6, s: 1, off: [0.02, -0.06, 0.05] }]} />
      <Person vrm={V["lu.vrm"]} t={t} h={1.08} moves={lu} emos={luE} path={luP} seed={2} look={t >= o3 + 1.5 ? jaliHead : "cam"} />
      <Tahu3D glasses={g["sunglasses.glb"]} pos={[-2.25, 0.55, 0.55]} ry={0.35} t={t} mouth={talkNar} s={0.55} hop={t > o4 + 1.9 && t < o4 + 2.4 ? Math.sin(((t - o4 - 1.9) / 0.5) * Math.PI) * 0.3 : 0} />
    </>
  );
};

export const Demo3D: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const L = useAssets(GLB, TEX);
  const V = useVrms(["jali.vrm", "lu.vrm"]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {L && V ? (
        <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 34, near: 0.05, far: 80, position: [0, 1.5, 6] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
          <World t={t} f={f} L={L} V={V} />
        </ThreeCanvas>
      ) : null}
      {/* overlay teks: seperlunya, nggak nutupin adegan */}
      <Badge kind="khayalan" at={4} />
      {t >= o3 + 7.4 && t < o4 ? <Kartu at={Math.round((o3 + 7.4) * 30)} x={1240} y={120} w={620} head="KONTRAK 100 HARI" text="Cuma seblak = Rp50.000/hari" e="📝" size={44} /> : null}
      {t >= o4 && t < o4 + 2.7 ? <Count at={Math.round(o4 * 30) + 4} to={5000000} dur={30} prefix="Rp" x={1250} y={150} size={120} label="50 rebu × 100 hari" /> : null}
      {[S2, S3, S4].map((s) => (
        <Sequence key={s.id} from={Math.round(s.start * 30) - DEMO3D_FROM} durationInFrames={Math.round(s.dur * 30)}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.9)", transformOrigin: "50% 100%" }}><Captions seg={s} /></div>
        </Sequence>
      ))}
      <Vignette strength={0.28} />
      <Grain />
      <Audio src={staticFile("seblak/mix.wav")} trimBefore={DEMO3D_FROM} />
    </AbsoluteFill>
  );
};
