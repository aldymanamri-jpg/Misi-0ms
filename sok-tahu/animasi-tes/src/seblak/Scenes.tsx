import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { Bokeh, SceneWrap, Neon, Stamp as Stamp0, Vignette, segFrames, C, DISPLAY, FONT, pop, appear, clamp } from "../ep04/lib";
import { Shot, Bubble, Burst } from "../ep04/kit";
import { Big as Big0 } from "../ep04/World";
import { Warp } from "../prikitiw/kitp";
import { Badge as Badge0, Kartu as Kartu0, Count as Count0 } from "../btsindo/kitb";
import { pinned, Pin } from "./cam";
import { Fog, Noise, Reflect } from "./fx";
import { SP, useW, PN, Orang, Mangkok, Gerobak, WC, Gayung, Api, Kucing, Sensor, Usus, Garam, TLS, Kalender as Kalender0, Ikon, Bg, Prop, A, SetBg as Grad } from "./kits";

const Kartu = pinned(Kartu0), Badge = pinned(Badge0), Count = pinned(Count0), Big = pinned(Big0), Stamp = pinned(Stamp0), Kalender = pinned(Kalender0);

/** latar jalan 2,5D: plane latar soft-focus + pan pelan, kabut & berkas cahaya, grain */
const Jalan: React.FC<{ night?: boolean; warung?: boolean }> = ({ night, warung }) => (
  <AbsoluteFill>
    <Bg n={warung ? "bg-gerobak.jpg" : night ? "bg-gang-malam.jpg" : "bg-gang.jpg"} blur={2.2}>
      {warung ? (
        <div style={{ position: "absolute", left: 868, top: 112, width: 530, height: 170, display: "flex", alignItems: "center", justifyContent: "center", rotate: "-1.5deg", fontFamily: DISPLAY, fontSize: 62, lineHeight: 0.95, textAlign: "center", color: "#DC2626", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke fill" }}>SEBLAK<br />BANG JALI</div>
      ) : null}
      <Noise id="jalan" freq={0.7} opacity={0.08} />
    </Bg>
    <Fog color={night ? "170,190,255" : "255,236,200"} n={5} y={560} o={night ? 0.4 : 0.5} seed="jalan" beams={!night} />
  </AbsoluteFill>
);
const Clinic: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <Bg n="bg-puskesmas.jpg" blur={2} />
    <Fog color="255,250,240" n={3} y={600} o={0.35} seed="kl" />
    {children ? <Reflect floor={1000} o={0.14}>{children}</Reflect> : null}
    {children}
  </AbsoluteFill>
);

/* ================= INTRO ================= */
export const Intro: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade">
      <Burst a="#DC2626" b="#F97316" />
      <Bokeh n={22} color="#FED7AA" seed="introS" opacity={0.5} />
      <PN g={g} x={960} y={720} size={560} expr="songong" at={4} talk={false} acts={[["jump", 30]]} />
      <AbsoluteFill style={{ alignItems: "center", top: 700 }}>
        <div style={{ scale: String(pop(f, 26, 9)), fontFamily: DISPLAY, fontSize: 210, color: "#fff", WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}`, rotate: "-4deg" }}>SOK TAHU</div>
      </AbsoluteFill>
    </SceneWrap>
  );
};

/* ================= KARTU HARI ================= */
export const Card: React.FC<SP> = ({ seg }) => {
  const f = useCurrentFrame();
  const s = seg as (typeof TLS.segments)[number];
  const col = s.color ?? "#FFD23F";
  return (
    <SceneWrap seg={seg} inType="zoom" bg="#000">
      <Warp hue={10} speed={1.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <div style={{ position: "relative", scale: String(interpolate(f, [0, 70], [0.92, 1.06])) }}><div style={{ position: "absolute", inset: -30, filter: "blur(30px)", opacity: 0.45, mixBlendMode: "screen" }}><Neon text={s.label ?? ""} color={col} size={200} /></div><Neon text={s.label ?? ""} color={col} size={200} /></div>
        <div style={{ marginTop: 10, scale: String(pop(f, 12, 10)), fontFamily: DISPLAY, fontSize: 100, color: col, WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${C.ink}`, letterSpacing: 2 }}>{s.sub}</div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </SceneWrap>
  );
};

