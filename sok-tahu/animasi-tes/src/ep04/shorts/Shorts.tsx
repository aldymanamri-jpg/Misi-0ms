import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useCurrentFrame } from "../frame";
import { C, DISPLAY, FONT, HAND, pop, appear, clamp, Bokeh, Stamp, Grain } from "../lib";
import { Person, NYAK, JALI, LO, DINDA, BAPAK, BAPAK_RESMI, PASPAM, IYAH, ADEK } from "../People";
import { Shot, Bubble, HouseEnv, Burst } from "../kit";
import { PhoneUI, Notif, Car, Count } from "../World";
import { Emo } from "../Ojol";
import { Remote, Kaos, Book, OrgBox, Tape, Flashes, Gang, MangoTree, RumahDinas, Podium, Hall, Chamber } from "../Wapres";
import { VBig, VCaptions, VNarrator, VChrome, GiveFront, SD } from "./VKit";
import d1 from "./short1.json";
import d2 from "./short2.json";
import d3 from "./short3.json";
import d4 from "./short4.json";
import d5 from "./short5.json";

export const SDATA4 = [d1, d2, d3, d4, d5] as unknown as SD[];
const BLACK = "#15161A";
const WIN_TOP = 440;
const WIN_S = 0.95;

const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9-]/g, "");
const useWS = (d: SD) => (t: string, after = 0) => {
  for (const w of d.words) {
    const fr = Math.round(w.s * 30);
    if (fr >= after && norm(w.t) === norm(t)) return fr;
  }
  return after;
};

/** 1920x1080 scene window inside the vertical frame. cy = scene y that stays put while zooming */
const Win: React.FC<{ cx?: number; s?: number; cy?: number; children: React.ReactNode }> = ({ cx = 960, s = WIN_S, cy = 540, children }) => {
  const top = WIN_TOP + cy * (WIN_S - s);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: WIN_TOP, height: 1080 * WIN_S, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 540 - cx * s, top: top - WIN_TOP, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: WIN_TOP - 6, height: 12, background: C.ink }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: WIN_TOP + 1080 * WIN_S - 6, height: 12, background: C.ink }} />
    </>
  );
};
const Grad: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill style={{ background: `linear-gradient(${a}, ${b})` }} />;

/** headline in the top band: shows the latest entry (leaves room for the mascot on the right) */
const Titles: React.FC<{ items: [number, string, string?][]; y?: number; size?: number }> = ({ items, y = 330, size = 84 }) => {
  const f = useCurrentFrame();
  let k = -1;
  items.forEach(([at], i) => { if (f >= at) k = i; });
  if (k < 0) return null;
  const [at, t, col] = items[k];
  const sz = t.length > 26 ? size * 0.72 : t.length > 16 ? size * 0.85 : size;
  return (
    <div style={{ position: "absolute", left: 30, right: 230, top: y, translate: "0 -50%", textAlign: "center", scale: String(pop(f, at, 9)), rotate: "-2deg", fontFamily: DISPLAY, fontSize: sz, lineHeight: 1.0, color: col ?? C.yellow, WebkitTextStroke: `${sz / 18}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${sz / 14}px 0 ${C.ink}`, letterSpacing: 1 }}>
      {t}
    </div>
  );
};

const Fiksi: React.FC = () => (
  <div style={{ position: "absolute", right: 24, top: WIN_TOP + 1080 * WIN_S - 62, background: "rgba(0,0,0,0.55)", borderRadius: 12, padding: "4px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#fff" }}>cerita fiksi</div>
);

const Wrap: React.FC<{ d: SD; n: number; bg: [string, string]; mascot?: boolean; children: React.ReactNode }> = ({ d, n, bg, mascot = true, children }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Grad a={bg[0]} b={bg[1]} />
    <Bokeh n={14} seed={`v4${n}`} color="#fff" opacity={0.25} />
    {children}
    {mascot ? <VNarrator d={d} x={955} y={430} size={210} expr="songong" /> : null}
    <Fiksi />
    <VCaptions d={d} y={1575} />
    <GiveFront />
    <VChrome d={d} />
    <Grain />
    <Audio src={staticFile(`ep04/shorts/short${n}.wav`)} />
  </AbsoluteFill>
);

