import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [,, outDir, spec] = process.argv; // spec: "Short1:10,200;Short2:5"
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
for (const part of spec.split(";")) {
  const [id, fl] = part.split(":");
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  for (const fr of fl.split(",")) {
    await renderStill({ composition, serveUrl, frame: Number(fr), output: `${outDir}/${id}_${String(fr).padStart(4,"0")}.jpg`, imageFormat: "jpeg", jpegQuality: 70, browserExecutable, scale: 0.4 });
  }
  console.log("ok", id);
}
