import { staticFile } from "remotion";
import formato from "./formato.json";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FMT = formato;
export const FPS = lt.fps;
export const M = lt.marcas;
export const ACENTO = formato.acento;
export const NARANJA = formato.naranja;
export const ROJO = formato.rojo;
export const PLOMO = formato.plomo;
export const COL = formato.colores as Record<string, string>;
export const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;

/** Fredoka: la letra de la casa (cabecera, subtítulos, tarjetas). */
export const FONT = "'Reel Fredoka', sans-serif";
/** Anton: títulos grandes y golpes. */
export const TITULO = "'Reel Anton', sans-serif";
/** Special Elite: máquina de escribir (expedientes, sellos, fechas). */
export const MAQUINA = "'Reel Elite', monospace";
/** Caveat: la nota escrita a mano. */
export const MANO = "'Reel Caveat', cursive";

/** Segundos de la línea de tiempo → frame local de una escena. */
export const local = (t: number, escena: string) => Math.round((t - ESC[escena].inicio) * FPS);
export const s = (seg: number) => Math.round(seg * FPS);

export const FUENTES: [string, string, number][] = [
  ["Reel Fredoka", "fredoka-latin-500-normal.woff2", 500],
  ["Reel Fredoka", "fredoka-latin-600-normal.woff2", 600],
  ["Reel Fredoka", "fredoka-latin-700-normal.woff2", 700],
  ["Reel Anton", "anton-latin-400-normal.woff2", 400],
  ["Reel Elite", "special-elite-latin-400-normal.woff2", 400],
  ["Reel Caveat", "caveat-latin-700-normal.woff2", 700],
];

export const fuentesCss = FUENTES.map(
  ([fam, file, w]) => `@font-face { font-family: "${fam}"; src: url("${staticFile(`fuentes/${file}`)}") format("woff2"); font-weight: ${w}; }`,
).join("\n");