/* ================= S01 HOOK ================= */
export const S01: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tPagi = W("pagi,", 0, 20), tDan = W("dan", tPagi, E * 0.25), tCebok = W("cebok.", tDan, E * 0.55), tIni = W("ini", tCebok, E * 0.7);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tDan} type="cut">
        <Burst a="#B91C1C" b="#EF4444" speed={0.3} />
        <Big text="100 HARI" at={2} y={90} size={170} color="#FDE68A" />
        {[["PAGI", tPagi], ["SIANG", W("siang,", tPagi, tPagi + 12)], ["MALEM", W("malem:", tPagi, tPagi + 24)]].map(([t, at], i) => (
          <React.Fragment key={i}>
            <Mangkok x={420 + i * 540} y={640} s={1.1} lvl={3 + i * 2} at={at as number} />
            {f >= (at as number) ? <div style={{ position: "absolute", left: 270 + i * 540, top: 820, width: 300, textAlign: "center", fontFamily: DISPLAY, fontSize: 70, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke fill", scale: String(pop(f, at as number, 10)) }}>{t as string}</div> : null}
          </React.Fragment>
        ))}
      </Shot>
      <Shot from={tDan} to={tIni} type="whip">
        <WC />
        <Kalender x={260} y={230} hari={50} at={tDan + 2} />
        <Gayung x={900} y={500} s={1.5} rot={-20 + Math.sin(f / 5) * 6} />
        <Big text="DIPAKE CEBOK?!" at={tCebok} y={150} size={150} color="#FCA5A5" />
        <Badge kind="khayalan" at={tDan} />
        <PN g={g} x={1700} y={1080} size={420} expr={f > tCebok ? "kaget" : "curiga"} at={tDan} acts={[["shake", tCebok]]} />
      </Shot>
      <Shot from={tIni} to={E} type="zoom">
        <Grad a="#F97316" b="#7C2D12" />
        <Kartu at={tIni + 2} x={720} y={300} w={1000} text="Gimana itu bisa kejadian? 🤔" e="🌶️" size={66} />
        <Stamp text="JANGAN DITIRU!" at={tIni + 16} x={700} y={720} color={C.red} rot={-8} />
        <PN g={g} x={1620} y={1060} size={470} expr="semangat" at={tIni} acts={[["jump", W("pegangan!", tIni, E - 20)]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S02 Bang Jali salah order ================= */
export const S02: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tMas = W("masalahnye,", 0, E * 0.45), tKer = W("kerupuk.", tMas, E * 0.8);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Jalan warung />
      <Gerobak tumpuk={f > tKer ? 18 : f > tMas ? 6 : 0} />
      <Orang who="jali" g={g} x={520} y={1060} h={560} eyes={f > tMas ? "wide" : "happy"} armR={f > tKer ? 150 : -15} />
      {f > tKer ? <Count at={tKer} to={300} dur={20} x={480} y={330} size={120} suffix=" BUNGKUS" label="kerupuk salah order 😱" /> : <Kartu at={6} x={440} y={110} w={720} head="GANTI USAHA" text="Gorengan ➜ SEBLAK" e="🔁" />}
      <Badge kind="khayalan" at={2} />
      <PN g={g} x={1730} y={1090} size={330} expr={f > tKer ? "ngakak" : "penasaran"} at={0} />
    </SceneWrap>
  );
};

/* ================= S03 Jali nawarin kontrak ================= */
export const S03: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tAsal = W("asal", 0, E * 0.3), tBayar = W("bayar", tAsal, E * 0.6);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Jalan warung />
      <Gerobak tumpuk={18} />
      <Orang who="lu" g={g} x={260} y={1060} h={540} eyes="wide" mouth="o" />
      <Orang who="jali" g={g} x={620} y={1060} h={600} eyes="happy" armR={70} flip />
      <Kartu at={tAsal} x={1280} y={330} w={820} head="KONTRAK 100 HARI" text="Makan CUMA seblak = Rp50.000/hari" e="📝" size={54} />
      {f > tBayar ? <Ikon k="uang" x={440} y={460} s={0.9} at={tBayar} rot={Math.sin(f / 6) * 6} /> : null}
    </SceneWrap>
  );
};

/* ================= S04 5 juta ================= */
export const S04: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tLu = W("lu", 0, E * 0.5);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Burst a="#15803D" b="#22C55E" />
      <Count at={4} to={5000000} dur={36} prefix="Rp" x={760} y={330} size={180} label="50 rebu × 100 hari" />
      {f > tLu ? <Ikon k="salaman" x={760} y={760} s={1.4} at={tLu} /> : null}
      <PN g={g} x={1640} y={1060} size={460} expr={f > tLu ? "songong" : "cinta"} at={0} acts={[["hop", tLu]]} />
    </SceneWrap>
  );
};