/* ============ SHORT 1: 4 mobil item ============ */
export const S4Short1: React.FC = () => {
  const d = SDATA4[0];
  const f = useCurrentFrame();
  const W = useWS(d);
  const P2 = 623;
  const tRem = W("remot"), tJam2 = W("jam", tRem + 1), tEmp = W("empat", tJam2), tOr = W("orang", tJam2), tSel = W("selamat", tJam2);
  const tBeng = W("bengong", tSel), tJat = W("jatoh", tSel);
  const tNy = W("nyokap", P2 - 10), tAd = W("adek", tNy), tBp = W("bapak", tAd), tYa = W("ya", tBp), tMandi = W("mandi", tYa);
  const camD = interpolate(f, [P2, tAd - 10, tAd + 5, tBp - 5, tBp + 10], [640, 640, 1320, 1320, 960], clamp);
  return (
    <Wrap d={d} n={1} bg={["#FDE68A", "#F59E0B"]}>
      <Shot from={0} to={tJam2} type="cut">
        <Win cx={interpolate(f, [0, tJam2], [760, 1120])} s={interpolate(f, [0, tJam2], [1.0, 1.12])} cy={760}>
          <Gang mode="morning">
            <Person p={BAPAK} x={interpolate(f, [0, tJam2], [700, 1150])} y={1060} h={560} eyes="side" mouth="flat" lookX={-10 + Math.sin(f / 9) * 14} armL={30} armR={50} />
          </Gang>
          <Emo e="🔍" x={interpolate(f, [tRem, tJam2], [1000, 1300], clamp)} y={520} size={120} at={tRem} />
        </Win>
      </Shot>
      <Shot from={tJam2} to={tSel} type="whip">
        <Win cx={980} s={interpolate(f, [tJam2, tSel], [0.95, 1.05])} cy={900}>
          <Gang mode="morning">
            {[0, 1, 2, 3].map((i) => (
              <Car key={i} x={interpolate(f, [tEmp + i * 6, tEmp + 26 + i * 6], [2300, 480 + i * 300], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) })} y={1010} s={0.95} color={BLACK} flip />
            ))}
            {f > tOr ? [0, 1].map((i) => <Person key={i} p={PASPAM} x={interpolate(f, [tOr, tOr + 25], [700 + i * 380, 820 + i * 330], clamp)} y={1080} h={520} mouth="flat" armL={10} armR={i ? 70 : 10} />) : null}
          </Gang>
          <Emo e="🚪✊" x={1350} y={430} size={120} at={W("ngetok", tJam2)} />
        </Win>
      </Shot>
      <Shot from={tSel} to={P2} type="zoom">
        <Win cx={980} s={interpolate(f, [tSel, P2], [1.05, 1.2])} cy={700}>
          <HouseEnv mode="morning" doorOpen={1}>
            <Person p={BAPAK} x={800} y={1060} h={600} eyes={f > tBeng ? "wide" : "open"} mouth={f > tBeng ? "o" : "flat"} armL={f < tJat ? 70 : 20} armR={20} />
            <Person p={PASPAM} x={1200} y={1070} h={620} mouth="smile" armR={40} flip />
          </HouseEnv>
          <Remote x={660} y={interpolate(f, [tJat, tJat + 12], [700, 1010], { ...clamp, easing: (t) => t * t })} s={0.9} rot={interpolate(f, [tJat, tJat + 12], [0, 160], clamp)} />
        </Win>
        <Bubble at={tSel} out={tBeng - 2} x={300} y={480} w={720} text="Selamat pagi, Bapak Wakil Presiden." size={50} tail="right" />
        <Emo e="📺❓" x={200} y={1300} size={110} at={tJat} />
      </Shot>
      <Shot from={P2} to={d.frames} type="whip">
        <Win cx={camD} s={1.05} cy={800}>
          <HouseEnv mode="morning" doorOpen={0.6}>
            <Person p={NYAK} x={520} y={1060} h={540} eyes="wide" mouth="open" armR={110} talking={f > tNy && f < tAd} />
            <Person p={ADEK} x={1400} y={1070} h={430} eyes="happy" mouth="grin" armL={150} armR={150} talking={f > tAd && f < tBp} />
            <Person p={BAPAK} x={interpolate(f, [tMandi, tMandi + 30], [960, 2300], clamp)} y={1060} h={580} eyes={f > tYa ? "happy" : "open"} mouth="smile" armR={f > tMandi ? 130 : 20} holdR={f > tMandi ? <text x={-30} y={0} fontSize={70}>🧴</text> : undefined} talking={f > tYa && f < tMandi + 10} />
          </HouseEnv>
        </Win>
        <Bubble at={tNy + 4} out={tAd - 4} x={60} y={470} w={760} text="Terus nyang jagain warung siape?!" size={52} />
        <Bubble at={tAd + 2} out={tBp - 4} x={260} y={470} w={720} text="Berarti sekarang kite kaya?" size={52} tail="right" />
        <Bubble at={tYa} x={120} y={470} w={840} text="Ya udah lah ya. Bapak mandi dulu." size={56} />
        <Stamp text="LEGENDARIS" at={W("legendaris", tBp)} x={760} y={1320} rot={8} size={84} />
      </Shot>
      <Titles
        items={[
          [0, "JAM 5 PAGI"],
          [tRem, "REMOT DI MANE?!", "#fff"],
          [tJam2, "JAM 7 PAGI..."],
          [tEmp, "4 MOBIL ITEM 😳", "#fff"],
          [tSel, "\"SELAMAT PAGI, PAK WAPRES\""],
          [tBeng, "BENGONG.", "#fff"],
          [P2, "REAKSI ORANG RUMAH"],
        ]}
      />
    </Wrap>
  );
};

