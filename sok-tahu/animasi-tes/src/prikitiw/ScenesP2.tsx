import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { useCurrentFrame } from "../ep04/frame";
import { Bokeh, Kinetic, SceneWrap, Stamp, InfoCard, segFrames } from "../ep04/lib";
import { Shot, Bubble, Burst, DayTag, SubscribeBtn } from "../ep04/kit";
import { Person } from "../ep04/People";
import { LU, IYAH, JALI } from "../ep04/People";
import { KID } from "../ep04/Ojol";
import { PhoneUI, Big, IndoMap } from "../ep04/World";
import { Emo } from "../ep04/Ojol";
import { Book } from "../ep04/Wapres";
import { ODIN } from "../s25/Invasi";
import { SP, useW, PN, Tahu, Badge, Photo, RetroTV, IGPost, TimeCart, YearBig, yearAt, Warp, Studio, Pointer, Panel, Line, Notes2, C, DISPLAY, FONT, clamp, pop, appear } from "./kitp";

const Grad: React.FC<{ a: string; b: string }> = ({ a, b }) => <AbsoluteFill style={{ background: `radial-gradient(circle at 40% 40%, ${a}, ${b} 80%)` }} />;

/* ================= S09 BAB 4: album ================= */
export const S09: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tAlbum = W("album"), tCover = W("covernye"), tGue = W("gue", tCover), tFals = W("fals", tGue);
  const songs: [string, number][] = [["Susis", W("susis", W("unggulannye"))], ["Be Happy", W("be", W("unggulannye"))], ["Memendam Rasa", W("memendam")]];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tGue} type="cut">
        <Grad a="#FBCFE8" b="#831843" />
        <Bokeh n={18} seed="alb" color="#fff" opacity={0.35} />
        <InfoCard at={W("susis")} x={90} y={120} w={620} title="Lagu “Susis”" sub="Suami Sieun Istri · laris manis" color="#F472B6" />
        {/* spinning CD behind cover */}
        {f >= tAlbum ? (
          <div style={{ position: "absolute", left: interpolate(f, [tAlbum, tAlbum + 20], [760, 1060], clamp), top: 260, width: 520, height: 520, borderRadius: "50%", background: "conic-gradient(#E5E7EB,#A5B4FC,#F9A8D4,#FDE68A,#E5E7EB)", border: `6px solid ${C.ink}`, rotate: `${f * 4}deg` }}>
            <div style={{ position: "absolute", left: 210, top: 210, width: 100, height: 100, borderRadius: "50%", background: "#111", border: `6px solid ${C.ink}` }} />
          </div>
        ) : null}
        <Photo src="b4-album-prikitiew.jpg" at={tAlbum} x={780} y={520} w={540} h={540} rot={-3} frame="plain" credit="DH Production" enter="slide" zoom={f >= tCover ? [1.0, 1.15] : [1, 1.03]} origin="50% 55%" />
        <Big text="PRIKITIEW!" at={W("lah")} x={780} y={160} size={150} color={C.yellow} rot={-4} />
        <Panel at={songs[0][1]} x={1550} y={300} w={560} title="⭐ LAGU UNGGULAN" color="#FFF1F2">
          {songs.map(([s, at], i) => <Line key={i} at={at} size={50}>🎵 {s}</Line>)}
        </Panel>
        <Badge kind="fakta" at={4} src="detikHOT, cover album" />
      </Shot>
      <Shot from={tGue} to={E} type="zoom">
        <Grad a="#1F2937" b="#030712" />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 500px 700px at 900px 700px, rgba(255,240,200,0.35), transparent 70%)" }} />
        <Tahu g={g} x={900} y={900} size={560} expr={f > tFals ? "malu" : "semangat"} acts={[["shake", tFals]]} />
        <div style={{ position: "absolute", left: 1080, top: 560, fontSize: 130, rotate: "-20deg" }}>🎤</div>
        <Notes2 x={1000} y={420} at={tGue} color="#A3A3A3" />
        <Bubble at={W("produser", tGue)} x={1250} y={180} w={560} text="JANGAN, TAHU! 🙅" size={60} tail="right" />
        <Big text="FALS! 😵" at={tFals} x={500} y={300} size={160} color="#F43F5E" rot={-8} />
        <Badge kind="khayalan" at={tGue} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S10 subscribe ================= */
