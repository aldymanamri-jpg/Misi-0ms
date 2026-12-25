import React from "react";
import { useCurrentFrame } from "../ep04/frame";
import { Person } from "../ep04/People";
import { Win } from "./Kit";
import { Baby, Roach, Fish, Aquarium } from "./Critters";
import { DeliveryRoom, Bassinet, Kitchen, LivingRoom, Cabinet, Calendar, PetShop, Lab, Prehistoric, Womb, DOKTER, ABANG, SignSvg, PhoneSvg, NoteSvg, Lever } from "./Sets25";

export const S25Test: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 10);
  const m = { mouth: f % 6 < 3 ? 2 : 0, vis: "A" as const };
  if (k === 0) return (
    <Win cx={960} z={1.1} light="biru" bg={<DeliveryRoom />}>
      <Bassinet x={960} y={1070} s={1.3} name="BAYI NY. SITI"><Baby x={960} y={1070 - 175 * 1.3} h={330} eyes="half" brow="angry" armR={140} {...m} /></Bassinet>
    </Win>
  );
  if (k === 1) return (
    <Win cx={960} z={1.0} light="biru" bg={<DeliveryRoom />}>
      <Person p={DOKTER} x={820} y={1065} h={480} eyes="wide" mouth="o" armL={60} armR={20} />
      <Baby x={1110} y={1065} h={300} eyes="wide" cap="beret" armR={110} hold={<SignSvg text="TOLAK|SILAU!" />} />
    </Win>
  );
  if (k === 2) return (
    <Win cx={980} z={1.1} light="malam" bg={<Kitchen dark={0.5} />}>
      <Roach x={960} y={1065} h={360} eyes="wide" armL={150} armR={150} sweat {...m} />
    </Win>
  );
  if (k === 3) return (
    <Win cx={980} z={1.1} light="siang" bg={<Kitchen />}>
      <Roach x={880} y={1065} h={320} eyes="open" walk={1} peci armR={90} hold={<PhoneSvg text="📸" />} />
      <Roach x={1080} y={1065} h={320} headless spiracles={1} walk={1} seed={2} />
    </Win>
  );
  if (k === 4) return (
    <Win cx={960} z={1.0} light="siang" bg={<LivingRoom />}>
      <Cabinet x={960} y={1065} />
      <Aquarium x={960} y={800} w={520} h={340} tally={3} dirty={0.4}>
        <Fish x={260} y={170} h={160} eyes="half" angry {...m} fin={60} dirt={0.8} />
      </Aquarium>
      <Calendar x={1210} y={420} s={0.8} day={12} />
    </Win>
  );
  if (k === 5) return (
    <Win cx={960} z={1.0} light="air" bg={<PetShop />}>
      <Fish x={800} y={700} h={200} kind="cupang" eyes="happy" />
      <Fish x={1100} y={950} h={150} kind="arwana" crown flip eyes="half" />
      <Fish x={1050} y={500} h={150} kind="mas" hold={<NoteSvg />} fin={70} />
    </Win>
  );
  if (k === 6) return (
    <Win cx={960} z={1.0} light="biru" bg={<Lab board="KATE PENELITI" />}>
      <Person p={DOKTER} x={960} y={1065} h={480} />
      <Aquarium x={1150} y={1060} w={300} h={260}><Lever x={60} y={240} down={1} /></Aquarium>
    </Win>
  );
  if (k === 7) return (
    <Win cx={960} z={1.0} light="pagi" bg={<Prehistoric dino={1} />}>
      <Roach x={960} y={1065} h={360} eyes="happy" armR={120} />
    </Win>
  );
  return (
    <Win cx={960} z={1.0} light="pink" bg={<Womb />}>
      <Baby x={960} y={1000} h={420} eyes="closed" closed="smile" />
      <Person p={ABANG} x={700} y={1065} h={300} />
    </Win>
  );
};
