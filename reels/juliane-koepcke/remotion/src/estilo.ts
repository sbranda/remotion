import { staticFile } from "remotion";
import formato from "./formato.json";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FMT = formato;
export const FPS = lt.fps;
export const M = lt.marcas;
export const ACENTO = formato.acento;
export const COL = formato.colores as Record<string, string>;
export const ROJO = "#e63946";
export const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;

export const FONT = "'Reel Fredoka', sans-serif";

/** Segundos de la línea de tiempo → frame local de una escena. */
export const local = (t: number, escena: string) => Math.round((t - ESC[escena].inicio) * FPS);
export const s = (seg: number) => Math.round(seg * FPS);

export const fuentesCss = [500, 600, 700]
  .map((w) => `@font-face { font-family: "Reel Fredoka"; src: url("${staticFile(`fuentes/fredoka-latin-${w}-normal.woff2`)}") format("woff2"); font-weight: ${w}; }`)
  .join("\n");
