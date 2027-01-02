/** Mesin adegan 3D buat Sok Tahu: tokoh GLB (Kenney Mini Characters, CC0) dengan jadwal animasi + jalur jalan,
 *  kamera 3D per shot, properti, dan maskot tahu 3D. Semua deterministik per frame (aman buat render Remotion). */
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Lib = Record<string, GLTF>;
const K_H = 1; // tinggi render asli Kenney vs bbox
const PECI_Y = 0.86;
const cache = new Map<string, Promise<GLTF>>();
const load = (n: string) => {
  if (!cache.has(n)) cache.set(n, new GLTFLoader().loadAsync(staticFile("seblak3d/" + n)));
  return cache.get(n)!;
};
const texCache = new Map<string, Promise<THREE.Texture>>();
export const loadTex = (p: string) => {
  if (!texCache.has(p)) texCache.set(p, new THREE.TextureLoader().loadAsync(staticFile(p)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t; }));
  return texCache.get(p)!;
};
export function useAssets(glbs: string[], texs: string[] = []) {
  const [lib, setLib] = useState<{ g: Lib; t: Record<string, THREE.Texture> } | null>(null);
  const [h] = useState(() => delayRender("aset 3D"));
  useEffect(() => {
    Promise.all([Promise.all(glbs.map(load)), Promise.all(texs.map(loadTex))]).then(([gs, ts]) => {
      setLib({ g: Object.fromEntries(glbs.map((n, i) => [n, gs[i]])), t: Object.fromEntries(texs.map((n, i) => [n, ts[i]])) });
      continueRender(h);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return lib;
}

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

/* ---------------- tokoh ---------------- */
export type Anim = { t: number; clip: string; loop?: boolean; speed?: number };
export type Key = { t: number; x: number; z: number; ry?: number };
export const Actor: React.FC<{
  g: GLTF; t: number; h?: number; sched: Anim[]; path: Key[]; peci?: boolean; hold?: { obj: GLTF; from: number; to: number; s?: number; off?: V3; rot?: V3 }[]; talk?: number; y?: number;
}> = ({ g, t, h = 1.0, sched, path, peci, hold = [], talk = 0, y = 0 }) => {
  const rig = useMemo(() => {
    const root = SkeletonUtils.clone(g.scene) as THREE.Object3D;
    root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(root);
    const acts: Record<string, THREE.AnimationAction> = {};
    for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
    (acts.idle ?? acts.static)?.play(); mixer.update(0);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root, true); const sz = box.getSize(new THREE.Vector3());
    const HS = root.getObjectByName("head")!.getWorldScale(new THREE.Vector3()).x || 1;
    const head = root.getObjectByName("head")!; const armR = root.getObjectByName("arm-right")!;
    if (peci && head) {
      const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.28, 28), new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.6 }));
      pc.scale.setScalar(1 / HS); pc.position.set(0, PECI_Y / HS, 0); pc.castShadow = true; head.add(pc);
    }
    const holds = hold.map((hd) => {
      const AS = armR.getWorldScale(new THREE.Vector3()).x || 1;
      const o = SkeletonUtils.clone(hd.obj.scene); const s = hd.s ?? 0.5; o.scale.setScalar(s / AS);
      const off = hd.off ?? [0, -0.5, 0.15]; o.position.set(off[0] / AS, off[1] / AS, off[2] / AS); const r = hd.rot ?? [0, 0, 0]; o.rotation.set(r[0], r[1], r[2]);
      o.traverse((q) => { if ((q as THREE.Mesh).isMesh) (q as THREE.Mesh).castShadow = true; });
      armR.add(o); return o;
    });
    return { root, mixer, acts, scale: h / (sz.y * K_H), head, holds };
  }, [g]); // eslint-disable-line react-hooks/exhaustive-deps

  // animasi: klip aktif + crossfade 0.22s dari klip sebelumnya
  let i = 0; for (let k = 0; k < sched.length; k++) if (t >= sched[k].t) i = k;
  const cur = sched[i], prev = i > 0 ? sched[i - 1] : null;
  const tt = (a: Anim, at: number) => { const d = rig.acts[a.clip]?.getClip().duration ?? 1; const x = (at - a.t) * (a.speed ?? 1); return a.loop === false ? Math.min(Math.max(0, x), d - 0.001) : ((x % d) + d) % d; };
  rig.mixer.stopAllAction();
  const w = clamp01((t - cur.t) / 0.22);
  const ac = rig.acts[cur.clip]; if (ac) { ac.reset().play(); ac.time = tt(cur, t); ac.setEffectiveWeight(prev ? w : 1); }
  if (prev && w < 1) { const ap = rig.acts[prev.clip]; if (ap) { ap.reset().play(); ap.time = tt(prev, t); ap.setEffectiveWeight(1 - w); } }
  rig.mixer.update(0);
  rig.holds.forEach((o, k) => { o.visible = t >= hold[k].from && t < hold[k].to; });
  if (talk && rig.head) rig.head.rotation.x += Math.sin(t * 18) * 0.05 * talk;

  // posisi di jalur
  let j = 0; for (let k = 0; k < path.length; k++) if (t >= path[k].t) j = k;
  const a = path[j], b = path[Math.min(j + 1, path.length - 1)];
  const p = b === a ? 0 : clamp01((t - a.t) / Math.max(0.001, b.t - a.t));
  const x = a.x + (b.x - a.x) * p, z = a.z + (b.z - a.z) * p;
  const ry = a.ry !== undefined && b.ry !== undefined ? a.ry + (b.ry - a.ry) * ease(p) : a.ry ?? 0;
  return <primitive object={rig.root} position={[x, y, z]} rotation={[0, ry, 0]} scale={rig.scale} />;
};

