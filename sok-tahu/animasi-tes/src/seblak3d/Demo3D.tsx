/** CONTOH 3D: adegan warung Bang Jali (s02–s04 video seblak), suara asli. */
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { Badge, Kartu, Count } from "../btsindo/kitb";
import TL from "../seblak/timeline.json";
import { useAssets, Actor, Thing, Cam, Tahu3D, useLabel, ease, clamp01, type Shot, type Anim, type Key } from "./engine";

const SEGS = (TL.segments as unknown as (Seg & { id: string; start: number; dur: number })[]);
const S2 = SEGS.find((s) => s.id === "s02")!, S3 = SEGS.find((s) => s.id === "s03")!, S4 = SEGS.find((s) => s.id === "s04")!;
const T0 = S2.start;
export const DEMO3D_FROM = Math.round(T0 * 30);
export const DEMO3D_FRAMES = Math.round((S4.start + S4.dur) * 30) - DEMO3D_FROM;
const o3 = S3.start - T0, o4 = S4.start - T0;
const MOUTH = (TL as unknown as { mouth: number[]; mouthJ: number[] });

const GLB = ["man-with-dark-hair.glb", "man-with-a-beard.glb", "sunglasses.glb", "red-market-stall.glb", "bowl-of-soup.glb", "cardboard-box.glb", "wooden-crate.glb", "potted-plant.glb", "leafy-plant.glb", "old-street-lamp.glb", "wooden-fence.glb", "bar-stool.glb", "kick-scooter.glb", "round-tree.glb", "palm-tree.glb", "cooking-pot.glb", "crate-of-buns.glb"];
const TEX = ["seblak/aset/bg-gang.jpg"];