/* ================= S05 Hari 3 — endorfin ================= */
export const S05: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tIni = W("ini", 0, E * 0.25), tZat = W("zat", tIni, E * 0.45), tOtak = W("otak", tZat, E * 0.65), tEfek = W("efeknye:", tOtak, E * 0.88);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tIni} type="cut">
        <Jalan />
        <Kalender x={220} y={220} hari={3} at={2} />
        <Orang who="lu" g={g} x={900} y={1060} h={560} eyes="happy" mouth="grin" armR={120} holdR={<image href={A("sumpit.png")} x={-75} y={-70} width={150} height={141} transform="rotate(-20)" />} shake={2} />
        <Mangkok x={1200} y={750} s={0.85} lvl={5} />
        {[0, 1, 2].map((i) => <Ikon key={i} k="keringat" x={780 + i * 90} y={420 - ((f * 2 + i * 20) % 60)} s={0.45} />)}
        <PN g={g} x={1740} y={1090} size={330} expr="songong" at={0} />
      </Shot>
      <Shot from={tIni} to={tOtak} type="zoom">
        <Grad a="#FB7185" b="#881337" />
        <Badge kind="fakta" at={tIni} src="Caterina dkk., Nature (1997)" />
        <Big text="PEDES = SINYAL SAKIT" at={tIni + 4} y={90} size={110} />
        <Pin><Sensor x={760} y={540} at={Math.min(tZat, tIni + 10)} s={1.05} /></Pin>
        <Api x={1360} y={760} s={0.9} at={W("kebakaran,", tZat, tOtak - 10)} />
      </Shot>
      <Shot from={tOtak} to={E} type="flash">
        <Burst a="#DB2777" b="#F472B6" />
        <Kartu at={tOtak + 2} x={720} y={160} w={900} head="OTAK" text="Ngeluarin ENDORFIN 😌" e="🧠" size={60} />
        {f > tEfek ? <Kartu at={tEfek} x={720} y={520} w={900} head="EFEKNYE" text="Enak... pengen lagi 🔁" e="🌶️" size={60} color="#FEF3C7" /> : null}
        <PN g={g} x={1640} y={1060} size={460} expr={f > tEfek ? "cinta" : "happy"} at={tOtak} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S06 Engkong ================= */
export const S06: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg);
  const tNangis = W("nangis", 0, 60);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Jalan />
      <Orang who="engkong" g={g} x={820} y={1060} h={540} eyes={f > tNangis ? "closed" : "open"} mouth={f > tNangis ? "sad" : "smile"} armR={60} />
      <Prop n="cabai.png" x={1220} y={860} w={220} at={10} rot={-10} bob={6} />
      {f > tNangis ? [0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 770 + i * 90, top: 640 + ((f * 6) % 120), width: 18, height: 30, borderRadius: 10, background: "#38BDF8" }} />) : null}
      <PN g={g} x={1700} y={1080} size={380} expr="ngakak" talk={false} at={0} />
    </SceneWrap>
  );
};

/* ================= S07 Hari 15 ================= */
export const S07: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tSoal = W("soalnye", 0, E * 0.3), tLu = W("lu", tSoal, E * 0.72);
  const tKeluar = W("keluar", 0, E * 0.15);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tSoal} type="cut">
        <Grad a="#FDBA74" b="#9A3412" />
        <Kalender x={220} y={220} hari={15} at={2} />
        <Big text="MASUK PANAS 🔥" at={6} y={200} size={120} />
        {f > tKeluar ? <Big text="KELUAR LEBIH PANAS 🔥🔥" at={tKeluar} y={470} size={120} color="#FCA5A5" /> : null}
        <PN g={g} x={1700} y={1080} size={400} expr="takut" at={0} acts={[["tremble", tKeluar]]} />
      </Shot>
      <Shot from={tSoal} to={tLu} type="zoom">
        <Grad a="#FECDD3" b="#9F1239" />
        <Badge kind="fakta" at={tSoal} src="Caterina dkk., Nature (1997)" />
        <Kartu at={tSoal + 4} x={760} y={110} w={1000} text="Sensor TRPV1 ada di sepanjang saluran cerna" e="🫃" size={52} />
        <Usus x={760} y={660} n={20} s={0.95} at={tSoal + 10} />
        {[0, 1, 2, 3, 4].map((i) => <Api key={i} x={470 + i * 140} y={600 + (i % 2) * 120} s={0.32} n={3} at={tSoal + 20 + i * 6} />)}
      </Shot>
      <Shot from={tLu} to={E} type="whip">
        <Jalan />
        <Orang who="lu" g={g} x={760 + ((f - tLu) * 3) % 400} y={1060} h={540} eyes="sleepy" mouth="flat" armL={40} armR={-40} shake={3} />
        <Orang who="jali" g={g} x={1400} y={1060} h={560} eyes="side" armR={100} holdR={<svg width={140} height={110} viewBox="-70 -55 140 110" style={{ overflow: "visible" }}><g stroke="#1E1B2E" strokeWidth={5}><rect x={-60} y={-46} width={120} height={92} rx={8} fill="#FDE68A" /><rect x={-60} y={-46} width={18} height={92} fill="#B45309" /></g></svg>} flip />
        <Kartu at={W("hari", tLu, tLu + 40)} x={1400} y={140} w={620} head="CATETAN JALI" text="Hari 15: masih idup ✅" size={46} rot={2} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S08 Hari 30 — serat & gula ================= */