export const S10: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const tSub = W("subscribe"), tOke = W("oke");
  return (
    <SceneWrap seg={seg} inType="whip">
      {f < tOke ? <Grad a="#BAE6FD" b="#1E3A8A" /> : <Warp hue={200} speed={2.2} />}
      <TimeCart g={g} x={960} y={780} s={1.2} lift={0.7} sputter={f < tSub + 20} expr={f < tSub + 20 ? "takut" : "semangat"} year={f >= tOke ? yearAt(f, tOke, 70, 2012, 2019) : "2012"} />
      <SubscribeBtn at={tSub + 6} x={960} y={200} />
      <Big text="MOGOK?! 💨" at={W("batuk-batuk")} x={420} y={420} size={110} color="#fff" rot={-6} />
      <YearBig f={f} at={tOke} dur={70} from={2012} to={2019} x={1500} y={430} size={150} />
    </SceneWrap>
  );
};

/* ================= S11 BAB 5: Ini Talkshow ================= */
export const S11: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  
  const tDan = W("dan"), tBukan = W("bukan", tDan);
  const tvX = 700, tvY = 520, tvW = 1000; // screen origin
  const sx = tvX - tvW / 2 + tvW * 0.06, sy = tvY - (tvW * 0.72) / 2 + tvW * 0.72 * 0.08; // screen top-left in scene coords
  const sw = tvW * 0.72, sh = tvW * 0.72 * 0.8;
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Studio />
      <DayTag text="2019" at={2} color="#7C3AED" />
      <RetroTV x={tvX} y={tvY} w={tvW} at={W("studio")} label="NET · 2019">
        <Photo src="b5-ini-talkshow-asli-metrovidio.jpg" at={W("studio")} x={sw / 2} y={sh / 2} w={sw} h={sh} frame="none" rot={0} enter="pop" pos="50% 0%" zoom={[1.12, 1.14]} origin="50% 0%" />
      </RetroTV>
      <div style={{ position: "absolute", left: sx + sw - 260, top: sy + sh - 34, fontFamily: FONT, fontWeight: 700, fontSize: 18, color: "#fff", background: "rgba(0,0,0,0.6)", padding: "2px 8px", borderRadius: 6, opacity: appear(f, W("studio")) }}>foto: Ini Talkshow (NET) via Metrovidio</div>
      <InfoCard at={W("ozy")} x={1260} y={170} w={600} title="Menirukan aktor Ozy Syahputra" sub="di Ini Talkshow, NET" color="#A78BFA" />
      <Pointer at={W("lateks")} out={tDan} x={1500} y={420} tx={sx + sw * 0.5} ty={sy + sh * 0.14} text="penutup kepala lateks" />
      <Pointer at={W("riasan")} out={tDan} x={1500} y={540} tx={sx + sw * 0.42} ty={sy + sh * 0.52} text="riasan mata item" color="#F9A8D4" />
      <Pointer at={W("bibirnye")} out={tDan} x={1500} y={660} tx={sx + sw * 0.5} ty={sy + sh * 0.84} text="bibir gelap" color="#C4B5FD" />
      <Pointer at={W("syal")} out={tDan} x={1500} y={780} tx={sx + sw * 0.6} ty={sy + sh * 0.96} text="syal di leher" color="#FCA5A5" />
      <Big text="BIKINAN AI? 🤖" at={W("ai", tDan)} x={1450} y={520} size={110} color="#fff" rot={4} />
      <Stamp text="BUKAN AI!" at={tBukan} x={1450} y={700} rot={-8} size={130} color="#16A34A" />
      <PN g={g} expr={f > tBukan ? "semangat" : f > tDan ? "curiga" : "penasaran"} />
      <Badge kind="fakta" at={4} src="CNN Indonesia, IDN Times" />
    </SceneWrap>
  );
};