/* ---------------- properti statis ---------------- */
export const Thing: React.FC<{ g: GLTF; pos: V3; h?: number; w?: number; ry?: number; shadow?: boolean; visible?: boolean; rot?: V3 }> = ({ g, pos, h, w, ry = 0, shadow = true, visible = true, rot }) => {
  const o = useMemo(() => {
    const c = SkeletonUtils.clone(g.scene);
    c.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = shadow; m.receiveShadow = true; } });
    const sz = new THREE.Box3().setFromObject(c).getSize(new THREE.Vector3());
    const s = h ? h / sz.y : w ? w / Math.max(sz.x, sz.z) : 1;
    return { c, s };
  }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  return <primitive object={o.c} position={pos} rotation={rot ?? [0, ry, 0]} scale={o.s} visible={visible} />;
};

/* ---------------- kamera ---------------- */
export type Shot = { t: number; p: V3; p2?: V3; look: V3; look2?: V3; fov?: number; fov2?: number; shake?: number };
export const Cam: React.FC<{ t: number; shots: Shot[]; end: number }> = ({ t, shots, end }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  let i = 0; for (let k = 0; k < shots.length; k++) if (t >= shots[k].t) i = k;
  const s = shots[i]; const t1 = i + 1 < shots.length ? shots[i + 1].t : end;
  const q = ease(clamp01((t - s.t) / Math.max(0.01, t1 - s.t)));
  const p = lerp3(s.p, s.p2 ?? s.p, q), l = lerp3(s.look, s.look2 ?? s.look, q);
  const hand = 0.012 + (s.shake ?? 0);
  useLayoutEffect(() => {
    cam.position.set(p[0] + Math.sin(t * 1.7) * hand, p[1] + Math.cos(t * 1.3) * hand, p[2]);
    cam.fov = (s.fov ?? 35) + ((s.fov2 ?? s.fov ?? 35) - (s.fov ?? 35)) * q; cam.updateProjectionMatrix();
    cam.lookAt(l[0], l[1], l[2]);
  });
  return null;
};

/* ---------------- maskot tahu 3D (desain sendiri) ---------------- */
export const Tahu3D: React.FC<{ glasses: GLTF; pos: V3; ry?: number; t: number; mouth: number; s?: number; hop?: number }> = ({ glasses, pos, ry = 0, t, mouth, s = 1, hop = 0 }) => {
  const parts = useMemo(() => {
    const body = new RoundedBoxGeometry(1, 0.9, 0.8, 5, 0.18);
    const mat = new THREE.MeshPhysicalMaterial({ color: "#E9A93A", roughness: 0.75, sheen: 0.6, sheenColor: new THREE.Color("#FFD27A"), clearcoat: 0.15 });
    const pore = new THREE.MeshStandardMaterial({ color: "#A86418", roughness: 0.9 });
    const gl = SkeletonUtils.clone(glasses.scene);
    const gsz = new THREE.Box3().setFromObject(gl).getSize(new THREE.Vector3()); gl.scale.setScalar(0.95 / gsz.x);
    return { body, mat, pore, gl };
  }, [glasses]);
  const bounce = Math.abs(Math.sin(t * 2.2)) * 0.04 + hop;
  const sq = 1 - mouth * 0.05;
  return (
    <group position={[pos[0], pos[1] + bounce, pos[2]]} rotation={[0, ry, 0]} scale={s}>
      <group scale={[1 + mouth * 0.03, sq, 1]} position={[0, 0.45, 0]}>
        <mesh geometry={parts.body} material={parts.mat} castShadow receiveShadow />
        {Array.from({ length: 16 }, (_, k) => {
          const a = k * 2.399, r = 0.15 + (k % 4) * 0.08;
          return <mesh key={k} position={[Math.cos(a) * r * 1.3, -0.1 + Math.sin(a) * r * 0.9, 0.401]} material={parts.pore}><circleGeometry args={[0.018 + (k % 3) * 0.008, 10]} /></mesh>;
        })}
        <primitive object={parts.gl} position={[0, 0.14, 0.42]} />
        {/* mulut */}
        <mesh position={[0, -0.16, 0.405]} scale={[1, 0.25 + mouth * 1.4, 1]}><circleGeometry args={[0.09, 20]} /><meshStandardMaterial color="#5B1D12" /></mesh>
        {/* tangan kecil */}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.56, -0.08, 0.05]} rotation={[0, 0, sd * (0.5 + Math.sin(t * 3 + sd) * 0.25 + mouth * 0.4)]} castShadow><capsuleGeometry args={[0.06, 0.22, 4, 8]} /><meshStandardMaterial color="#E9A93A" roughness={0.8} /></mesh>)}
        {[-1, 1].map((sd) => <mesh key={"k" + sd} position={[sd * 0.22, -0.58, 0]} castShadow><capsuleGeometry args={[0.07, 0.16, 4, 8]} /><meshStandardMaterial color="#E9A93A" roughness={0.8} /></mesh>)}
      </group>
    </group>
  );
};

/* papan/tulisan 3D dari canvas */
export function useLabel(lines: string[], opts: { w?: number; h?: number; bg?: string; fg?: string; font?: string } = {}) {
  return useMemo(() => {
    const W = opts.w ?? 1024, H = opts.h ?? 320; const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d")!; x.fillStyle = opts.bg ?? "#FFF7E6"; x.fillRect(0, 0, W, H);
    x.fillStyle = opts.fg ?? "#C1121F"; x.textAlign = "center"; x.textBaseline = "middle";
    const fs = Math.floor((H * 0.8) / lines.length); x.font = `900 ${fs}px ${opts.font ?? "Bangers, Impact, sans-serif"}`;
    lines.forEach((l, i) => x.fillText(l, W / 2, (H / (lines.length + 1)) * (i + 1)));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
  }, [lines.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
}
