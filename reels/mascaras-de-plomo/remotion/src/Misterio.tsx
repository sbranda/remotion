/**
 * Versión "Misterio": el mismo reel con el estilo del reel de Mary Celeste.
 * Imagen limpia a pantalla completa, etiqueta "MISTERIO" magenta arriba,
 * subtítulos grandes en mayúsculas condensadas (2 o 3 palabras por vez) con la
 * palabra que suena dentro de una caja magenta, y "@sebranda" abajo al centro.
 */
import React, { useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Nota } from "./escenas";
import { FMT, FPS, FUENTES, MANO, TITULO, fuentesCss, s } from "./estilo";
import ltMisterio from "./linea-de-tiempo-misterio.json";

// Esta versión tiene su propia línea de tiempo (arranca con las máscaras y la nota)
export const LT = ltMisterio;
const M = LT.marcas;
const ESC = Object.fromEntries(LT.escenas.map((e) => [e.id, e])) as Record<string, (typeof LT.escenas)[number]>;
const local = (t: number, escena: string) => Math.round((t - ESC[escena].inicio) * FPS);
import { Destello, Foto, Grano, Negro, sacudida, useFundido } from "./piezas";

export const MAGENTA = "#e0245e";

const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    document.fonts.ready.then(() =>
      Promise.all(FUENTES.map(([fam, , w]) => document.fonts.load(`${w} 10px '${fam}'`))).then(() => continueRender(handle)),
    );
  }, [handle]);
};

/** Contorno negro grueso como en los subtítulos de TikTok. */
const contorno = (px: number) =>
  [
    `${px}px 0 0 #000`, `-${px}px 0 0 #000`, `0 ${px}px 0 #000`, `0 -${px}px 0 #000`,
    `${px}px ${px}px 0 #000`, `-${px}px ${px}px 0 #000`, `${px}px -${px}px 0 #000`, `-${px}px -${px}px 0 #000`,
    `0 6px 18px rgba(0,0,0,.7)`,
  ].join(", ");

// Cámara de cada escena: [escala inicio, escala fin, origen, momentos de golpe]
type Cam = { escala: [number, number]; origen: string; y?: [number, number]; x?: [number, number]; golpes?: number[]; filtro?: string };
const CAMARAS: Record<string, Cam> = {
  barrilete: { escala: [1.2, 1.04], origen: "50% 30%", y: [160, -40] },
  gancho: { escala: [1.25, 1.55], origen: "50% 50%", golpes: [M.mascaras, M.nota], filtro: "contrast(1.12)" },
  tecnicos: { escala: [1.04, 1.18], origen: "50% 70%", x: [30, -30] },
  ruta: { escala: [1.02, 1.14], origen: "50% 50%", y: [-20, 40] },
  bar: { escala: [1.05, 1.7], origen: "62% 57%" },
  cerro: { escala: [1.0, 1.25], origen: "62% 40%", y: [-60, 40], golpes: [M.traje] },
  mascaras: { escala: [1.1, 1.35], origen: "45% 52%", golpes: [M.herida, M.pelea], filtro: "contrast(1.1)" },
  objetos: { escala: [1.6, 1.85], origen: "30% 45%", filtro: "brightness(.75)" },
  luz: { escala: [1.05, 1.3], origen: "49% 41%", golpes: [M.luz] },
  grupo: { escala: [1.18, 1.04], origen: "40% 70%", x: [-30, 30] },
  cierre: { escala: [1.3, 1.05], origen: "45% 52%", golpes: [M.nadie], filtro: "brightness(.75) saturate(.75)" },
};

/** En el gancho, un pedazo de la nota aparece de golpe cuando la voz dice "nota". */
const Papelito: React.FC<{ en: number }> = ({ en }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 11, stiffness: 240 } });
  return (
    <div
      style={{
        position: "absolute", left: 540, top: 560, transform: `translate(-50%, -50%) rotate(${-6 + 2 * p}deg) scale(${1.8 - 0.8 * p})`, opacity: Math.min(1, p * 1.5),
        background: "linear-gradient(170deg, #f3ead2, #d8c79f)", padding: "26px 44px 20px", borderRadius: 4, boxShadow: "0 24px 60px rgba(0,0,0,.75)",
        fontFamily: MANO, fontSize: 92, color: "#1d2a4a", whiteSpace: "nowrap", lineHeight: 1.05, textAlign: "center",
      }}
    >
      ingerir cápsulas…
      <br />
      <span style={{ color: "#8b1a1a" }}>aguardar sinal</span>
    </div>
  );
};

