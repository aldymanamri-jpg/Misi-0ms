/** Tokoh manusia detail (VRM dari VRM Avatar Maker, aset MakeHuman CC0): badan digerakkan prosedural
 *  per frame (deterministik), wajah pakai ekspresi VRM: mulut (aa/ih/ou/ee/oh) ikut suara, kedip,
 *  emosi (alis + mata + mulut), dan mata melirik ke target. */
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, type VRM, VRMHumanBoneName } from "@pixiv/three-vrm";
import { clamp01, ease, type Key } from "./engine";

const vcache = new Map<string, Promise<VRM>>();
const loadVrm = (n: string) => {
  if (!vcache.has(n)) {
    const l = new GLTFLoader(); l.register((p) => new VRMLoaderPlugin(p));
    vcache.set(n, l.loadAsync(staticFile("seblak3d/" + n)).then((g: GLTF) => {
      const v = g.userData.vrm as VRM;
      v.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
      return v;
    }));
  }
  return vcache.get(n)!;
};
export function useVrms(names: string[]) {
  const [lib, setLib] = useState<Record<string, VRM> | null>(null);
  const [h] = useState(() => delayRender("vrm"));
  useEffect(() => {
    Promise.all(names.map(loadVrm)).then((vs) => { setLib(Object.fromEntries(names.map((n, i) => [n, vs[i]]))); continueRender(h); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return lib;
}

/* ---------- pose ---------- */
type E3 = [number, number, number];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pose = Record<string, any>;
const B = (p: Pose, n: string): E3 => p[n] ?? [0, 0, 0];
const mix = (a: Pose, b: Pose, w: number): Pose => {
  const o: Pose = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (k === "_y") { o._y = (a._y ?? 0) * (1 - w) + (b._y ?? 0) * w; continue; }
    const x = B(a, k), y = B(b, k); o[k] = [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w];
  }
  return o;
};
const add = (a: Pose, b: Pose): Pose => {
  const o: Pose = { ...a };
  for (const k of Object.keys(b)) {
    if (k === "_y") { o._y = (a._y ?? 0) + (b._y ?? 0); continue; }
    const x = B(a, k), y = B(b, k); o[k] = [x[0] + y[0], x[1] + y[1], x[2] + y[2]];
  }
  return o;
};

const ARM = 1.22;
const rest = (t: number, seed: number): Pose => {
  const br = Math.sin(t * 1.7 + seed) * 0.02, sw = Math.sin(t * 0.6 + seed) * 0.03;
  return {
    spine: [br * 0.5, sw * 0.3, 0], chest: [br, 0, 0], neck: [0, sw, 0], head: [0.02 - br, sw * 0.8, 0],
    leftUpperArm: [0.05, 0, -ARM + br], rightUpperArm: [0.05, 0, ARM - br],
    leftLowerArm: [0, -0.25, 0], rightLowerArm: [0, 0.25, 0],
    leftHand: [0, 0, -0.1], rightHand: [0, 0, 0.1],
    leftUpperLeg: [0, 0, 0.03], rightUpperLeg: [0, 0, -0.03],
  };
};
export type Move = { t: number; clip: "idle" | "walk" | "reach" | "hold" | "nod" | "shake" | "hop" | "point" | "shrug" | "arms" | "wave"; d?: number };
const CLIP = (clip: Move["clip"], lt: number, d: number): Pose => {
  const env = (x: number) => Math.sin(Math.PI * clamp01(x)); // 0→1→0 di sepanjang durasi
  const inout = (x: number) => ease(clamp01(x / 0.25)) * ease(clamp01((1 - x) / 0.25));
  const u = lt / d;
  switch (clip) {
    case "walk": {
      const ph = lt * Math.PI * 2 * 1.6, s = Math.sin(ph), c = Math.cos(ph);
      return {
        _y: Math.abs(c) * 0.025 - 0.01,
        hips: [0, s * 0.08, 0], spine: [0.05, -s * 0.06, 0], chest: [0, -s * 0.05, 0],
        leftUpperLeg: [-s * 0.5, 0, 0.03], rightUpperLeg: [s * 0.5, 0, -0.03],
        leftLowerLeg: [Math.max(0, c) * 0.8 + 0.1, 0, 0], rightLowerLeg: [Math.max(0, -c) * 0.8 + 0.1, 0, 0],
        leftFoot: [s * 0.2, 0, 0], rightFoot: [-s * 0.2, 0, 0],
        leftUpperArm: [s * 0.35, 0, 0], rightUpperArm: [-s * 0.35, 0, 0],
      };
    }
    case "reach": { const w = inout(u); return { rightUpperArm: [-1.3 * w, 0, -0.15 * w], rightLowerArm: [0, 0.15 * w, 0], rightHand: [0, 0, -0.1 * w], chest: [0.06 * w, -0.08 * w, 0], head: [0.05 * w, 0, 0] }; }
    case "hold": { const w = ease(clamp01(lt / 0.3)); return { rightUpperArm: [-0.6 * w, -0.3 * w, -0.25 * w], rightLowerArm: [0, 1.15 * w, 0], rightHand: [0, 0, -0.15 * w] }; }
    case "nod": { const w = inout(u); return { head: [Math.sin(lt * 9) * 0.16 * w + 0.05 * w, 0, 0], neck: [0.05 * w, 0, 0] }; }
    case "shake": { const w = inout(u); return { head: [0, Math.sin(lt * 11) * 0.28 * w, 0], neck: [0, Math.sin(lt * 11) * 0.08 * w, 0] }; }
    case "hop": { const e = env(u); return { _y: e * 0.16, leftUpperLeg: [-0.4 * (1 - e), 0, 0], rightUpperLeg: [-0.4 * (1 - e), 0, 0], leftLowerLeg: [0.8 * (1 - e), 0, 0], rightLowerLeg: [0.8 * (1 - e), 0, 0], leftUpperArm: [0, 0, 0.9 * e], rightUpperArm: [0, 0, -0.9 * e] }; }
    case "point": { const w = inout(u); return { rightUpperArm: [-1.45 * w, 0, -0.1 * w], rightLowerArm: [0, 0.1 * w, 0], chest: [0, -0.12 * w, 0] }; }
    case "shrug": { const w = inout(u); return { leftUpperArm: [-0.3 * w, 0, 0.35 * w], rightUpperArm: [-0.3 * w, 0, -0.35 * w], leftLowerArm: [0, -1.1 * w, 0], rightLowerArm: [0, 1.1 * w, 0], leftShoulder: [0, 0, 0.18 * w], rightShoulder: [0, 0, -0.18 * w], head: [0, 0, 0.12 * w] }; }
    case "arms": { const w = inout(u); const g = Math.sin(lt * 5) * 0.12; return { leftUpperArm: [(-0.55 + g) * w, 0, 0.35 * w], rightUpperArm: [(-0.55 - g) * w, 0, -0.35 * w], leftLowerArm: [0, -0.9 * w, 0], rightLowerArm: [0, 0.9 * w, 0] }; }
    case "wave": { const w = inout(u); return { rightUpperArm: [0, 0, -1.9 * w], rightLowerArm: [0, 0, -0.5 * w + Math.sin(lt * 10) * 0.35 * w] }; }
    default: return {};
  }
};

export type Emo = { t: number; e: "happy" | "angry" | "sad" | "surprised" | "relaxed" | "none"; w?: number };

export const Person: React.FC<{
  vrm: VRM; t: number; h: number; moves: Move[]; path: Key[]; emos?: Emo[]; talk?: number; look?: THREE.Vector3 | "cam"; peci?: boolean;
  hold?: { obj: THREE.Object3D; from: number; to: number; s: number; off?: E3 }[]; seed?: number;
}> = ({ vrm, t, h, moves, path, emos = [], talk = 0, look = "cam", peci, hold = [], seed = 0 }) => {
  const cam = useThree((s) => s.camera);
  const rig = useMemo(() => {
    const H = (n: string) => vrm.humanoid.getNormalizedBoneNode(n as VRMHumanBoneName);
    const bones: Record<string, THREE.Object3D> = {};
    for (const n of ["hips", "spine", "chest", "upperChest", "neck", "head", "leftShoulder", "rightShoulder", "leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm", "leftHand", "rightHand", "leftUpperLeg", "rightUpperLeg", "leftLowerLeg", "rightLowerLeg", "leftFoot", "rightFoot"]) { const b = H(n); if (b) bones[n] = b; }
    const hipsY = bones.hips.position.y;
    const headRaw = vrm.humanoid.getRawBoneNode("head" as VRMHumanBoneName)!;
    if (peci) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.095, 0.07, 40), new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.75 }));
      m.position.set(0, 0.135, -0.01); m.rotation.x = -0.08; m.castShadow = true; headRaw.add(m);
    }
    const handRaw = vrm.humanoid.getRawBoneNode("rightHand" as VRMHumanBoneName)!;
    const holds = hold.map((hd) => { const o = hd.obj; o.scale.setScalar(hd.s); const f = hd.off ?? [0, -0.06, 0.08]; o.position.set(...f); handRaw.add(o); return o; });
    const tgt = new THREE.Object3D(); vrm.scene.parent?.add(tgt);
    return { bones, hipsY, holds, tgt, box: 1.0 };
  }, [vrm]); // eslint-disable-line react-hooks/exhaustive-deps

  // pose: dasar + klip aktif (crossfade 0.25 dtk)
  let i = -1; for (let k = 0; k < moves.length; k++) if (t >= moves[k].t) i = k;
  let pose = rest(t, seed);
  if (i >= 0) {
    const cur = moves[i], d = cur.d ?? 1.2;
    const cp = CLIP(cur.clip, t - cur.t, d);
    const prev = i > 0 ? moves[i - 1] : null;
    const w = clamp01((t - cur.t) / 0.25);
    const pp = prev ? CLIP(prev.clip, t - prev.t, prev.d ?? 1.2) : {};
    pose = add(pose, mix(pp, cp, prev ? ease(w) : 1));
  }
  // ngomong: kepala & alis sedikit ikut
  if (talk > 0.05) pose = add(pose, { head: [Math.sin(t * 7.3 + seed) * 0.035 * talk, Math.sin(t * 3.1) * 0.05 * talk, 0] });
  for (const [n, b] of Object.entries(rig.bones)) { const r = pose[n] ?? [0, 0, 0]; b.rotation.set(r[0], r[1], r[2]); }
  rig.bones.hips.position.y = rig.hipsY + (pose._y ?? 0);

  // wajah
  const em = vrm.expressionManager!;
  for (const n of ["aa", "ih", "ou", "ee", "oh", "blink", "happy", "angry", "sad", "surprised", "relaxed"]) em.setValue(n, 0);
  const vis = ["aa", "oh", "ee", "ih", "ou", "aa"] as const;
  if (talk > 0.02) {
    const slot = Math.floor(t * 11 + seed), fr = t * 11 + seed - slot;
    const a = vis[Math.abs(slot * 7 + 3) % vis.length], b2 = vis[Math.abs((slot + 1) * 7 + 3) % vis.length];
    const amp = Math.min(1, talk * 1.15);
    em.setValue(a, amp * (1 - fr) * 0.9); em.setValue(b2, amp * fr * 0.9);
  }
  let ei = -1; for (let k = 0; k < emos.length; k++) if (t >= emos[k].t) ei = k;
  if (ei >= 0) {
    const e = emos[ei], w = ease(clamp01((t - e.t) / 0.3)) * (e.w ?? 0.8);
    const pe = ei > 0 ? emos[ei - 1] : null;
    if (e.e !== "none") em.setValue(e.e, w);
    if (pe && pe.e !== "none" && pe.e !== e.e) em.setValue(pe.e, (1 - ease(clamp01((t - e.t) / 0.3))) * (pe.w ?? 0.8));
  }
  const per = 3.1 + (seed % 3) * 0.55, bt = (t + seed * 0.37) % per;
  const blink = bt < 0.16 ? Math.sin((bt / 0.16) * Math.PI) : 0;
  em.setValue("blink", Math.max(blink, 0));

  // posisi
  let j = 0; for (let k = 0; k < path.length; k++) if (t >= path[k].t) j = k;
  const a = path[j], b = path[Math.min(j + 1, path.length - 1)];
  const p = b === a ? 0 : clamp01((t - a.t) / Math.max(0.001, b.t - a.t));
  const x = a.x + (b.x - a.x) * p, z = a.z + (b.z - a.z) * p;
  const ry = a.ry !== undefined && b.ry !== undefined ? a.ry + (b.ry - a.ry) * ease(p) : a.ry ?? 0;
  const sc = h / 1.72;
  rig.holds.forEach((o, k) => { o.visible = t >= hold[k].from && t < hold[k].to; });

  useLayoutEffect(() => {
    vrm.scene.position.set(x, 0, z); vrm.scene.rotation.set(0, ry, 0); vrm.scene.scale.setScalar(sc);
    vrm.scene.updateMatrixWorld(true);
    vrm.humanoid.update();
    if (vrm.lookAt) {
      if (look === "cam") vrm.lookAt.lookAt(cam.getWorldPosition(new THREE.Vector3()));
      else vrm.lookAt.lookAt(look);
      vrm.lookAt.autoUpdate = false;
      vrm.lookAt.update(1 / 30);
    }
    em.update();
    vrm.scene.updateMatrixWorld(true);
  });
  return <primitive object={vrm.scene} />;
};
