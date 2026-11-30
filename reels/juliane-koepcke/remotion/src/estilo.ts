import { staticFile } from "remotion";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FPS = lt.fps;
export const M = lt.marcas;
export const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<
  string,
  (typeof lt.escenas)[number]
>;

export const C = {
  fondo: "#050607",
  tinta: "#F4EFE6",
  tintaSuave: "rgba(244,239,230,0.55)",
  ambar: "#FFC94A",
  alerta: "#FF4B3E",
};

export const F = {
  titular: "'Reel Titular', sans-serif",
  texto: "'Reel Texto', sans-serif",
  cita: "'Reel Cita', serif",
};

/** Segundos de la línea de tiempo → frame local de una escena. */
export const local = (t: number, escena: string) => Math.round((t - ESC[escena].inicio) * FPS);
export const s = (seg: number) => Math.round(seg * FPS);

export const fuentesCss = `
@font-face { font-family: "Reel Titular"; src: url("${staticFile("fuentes/oswald-latin-500-normal.woff2")}") format("woff2"); font-weight: 500; }
@font-face { font-family: "Reel Titular"; src: url("${staticFile("fuentes/oswald-latin-700-normal.woff2")}") format("woff2"); font-weight: 700; }
@font-face { font-family: "Reel Texto"; src: url("${staticFile("fuentes/inter-latin-500-normal.woff2")}") format("woff2"); font-weight: 500; }
@font-face { font-family: "Reel Texto"; src: url("${staticFile("fuentes/inter-latin-800-normal.woff2")}") format("woff2"); font-weight: 800; }
@font-face { font-family: "Reel Cita"; src: url("${staticFile("fuentes/eb-garamond-latin-400-italic.woff2")}") format("woff2"); font-weight: 400; font-style: italic; }
@font-face { font-family: "Reel Cita"; src: url("${staticFile("fuentes/eb-garamond-latin-500-italic.woff2")}") format("woff2"); font-weight: 500; font-style: italic; }
`;