/* ================= S12 BAB 5: diedit ================= */
export const S12: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tCoba = W("coba"), tGue = W("gue", tCoba), tKabur = W("kabur", tGue);
  const tools: [string, number, number, number][] = [["🏢", W("kantor"), 360, 260], ["🎧", W("headphone"), 760, 300], ["🖥️", W("meja"), 400, 760], ["📅", W("kalender"), 780, 760]];
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tCoba} type="cut">
        <Grad a="#E0E7FF" b="#4338CA" />
        <Photo src="b5-ini-talkshow-asli-metrovidio.jpg" at={2} x={600} y={480} w={480} h={340} pos="50% 0%" zoom={[1, 1.03]} origin="50% 0%" rot={-2} caption="diem bertaun-taun..." />
        {tools.map(([e, at, x, y], i) => (f >= at ? <div key={i} style={{ position: "absolute", left: interpolate(f, [at, at + 12], [1500, x], clamp), top: interpolate(f, [at, at + 12], [200, y], clamp), fontSize: 130, rotate: `${interpolate(f, [at, at + 12], [180, 0], clamp)}deg` }}>{e}</div> : null))}
        <Big text="NETIZEN BERAKSI ✂️" at={W("netizen")} x={1400} y={260} size={110} color="#fff" />
        <Tahu g={g} x={1450} y={900} size={420} expr="penasaran" />
        <Badge kind="fakta" at={2} />
      </Shot>
      <Shot from={tCoba} to={tGue} type="whip">
        <Grad a="#F1F5F9" b="#64748B" />
        <Photo src="b5-ini-talkshow-asli-metrovidio.jpg" at={W("kiri", tCoba)} x={500} y={480} w={560} h={400} pos="50% 0%" zoom={[1, 1.03]} origin="50% 0%" rot={-3} caption="ASLI: di TV" credit="Metrovidio" />
        <Photo src="b6-meme-kantor-idntimes.jpg" at={W("kanan", tCoba)} x={1330} y={480} w={700} h={460} pos="50% 0%" zoom={[1, 1.03]} origin="50% 0%" rot={3} caption="EDITAN: karyawan lembur" credit="x.com/cineozz via IDN Times" />
        <Badge kind="fakta" at={tCoba} />
      </Shot>
      <Shot from={tGue} to={E} type="zoom">
        <Grad a="#FCE7F3" b="#9D174D" />
        <Tahu g={g} x={interpolate(f, [tKabur, tKabur + 20], [900, 2300], clamp)} y={900} size={480} expr={f > W("kagak", tGue) ? "takut" : "penasaran"} acts={[["tremble", W("kagak", tGue)]]} />
        <div style={{ position: "absolute", left: interpolate(f, [tGue, tGue + 30, tKabur, tKabur + 24], [300, 560, 600, 2100], clamp), top: 520 + Math.sin(f / 4) * 20, fontSize: 150, rotate: "30deg" }}>💄</div>
        <Big text="KABUUR! 🏃" at={tKabur} x={760} y={220} size={150} color={C.yellow} />
        <Badge kind="khayalan" at={tGue} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S13 BAB 6: Freekitiew ================= */
