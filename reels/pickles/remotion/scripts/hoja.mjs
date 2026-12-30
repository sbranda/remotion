import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const raiz = process.argv[2];
const tiempos = process.argv[3].split(",").map(Number);
const salida = process.argv[4];
const loc = await bundle({ entryPoint: path.join(raiz, "src/index.ts"), enableCaching: false });
const exe = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const comp = await selectComposition({ serveUrl: loc, id: process.argv[5] ?? "Pickles", browserExecutable: exe });
for (const t of tiempos) {
  await renderStill({ composition: comp, serveUrl: loc, frame: Math.round(t * 30), output: `${salida}/f${String(Math.round(t*10)).padStart(5,"0")}.jpg`, imageFormat: "jpeg", scale: 0.33, browserExecutable: exe });
}
console.log("ok");