const World: React.FC<{ t: number; f: number; L: NonNullable<ReturnType<typeof useAssets>> }> = ({ t, f, L }) => {
  const g = L.g;
  const signA = useLabel(["GORENGAN"], { fg: "#B45309" });
  const signB = useLabel(["SEBLAK", "BANG JALI"], { fg: "#C1121F" });
  const flip = ease(clamp01((t - 2.9) / 0.5));
  // jadwal Bang Jali
  const jali: Anim[] = [
    { t: 0, clip: "idle" }, { t: 1.7, clip: "interact-right", loop: false }, { t: 2.9, clip: "idle" },
    { t: 4.6, clip: "emote-no", loop: false }, { t: 5.7, clip: "idle" },
    { t: o3 + 0.2, clip: "interact-left", loop: false }, { t: o3 + 1.5, clip: "holding-right" }, { t: o3 + 4.6, clip: "emote-no", loop: false },
    { t: o3 + 6.2, clip: "idle" }, { t: o3 + 7.4, clip: "emote-yes", loop: false }, { t: o3 + 9.1, clip: "jump", loop: false }, { t: o3 + 10.2, clip: "idle" },
    { t: o4, clip: "walk" }, { t: o4 + 2.5, clip: "idle" }, { t: o4 + 2.85, clip: "interact-right", loop: false }, { t: o4 + 4.2, clip: "idle" },
  ];
  const J0 = { x: 1.2, z: -0.9 };
  const jaliP: Key[] = [
    { t: 0, ...J0, ry: -0.35 }, { t: o3 + 1.0, ...J0, ry: -0.35 }, { t: o3 + 1.6, ...J0, ry: -0.95 }, { t: o4, ...J0, ry: -0.95 }, { t: o4 + 0.3, ...J0, ry: -2.3 },
    { t: o4 + 2.3, x: 0.55, z: -0.25, ry: -2.3 }, { t: o4 + 2.6, x: 0.55, z: -0.25, ry: -Math.PI / 2 }, { t: 99, x: 0.55, z: -0.25, ry: -Math.PI / 2 },
  ];
  // jadwal "lu"
  const lu: Anim[] = [
    { t: 0, clip: "idle" }, { t: o3, clip: "walk" }, { t: o3 + 1.6, clip: "idle" }, { t: o3 + 3.7, clip: "emote-yes", loop: false }, { t: o3 + 5.0, clip: "idle" },
    { t: o3 + 8.3, clip: "emote-yes", loop: false }, { t: o3 + 9.5, clip: "idle" },
    { t: o4 + 1.9, clip: "jump", loop: false }, { t: o4 + 2.7, clip: "interact-right", loop: false }, { t: o4 + 4.2, clip: "idle" },
  ];
  const luP: Key[] = [
    { t: 0, x: -9, z: 0.3, ry: Math.PI / 2 }, { t: o3, x: -4.6, z: 0.3, ry: Math.PI / 2 }, { t: o3 + 1.6, x: -0.15, z: -0.05, ry: Math.PI / 2 },
    { t: o3 + 1.9, x: -0.15, z: -0.05, ry: 2.18 }, { t: o4 + 1.5, x: -0.15, z: -0.05, ry: 2.18 }, { t: o4 + 2.3, x: -0.15, z: -0.2, ry: Math.PI / 2 }, { t: 99, x: -0.15, z: -0.2, ry: Math.PI / 2 },
  ];
  // kerupuk salah order: dus jatuh numpuk
  const tK = 5.75;
  const boxes = Array.from({ length: 34 }, (_, k) => {
    const col = k % 6, row = Math.floor(k / 6); const at = tK + k * 0.055;
    const x = 2.25 + (col % 3) * 0.46 + (row % 2) * 0.12, z = -2.3 + Math.floor(col / 3) * 0.46, yEnd = 0.2 + row * 0.38;
    const q = clamp01((t - at) / 0.42); const fall = q < 1 ? yEnd + (1 - q * q) * 4 : yEnd + Math.abs(Math.sin((t - at - 0.42) * 14)) * 0.08 * Math.exp(-(t - at - 0.42) * 7);
    return t >= at ? <Thing key={k} g={g["cardboard-box.glb"]} pos={[x, fall, z]} h={0.38} ry={(k * 0.7) % 0.5 - 0.25} /> : null;
  });
  const talkNar = t < o3 || t >= o4 ? (MOUTH.mouth[DEMO3D_FROM + f] ?? 0) / 3 : 0;
  const talkJ = t >= o3 && t < o4 ? (MOUTH.mouthJ[DEMO3D_FROM + f] ?? 0) / 3 : 0;
  // kamera
  const shots: Shot[] = [
    { t: 0, p: [0.6, 1.6, 7.0], p2: [0.4, 1.25, 4.8], look: [0.3, 0.75, -1.3], fov: 34 },
    { t: 3.55, p: [2.35, 1.0, 1.7], p2: [2.15, 0.95, 1.35], look: [1.2, 0.78, -0.9], fov: 30 },
    { t: 5.7, p: [4.4, 0.4, 1.2], p2: [5.2, 1.3, 3.2], look: [2.7, 0.8, -1.9], fov: 36 },
    { t: o3, p: [-1.8, 1.2, 4.6], p2: [-1.1, 1.1, 3.7], look: [-1.0, 0.6, -0.4], fov: 34 },
    { t: o3 + 1.62, p: [-1.35, 1.6, 1.9], p2: [-1.2, 1.55, 1.65], look: [1.2, 0.85, -0.9], fov: 30 },
    { t: o3 + 4.62, p: [0.3, 1.02, 0.75], p2: [0.4, 1.0, 0.55], look: [1.2, 0.8, -0.9], fov: 34 },
    { t: o3 + 7.38, p: [2.1, 1.0, 1.7], p2: [1.8, 0.95, 1.35], look: [0.5, 0.65, -0.45], fov: 32 },
    { t: o3 + 9.18, p: [0.5, 0.3, 2.9], p2: [0.5, 0.28, 2.5], look: [0.5, 0.95, -1.0], fov: 42, shake: 0.02 },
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
      <Actor g={g["man-with-a-beard.glb"]} t={t} h={1.12} sched={jali} path={jaliP} peci talk={talkJ} hold={[{ obj: g["bowl-of-soup.glb"], from: o3 + 1.5, to: o3 + 4.6, s: 0.55, off: [0, -0.5, 0.18] }]} />
      <Actor g={g["man-with-dark-hair.glb"]} t={t} h={1.05} sched={lu} path={luP} />
      <Tahu3D glasses={g["sunglasses.glb"]} pos={[-2.25, 0.55, 0.55]} ry={0.35} t={t} mouth={talkNar} s={0.55} hop={t > o4 + 1.9 && t < o4 + 2.4 ? Math.sin(((t - o4 - 1.9) / 0.5) * Math.PI) * 0.3 : 0} />
    </>
  );
};

export const Demo3D: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const L = useAssets(GLB, TEX);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {L ? (
        <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 34, near: 0.05, far: 80, position: [0, 1.5, 6] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
          <World t={t} f={f} L={L} />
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
