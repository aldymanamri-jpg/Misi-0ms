/* Tes gaya 3D: maskot Tahu Goreng 3D (desain sendiri) di jalan kampung 3D (aset Kenney, MIT). */
import React, { useMemo, useState, useEffect } from "react";
import { AbsoluteFill, interpolate, staticFile, delayRender, continueRender, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useCurrentFrame } from "../ep04/frame";
import { clamp } from "../ep04/lib";
import { VCaptions } from "../ep04/shorts/VKit";
import { makeData, Vis } from "../s25/Kit";
import raw from "../mesin/tes3d/data.json";

const { K, D, talk, a, W } = makeData(raw);
export const TAHU3D_FRAMES = K.frames;

/* ---------- GLB loader (sekali per file, nunggu sampai siap) ---------- */
const cache = new Map<string, Promise<THREE.Group>>();
const loadGlb = (p: string) => {
  if (!cache.has(p)) cache.set(p, new Promise((res, rej) => new GLTFLoader().load(staticFile(p), (g) => res(g.scene), undefined, rej)));
  return cache.get(p)!;
};
const Model: React.FC<{ p: string; pos: [number, number, number]; rot?: number; s?: number }> = ({ p, pos, rot = 0, s = 1 }) => {
  const [obj, setObj] = useState<THREE.Object3D | null>(null);
  const [h] = useState(() => delayRender(`glb ${p}`));
  useEffect(() => {
    loadGlb(p).then((g) => {
      const c = g.clone(true);
      c.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      setObj(c);
      continueRender(h);
    });
  }, [p, h]);
  return obj ? <primitive object={obj} position={pos} rotation={[0, rot, 0]} scale={s} /> : null;
};

/* ---------- tekstur kulit tahu goreng (prosedural) ---------- */
const useTofuTex = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(256, 200, 40, 256, 256, 360);
    gr.addColorStop(0, "#F2B653"); gr.addColorStop(0.6, "#D98B2B"); gr.addColorStop(1, "#A9611A");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 2 + rnd() * 9;
      g.fillStyle = rnd() < 0.5 ? `rgba(120,60,10,${0.15 + rnd() * 0.3})` : `rgba(255,220,140,${0.12 + rnd() * 0.25})`;
      g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd()), rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

