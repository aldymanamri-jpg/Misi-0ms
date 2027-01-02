/** CONTOH 3D: adegan warung Bang Jali (s02–s04 video seblak), suara asli.
 *  three.js: set realistis Poly Haven (CC0), tokoh manusia VRM (MakeHuman CC0); narator tahu 2,5D di atasnya. */
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Captions, Grain, Vignette, Seg } from "../ep04/lib";
import { Mascot, type Expr } from "../ep04/Mascot";
import { Badge, Kartu, Count } from "../btsindo/kitb";
import TL from "../seblak/timeline.json";
import { Cam, useLabel, ease, clamp01, type Shot, type Key } from "./engine";
import { useVrms, Person, type Move, type Emo } from "./vrm";
import { useSet, Env, M, Slab, type SetLib } from "./set";

const SEGS = (TL.segments as unknown as (Seg & { id: string; start: number; dur: number })[]);
const S2 = SEGS.find((s) => s.id === "s02")!, S3 = SEGS.find((s) => s.id === "s03")!, S4 = SEGS.find((s) => s.id === "s04")!;
const T0 = S2.start;
export const DEMO3D_FROM = Math.round(T0 * 30);
export const DEMO3D_FRAMES = Math.round((S4.start + S4.dur) * 30) - DEMO3D_FROM;
const o3 = S3.start - T0, o4 = S4.start - T0;
const MOUTH = (TL as unknown as { mouth: number[]; mouthJ: number[] });

const MODELS = ["wooden_table_02", "plastic_monobloc_chair_01", "wooden_stool_01", "steel_frame_shelves_01", "painted_wooden_bench",
  "pot_enamel_01", "wooden_bowl_01", "wooden_cutting_board", "metal_jug", "jug_01", "yellow_onion", "lemon", "plastic_crate_01", "plastic_crate_02",
  "cardboard_box_01", "small_lpg_tank", "plastic_bottle_gallon", "metal_trash_can", "trashbag", "wicker_basket_01", "plastic_container",
  "rollershutter_door", "rollershutter_window_01", "modular_electricity_poles", "utility_box_01", "exterior_aircon_unit", "caged_hanging_light",
  "street_lamp_01", "old_tyre", "potted_plant_01", "potted_plant_02", "potted_plant_04"];
const TEXS = ["worn_asphalt", "concrete_floor_worn_001", "yellow_plaster", "painted_plaster_wall", "blue_plaster_weathered", "rusty_corrugated_iron", "gingham_check", "red_plaster_weathered"];

// posisi (meter)
const JALI = { x: 1.1, z: -2.5 }, LU = { x: 0.4, z: -1.2 };
const RY_LU = Math.atan2(JALI.x - LU.x, JALI.z - LU.z), RY_J = Math.atan2(LU.x - JALI.x, LU.z - JALI.z);

