import React from "react";
import { AbsoluteFill } from "remotion";

/** Kamera sekarang cuma gerakin "dunia" (latar, tokoh, properti). Teks (kartu, judul, angka, label, kalender)
 *  dibungkus <Pin> yang membatalkan transform kamera, jadi selalu diam, utuh, dan kebaca. */
export type CamT = { z: number; tx: number; ty: number; r: number; ox: number; oy: number };
export const CamCtx = React.createContext<CamT>({ z: 1, tx: 0, ty: 0, r: 0, ox: 50, oy: 50 });
export const Pin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const c = React.useContext(CamCtx);
  if (c.z === 1 && !c.tx && !c.ty && !c.r) return <>{children}</>;
  return (
    <AbsoluteFill style={{ transformOrigin: `${c.ox}% ${c.oy}%`, transform: `scale(${1 / c.z}) rotate(${-c.r}deg) translate(${-c.tx}px, ${-c.ty}px)`, pointerEvents: "none" }}>
      {children}
    </AbsoluteFill>
  );
};
export function pinned<P extends object>(C: React.ComponentType<P>): React.FC<P> {
  const W: React.FC<P> = (p) => <Pin><C {...p} /></Pin>;
  return W;
}
