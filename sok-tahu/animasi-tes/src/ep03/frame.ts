import { createContext, useContext } from "react";
import { useCurrentFrame as useRealFrame } from "remotion";

/** Per-segment time warp: scene code is written in "design time"; this maps real local frame -> design frame. */
export const WarpCtx = createContext<number[][] | null>(null);
export { useRealFrame };
export const useCurrentFrame = (): number => {
  const f = useRealFrame();
  const pts = useContext(WarpCtx);
  if (!pts || pts.length < 2) return f;
  if (f <= pts[0][0]) return f - pts[0][0] + pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a0, b0] = pts[i - 1], [a1, b1] = pts[i];
      return b0 + ((f - a0) * (b1 - b0)) / (a1 - a0);
    }
  }
  const [a, b] = pts[pts.length - 1];
  return b + (f - a);
};