/* ============ SHORT 2: pidato pertama ============ */
export const S4Short2: React.FC = () => {
  const d = SDATA4[1];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tBaca = W("baca"), tBer = W("berhenti", tBaca), tLepas = W("lepas", tBaca), tBB = W("bapak-bapak", tLepas), tRu = W("ruangan", tBB), tTer = W("terus", tRu), tKet = W("ketawa", tTer), tTrend = W("trending", tTer);
  return (
    <Wrap d={d} n={2} bg={["#7F1D1D", "#450A0A"]}>
      <Shot from={0} to={tRu} type="cut">
        <Win cx={960} s={interpolate(f, [0, tBer, tBer + 20, tRu], [0.95, 1.05, 1.5, 1.55], clamp)} cy={520}>
          <Hall seats={3}>
            <Podium x={960} y={900} s={1.1} />
            <Person p={f > tLepas + 6 ? { ...BAPAK_RESMI, glasses: false } : BAPAK_RESMI} x={960} y={740} h={500} eyes={f > tBB ? "happy" : "open"} mouth="smile" armR={f > tLepas && f < tLepas + 25 ? 150 : 20} talking={f > tBB && f < tRu} />
          </Hall>
          <Emo e="📄" x={700} y={560} size={120} at={W("teksnye")} />
        </Win>
        <Bubble at={tBB} x={140} y={480} w={800} text="Bapak-bapak, ibu-ibu, udah pada makan belom?" size={54} />
      </Shot>
      <Shot from={tRu} to={tTer} type="cut">
        <Win cx={960}>
          <Hall seats={4} />
          <Emo e="🦗" x={1200} y={760} size={100} at={tRu + 10} />
          <Emo e="🎧❓" x={760} y={560} size={170} at={W("penerjemah", tRu)} />
        </Win>
        <VBig text="PENERJEMAH BINGUNG" at={W("penerjemah", tRu)} y={1360} size={70} color={C.yellow} />
      </Shot>
      <Shot from={tTer} to={d.frames} type="flash">
        <Win cx={960} s={interpolate(f, [tTer, d.frames], [0.95, 1.05])}>
          <Hall seats={4} laugh={1} />
          <Flashes at={tKet} n={10} />
          <Emo e="😂" x={600} y={520} size={150} at={tKet} />
          <Emo e="🤣" x={1320} y={480} size={150} at={tKet + 4} />
        </Win>
        {f >= tTrend ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, scale: String(pop(f, tTrend)) }}>
            <PhoneUI x={540} y={1000} h={700} bg="#fff">
              <div style={{ padding: "80px 24px", fontFamily: FONT }}>
                <div style={{ fontWeight: 900, fontSize: 34, color: "#B91C1C" }}>🔥 TRENDING</div>
                {["#1 Wapres: udah makan belom?", "#2 Penerjemah bingung", "#3 Sarung Pak Wapres"].map((t, i) => (
                  <div key={t} style={{ marginTop: 26, fontWeight: 800, fontSize: 28, color: C.ink, opacity: appear(f, tTrend + 4 + i * 6) }}>{t}</div>
                ))}
              </div>
            </PhoneUI>
          </div>
        ) : null}
      </Shot>
      <Titles
        items={[
          [0, "HARI 3: PIDATO PERTAMA", "#fff"],
          [tBer, "...BERHENTI."],
          [tBB, "\"UDAH PADA MAKAN BELOM?\""],
          [tRu, "HENING... 🦗", "#fff"],
          [tKet, "SEMUA KETAWA! 😂"],
          [tTrend, "TRENDING #1 🔥", "#fff"],
        ]}
      />
    </Wrap>
  );
};