const EscenaFoto: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const cam = CAMARAS[id];
  const neg = useFundido(id === "gancho" ? 0 : 0.15, id === "cierre" ? 0 : 0.12);
  const golpes = (cam.golpes ?? []).map((t) => local(t, id));
  const t = golpes.map((g) => sacudida(f, g, 20, 12)).reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });
  return (
    <AbsoluteFill>
      <Foto src={ESC[id].imagen} escala={cam.escala} origen={cam.origen} x={cam.x} y={cam.y} temblor={t} filtro={cam.filtro}>
        {id === "luz" && (
          <div
            style={{
              position: "absolute", left: "49%", top: "41%", width: 360, height: 360, transform: "translate(-50%, -50%)", borderRadius: "50%", mixBlendMode: "screen",
              background: `radial-gradient(circle, rgba(255,140,40,${f < golpes[0] ? 0.25 : 0.55 + 0.35 * Math.sin(f / 6) ** 2}) 0%, rgba(255,90,0,0) 70%)`,
            }}
          />
        )}
      </Foto>
      {/* sombra suave arriba y abajo para que se lean la etiqueta y la firma */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 380, background: "linear-gradient(180deg, rgba(0,0,0,.45), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 800, background: "linear-gradient(0deg, rgba(0,0,0,.55), rgba(0,0,0,0))" }} />
      {id === "gancho" && <Papelito en={local(M.nota, "gancho")} />}
      {golpes.map((g, i) => (
        <Destello key={i} en={g} dur={7} max={id === "mascaras" ? 0.35 : 0.6} color={id === "mascaras" ? MAGENTA : "#fff"} />
      ))}
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// Subtítulos: cada subtítulo se parte en golpes de hasta 3 palabras / ~15 letras
type Palabra = { texto: string; inicio: number; fin: number };
const GOLPES: { palabras: Palabra[]; inicio: number; fin: number }[] = [];
for (const sub of LT.subtitulos) {
  let actual: Palabra[] = [];
  const cerrar = () => {
    if (actual.length) GOLPES.push({ palabras: actual, inicio: actual[0].inicio, fin: actual[actual.length - 1].fin });
    actual = [];
  };
  for (const p of sub.palabras) {
    const largo = actual.map((a) => a.texto).join(" ").length;
    if (actual.length >= 3 || (actual.length > 0 && largo + p.texto.length > 15)) cerrar();
    actual.push(p);
  }
  cerrar();
}
// cada golpe queda en pantalla hasta que empieza el siguiente (máx. 0,5 s de cola)
GOLPES.forEach((g, i) => {
  const sig = GOLPES[i + 1];
  g.fin = sig ? Math.min(sig.inicio, g.fin + 0.5) : g.fin + 0.8;
});

const Subtitulos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const nota = ESC.nota;
  if (t >= nota.inicio + 1.0 && t < nota.inicio + nota.duracion) return null;
  const g = GOLPES.find((x) => t >= x.inicio - 0.03 && t < x.fin);
  if (!g) return null;
  const pop = spring({ frame: f - s(g.inicio - 0.03), fps, config: { damping: 12, stiffness: 260 } });
  // la palabra resaltada es la que suena; en la cola, la última dicha
  let activa = g.palabras.findIndex((p) => t >= p.inicio && t < p.fin);
  if (activa < 0) activa = t >= g.palabras[g.palabras.length - 1].fin ? g.palabras.length - 1 : 0;
  return (
    <div style={{ position: "absolute", left: 60, top: 1260, width: 960, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px", transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.palabras.map((p, i) => {
        const on = i === activa;
        return (
          <span
            key={i}
            style={{
              fontFamily: TITULO, fontSize: 118, lineHeight: 1.15, textTransform: "uppercase", color: "white",
              textShadow: on ? "0 4px 14px rgba(0,0,0,.45)" : contorno(5),
              background: on ? MAGENTA : "transparent", borderRadius: 14, padding: on ? "0 18px" : "0", margin: on ? "0 -18px" : 0,
              boxShadow: on ? "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)" : undefined,
              position: "relative", zIndex: on ? 1 : 0,
            }}
          >
            {p.texto.replace(/[.,:]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

const Etiqueta: React.FC = () => {
  return (
    <div style={{ position: "absolute", left: 0, top: 48, width: 1080, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: TITULO, fontSize: 76, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px",
          letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)",
        }}
      >
        MISTERIO
      </div>
    </div>
  );
};

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 1735, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 62, color: "rgba(255,255,255,.9)", textShadow: contorno(3), letterSpacing: 1 }}>
    {FMT.firma}
  </div>
);

/** Pregunta final con la palabra clave en magenta. */
const Pregunta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l12 = LT.voces[LT.voces.length - 1];
  const en = s(l12.inicio + l12.duracion + 0.4);
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", left: 60, top: 1180, width: 960, textAlign: "center", transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p) }}>
      <div style={{ fontFamily: TITULO, fontSize: 112, lineHeight: 1.2, color: "white", textShadow: contorno(5) }}>
        ¿VOS QUÉ{" "}
        <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000", textShadow: "none" }}>CREÉS?</span>
      </div>
      <div style={{ fontFamily: TITULO, fontSize: 52, color: "white", textShadow: contorno(3), marginTop: 18 }}>COMENTÁ ABAJO ↓</div>
    </div>
  );
};

export const Misterio: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      {LT.escenas.map((e) => {
        const desde = s(e.inicio);
        const hasta = s(e.inicio + e.duracion);
        return (
          <Sequence key={e.id} name={e.id} from={desde} durationInFrames={hasta - desde}>
            {e.id === "nota" ? <Nota /> : <EscenaFoto id={e.id} />}
          </Sequence>
        );
      })}
      <Grano />
      <Subtitulos />
      <Pregunta />
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente-misterio.wav")} volume={0.55} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