export const S08: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tPadahal = W("padahal", 0, E * 0.3), tTerus = W("terus", tPadahal, E * 0.55), tLu = W("lu", tTerus, E * 0.82);
  const gr = (fr: number) => { const t = (fr - tTerus) / 30; return 760 - 260 * Math.sin(Math.min(Math.PI, Math.max(0, t * 1.4))); };
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tPadahal} type="cut">
        <Grad a="#FEF3C7" b="#B45309" />
        <Kalender x={220} y={220} hari={30} at={2} />
        <Mangkok x={760} y={560} s={1.4} lvl={6} />
        <Kartu at={W("kenyang", 0, 40)} x={1360} y={220} w={620} text="Tepung: kerupuk, makaroni" e="🍜" size={46} />
        <Count at={W("nol.", 0, tPadahal - 10)} to={0} from={10} dur={14} x={1360} y={640} size={150} suffix=" g" label="serat" color="#A3E635" />
      </Shot>
      <Shot from={tPadahal} to={tTerus} type="zoom">
        <Grad a="#DCFCE7" b="#14532D" />
        <Badge kind="fakta" at={tPadahal} src="David dkk., Nature (2014)" />
        <Kartu at={tPadahal + 2} x={760} y={90} w={1000} text="Bakteri baik makannye SERAT 🥦" e="🦠" size={54} />
        <Usus x={760} y={640} n={Math.round(interpolate(f, [tPadahal + 20, tTerus - 10], [24, 6], clamp))} s={1} at={tPadahal + 6} />
      </Shot>
      <Shot from={tTerus} to={tLu} type="flash">
        <Grad a="#1E293B" b="#020617" />
        <Big text="GULA DARAH 🎢" at={tTerus + 2} y={90} size={110} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={200} y1={800} x2={1700} y2={800} stroke="#fff" strokeWidth={6} />
          <polyline fill="none" stroke="#F87171" strokeWidth={14} strokeLinecap="round" points={Array.from({ length: Math.max(2, Math.min(60, f - tTerus)) }, (_, i) => `${220 + i * 24},${gr(tTerus + i)}`).join(" ")} />
        </svg>
        <Kartu at={W("dua", tTerus, tTerus + 60)} x={1350} y={700} w={620} text="2 jam: laper + ngantuk 😴" size={44} />
      </Shot>
      <Shot from={tLu} to={E} type="whip">
        <Jalan night />
        <Orang who="lu" g={g} x={900} y={1060} h={520} eyes="closed" mouth="flat" sitting />
        <Mangkok x={900} y={860} s={0.8} lvl={4} steam={false} />
        <Ikon k="zzz" x={1040} y={460 - ((f * 2) % 80)} s={1.2} />
        <PN g={g} x={1700} y={1080} size={380} expr="ngakak" at={tLu} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S09 Hari 50 — air mati ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tLu = W("lu", 0, E * 0.3), tDi = W("di", tLu, E * 0.4), tKon = W("kontraknye", tDi, E * 0.6), tAmbil = W("ambil", tKon, E * 0.9);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tDi} type="cut">
        <Jalan />
        <Kalender x={220} y={220} hari={50} at={2} />
        <Kartu at={W("air", 0, 6)} x={1100} y={120} w={760} head="PENGUMUMAN RT" text="AIR PAM MATI se-gang 🚱" e="📢" size={50} color="#E0F2FE" />
        {f > tLu ? <Orang who="lu" g={g} x={900} y={1060} h={540} eyes="wide" mouth="o" armL={30} armR={-30} shake={5} at={tLu} /> : null}
      </Shot>
      <Shot from={tDi} to={tKon} type="whip">
        <WC />
        <Kartu at={tDi + 4} x={460} y={240} w={560} text="Isinye: KUAH SEBLAK 🌶️" size={48} rot={2} />
        <Badge kind="khayalan" at={tDi} />
      </Shot>
      <Shot from={tKon} to={E} type="zoom">
        <WC />
        <Kartu at={tKon + 2} x={760} y={100} w={900} head="KONTRAK" text={'"CUMA SEBLAK"'} e="📝" size={60} />
        <Gayung x={760} y={560} s={1.8} rot={f > tAmbil ? -35 : 0} />
        <PN g={g} x={1700} y={1080} size={400} expr={f > tAmbil ? "takut" : "mikir"} at={tKon} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S10 Cebok pertama ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tLima = W("lima", 0, E * 0.12), tKeb = W("kebakaran!", tLima, E * 0.2), tSensor = W("sensor", tKeb, E * 0.28), tRef = W("lu", tSensor, E * 0.55), tSoal = W("soalnye", tRef, E * 0.65);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tSensor} type="cut">
        <WC />
        {/* pintu WC ketutup — sopan */}
        <div style={{ position: "absolute", left: 640, top: 220, width: 420, height: 680, background: "#A16207", border: `10px solid ${C.ink}`, borderRadius: 12 }}>
          <div style={{ position: "absolute", right: 30, top: 330, width: 34, height: 34, borderRadius: 17, background: "#FDE68A", border: `5px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: 120, top: 80, fontFamily: DISPLAY, fontSize: 80, color: "#FDE68A" }}>WC</div>
        </div>
        {f < tKeb ? <Kartu at={4} x={1300} y={160} w={560} text="Anget... wangi kencur ☺️" size={46} /> : null}
        {f < tKeb ? <Prop n="kencur.png" x={1300} y={560} w={240} at={10} shadow={false} bob={6} /> : null}
        {f >= tLima && f < tKeb ? <Count at={tLima} to={5} from={1} dur={Math.max(4, tKeb - tLima)} x={860} y={120} size={150} /> : null}
        <Api x={860} y={900} s={1.4} at={tKeb} n={7} />
        {f >= tKeb ? <Big text="KEBAKARAN!!" at={tKeb} y={90} size={170} color="#FDE68A" /> : null}
        {f >= tKeb ? <AbsoluteFill style={{ background: "#DC2626", opacity: 0.15 + Math.abs(Math.sin(f / 3)) * 0.15 }} /> : null}
      </Shot>
      <Shot from={tSensor} to={tSoal} type="zoom">
        <Grad a="#FECDD3" b="#881337" />
        <Badge kind="fakta" at={tSensor} src="Caterina dkk. (1997); Weinberg, NEJM (1981)" />
        <Kartu at={tSensor + 2} x={720} y={100} w={1000} text="TRPV1 juga ada di KULIT & SELAPUT LENDIR" e="🧑‍🔬" size={50} />
        <Pin><Sensor x={720} y={620} at={tSensor + 10} s={0.95} label="SENSORNYE RAPET BANGET" /></Pin>
        <PN g={g} x={1660} y={1060} size={440} expr="kaget" at={tSensor} acts={[["shake", tRef]]} />
      </Shot>
      <Shot from={tSoal} to={E} type="flash">
        <Grad a="#FEF3C7" b="#92400E" />
        <Badge kind="fakta" at={tSoal} />
        <Pin><div style={{ position: "absolute", left: 150, top: 140, width: 760, scale: String(pop(f, tSoal + 2, 10)), background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, padding: 30, boxShadow: `0 12px 0 ${C.ink}` }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 64, color: C.ink }}>CAPSAICIN LARUT DI...</div>
          <div style={{ display: "flex", gap: 40, marginTop: 20 }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 80, color: "#16A34A" }}>✅ LEMAK 🛢️</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 80, color: "#DC2626", textDecoration: "line-through" }}>AIR 💧</div>
          </div>
        </div></Pin>
        <Kartu at={W("makin", tSoal, tSoal + 60)} x={760} y={640} w={900} text="Makin disiram kuah = makin RATA pedesnye 🔥" size={50} color="#FEE2E2" />
        <PN g={g} x={1660} y={1060} size={440} expr="nangis" at={tSoal} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S11 Jali teriak ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="whip">
      <Jalan />
      <Orang who="jali" g={g} x={960} y={1060} h={620} eyes="wide" armL={150} armR={150} shake={4} />
      <Bubble at={2} x={1200} y={200} w={560} text="ADA MALING?!" size={64} />
      <Ikon k="seru" x={720} y={300} s={1.2} at={0} rot={Math.sin(f / 3) * 10} />
    </SceneWrap>
  );
};

/* ================= S12 perih, gatel, kucing ================= */
export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tGat = W("hari", 20, E * 0.35), tKalau = W("kalau", tGat, E * 0.7), tKuc = W("dan", tKalau, E * 0.88);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tGat} type="cut">
        <Grad a="#BAE6FD" b="#0C4A6E" />
        <Kalender x={220} y={220} hari={51} at={2} />
        <Badge kind="fakta" at={4} />
        <Big text="PERIH 😖" at={W("perih.", 0, 8)} y={110} size={140} />
        <Garam x={620} y={420} n={5} at={W("asin,", 0, 20)} />
        <Kartu at={W("lecet", 0, 40)} x={960} y={620} w={1000} text="Garam + lecet = kayak luka kena air laut 🌊" size={50} />
      </Shot>
      <Shot from={tGat} to={tKuc} type="zoom">
        <Grad a="#D9F99D" b="#365314" />
        <Kalender x={220} y={220} hari={53} at={tGat} />
        <Big text="GATEEEL 😫" at={tGat + 2} y={100} size={140} />
        <Pin>{Array.from({ length: 14 }, (_, i) => <Ikon key={i} k={i % 3 ? "bakteri" : "jamur"} x={560 + (i % 7) * 140} y={380 + Math.floor(i / 7) * 120 + Math.sin(f / 6 + i) * 10} s={0.9} at={tGat + 12 + i * 2} rot={Math.sin(f / 7 + i) * 12} />)}</Pin>
        {f > tKalau ? <Kartu at={tKalau} x={960} y={610} w={1100} head="DERMATITIS IRITAN" text="merah, perih, gatel, sampe lecet" e="⚠️" size={48} color="#FEF9C3" /> : null}
        <Badge kind="fakta" at={tGat} src="DermNet / AAD" />
      </Shot>
      <Shot from={tKuc} to={E} type="whip">
        <Jalan />
        <Orang who="lu" g={g} x={760} y={1060} h={540} eyes="side" mouth="flat" armL={40} />
        {[0, 1, 2].map((i) => <Kucing key={i} x={1060 + i * 230} y={1070} s={0.9} at={tKuc + i * 8} col={["#F59E0B", "#9CA3AF", "#1F2937"][i]} flip />)}
        <Badge kind="khayalan" at={tKuc} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S13 Hari 70 garam & kebal ================= */
export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tBadan = W("badan", 0, E * 0.35), tTerus = W("terus", tBadan, E * 0.5), tIni = W("ini", tTerus, E * 0.62), tLu = W("lu", tIni, E * 0.92);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tBadan} type="cut">
        <Grad a="#E0F2FE" b="#1E3A8A" />
        <Kalender x={220} y={220} hari={70} at={2} />
        <Badge kind="fakta" at={4} src="Permenkes 30/2013 jo. 63/2015" />
        <Kartu at={W("kemenkes", 0, 20)} x={960} y={150} w={1000} head="ANJURAN" text="Garam maks ± 1 sendok teh sehari 🥄" size={52} />
        <Pin><Garam x={460} y={420} n={Math.min(8, 1 + Math.floor((f - 30) / 8))} at={W("tiga", 0, 50)} /></Pin>
      </Shot>
      <Shot from={tBadan} to={tIni} type="whip">
        <Jalan />
        <Orang who="lu" g={g} x={960} y={1060} h={560} eyes="sleepy" mouth="flat" belly={0.6} armL={30} armR={-30} />
        <Kartu at={tBadan + 2} x={1450} y={180} w={560} text="Muka sembab, jari bengkak 🫠" size={46} />
      </Shot>
      <Shot from={tIni} to={E} type="flash">
        <Grad a="#FCA5A5" b="#7F1D1D" />
        <Badge kind="fakta" at={tIni} src="Anand & Bley, Br J Anaesth (2011)" />
        <Kartu at={tIni + 2} x={720} y={100} w={1000} text="Sensor capek = kurang peka 🔕" e="😶" size={56} />
        <Stamp text="TAPI BUKAN BERARTI AMAN" at={W("tapi", tIni, tIni + 70)} x={720} y={440} color={C.red} rot={-5} />
        {f > tLu ? <Mangkok x={760} y={730} s={0.7} lvl={10} at={tLu} /> : null}
        <PN g={g} x={1660} y={1060} size={440} expr={f > tLu ? "songong" : "mikir"} at={tIni} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S14 Jali level 10 ================= */
export const S14: React.FC<SP> = ({ seg, g }) => (
  <SceneWrap seg={seg} inType="whip">
    <Jalan warung />
    <Orang who="jali" g={g} x={560} y={1060} h={600} eyes="wide" armL={140} armR={140} shake={3} />
    <Prop n="cabai.png" x={860} y={560} w={190} at={6} rot={-20} shadow={false} bob={8} />
    <Ikon k="tanya" x={960} y={330} s={1} at={12} />
  </SceneWrap>
);

/* ================= S15 Hari 85 tumbang ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tBang = W("bang", 0, E * 0.55);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tBang} type="cut">
        <Grad a="#DDD6FE" b="#3B0764" />
        <Kalender x={220} y={220} hari={85} at={2} />
        <Orang who="lu" g={g} x={960} y={1060} h={540} eyes="sleepy" mouth="sad" armL={5} armR={-5} shake={2} />
        {(["kursi", "napas", "pusing"] as const).map((k, i) => <Ikon key={i} k={k} x={i === 2 ? 960 : 1400 + (i % 2) * 180} y={i === 2 ? 560 : 300 + i * 200} s={0.9} at={10 + i * 18} />)}
      </Shot>
      <Shot from={tBang} to={E} type="whip">
        <Jalan />
        <div style={{ position: "absolute", left: ((f - tBang) * 14) % 2400 - 500, top: 0, width: 900, height: 1080 }}>
          <div style={{ position: "absolute", left: 120, top: 860, width: 560, height: 120, background: "#1F2937", borderRadius: 60, border: `8px solid ${C.ink}` }} />
          {[200, 600].map((x) => <div key={x} style={{ position: "absolute", left: x - 70, top: 920, width: 140, height: 140, borderRadius: 70, background: "#111", border: `8px solid ${C.ink}` }} />)}
          <Orang who="jali" g={g} x={360} y={900} h={420} eyes="open" armR={90} />
          <Orang who="lu" g={g} x={560} y={830} h={440} eyes="wide" mouth="o" armL={160} armR={160} />
        </div>
        <Kartu at={W("lu", tBang, tBang + 50)} x={1500} y={140} w={520} text="Berdiri di jok belakang 🛵" size={44} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S16 Dokter ================= */
export const S16: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tTerus = W("terus", 0, E * 0.4), tBau = W("kok", tTerus + 30, E * 0.65), tMas = W("mas.", tBau, E * 0.8);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Clinic>
        <Orang who="dokter" g={g} x={1260} y={1060} h={580} eyes={f > tBau ? "side" : "open"} armR={80} holdR={<image href={A("papan.png")} x={-60} y={-80} width={120} height={152} />} />
        <Orang who="lu" g={g} x={640} y={1060} h={520} eyes={f > tMas ? "closed" : "side"} mouth="flat" />
        {f < tTerus ? <Kartu at={6} x={1500} y={110} w={560} head="HASIL CEK" text="Tensi ⬆️ Serat ⬇️ Vitamin ⬇️" size={42} /> : null}
        {f > tBau ? <Ikon k="endus" x={1000} y={520} s={1} at={tBau} /> : null}
        {f > tMas ? <Big text="JANGAN BILANG SEBLAK..." at={tMas} y={110} size={110} color="#FDE68A" /> : null}
      </Clinic>
    </SceneWrap>
  );
};

/* ================= S17 ngedumel ================= */
export const S17: React.FC<SP> = ({ seg, g }) => (
  <SceneWrap seg={seg} inType="whip">
    <Jalan />
    <Orang who="lu" g={g} x={760} y={1060} h={540} eyes="open" mouth="flat" armR={90} />
    <Orang who="jali" g={g} x={1260} y={1060} h={560} eyes="open" flip />
    <Ikon k="kesel" x={760} y={420} s={1} at={4} />
  </SceneWrap>
);

/* ================= S18 Twist Jali ================= */
export const S18: React.FC<SP> = ({ seg, g }) => {
const W = useW(seg); const E = segFrames(seg);
  const tPAM = W("pam", 0, E * 0.15), tLagian = W("lagian", tPAM, E * 0.6);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tLagian} type="cut">
        <Jalan />
        <Orang who="jali" g={g} x={1100} y={1060} h={600} eyes="wide" armR={120} />
        <Kartu at={tPAM} x={700} y={120} w={760} head="FAKTA DARI JALI" text="PAM udah nyala dari HARI 51! 🚰" size={52} color="#DBEAFE" />
        <Badge kind="khayalan" at={2} />
      </Shot>
      <Shot from={tLagian} to={E} type="flash">
        <Burst a="#16A34A" b="#4ADE80" />
        <Orang who="jali" g={g} x={1100} y={1060} h={620} eyes="happy" mouth="grin" armL={30} armR={150} />
        <Stamp text="CEBOK KAGAK DIITUNG!" at={W("cebok", tLagian, tLagian + 40)} x={640} y={300} color={C.red} rot={-6} />
        <PN g={g} x={1720} y={1090} size={330} expr="ngakak" talk={false} at={tLagian} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S19 keran ================= */
export const S19: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tAir = W("air", 0, E * 0.25), tTiga = W("tiga", tAir, E * 0.5);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <WC keranOn={tAir} kuah>
        {f > tTiga ? <Count at={tTiga} to={35} dur={20} x={760} y={200} size={180} suffix=" HARI" label="padahal keran di sebelah lu 🤦" /> : null}
        <PN g={g} x={1700} y={1080} size={400} expr={f > tTiga ? "malu" : "kaget"} at={0} acts={[["recoil", tAir]]} />
      </WC>
    </SceneWrap>
  );
};

/* ================= S20 versi sehat ================= */
export const S20: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame(); const W = useW(seg); const E = segFrames(seg);
  const tCebok = W("dan", 0, E * 0.35), tBegitu = W("begitu", tCebok, E * 0.5), tIrit = W("iritasi", tBegitu, E * 0.72);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tCebok} type="cut">
        <Jalan warung />
        <Orang who="jali" g={g} x={560} y={1060} h={560} eyes="happy" armR={90} />
        <Mangkok x={1180} y={540} s={0.85} sehat at={10} />
        <Prop n="sawi.png" x={1450} y={620} w={160} at={18} shadow={false} />
        <Prop n="wortel.png" x={950} y={640} w={150} at={24} shadow={false} />
      </Shot>
      <Shot from={tCebok} to={tBegitu} type="whip">
        <WC kuah={false} keranOn={0}>
          <Kartu at={tCebok + 2} x={760} y={200} w={800} text="Air bersih + sabun" e="💧" size={60} />
          <Prop n="sabun.png" x={760} y={760} w={260} at={tCebok + 10} />
        </WC>
      </Shot>
      <Shot from={tBegitu} to={E} type="zoom">
        <Grad a="#DCFCE7" b="#14532D" />
        <Badge kind="fakta" at={tBegitu} src="David dkk. (2014); DermNet / AAD" />
        <Usus x={560} y={540} n={Math.round(interpolate(f, [tBegitu, tIrit], [6, 24], clamp))} s={0.9} at={tBegitu} />
        <Kartu at={tIrit} x={1340} y={260} w={760} text="Iritasi ringan biasanya membaik kalau pemicunye disetop" size={44} />
        <Kartu at={W("kalau", tIrit + 30, tIrit + 80)} x={1340} y={640} w={760} head="⚠️ PENTING" text="Lecet / infeksi? Periksa ke tenaga kesehatan" size={44} color="#FEF9C3" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S21 Hari 100 + penutup ================= */
export const S21: React.FC<SP> = ({ seg, g }) => {
const W = useW(seg); const E = segFrames(seg);
  const tMalem = W("malemnye", 0, E * 0.15), tSeblak = W("seblak", tMalem + 30, E * 0.45), tNah = W("nah,", tSeblak, E * 0.7);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tMalem} type="cut">
        <Burst a="#15803D" b="#4ADE80" />
        <Kalender x={260} y={280} hari={100} at={2} />
        <Count at={6} to={5000000} dur={24} prefix="Rp" x={1060} y={380} size={170} label="MENANG! 🏆" />
        <Orang who="lu" g={g} x={1060} y={1080} h={420} eyes="happy" mouth="grin" armL={160} armR={160} />
      </Shot>
      <Shot from={tMalem} to={tSeblak} type="fade">
        <WC kuah={false} keranOn={0} />
        <Big text="ADEM... 😌" at={W("adem.", tMalem, tMalem + 40)} y={120} size={150} color="#BAE6FD" />
      </Shot>
      <Shot from={tSeblak} to={tNah} type="zoom">
        <Grad a="#FDBA74" b="#7C2D12" />
        <Mangkok x={560} y={560} s={1.2} lvl={3} />
        <Kartu at={tSeblak + 2} x={1300} y={240} w={800} text="Seblak kagak salah ✅" size={60} />
        <Kartu at={W("dan", tSeblak, tSeblak + 60)} x={1300} y={560} w={800} text="Nyang salah: cuma seblak + salah tempat 🚽" size={50} color="#FEE2E2" />
      </Shot>
      <Shot from={tNah} to={E} type="flash">
        <Burst a="#DC2626" b="#F97316" />
        <Kartu at={tNah + 2} x={720} y={180} w={1000} head="KOMEN 👇" text="100 hari cuma 1 makanan, lu pilih apa?" e="💬" size={56} />
        <Stamp text="JANGAN JAWAB SEBLAK!" at={W("jangan", tNah, E - 40)} x={720} y={640} color={C.red} rot={-5} />
        <PN g={g} x={1640} y={1060} size={460} expr="happy" at={tNah} acts={[["jump", W("komen!", tNah, tNah + 30)]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#7C2D12,#DC2626)" }} />
      <Bokeh n={20} seed="esS" color="#FED7AA" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}><div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div></AbsoluteFill>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />)}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <PN g={g} x={1617} y={800} size={400} expr="happy" talk={false} at={30} />
      <div style={{ position: "absolute", left: 170, top: 650, width: 1200, fontFamily: FONT, fontSize: 24, color: "rgba(255,255,255,0.88)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Cerita khayalan untuk hiburan & edukasi. JANGAN DITIRU. Bukan saran medis. Tokoh Bang Jali, Engkong, dokter & tahu = karakter khayalan. Sumber: Caterina dkk. (Nature 1997); Anand & Bley (Br J Anaesth 2011); Weinberg (NEJM 1981); David dkk. (Nature 2014); Permenkes 30/2013 jo. 63/2015; DermNet / AAD. Suara narator dibuat dengan AI. Musik latar orisinal.
      </div>
    </SceneWrap>
  );
};
