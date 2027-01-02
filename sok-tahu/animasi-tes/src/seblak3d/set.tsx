/** Set realistis: model & tekstur Poly Haven (CC0, lewat mirror GitHub zuujis-cc0), skala meter asli. */
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";

type V3 = [number, number, number];
export type PBR = { map: THREE.Texture; normalMap: THREE.Texture; arm: THREE.Texture };
export type SetLib = { m: Record<string, GLTF>; tx: Record<string, PBR>; hdr: THREE.Texture };

const gl = new GLTFLoader(), tl = new THREE.TextureLoader();
const P = (n: string) => staticFile(`ph/${n}/1k/${n}_1k.gltf`);
const T = (n: string, k: string) => staticFile(`ph/${n}/1k/${n}_${k}_1k.jpg`);
let cached: Promise<SetLib> | null = null;
export function useSet(models: string[], texs: string[], hdr: string) {
  const [lib, setLib] = useState<SetLib | null>(null);
  const [h] = useState(() => delayRender("set ph"));
  useEffect(() => {
    cached ??= (async () => {
      const ms = await Promise.all(models.map((n) => gl.loadAsync(P(n))));
      const ts = await Promise.all(texs.map(async (n) => {
        const [map, normalMap, arm] = await Promise.all([tl.loadAsync(T(n, "diff")), tl.loadAsync(T(n, "nor_gl")), tl.loadAsync(T(n, "arm")).catch(() => tl.loadAsync(T(n, "rough")))]);
        map.colorSpace = THREE.SRGBColorSpace;
        for (const x of [map, normalMap, arm]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; }
        return { map, normalMap, arm } as PBR;
      }));
      const env = await new RGBELoader().loadAsync(staticFile(`ph/hdri/${hdr}`)); env.mapping = THREE.EquirectangularReflectionMapping;
      return { m: Object.fromEntries(models.map((n, i) => [n, ms[i]])), tx: Object.fromEntries(texs.map((n, i) => [n, ts[i]])), hdr: env };
    })();
    cached.then((l) => { setLib(l); continueRender(h); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return lib;
}

/** lingkungan HDRI: cahaya pantul + langit */
export const Env: React.FC<{ hdr: THREE.Texture; bg?: boolean; intensity?: number }> = ({ hdr, bg = true, intensity = 0.9 }) => {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.environment = hdr; scene.environmentIntensity = intensity;
    if (bg) { scene.background = hdr; scene.backgroundIntensity = 0.85; scene.backgroundBlurriness = 0.02; }
  }, [hdr]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

/** model PH: skala asli (atau h/w), ditapakkan ke lantai */
export const M: React.FC<{ g: GLTF; pos: V3; ry?: number; rot?: V3; h?: number; w?: number; s?: number; visible?: boolean; ground?: boolean }> = ({ g, pos, ry = 0, rot, h, w, s, visible = true, ground = true }) => {
  const o = useMemo(() => {
    const c = SkeletonUtils.clone(g.scene);
    c.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const b = new THREE.Box3().setFromObject(c), sz = b.getSize(new THREE.Vector3());
    const k = s ?? (h ? h / sz.y : w ? w / Math.max(sz.x, sz.z) : 1);
    const wrap = new THREE.Group(); c.position.y = ground ? -b.min.y : 0; wrap.add(c); wrap.scale.setScalar(k);
    return wrap;
  }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  return <primitive object={o} position={pos} rotation={rot ?? [0, ry, 0]} visible={visible} />;
};

/** bidang/kotak bertekstur PBR, ulangan tekstur per meter */
export const Slab: React.FC<{ tx: PBR; size: V3; pos: V3; rot?: V3; rep?: number; tint?: string; rough?: number }> = ({ tx, size, pos, rot = [0, 0, 0], rep = 1, tint = "#ffffff", rough = 1 }) => {
  const mat = useMemo(() => {
    const [w, h, d] = size; const u = Math.max(w, d) / rep, v = h > 0.05 ? h / rep : Math.min(w, d) / rep;
    const cl = (t: THREE.Texture) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(u, v); return c; };
    const arm = cl(tx.arm);
    return new THREE.MeshStandardMaterial({ map: cl(tx.map), normalMap: cl(tx.normalMap), roughnessMap: arm, aoMap: arm, metalnessMap: arm, metalness: 1, roughness: rough, color: tint });
  }, [tx, size.join(","), rep, tint]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow><boxGeometry args={size} /></mesh>;
};