/* ============ SHORT 3: gaji wapres ============ */
export const S4Short3: React.FC = () => {
  const d = SDATA4[2];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tGaji = W("gaji"), tPok = W("pokok", tGaji), tTunj = W("tunjangan"), tTot = W("total"), tLum = W("lumayan"), tBp = W("bapak", tLum);
  const fas: [string, string, string][] = [
    ["🏛️", "RUMAH DINAS", "rumah"],
    ["🚘", "MOBIL", "mobil"],
    ["🧑‍💼", "AJUDAN", "ajudan"],
    ["🛡️", "KAWAL 24 JAM", "pengawalan"],
  ];
  return (
    <Wrap d={d} n={3} bg={["#14532D", "#052E16"]}>
      <Shot from={0} to={tLum} type="cut">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #166534, #052E16 80%)" }} />
        <Bokeh n={20} seed="gaji4" color="#FDE68A" opacity={0.3} />
        {[
          [tPok, "GAJI POKOK", 20, 560],
          [tTunj, "+ TUNJANGAN", 22, 820],
        ].map(([at, label, to, y]) =>
          f >= (at as number) ? (
            <React.Fragment key={label as string}>
              <div style={{ position: "absolute", left: 80, top: (y as number) - 70, scale: String(pop(f, at as number)), transformOrigin: "0 50%", background: "#22C55E", border: `6px solid ${C.ink}`, borderRadius: 20, padding: "6px 22px", fontFamily: DISPLAY, fontSize: 52, color: "#fff" }}>{label as string}</div>
              <Count at={(at as number) + 6} dur={28} to={to as number} fmt={(n) => `±Rp${Math.round(n)} JUTA`} size={120} x={540} y={(y as number) + 70} color={C.yellow} />
            </React.Fragment>
          ) : null,
        )}
        <div style={{ position: "absolute", left: 90, right: 90, top: 1050, height: 10, background: "#fff", opacity: appear(f, tTot) }} />
        <Count at={tTot} dur={30} to={42} fmt={(n) => `± Rp${Math.round(n)} JUTA`} size={150} x={540} y={1190} color="#fff" />
        <div style={{ position: "absolute", left: 60, right: 60, top: 1300, textAlign: "center", fontFamily: FONT, fontSize: 28, color: "rgba(255,255,255,0.8)", opacity: appear(f, W("menurut")) }}>*angka nyang sering dikutip media, dibulatkan</div>
        {f < tPok ? <Emo e="💰🤔" x={540} y={850} size={220} at={6} /> : null}
      </Shot>
      <Shot from={tLum} to={tBp} type="whip">
        <Win cx={960} s={interpolate(f, [tLum, tBp], [0.95, 1.05])} cy={900}>
          <AbsoluteFill style={{ background: "linear-gradient(#BAE6FD,#E0F2FE)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#86C56B" }} />
          <RumahDinas x={960} y={910} s={1.0} />
          <Car x={interpolate(f, [W("mobil", tLum), W("mobil", tLum) + 25], [2200, 1300], clamp)} y={1040} s={1.1} color={BLACK} flip />
        </Win>
        {fas.map(([e, t, w], i) =>
          f >= W(w, tLum) ? (
            <div key={t} style={{ position: "absolute", left: 50 + (i % 2) * 500, top: 1110 + Math.floor(i / 2) * 150, width: 480, display: "flex", alignItems: "center", gap: 14, scale: String(pop(f, W(w, tLum))), background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 22, padding: "10px 18px", boxShadow: `0 8px 0 ${C.ink}` }}>
              <div style={{ fontSize: 64 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 46, color: C.ink }}>{t}</div>
            </div>
          ) : null,
        )}
      </Shot>
      <Shot from={tBp} to={d.frames} type="zoom">
        <Win cx={820} s={interpolate(f, [tBp, d.frames], [1.15, 1.05])} cy={800}>
          <AbsoluteFill style={{ background: "linear-gradient(#BAE6FD,#E0F2FE)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#86C56B" }} />
          <RumahDinas x={1350} y={910} s={0.8} />
          <MangoTree x={480} y={1000} s={1.2} />
          <Person p={BAPAK_RESMI} x={860} y={1070} h={560} eyes="wide" mouth="grin" lookX={-12} headTilt={-8} armR={150} />
        </Win>
        <Bubble at={W("rumah", tBp)} x={200} y={480} w={760} text="Rumah dinasnye ada pohon mangganye kagak?" size={52} />
        <Emo e="🥭" x={250} y={1350} size={120} at={W("mangganye", tBp)} />
      </Shot>
      <Titles
        items={[
          [0, "GAJI WAPRES BERAPE? 💰"],
          [tLum, "LUMAYAN... TAPI KAGAK SE-WAH ITU", "#fff"],
          [tBp, "PERTANYAAN PALING PENTING:"],
        ]}
      />
    </Wrap>
  );
};