export const S13: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tDipake = W("dipake"), tPert = W("pertengahan", tDipake);
  const tFree = W("free"), tPrik = W("prikitiw"), tJadi = W("jadilah");
  const eq = (at: number, t: string, col: string) => (f >= at ? <span style={{ display: "inline-block", scale: String(pop(f, at, 9)), color: col }}>{t}</span> : <span style={{ opacity: 0 }}>{t}</span>);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tDipake} type="cut">
        <Burst a="#5B21B6" b="#7C3AED" speed={0.12} />
        <DayTag text="DES 2026" at={2} color="#7C3AED" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: DISPLAY, fontSize: 150, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 10px 0 ${C.ink}`, letterSpacing: 2 }}>
          {eq(tFree, "FREE ", "#fff")}
          {eq(tPrik, "+ PRIKITIW", "#F472B6")}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: DISPLAY, fontSize: 200, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${C.ink}` }}>{eq(tJadi, "= FREEKITIEW", C.yellow)}</div>
        <Badge kind="fakta" at={2} src="CNN Indonesia, IDN Times" />
      </Shot>
      <Shot from={tDipake} to={tPert} type="whip">
        <Grad a="#FEF2F2" b="#B91C1C" />
        <Bubble at={W("lagi", tDipake)} x={160} y={200} w={700} text="Lagi free ga?" size={90} />
        <Stamp text="BERBAHAYA ⚠️" at={W("berbahaya", tDipake)} x={520} y={560} rot={-8} size={110} />
        <Panel at={W("soalnye", tDipake)} x={1400} y={160} w={760} title="ABIS ITU PASTI..." color="#FFF7ED">
          <Line at={W("permintaan", tDipake)} size={48}>🙏 "tolong dong..."</Line>
          <Line at={W("nolak", tDipake)} size={48}>⛔ dipake buat nolak ajakan</Line>
          <Line at={W("nyindir", tDipake)} size={48}>📁 nyindir kerjaan akhir taun</Line>
        </Panel>
        <PN g={g} expr="curiga" />
      </Shot>
      <Shot from={tPert} to={E} type="zoom">
        <Grad a="#1E1B4B" b="#020617" />
        <PhoneUI x={560} y={540} h={940} bg="#fff">
          <div style={{ padding: "54px 18px 10px", fontFamily: FONT, fontWeight: 900, fontSize: 34 }}>Threads · X</div>
          <div style={{ translate: `0 ${-interpolate(f, [tPert, E], [0, 380], clamp)}px` }}>
            {([["b6-meme-kantor-idntimes.jpg", "50% 0%", "kantor", 265], ["b5-foto-meme-kitiw.jpg", "50% 0%", "kitiw", 370], ["b6-meme-kantor-idntimes.jpg", "50% 0%", "lagi free ga?", 265]] as [string, string, string, number][]).map(([src, pos, t, hh], i) => (
              <div key={i} style={{ margin: "10px 14px", borderRadius: 18, overflow: "hidden", border: "2px solid #ddd" }}>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, padding: "8px 12px" }}>@netizen{i + 1} · {t}</div>
                <div style={{ height: hh, overflow: "hidden" }}>
                  <Img src={staticFile(`prikitiw/foto/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
                </div>
              </div>
            ))}
          </div>
        </PhoneUI>
        <div style={{ position: "absolute", left: 300, top: 1010, fontFamily: FONT, fontWeight: 700, fontSize: 18, color: "#aaa" }}>contoh meme: x.com/cineozz via IDN Times · @ferdinansule</div>
        <Big text="🏢 KANTOR" at={W("kantor", tPert)} x={1350} y={330} size={90} color="#fff" rot={-2} />
        <Big text="✈️ PESAWAT" at={W("pesawat", tPert)} x={1350} y={500} size={90} color="#fff" rot={2} />
        <Big text="🎬 BIOSKOP" at={W("bioskop", tPert)} x={1350} y={670} size={90} color="#fff" rot={-2} />
        <Big text="PENUH MUKA INI!" at={W("penuh", tPert)} x={1150} y={120} size={100} color="#F472B6" rot={2} />
        <Badge kind="fakta" at={tPert} src="Radar Solo, Timenews" />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S14 BAB 6: reaksi Sule ================= */
export const S14: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tTgl = W("tanggal"), tTerus = W("terus", tTgl), tIni = W("ini", tTerus);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tTgl} type="cut">
        <Grad a="#FEE2E2" b="#7F1D1D" />
        <Big text="MARAH? 😠" at={W("marah")} x={700} y={300} size={170} color="#fff" />
        <Stamp text="KAGAK!" at={W("kagak")} x={720} y={560} rot={-10} size={200} color="#16A34A" />
        <PN g={g} expr={f > W("kagak") ? "happy" : "kaget"} />
      </Shot>
      <Shot from={tTgl} to={tTerus} type="whip">
        <Grad a="#FDF2F8" b="#DB2777" />
        <IGPost x={640} y={40} w={460} at={tTgl} img="b5-foto-meme-kitiw.jpg" pos="50% 0%" date="17 Des 2026" likes={991000} likesAt={W("sembilan", tTgl)} comments="15 rb" caption="NIH BUAT SEMUA SAYA TAMBAHIN BUAT MEME ANDA MAKASIH YA BUAT SEMUA GARA GARA KALIAN SAYA JADI TERKENAL 🫶🏻" />
        <Big text="991 RIBU ❤️" at={W("sembilan", tTgl)} x={1400} y={500} size={140} color={C.yellow} />
        <div style={{ position: "absolute", left: 1150, top: 640, fontFamily: FONT, fontWeight: 700, fontSize: 24, color: "#fff", opacity: appear(f, tTgl + 10) }}>Instagram @ferdinan_sule · postingan digambar ulang</div>
        <PN g={g} expr="terharu" />
        <Badge kind="fakta" at={tTgl} src="Instagram @ferdinan_sule" />
      </Shot>
      <Shot from={tTerus} to={tIni} type="whip">
        <Grad a="#EDE9FE" b="#6D28D9" />
        <IGPost x={640} y={60} w={460} at={tTerus} img="b5-foto-meme-kitiw.jpg" pos="50% 0%" date="17 Des 2026" likes={354000} likesAt={W("aku", tTerus)} comments="4.848" caption="NIH AKU TAMBAHIN" rot={2} />
        <Big text="NAMBAHIN BAHAN! 📸" at={W("malah", tTerus)} x={1400} y={420} size={110} color="#fff" />
        <PN g={g} expr="ngakak" />
        <Badge kind="fakta" at={tTerus} src="Instagram @ferdinan_sule" />
      </Shot>
      <Shot from={tIni} to={E} type="zoom">
        <Burst a="#B45309" b="#F59E0B" speed={0.15} />
        <Bokeh n={30} seed="sejati" color="#FEF3C7" opacity={0.6} />
        <div style={{ position: "absolute", left: 80, top: 300, width: 1300 }}>
          <Kinetic text="PELAWAK SEJATI 👏" at={W("pelawak", tIni)} size={180} accent={["SEJATI"]} />
        </div>
        <PN g={g} expr="terharu" acts={[["hop", W("sejati", tIni)]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S15 cameo Odin ================= */
export const S15: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const tGue = W("gue"), tIni = W("ini", tGue), tUdah = W("udah", tIni);
  const odinX = interpolate(f, [0, 12, tUdah + 10, tUdah + 30], [-400, 560, 560, -500], clamp);
  return (
    <SceneWrap seg={seg} inType="whip">
      <Grad a="#BFDBFE" b="#1D4ED8" />
      <Person p={ODIN} x={odinX} y={1050} h={640} kitiw eyes="sleepy" mouth="o" armR={f > tGue ? 140 : 20} />
      <Bubble at={tGue} out={tIni} x={700} y={160} w={620} text="Gue pasien pertamanye, Bang!" size={64} />
      <Panel at={tIni} x={1060} y={180} w={640} title="▶ TONTON SHORT-NYA" color="#fff">
        <Line at={tIni} size={56} font={DISPLAY}>FREEKITIW MENGINVASI BUMI</Line>
        <Line at={W("deskripsi", tIni)} size={40}>🔗 link di deskripsi</Line>
      </Panel>
      <PN g={g} expr={f < tGue ? "kaget" : "ngakak"} />
      <Badge kind="khayalan" at={2} />
    </SceneWrap>
  );
};

/* ================= S16 BAB 7: meme ================= */
export const S16: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tDi = W("di"), tIde = W("ide", W("artinye", tDi) ), tPrik = W("prikitiw", tIde), tBoom = W("boom", tPrik);
  const heads = [300, 650, 1000, 1350];
  const hop = interpolate(f, [tIde, tIde + 90], [0, 3], clamp);
  const hi = Math.min(3, Math.floor(hop));
  const hf = hop - hi;
  const bx = heads[hi] + (hi < 3 ? (heads[hi + 1] - heads[hi]) * hf : 0);
  const by = 300 - Math.sin(hf * Math.PI) * 120;
  const tTidur = W("tidur", tIde);
  const yrs = interpolate(f, [tPrik, tPrik + 80], [2009, 2026], clamp);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tDi} type="cut">
        <Grad a="#ECFCCB" b="#3F6212" />
        <DayTag text="1976" at={2} color="#65A30D" />
        <Book x={720} y={560} w={460} title="THE SELFISH GENE" sub="Richard Dawkins · 1976" at={6} color="#1E3A8A" />
        <InfoCard at={W("richard")} x={1150} y={220} w={620} title="Richard Dawkins" sub="ilmuwan Inggris" color="#84CC16" />
        <PN g={g} expr="mikir" />
        <Badge kind="fakta" at={2} src="The Selfish Gene (1976)" />
      </Shot>
      <Shot from={tDi} to={tPrik} type="zoom">
        <Grad a="#FEF9C3" b="#A16207" />
        <Big text="MEME = IDE NYANG NYEBAR" at={W("meme", tDi)} x={960} y={140} size={110} color="#fff" rot={0} />
        {f >= tIde ? (
          <>
            {heads.map((x, i) => <Person key={i} p={[LU, IYAH, JALI, KID][i]} x={x} y={1040} h={520} eyes={i <= hi ? "happy" : "open"} mouth={i <= hi ? "grin" : "smile"} />)}
            <div style={{ position: "absolute", left: bx - 70, top: by, fontSize: 140, filter: f >= tTidur ? "grayscale(0.7)" : undefined }}>💡</div>
            {f >= tTidur ? <Big text="💤 TIDUR..." at={tTidur} x={bx + 160} y={by - 20} size={70} color="#fff" rot={0} /> : null}
          </>
        ) : null}
        <Badge kind="fakta" at={tDi} />
      </Shot>
      <Shot from={tPrik} to={E} type="zoom">
        {f < tBoom ? <Grad a="#1E293B" b="#020617" /> : <Burst a="#BE185D" b="#F472B6" speed={0.2} />}
        {f < tBoom ? (
          <>
            <div style={{ position: "absolute", left: 200, top: 520, width: 1520, height: 14, background: "#475569", borderRadius: 7 }} />
            <div style={{ position: "absolute", left: 200, top: 520, width: 1520 * ((yrs - 2009) / 17), height: 14, background: "#94A3B8", borderRadius: 7 }} />
            <div style={{ position: "absolute", left: 160, top: 560, fontFamily: DISPLAY, fontSize: 70, color: "#fff" }}>2009</div>
            <div style={{ position: "absolute", left: 1620, top: 560, fontFamily: DISPLAY, fontSize: 70, color: C.yellow }}>2026</div>
            <div style={{ position: "absolute", left: 200 + 1520 * ((yrs - 2009) / 17) - 60, top: 380, fontSize: 110 }}>😴</div>
            <Big text={String(Math.round(yrs))} at={tPrik} x={960} y={240} size={150} color="#fff" rot={0} />
            <Bubble at={W("lagi", tPrik)} x={1100} y={640} w={560} text="lagi free ga? 😩" size={64} tail="right" />
          </>
        ) : (
          <>
            <IndoMap w={1300} x={310} y={340} pins={["Sabang", "Medan", "Jakarta", "Surabaya", "Makassar", "Papua", "Merauke"]} pinAt={tBoom + 6} />
            <Big text="BOOM! 💥" at={tBoom} x={960} y={200} size={200} color={C.yellow} />
          </>
        )}
        <PN g={g} expr={f >= tBoom ? "semangat" : "ngantuk"} acts={[["jump", tBoom]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= S17 penutup ================= */
export const S17: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  const W = useW(seg);
  const E = segFrames(seg);
  const tEh = W("eh"), tTahu = W("tahu"), tFk = W("freekitiw"), tKomen = W("komen"), tPrik = W("prikitiw", tKomen);
  return (
    <SceneWrap seg={seg} inType="zoom">
      <Shot from={0} to={tKomen} type="cut">
        {f < tEh ? <Warp hue={40} speed={2} /> : <Grad a="#FDE68A" b="#B45309" />}
        <TimeCart g={g} x={760} y={interpolate(f, [0, tEh], [600, 820], clamp)} s={1.2} lift={interpolate(f, [0, tEh], [1, 0], clamp)} expr={f >= tFk ? "songong" : f >= tTahu ? "curiga" : "happy"} year={yearAt(f, 0, Math.max(10, tEh), 2019, 2026)} talk />
        <PhoneUI x={1480} y={520} h={720} bg="#ECE5DD">
          <div style={{ background: "#075E54", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 26, padding: "48px 18px 12px" }}>Bang Jupri</div>
          {f >= tTahu ? <div style={{ margin: 16, background: "#fff", borderRadius: 14, padding: "12px 16px", fontFamily: FONT, fontWeight: 700, fontSize: 30, scale: String(pop(f, tTahu, 10)) }}>Tahu, lagi free ga?</div> : null}
          {f >= tFk ? <div style={{ margin: 16, marginLeft: 70, background: "#DCF8C6", borderRadius: 14, padding: "12px 16px", fontFamily: DISPLAY, fontSize: 52, color: "#BE185D", scale: String(pop(f, tFk, 10)) }}>FREEKITIW 😙</div> : null}
        </PhoneUI>
        {f >= W("bunyi") ? <div style={{ position: "absolute", left: 1600, top: 120, fontSize: 90, rotate: `${Math.sin(f) * 15}deg` }}>🔔</div> : null}
        <Badge kind="khayalan" at={2} />
      </Shot>
      <Shot from={tKomen} to={E} type="zoom">
        <Burst a="#7C3AED" b="#A855F7" speed={0.12} />
        <Panel at={tKomen} x={760} y={150} w={1100} title="💬 KOMEN DI BAWAH" color="#fff">
          <Line at={tKomen + 4} size={56}>Kata gaul jadul apa nyang bakal idup lagi taun depan?</Line>
          <Line at={W("inget", tKomen)} size={56} color="#16A34A">🎁 1.000 like = Rp100.000 buat 1 orang</Line>
        </Panel>
        <Big text="PRIKITIW! 😙" at={tPrik} x={760} y={800} size={180} color="#F472B6" />
        <PN g={g} expr="songong" acts={[["jump", tPrik]]} />
      </Shot>
    </SceneWrap>
  );
};

/* ================= END SCREEN ================= */
export const EndScreen: React.FC<SP> = ({ seg, g }) => {
  const f = useCurrentFrame();
  return (
    <SceneWrap seg={seg} inType="fade" bg="#000">
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#2E1065,#5B21B6)" }} />
      <Bokeh n={20} seed="esP" color="#DDD6FE" opacity={0.3} />
      <AbsoluteFill style={{ top: 70, alignItems: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 110, color: C.yellow, letterSpacing: 4 }}>TONTON JUGA</div>
      </AbsoluteFill>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 170 + i * 640, top: 260, width: 560, height: 315, borderRadius: 24, border: "6px dashed rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", scale: String(pop(f, 10 + i * 6)) }} />
      ))}
      <div style={{ position: "absolute", left: 1460, top: 260, width: 315, height: 315, borderRadius: "50%", border: "6px dashed rgba(255,255,255,0.5)", scale: String(pop(f, 22)) }} />
      <Tahu g={g} x={1617} y={800} size={400} expr="happy" talk={false} enterAt={30} />
      <div style={{ position: "absolute", left: 170, top: 650, width: 1200, fontFamily: FONT, fontSize: 24, color: "rgba(255,255,255,0.85)", lineHeight: 1.5, opacity: appear(f, 30) }}>
        Konten edukasi & hiburan, bukan konten resmi Sule. Mesin waktu, adegan tahu, dan cameo Odin = khayalan. Foto: cover S.O.S; poster OVJ Reuni 2020 (Trans7); Awas Ada Sule (Global TV); album Prikitiew (DH Production); Ini Talkshow (NET) via Metrovidio; meme via x.com/cineozz & IDN Times; Instagram @ferdinan_sule. Sumber fakta: VIVA, CNN Indonesia, detikHOT, Kompas, RRI, IDN Times, Wikipedia. Suara narator dibuat dengan AI.
      </div>
    </SceneWrap>
  );
};
