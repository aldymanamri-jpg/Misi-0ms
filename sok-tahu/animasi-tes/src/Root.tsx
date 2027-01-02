import { Composition, Folder } from "remotion";
import { Kinetik, Infografis, Flat, Kertas, Doodle, Neon, Iso, Pixel } from "./Gaya";
import { Ep01 } from "./ep01/Ep01";
import { TL } from "./ep01/lib";
import { Ep02 } from "./ep02/Ep02";
import { TL as TL2 } from "./ep02/lib";
import { Ep03 } from "./ep03/Ep03";
import { TL as TL3 } from "./ep03/lib";
import { Ep04 } from "./ep04/Ep04";
import { TL as TL4 } from "./ep04/lib";
import { Short1, Short2, Short3, Short4, Short5, SDATA } from "./ep02/shorts/Shorts";
const SHORTS = [Short1, Short2, Short3, Short4, Short5];
import { S3Short1, S3Short2, S3Short3, S3Short4, S3Short5, SDATA3 } from "./ep03/shorts/Shorts";
const SHORTS3 = [S3Short1, S3Short2, S3Short3, S3Short4, S3Short5];
import { S4Short1, S4Short2, S4Short3, S4Short4, S4Short5, SDATA4 } from "./ep04/shorts/Shorts";
import { KucingShort, KUCING_FRAMES } from "./kucing/Short";
import { S25Test } from "./s25/Test";
import { BayiShort, BAYI_FRAMES } from "./s25/Bayi";
import { KecoakShort, KECOAK_FRAMES } from "./s25/Kecoak";
import { IkanShort, IKAN_FRAMES } from "./s25/Ikan";
import { RangrangShort, RANGRANG_FRAMES } from "./s25/Rangrang";
import { MESIN } from "./mesin";
import { FreekitiwShort, FREEKITIW_FRAMES } from "./s25/Freekitiw";
import { Prikitiw, PRIKITIW_FRAMES } from "./prikitiw/Prikitiw";
import { BtsIndo, BTSINDO_FRAMES } from "./btsindo/BtsIndo";
import { Seblak, SEBLAK_FRAMES } from "./seblak/Seblak";
import { VrmTest } from "./seblak3d/VrmTest";
import { Demo3D, DEMO3D_FRAMES } from "./seblak3d/Demo3D";
import { Tes3D, TES3D_FRAMES } from "./kucing/Tes3D";
import { Tahu3D, TAHU3D_FRAMES } from "./tes3d/Tahu3D";
import { Tes25D, TES25D_FRAMES } from "./kucing/Tes25D";
const SHORTS4 = [S4Short1, S4Short2, S4Short3, S4Short4, S4Short5];

const gaya = { Kinetik, Infografis, Flat, Kertas, Doodle, Neon, Iso, Pixel };

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Ep03" component={Ep03} durationInFrames={TL3.frames} fps={30} width={1920} height={1080} />
      <Composition id="Ep04" component={Ep04} durationInFrames={TL4.frames} fps={30} width={1920} height={1080} />
      <Composition id="Ep02" component={Ep02} durationInFrames={TL2.frames} fps={30} width={1920} height={1080} />
      <Folder name="Ep02-Shorts">
        {SHORTS.map((C, i) => (
          <Composition key={i} id={`Short${i + 1}`} component={C} durationInFrames={SDATA[i].frames} fps={30} width={1080} height={1920} />
        ))}
      </Folder>
      <Folder name="Ep03-Shorts">
        {SHORTS3.map((C, i) => (
          <Composition key={i} id={`E3Short${i + 1}`} component={C} durationInFrames={SDATA3[i].frames} fps={30} width={1080} height={1920} />
        ))}
      </Folder>
      <Folder name="Ep04-Shorts">
        {SHORTS4.map((C, i) => (
          <Composition key={i} id={`E4Short${i + 1}`} component={C} durationInFrames={SDATA4[i].frames} fps={30} width={1080} height={1920} />
        ))}
      </Folder>
      <Composition id="Tes25D" component={Tes25D} durationInFrames={TES25D_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Tes3D" component={Tes3D} durationInFrames={TES3D_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Tahu3D" component={Tahu3D} durationInFrames={TAHU3D_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BayiShort" component={BayiShort} durationInFrames={BAYI_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KecoakShort" component={KecoakShort} durationInFrames={KECOAK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="IkanShort" component={IkanShort} durationInFrames={IKAN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RangrangShort" component={RangrangShort} durationInFrames={RANGRANG_FRAMES} fps={30} width={1080} height={1920} />
      {MESIN.map((m) => <Composition key={m.id} id={m.id} component={m.s.Comp} durationInFrames={m.s.frames} fps={30} width={1080} height={1920} />)}
      <Composition id="Prikitiw" component={Prikitiw} durationInFrames={PRIKITIW_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="BtsIndo" component={BtsIndo} durationInFrames={BTSINDO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Seblak" component={Seblak} durationInFrames={SEBLAK_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="VrmTest" component={VrmTest} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Composition id="VrmFace" component={VrmTest} defaultProps={{ close: true }} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Composition id="Demo3D" component={Demo3D} durationInFrames={DEMO3D_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="FreekitiwShort" component={FreekitiwShort} durationInFrames={FREEKITIW_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="S25Test" component={S25Test} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="KucingShort" component={KucingShort} durationInFrames={KUCING_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Ep01" component={Ep01} durationInFrames={TL.frames} fps={30} width={1920} height={1080} />
      <Folder name="Gaya-Animasi">
        {Object.entries(gaya).map(([id, C]) => (
          <Composition key={id} id={id} component={C} durationInFrames={90} fps={30} width={1920} height={1080} />
        ))}
      </Folder>
    </>
  );
};