/* ============ SHORT 4: paspampres + kampung ============ */
export const S4Short4: React.FC = () => {
  const d = SDATA4[3];
  const f = useCurrentFrame();
  const W = useWS(d);
  const P2 = 816;
  const tPas = W("paspampres"), tTerm = W("termasuk"), tGang = W("gang"), tDis = W("disterilin", tGang), tKang = W("kangkungnye", tGang), tBang = W("bang", tGang);
  const tDia = W("dia", tBang), tGue = W("gue", tBang), tSur = W("disuruh", tBang);
  const tAsp = W("diaspal", P2 - 10), tWar = W("warung", tAsp), tHar = W("harga", tWar), tAda = W("ada", tHar), tDan = W("dan", tAda), tSer = W("seratus", tDan);
  return (
    <Wrap d={d} n={4} bg={["#1E293B", "#0F172A"]}>
      <Shot from={0} to={tGang} type="cut">
        <Win cx={interpolate(f, [0, tPas, tPas + 30], [700, 700, 1000], clamp)} s={1.0} cy={800}>
          <HouseEnv mode="day" doorOpen={0.4}>
            {[0, 1, 2].map((i) => (
              <Person key={i} p={PASPAM} x={interpolate(f, [tPas + i * 5, tPas + 20 + i * 5], [2200, 1120 + i * 200], clamp)} y={1070} h={560} mouth="flat" armR={i === 1 ? 80 : 10} flip />
            ))}
            <Person p={NYAK} x={460} y={1060} h={500} eyes="wide" mouth="o" />
            <Person p={ADEK} x={660} y={1070} h={400} eyes="wide" mouth="o" />
            <Person p={{ ...BAPAK, sarung: undefined, shirt: "#10B981", shirtShade: "#059669", glasses: false, mustache: false, belly: 0, hair: "short", hairColor: "#2A1A12" }} x={860} y={1070} h={500} eyes="wide" mouth="o" />
          </HouseEnv>
        </Win>
        <Stamp text="TERMASUK LU!" at={tTerm} x={540} y={1320} rot={-8} size={90} />
      </Shot>
      <Shot from={tGang} to={tBang} type="whip">
        <Win cx={1000} s={1.05} cy={800}>
          <Gang mode="day">
            <Person p={IYAH} x={820} y={1070} h={520} eyes="wide" mouth="o" armL={40} armR={70} />
            <Person p={PASPAM} x={1180} y={1080} h={560} mouth="flat" armR={90} holdR={<text x={-40} y={10} fontSize={80}>🥬</text>} flip />
          </Gang>
          <Tape y={260} at={tDis} />
        </Win>
        <Count at={tKang} dur={Math.max(20, tBang - tKang - 10)} from={1} to={27} fmt={(n) => `🥬 x${Math.round(n)}`} size={110} x={540} y={1330} color="#4ADE80" />
      </Shot>
      <Shot from={tBang} to={P2} type="zoom">
        <Win cx={960} s={interpolate(f, [tBang, P2], [1.1, 1.0])} cy={800}>
          <Gang mode="day">
            <Person p={JALI} x={760} y={1070} h={560} eyes={f > tDia ? "wide" : "open"} mouth={f > tDia ? "open" : "smile"} armR={f > tDia ? 140 : 20} talking={f > tDia} />
            <Person p={PASPAM} x={1180} y={1080} h={580} mouth="flat" armR={95} flip />
          </Gang>
        </Win>
        <VBig text="PINDAH, BANG." at={tSur} out={tGue - 2} y={560} size={80} color="#fff" />
        <Bubble at={tGue} x={80} y={470} w={860} text="Gue udah nongkrong di sini dari zaman bapak lu belom kawin!" size={44} />
      </Shot>
      <Shot from={P2} to={tAda} type="whip">
        <Win cx={interpolate(f, [P2, tWar, tWar + 20], [960, 960, 1080], clamp)} s={1.0} cy={800}>
          <Gang mode="day" paved={interpolate(f, [tAsp, tAsp + 15], [0, 1], clamp)}>
            <Person p={IYAH} x={820} y={1070} h={520} eyes="happy" mouth="grin" armR={150} />
            {f > tWar ? [0, 1, 2].map((i) => <Person key={i} p={i % 2 ? DINDA : LO} x={1080 + i * 170} y={1080} h={430} eyes="happy" mouth="grin" armR={130} holdR={<text x={-30} y={0} fontSize={60}>📱</text>} />) : null}
          </Gang>
          <Flashes at={tWar} n={8} seed="iyah4" />
        </Win>
        <VBig text="📸 SPOT FOTO" at={tWar} out={tHar - 1} y={1340} size={80} color={C.yellow} />
        <Count at={tHar} dur={25} from={800} to={1500} fmt={(n) => `🏠 Rp${Math.round(n)} RB/bln`} size={84} x={540} y={1340} color="#F87171" />
      </Shot>
      <Shot from={tAda} to={tDan} type="whip">
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#E0E7FF,#A5B4FC)" }} />
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <Person p={[{ ...LO, tie: undefined, shirt: "#F59E0B", shirtShade: "#D97706", mustache: true }, DINDA, { ...LO, tie: undefined, shirt: "#8B5CF6", shirtShade: "#6D28D9", glasses: true }][i]} x={200 + i * 340} y={1360} h={460} eyes="happy" mouth="grin" armR={60} armL={60} />
            <div style={{ position: "absolute", left: 60 + i * 340, top: 780, width: 280, textAlign: "center", scale: String(pop(f, tAda + i * 6)), background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 14, fontFamily: HAND, fontSize: 36, color: C.ink, padding: "6px 0" }}>"SEPUPU JAUH"</div>
          </React.Fragment>
        ))}
        <Stamp text="KENAL AJE KAGAK" at={W("kenal", tAda)} x={540} y={620} rot={-6} size={80} />
      </Shot>
      <Shot from={tDan} to={d.frames} type="zoom">
        <Win cx={900} s={interpolate(f, [tDan, d.frames], [1.1, 1.0])} cy={800}>
          <Gang mode="day" paved={1}>
            <Person p={JALI} x={640} y={1070} h={560} eyes="happy" mouth="grin" armR={140} />
          </Gang>
          <Kaos x={1150} y={560} s={1.0} text="GUE TETANGGANYE WAPRES" rot={-4} />
        </Win>
        <Count at={tSer} dur={25} to={100} fmt={(n) => `LAKU ${Math.round(n)} BIJI!`} size={100} x={540} y={1340} color={C.yellow} />
      </Shot>
      <Titles
        items={[
          [0, "HARI 1 JADI ANAK WAPRES", "#fff"],
          [tPas, "PASPAMPRES DATENG!"],
          [tGang, "GANG DISTERILIN!", "#fff"],
          [tBang, "BANG JALI DIUSIR 😭"],
          [P2, "EFEKNYE KE KAMPUNG", "#fff"],
          [tAsp, "GANG DIASPAL!"],
          [tHar, "KONTRAKAN NAIK 📈", "#fff"],
          [tAda, "NGAKU-NGAKU SODARA"],
          [tDan, "BANG JALI JUALAN KAOS", "#fff"],
        ]}
      />
    </Wrap>
  );
};