const World: React.FC<{ t: number; f: number; S: SetLib; V: NonNullable<ReturnType<typeof useVrms>> }> = ({ t, f, S, V }) => {
  const m = S.m, x = S.tx;
  const signA = useLabel(["GORENGAN"], { fg: "#B45309", bg: "#F4E9D0" });
  const signB = useLabel(["SEBLAK", "BANG JALI"], { fg: "#C1121F", bg: "#FFF4DC" });
  const flip = ease(clamp01((t - 2.9) / 0.45));

  const jali: Move[] = [
    { t: 0, clip: "idle" }, { t: 1.7, clip: "arms", d: 1.4 }, { t: 4.6, clip: "shake", d: 1.1 }, { t: 5.9, clip: "shrug", d: 1.4 },
    { t: o3 + 0.2, clip: "reach", d: 1.2 }, { t: o3 + 1.5, clip: "hold", d: 3.1 }, { t: o3 + 4.6, clip: "shake", d: 1.5 },
    { t: o3 + 6.2, clip: "arms", d: 1.2 }, { t: o3 + 7.4, clip: "nod", d: 1.5 }, { t: o3 + 9.1, clip: "point", d: 1.2 }, { t: o3 + 10.4, clip: "idle" },
    { t: o4 + 0.2, clip: "walk" }, { t: o4 + 2.3, clip: "idle" }, { t: o4 + 2.75, clip: "reach", d: 1.8 }, { t: o4 + 4.6, clip: "idle" },
  ];
  const jaliE: Emo[] = [{ t: 0, e: "happy", w: 0.5 }, { t: 4.6, e: "sad", w: 0.7 }, { t: o3, e: "happy", w: 0.85 }, { t: o3 + 4.6, e: "angry", w: 0.55 }, { t: o3 + 7.4, e: "happy", w: 0.9 }, { t: o4 + 2.6, e: "happy", w: 1 }];
  const jaliP: Key[] = [
    { t: 0, ...JALI, ry: 0.15 }, { t: o3 + 1.0, ...JALI, ry: 0.15 }, { t: o3 + 1.6, ...JALI, ry: RY_J }, { t: o4 + 0.1, ...JALI, ry: RY_J },
    { t: o4 + 2.3, x: 0.98, z: -1.05, ry: -0.2 }, { t: o4 + 2.6, x: 0.98, z: -1.05, ry: -Math.PI / 2 }, { t: 99, x: 0.98, z: -1.05, ry: -Math.PI / 2 },
  ];
  const lu: Move[] = [
    { t: 0, clip: "idle" }, { t: o3, clip: "walk" }, { t: o3 + 2.2, clip: "idle" }, { t: o3 + 3.7, clip: "nod", d: 1.2 }, { t: o3 + 5.0, clip: "idle" },
    { t: o3 + 8.3, clip: "nod", d: 1.2 }, { t: o3 + 9.5, clip: "idle" },
    { t: o4 + 1.9, clip: "hop", d: 0.7 }, { t: o4 + 2.7, clip: "reach", d: 1.9 }, { t: o4 + 4.6, clip: "idle" },
  ];
  const luE: Emo[] = [{ t: 0, e: "none" }, { t: o3 + 2.2, e: "surprised", w: 0.55 }, { t: o3 + 3.7, e: "happy", w: 0.7 }, { t: o3 + 4.8, e: "surprised", w: 0.75 }, { t: o3 + 7.4, e: "happy", w: 0.8 }, { t: o4 + 1.9, e: "happy", w: 1 }];
  const luP: Key[] = [
    { t: 0, x: -7, z: -0.6, ry: Math.PI / 2 }, { t: o3, x: -4.2, z: -0.6, ry: Math.PI / 2 }, { t: o3 + 2.2, ...LU, ry: Math.PI / 2 },
    { t: o3 + 2.5, ...LU, ry: RY_LU }, { t: o4 + 1.6, ...LU, ry: RY_LU }, { t: o4 + 2.3, x: 0.42, z: -1.02, ry: Math.PI / 2 }, { t: 99, x: 0.42, z: -1.02, ry: Math.PI / 2 },
  ];
  const at = (P: Key[]) => { let j = 0; for (let k = 0; k < P.length; k++) if (t >= P[k].t) j = k; const a = P[j], b = P[Math.min(j + 1, P.length - 1)]; const p = b === a ? 0 : clamp01((t - a.t) / Math.max(0.001, b.t - a.t)); return new THREE.Vector3(a.x + (b.x - a.x) * p, 0, a.z + (b.z - a.z) * p); };
  const luHead = at(luP).setY(1.55), jaliHead = at(jaliP).setY(1.6);

  // mangkok seblak di tangan Jali
  const bowl = React.useMemo(() => {
    const g = new THREE.Group(); const b = m["wooden_bowl_01"].scene.clone(true); b.scale.setScalar(0.6); g.add(b);
    const kuah = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.02, 32), new THREE.MeshStandardMaterial({ color: "#C2410C", roughness: 0.25 }));
    kuah.position.y = 0.045; g.add(kuah); g.rotation.x = -0.2; return g;
  }, [m]);

  // kerupuk 300 bungkus: dus jatuh numpuk di samping warung
  const tK = 5.75;
  const boxes = Array.from({ length: 30 }, (_, k) => {
    const col = k % 6, row = Math.floor(k / 6); const a0 = tK + k * 0.05;
    const bx = 3.0 + (col % 3) * 0.42 + (row % 2) * 0.08, bz = -2.75 + Math.floor(col / 3) * 0.55, yEnd = 0.12 + row * 0.34;
    const q = clamp01((t - a0) / 0.4); const y = q < 1 ? yEnd + (1 - q * q) * 3.5 : yEnd + Math.abs(Math.sin((t - a0 - 0.4) * 14)) * 0.05 * Math.exp(-(t - a0 - 0.4) * 7);
    return t >= a0 ? <M key={k} g={m["cardboard_box_01"]} pos={[bx, y, bz]} ry={((k * 0.7) % 0.4) - 0.2} /> : null;
  });

  const talkJ = t >= o3 && t < o4 ? (MOUTH.mouthJ[DEMO3D_FROM + f] ?? 0) / 3 : 0;
  const shots: Shot[] = [
    { t: 0, p: [-1.6, 1.75, 5.0], p2: [-0.9, 1.65, 3.8], look: [1.0, 1.25, -2.2], fov: 42 },
    { t: 3.55, p: [1.8, 1.6, -0.6], p2: [1.7, 1.6, -0.9], look: [1.1, 1.5, -2.5], fov: 34 },
    { t: 5.7, p: [1.6, 1.3, 0.9], p2: [1.9, 1.7, 1.9], look: [3.4, 0.8, -2.5], fov: 42 },
    { t: o3, p: [-3.6, 1.55, 1.6], p2: [-1.2, 1.55, 1.5], look: [-3.0, 1.2, -0.6], look2: [0.2, 1.3, -1.3], fov: 38 },
    { t: o3 + 2.2, p: [0.02, 1.68, -0.42], p2: [0.05, 1.66, -0.55], look: [1.1, 1.5, -2.5], fov: 34 },
    { t: o3 + 4.62, p: [0.66, 1.6, -1.6], p2: [0.72, 1.59, -1.72], look: [1.1, 1.56, -2.5], fov: 30 },
    { t: o3 + 7.38, p: [2.75, 1.5, -0.7], p2: [2.55, 1.48, -0.8], look: [0.75, 1.3, -1.85], fov: 36 },
    { t: o3 + 9.18, p: [0.95, 1.55, -1.95], p2: [0.9, 1.55, -1.9], look: [0.4, 1.5, -1.2], fov: 32 },
    { t: o4, p: [0.6, 2.9, 2.6], p2: [0.7, 2.4, 1.9], look: [0.9, 1.0, -1.7], fov: 40 },
    { t: o4 + 2.6, p: [0.7, 1.45, 1.15], p2: [0.7, 1.42, 0.8], look: [0.7, 1.2, -1.05], fov: 34 },
  ];
  const wallH = 3.6;
  return (
    <>
      <Cam t={t} shots={shots} end={o4 + 7} />
      <Env hdr={S.hdr} />
      <fog attach="fog" args={["#d8d2c4", 14, 40]} />
      <directionalLight position={[6, 9, 5]} intensity={2.4} color="#ffe6c0" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0002} shadow-normalBias={0.02} />
      {/* jalan gang + trotoar */}
      <Slab tx={x["worn_asphalt"]} size={[30, 0.02, 14]} pos={[0, -0.01, 2]} rep={3} />
      <Slab tx={x["concrete_floor_worn_001"]} size={[30, 0.12, 2.2]} pos={[0, 0.06, -2.4]} rep={2} />
      {/* deretan ruko belakang */}
      <Slab tx={x["yellow_plaster"]} size={[5, wallH, 0.3]} pos={[-3.9, wallH / 2, -3.65]} rep={2.5} />
      <Slab tx={x["painted_plaster_wall"]} size={[4.2, wallH, 0.3]} pos={[0.7, wallH / 2, -3.65]} rep={2.5} tint="#e9e1d2" />
      <Slab tx={x["blue_plaster_weathered"]} size={[5, wallH, 0.3]} pos={[5.3, wallH / 2, -3.65]} rep={2.5} />
      <Slab tx={x["red_plaster_weathered"]} size={[0.25, wallH + 0.3, 0.45]} pos={[-1.4, (wallH + 0.3) / 2, -3.55]} rep={1.5} />
      <Slab tx={x["red_plaster_weathered"]} size={[0.25, wallH + 0.3, 0.45]} pos={[2.8, (wallH + 0.3) / 2, -3.55]} rep={1.5} />
      <Slab tx={x["rusty_corrugated_iron"]} size={[15, 0.05, 1.3]} pos={[0.7, wallH + 0.15, -3.0]} rot={[0.22, 0, 0]} rep={1.5} />
      <M g={m["rollershutter_window_01"]} pos={[-3.6, 0.12, -3.48]} s={1.2} />
      <M g={m["rollershutter_door"]} pos={[-5.6, 0.12, -3.48]} s={1.1} />
      <M g={m["rollershutter_window_01"]} pos={[5.1, 0.12, -3.48]} s={1.25} />
      <M g={m["exterior_aircon_unit"]} pos={[-2.4, 2.6, -3.35]} ground={false} />
      <M g={m["utility_box_01"]} pos={[3.3, 0.12, -3.35]} />
      {/* deretan ruko seberang (nutup langit HDRI pas kamera balik arah) */}
      <Slab tx={x["blue_plaster_weathered"]} size={[7, wallH, 0.3]} pos={[-4.5, wallH / 2, 6.5]} rep={2.5} />
      <Slab tx={x["yellow_plaster"]} size={[9, wallH, 0.3]} pos={[3.5, wallH / 2, 6.5]} rep={2.5} />
      <M g={m["rollershutter_window_01"]} pos={[-3.5, 0, 6.33]} s={1.2} ry={Math.PI} />
      <M g={m["rollershutter_window_01"]} pos={[2.2, 0, 6.33]} s={1.2} ry={Math.PI} />
      <M g={m["rollershutter_door"]} pos={[5.2, 0, 6.33]} s={1.1} ry={Math.PI} />
      <M g={m["exterior_aircon_unit"]} pos={[0.4, 2.5, 6.2]} ground={false} ry={Math.PI} />
      {/* lampu jalan */}
      <M g={m["street_lamp_01"]} pos={[7.2, 0.12, -2.8]} s={1.1} ry={Math.PI} />
      {/* warung tenda Bang Jali */}
      {[[0.85, -1.55], [3.25, -1.55], [0.85, -3.3], [3.25, -3.3]].map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.2, pz]} castShadow><cylinderGeometry args={[0.025, 0.025, 2.4, 12]} /><meshStandardMaterial color="#5b6168" metalness={0.8} roughness={0.35} /></mesh>
      ))}
      <mesh position={[2.05, 2.42, -2.4]} rotation={[0.08, 0, 0]} castShadow receiveShadow><boxGeometry args={[2.6, 0.03, 2.1]} /><meshStandardMaterial color="#e1562b" roughness={0.85} side={THREE.DoubleSide} /></mesh>
      <mesh position={[2.05, 2.33, -1.36]}><boxGeometry args={[2.6, 0.2, 0.02]} /><meshStandardMaterial color="#c2431f" roughness={0.85} /></mesh>
      <mesh position={[2.05, 2.0, -1.42]} rotation={[flip < 0.5 ? Math.PI * flip : Math.PI * (flip - 1), 0, 0]}><planeGeometry args={[1.7, 0.5]} /><meshStandardMaterial map={flip < 0.5 ? signA : signB} roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <M g={m["caged_hanging_light"]} pos={[1.9, 2.4, -2.3]} ground={false} s={0.55} />
      <pointLight position={[1.9, 2.0, -2.3]} intensity={1.2} distance={4} color="#ffd08a" />
      <M g={m["wooden_table_02"]} pos={[2.05, 0.12, -2.25]} s={1.25} />
      <Slab tx={x["gingham_check"]} size={[1.44, 0.005, 0.92]} pos={[2.05, 1.13, -2.25]} rep={0.6} />
      <M g={m["pot_enamel_01"]} pos={[1.75, 1.135, -2.35]} s={1.4} />
      <M g={m["wooden_cutting_board"]} pos={[2.3, 1.135, -2.15]} />
      <M g={m["yellow_onion"]} pos={[2.2, 1.16, -2.1]} /><M g={m["yellow_onion"]} pos={[2.3, 1.16, -2.08]} />
      <M g={m["lemon"]} pos={[2.42, 1.16, -2.18]} />
      <M g={m["metal_jug"]} pos={[2.6, 1.135, -2.45]} />
      <M g={m["jug_01"]} pos={[1.45, 1.135, -2.5]} ry={0.6} />
      <M g={m["wicker_basket_01"]} pos={[2.6, 1.135, -2.05]} />
      <M g={m["small_lpg_tank"]} pos={[2.4, 0.12, -2.55]} />
      <M g={m["plastic_container"]} pos={[2.7, 0.12, -3.1]} ry={0.2} />
      <M g={m["steel_frame_shelves_01"]} pos={[1.4, 0.12, -3.25]} h={1.8} />
      <M g={m["plastic_bottle_gallon"]} pos={[1.2, 1.0, -3.25]} s={1.3} />
      <M g={m["plastic_crate_02"]} pos={[0.6, 0.12, -3.0]} />
      <M g={m["plastic_crate_02"]} pos={[0.6, 0.37, -3.0]} ry={0.1} />
      {/* kursi pembeli */}
      <M g={m["plastic_monobloc_chair_01"]} pos={[-0.5, 0, -1.6]} ry={0.5} />
      <M g={m["plastic_monobloc_chair_01"]} pos={[-1.2, 0, -1.9]} ry={0.2} />
      <M g={m["wooden_stool_01"]} pos={[1.5, 0, -1.0]} />
      <M g={m["painted_wooden_bench"]} pos={[-2.9, 0.12, -2.7]} />
      {/* pinggir gang */}
      <M g={m["potted_plant_01"]} pos={[-1.8, 0.12, -3.1]} />
      <M g={m["potted_plant_02"]} pos={[4.2, 0.12, -3.0]} />
      <M g={m["potted_plant_04"]} pos={[-2.5, 0.58, -2.75]} />
      <M g={m["metal_trash_can"]} pos={[-4.6, 0.12, -2.8]} />
      <M g={m["trashbag"]} pos={[-4.0, 0.12, -2.7]} ry={1.2} />
      <M g={m["old_tyre"]} pos={[6.0, 0.12, -3.2]} rot={[0, -0.3, 0]} />
      <M g={m["plastic_crate_01"]} pos={[-5.2, 0.12, -2.6]} />
      {boxes}
      {/* tokoh */}
      <Person vrm={V["jali.vrm"]} t={t} h={1.7} moves={jali} emos={jaliE} path={jaliP} peci talk={talkJ} seed={1} look={t >= o3 + 1.6 ? luHead : "cam"} hold={[{ obj: bowl, from: o3 + 1.5, to: o3 + 4.6, s: 1, off: [0.02, -0.05, 0.06] }]} />
      <Person vrm={V["lu.vrm"]} t={t} h={1.68} moves={lu} emos={luE} path={luP} seed={2} look={t >= o3 + 2.2 ? jaliHead : "cam"} />
    </>
  );
};