/* ---------- maskot Tahu Goreng 3D ---------- */
const MS: Record<Vis, [number, number]> = { A: [0.1, 0.08], E: [0.12, 0.05], I: [0.13, 0.035], O: [0.075, 0.075], U: [0.05, 0.05], M: [0, 0] };
const Tahu: React.FC<{ f: number; spin: number; wave: number; hop: number }> = ({ f, spin, wave, hop }) => {
  const tex = useTofuTex();
  const body = useMemo(() => new RoundedBoxGeometry(0.8, 0.8, 0.8, 6, 0.16), []);
  const t = talk(f, "tahu");
  const [mw, mh] = MS[t.vis];
  const open = t.mouth > 0 && t.vis !== "M" ? Math.min(1, t.mouth / 2.2) : 0;
  const breathe = 1 + Math.sin(f / 12) * 0.02;
  const bob = Math.abs(Math.sin(f / 9)) * 0.03 * (open > 0 ? 1 : 0.3);
  const walkSw = Math.sin(f / 5) * 0.25 * hop;
  const crust = <meshStandardMaterial map={tex} roughness={0.62} bumpMap={tex} bumpScale={4} />;
  const ink = <meshStandardMaterial color="#1A120C" roughness={0.3} metalness={0.2} />;
  return (
    <group position={[0, 0.02 + bob + Math.abs(Math.sin(f / 6)) * 0.12 * hop, 1.7]} rotation={[0, spin + Math.sin(f / 40) * 0.08, 0]}>
      {/* kaki */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.17, 0.18, 0]} rotation={[sd * walkSw, 0, 0]}>
          <mesh castShadow position={[0, -0.06, 0]}><capsuleGeometry args={[0.055, 0.14, 6, 12]} />{crust}</mesh>
          <mesh castShadow position={[0, -0.16, 0.05]}><boxGeometry args={[0.15, 0.06, 0.2]} /><meshStandardMaterial color="#E11D48" roughness={0.5} /></mesh>
        </group>
      ))}
      {/* badan */}
      <group position={[0, 0.62, 0]} scale={[1 / breathe, breathe, 1 / breathe]}>
        <mesh castShadow receiveShadow geometry={body}>{crust}</mesh>
        {/* kacamata hitam */}
        <group position={[0, 0.1, 0.405]}>
          {[-1, 1].map((sd) => (
            <mesh key={sd} castShadow position={[sd * 0.15, 0, 0]}><boxGeometry args={[0.24, 0.13, 0.04]} />{ink}</mesh>
          ))}
          <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.08, 0.03, 0.03]} />{ink}</mesh>
          {[-1, 1].map((sd) => <mesh key={`h${sd}`} position={[sd * 0.11, 0.035, 0.022]}><planeGeometry args={[0.07, 0.025]} /><meshBasicMaterial color="#9CA3AF" transparent opacity={0.8} /></mesh>)}
          <mesh position={[0.15, 0.12, 0]} rotation={[0, 0, -0.18 + Math.sin(f / 30) * 0.05]}><boxGeometry args={[0.17, 0.035, 0.03]} />{ink}</mesh>
          <mesh position={[-0.15, 0.12, 0]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.17, 0.035, 0.03]} />{ink}</mesh>
        </group>
        {/* mulut */}
        <group position={[0.03, -0.14, 0.405]}>
          {open > 0 ? (
            <>
              <mesh scale={[mw * 1.6, mh * 1.6 * (0.4 + open * 0.6), 1]}><circleGeometry args={[1, 32]} /><meshStandardMaterial color="#6B1626" roughness={0.6} /></mesh>
              <mesh position={[0, -mh * 0.5 * open, 0.002]} scale={[mw * 0.9, mh * 0.5 * open, 1]}><circleGeometry args={[1, 24]} /><meshStandardMaterial color="#F27A8E" /></mesh>
            </>
          ) : (
            <mesh rotation={[0, 0, Math.PI + 0.25]}><torusGeometry args={[0.09, 0.016, 8, 24, Math.PI * 0.8]} />{ink}</mesh>
          )}
        </group>
        {/* tangan */}
        {[-1, 1].map((sd) => {
          const up = sd === 1 ? wave : 0;
          const w = sd === 1 ? Math.sin(f / 3) * 0.35 * wave : Math.sin(f / 15) * 0.08;
          return (
            <group key={sd} position={[sd * 0.42, 0.0, 0]} rotation={[0, 0, sd * (0.5 + up * 2.0) + w]}>
              <mesh castShadow position={[sd * 0.0, -0.13, 0]}><capsuleGeometry args={[0.045, 0.2, 6, 12]} />{crust}</mesh>
              <mesh castShadow position={[0, -0.28, 0]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#F8FAFC" roughness={0.5} /></mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/* ---------- jalan kampung 3D ---------- */
const S = 2;
const Street: React.FC<{ f: number }> = ({ f }) => {
  const xs = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
  const blds = ["building-small-a", "building-small-b", "building-small-c", "building-small-d", "building-garage"];
  const moto = interpolate(f, [20, 140], [-14, 14], clamp);
  const truck = interpolate(f, [120, 300], [16, -16], clamp);
  return (
    <group>
      {xs.map((i) => <Model key={`r${i}`} p={i === 0 ? "3d/city/road-intersection.glb" : i % 2 ? "3d/city/road-straight-lightposts.glb" : "3d/city/road-straight.glb"} pos={[i * S, 0, 0]} rot={Math.PI / 2} s={S} />)}
      {xs.map((i) => <Model key={`p${i}`} p="3d/city/pavement.glb" pos={[i * S, 0, S]} s={S} />)}
      {xs.map((i) => <Model key={`g${i}`} p={Math.abs(i) > 2 && i % 2 === 0 ? "3d/city/grass-trees-tall.glb" : "3d/city/grass.glb"} pos={[i * S, 0, 2 * S]} s={S} />)}
      {xs.map((i) => <Model key={`b${i}`} p={`3d/city/${blds[(i + 5) % blds.length]}.glb`} pos={[i * S, 0, -S]} s={S} />)}
      {xs.map((i) => <Model key={`t${i}`} p={i % 2 ? "3d/city/grass-trees-tall.glb" : "3d/city/grass-trees.glb"} pos={[i * S, 0, -2 * S]} s={S} />)}
      <Model p="3d/racing/vehicle-motorcycle.glb" pos={[moto, 0.02, 0.45]} rot={Math.PI / 2} s={1.3} />
      <Model p="3d/racing/vehicle-truck-yellow.glb" pos={[truck, 0.02, -0.45]} rot={-Math.PI / 2} s={1.3} />
    </group>
  );
};

/* ---------- kamera ---------- */
const Rig: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useThree((s) => s.camera);
  const tMuter = a("l02");
  const keys: [number, [number, number, number], [number, number, number]][] = [
    [0, [7, 4.2, 10], [0, 0.6, 1.7]],
    [45, [2.6, 1.5, 6.2], [0, 0.7, 1.7]],
    [tMuter - 6, [1.5, 1.05, 4.9], [0, 0.75, 1.7]],
    [tMuter + 30, [-1.2, 0.6, 4.6], [0, 0.85, 1.7]],
    [K.frames, [-0.2, 0.95, 4.4], [0, 0.85, 1.7]],
  ];
  let i = 0;
  while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
  const [f0, p0, l0] = keys[i], [f1, p1, l1] = keys[i + 1];
  const k = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (f - f0) / Math.max(1, f1 - f0))));
  const L = (u: number[], v: number[]) => u.map((x, j) => x + (v[j] - x) * k) as [number, number, number];
  const p = L(p0, p1), l = L(l0, l1);
  cam.position.set(p[0] + Math.sin(f / 50) * 0.05, p[1] + Math.sin(f / 37) * 0.03, p[2]);
  cam.lookAt(l[0], l[1], l[2]);
  return null;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const tm = W("muter!");
  const spin = interpolate(f, [tm - 4, tm + 22], [0, Math.PI * 2], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const wave = interpolate(f, [a("l01") + 2, a("l01") + 10, a("l01") + 50, a("l01") + 60], [0, 1, 1, 0], clamp);
  return (
    <>
      <color attach="background" args={["#9AD7F5"]} />
      <fog attach="fog" args={["#CBE9F7", 12, 34]} />
      <hemisphereLight args={["#FFF6E5", "#6B8E5A", 1.1]} />
      <directionalLight position={[6, 9, 6]} intensity={2.6} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
      <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#A5D8FF" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#7CB36A" /></mesh>
      <Street f={f} />
      <Tahu f={f} spin={spin} wave={wave} hop={0} />
      <Rig />
    </>
  );
};

export const Tahu3D: React.FC = () => (
  <AbsoluteFill style={{ background: "#9AD7F5" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 38, near: 0.1, far: 80 }} gl={{ antialias: true }}>
      <Scene />
    </ThreeCanvas>
    <VCaptions d={D} y={1560} />
    <Audio src={staticFile("mesin/tes3d/short.wav")} />
  </AbsoluteFill>
);