/* ============ SHORT 5: pasal 8 ============ */
export const S4Short5: React.FC = () => {
  const d = SDATA4[4];
  const f = useCurrentFrame();
  const W = useWS(d);
  const tNah = W("nah"), tNorm = W("normalnye"), tTapi = W("tapi", tNorm), tDi = W("di", W("hari", tTapi)), tMung = W("mungkin", tDi), tPok = W("pokoknye", tDi), tMen = W("menang", tPok);
  const steps: [string, string, number][] = [
    ["💺", "Kursi Wapres kosong", W("kosong", tTapi)],
    ["✉️", "Presiden usul 2 nama", W("dua", tTapi)],
    ["🏛️", "MPR sidang & milih", W("mpr", tTapi)],
  ];
  return (
    <Wrap d={d} n={5} bg={["#1E3A8A", "#172554"]} mascot={f >= tNorm}>
      <Shot from={0} to={tNorm} type="cut">
        <Burst a="#1E3A8A" b="#1D4ED8" speed={0.2} />
        <VNarrator d={d} x={540} y={1150} size={560} expr="mikir" />
        <VBig text="NAH..." at={tNah} y={620} size={130} />
      </Shot>
      <Shot from={tNorm} to={tTapi} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#E0F2FE,#93C5FD)" }} />
        <OrgBox x={300} y={620} at={W("presiden", tNorm)} text="PRESIDEN" color="#2563EB" w={420} />
        <OrgBox x={780} y={620} at={W("wapres", tNorm)} text="WAPRES" color="#2563EB" w={420} />
        <Emo e="🗳️" x={540} y={1000} size={260} at={W("dipilih", tNorm)} />
        <VBig text="DIPILIH RAKYAT DI PEMILU" at={W("pemilu", tNorm) - 6} y={1330} size={66} color="#fff" rot={0} />
      </Shot>
      <Shot from={tTapi} to={tDi} type="whip">
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #FEF3C7, #F59E0B)" }} />
        <Book x={540} y={700} w={300} title="UUD 1945" sub="Pasal 8 ayat 2" at={W("uud", tTapi)} />
        {steps.map(([e, t, at], i) =>
          f >= at ? (
            <div key={t} style={{ position: "absolute", left: 50, right: 50, top: 960 + i * 140, scale: String(pop(f, at)), display: "flex", alignItems: "center", gap: 20, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 26px", boxShadow: `0 10px 0 ${C.ink}` }}>
              <div style={{ fontSize: 70 }}>{e}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 56, color: C.ink }}>{`${i + 1}. ${t}`}</div>
            </div>
          ) : null,
        )}
        <Count at={W("enam", tTapi)} dur={25} to={60} fmt={(n) => `MAKS. ${Math.round(n)} HARI`} size={100} x={540} y={1430} color="#DC2626" />
      </Shot>
      <Shot from={tDi} to={tPok} type="zoom">
        <AbsoluteFill style={{ background: "linear-gradient(#FDF2F8,#FBCFE8)" }} />
        {f < tMung ? (
          <>
            <Emo e="💺" x={540} y={760} size={300} at={tDi} />
            <Stamp text="MUNDUR (FIKSI)" at={W("mundur", tDi)} x={540} y={600} rot={-8} size={84} />
            <VBig text="CARI NYANG DEKET SAMA RAKYAT" at={W("presiden", tDi)} out={W("nama", tDi) - 1} y={1080} size={64} color="#fff" rot={2} />
            <Emo e="📜" x={540} y={1080} size={200} at={W("nama", tDi)} />
            <VBig text="NAMA BAPAK LU MASUK?!" at={W("nama", tDi)} y={1300} size={78} color={C.yellow} />
          </>
        ) : (
          <>
            <PhoneUI x={540} y={900} h={760} bg="#111">
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#D6C4A8,#8A7556)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160, background: "#5B4A36" }} />
              <Person p={{ ...BAPAK, shirt: "#E5E7EB" }} x={180} y={660} h={400} eyes="happy" mouth="grin" armR={120} armL={60} />
              <div style={{ position: "absolute", left: 16, top: 56, fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#fff", textShadow: "0 2px 4px #000" }}>benerin got kampung sendirian 🫡</div>
            </PhoneUI>
            <Notif at={W("viral", tMung)} x={100} y={1290} text="🔥 VIRAL · 18 juta views" icon="📈" w={600} />
          </>
        )}
      </Shot>
      <Shot from={tPok} to={d.frames} type="flash">
        <Win cx={960} s={interpolate(f, [tPok, d.frames], [0.95, 1.05])}>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #3F2A12, #120A04 85%)" }} />
          <Chamber at={tPok} voteAt={W("milih", tPok)} />
          <Flashes at={tMen} n={12} />
        </Win>
      </Shot>
      <Titles
        items={[
          [0, "EMANG BISA TIBA-TIBA JADI WAPRES?", "#fff"],
          [tNorm, "NORMALNYE: SEPAKET"],
          [tTapi, "TAPI ADA PINTU DARURAT!", "#fff"],
          [tDi, "DI CERITA KITE..."],
          [tPok, "SIDANG MPR", "#fff"],
          [tMen, "BAPAK LU MENANG! 🎉"],
        ]}
      />
    </Wrap>
  );
};