/** narator tahu 2,5D: nongol pas dia ngomong (s02, s04), ganti ekspresi */
const narr = (t: number): Expr => (t < 2.9 ? "normal" : t < 5.7 ? "songong" : t < o3 ? "kaget" : t < o4 + 2.7 ? "semangat" : "ngakak");

export const Demo3D: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const S = useSet(MODELS, TEXS, "urban_street_01_2k.hdr");
  const V = useVrms(["jali.vrm", "lu.vrm"]);
  const show = t < o3 + 0.3 || t >= o4 - 0.2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {S && V ? (
        <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 40, near: 0.03, far: 120, position: [0, 1.6, 5] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95 }}>
          <World t={t} f={f} S={S} V={V} />
        </ThreeCanvas>
      ) : null}
      {show ? <Mascot gStart={DEMO3D_FROM} x={1690} y={1095} size={360} expr={narr(t)} enterAt={t >= o4 - 0.2 ? Math.round((o4 - 0.2) * 30) : 0} mouthArr={MOUTH.mouth} talk acts={[["hop", Math.round(5.75 * 30)], ["jump", Math.round((o4 + 2.7) * 30)]]} /> : null}
      <Badge kind="khayalan" at={4} />
      {t >= o3 + 7.4 && t < o4 ? <Kartu at={Math.round((o3 + 7.4) * 30)} x={1240} y={120} w={620} head="KONTRAK 100 HARI" text="Cuma seblak = Rp50.000/hari" e="📝" size={44} /> : null}
      {t >= o4 && t < o4 + 2.7 ? <Count at={Math.round(o4 * 30) + 4} to={5000000} dur={30} prefix="Rp" x={1250} y={150} size={120} label="50 rebu × 100 hari" /> : null}
      {[S2, S3, S4].map((s) => (
        <Sequence key={s.id} from={Math.round(s.start * 30) - DEMO3D_FROM} durationInFrames={Math.round(s.dur * 30)}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(0.9)", transformOrigin: "50% 100%" }}><Captions seg={s} /></div>
        </Sequence>
      ))}
      <Vignette strength={0.22} />
      <Grain />
      <Audio src={staticFile("seblak/mix.wav")} trimBefore={DEMO3D_FROM} />
    </AbsoluteFill>
  );
};
