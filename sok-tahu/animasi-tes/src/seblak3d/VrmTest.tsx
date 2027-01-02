import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useVrms, Person, type Move, type Emo } from "./vrm";
import { Cam } from "./engine";

const CL: Move["clip"][] = ["idle", "reach", "hold", "point", "shrug", "walk", "hop", "nod", "arms", "wave"];
const EM: Emo["e"][] = ["none", "happy", "angry", "surprised", "sad", "relaxed", "happy", "none", "angry", "happy"];
const W: React.FC<{ t: number; v: NonNullable<ReturnType<typeof useVrms>>; close: boolean }> = ({ t, v, close }) => {
  const moves: Move[] = CL.map((c, i) => ({ t: i, clip: c, d: 1 }));
  const emos: Emo[] = EM.map((e, i) => ({ t: i, e, w: 0.9 }));
  const talk = Math.floor(t) % 2 ? 0.8 : 0;
  return (<>
    <Cam t={t} shots={[close ? { t: 0, p: [3.2, 1.3, 1.2], look: [0, 1.15, 0], fov: 34 } : { t: 0, p: [0.6, 1.2, 4.2], look: [0, 0.95, 0], fov: 38 }]} end={99} />
    <color attach="background" args={["#cfc4b0"]} />
    <hemisphereLight args={["#fff1d6", "#7a6247", 0.9]} />
    <directionalLight position={[3, 6, 5]} intensity={2.4} castShadow />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#a48b6c" /></mesh>
    <Person vrm={v["jali.vrm"]} t={t} h={1.72} moves={moves} emos={emos} talk={talk} path={[{ t: 0, x: -0.45, z: 0, ry: 0.25 }]} peci seed={1} />
    <Person vrm={v["lu.vrm"]} t={t} h={1.7} moves={moves} emos={emos} talk={talk} path={[{ t: 0, x: 0.45, z: 0, ry: -0.25 }]} seed={2} />
  </>);
};
export const VrmTest: React.FC<{ close?: boolean }> = ({ close = false }) => {
  const f = useCurrentFrame(); const v = useVrms(["jali.vrm", "lu.vrm"]);
  return (<AbsoluteFill>{v ? <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: 38, near: 0.05, far: 80 }}><W t={f / 30} v={v} close={close} /></ThreeCanvas> : null}</AbsoluteFill>);
};
