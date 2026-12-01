import React, { useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Bar, Barrilete, Cerro, Cierre, Gancho, Grupo, Luz, Mascaras as EscenaMascaras, Nota, Objetos, Ruta, Tecnicos } from "./escenas";
import { ACENTO, ESC, FMT, FONT, FPS, FUENTES, LT, fuentesCss, s } from "./estilo";
import { Grano, tramo } from "./piezas";

const ESCENAS: Record<string, React.FC> = {
  barrilete: Barrilete,
  gancho: Gancho,
  tecnicos: Tecnicos,
  ruta: Ruta,
  bar: Bar,
  cerro: Cerro,
  mascaras: EscenaMascaras,
  objetos: Objetos,
  nota: Nota,
  luz: Luz,
  grupo: Grupo,
  cierre: Cierre,
};

/** Espera a que carguen las fuentes antes de renderizar cualquier frame. */
const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    document.fonts.ready.then(() =>
      Promise.all(FUENTES.map(([fam, , w]) => document.fonts.load(`${w} 10px '${fam}'`))).then(() => continueRender(handle)),
    );
  }, [handle]);
};

/** Subtítulos tipo karaoke: la palabra que suena en ámbar, las dichas en blanco. En la nota no van (la nota ya está traducida). */
const Subtitulos: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const nota = ESC.nota;
  if (t >= nota.inicio + 1.0 && t < nota.inicio + nota.duracion) return null;
  const grupo = LT.subtitulos.find((g) => t >= g.inicio - 0.05 && t < g.fin);
  if (!grupo) return null;
  const entra = tramo(f, s(grupo.inicio - 0.05), s(grupo.inicio - 0.05) + s(0.12), 0, 1);
  return (
    <div style={{ position: "absolute", left: 100, top: 1110, width: 880, height: 190, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center" }}>
      <div style={{ maxWidth: 880, opacity: entra, transform: `translateY(${14 * (1 - entra)}px) scale(${0.94 + 0.06 * entra})` }}>
        <span
          style={{
            font: `700 60px/1.25 ${FONT}`, color: "white", background: "rgba(10,12,16,.62)", padding: "6px 22px 10px",
            borderRadius: 18, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone", textShadow: "0 2px 8px rgba(0,0,0,.5)",
          }}
        >
          {grupo.palabras.map((p, i) => {
            const activa = t >= p.inicio && t < p.fin;
            const color = t < p.inicio ? "rgba(255,255,255,0.55)" : activa ? ACENTO : "white";
            return (
              <span key={i} style={{ color, display: "inline-block", marginRight: i < grupo.palabras.length - 1 ? "0.26em" : 0, transform: activa ? "translateY(-3px)" : undefined }}>
                {p.texto}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};

/** Cabecera "HISTORIA ÚNICA" con barra de capítulos, y la firma abajo a la derecha. */
const Marco: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const caps = LT.capitulos;
  const actual = Math.max(0, caps.findIndex((c) => t >= c.inicio && t < c.inicio + c.duracion));
  const cap = caps[actual];
  const capOp = tramo(f, s(cap.inicio + 0.15), s(cap.inicio + 0.6), 0, 1);
  const color = (FMT.colores as Record<string, string>)[cap.id];
  const sombra = "0 2px 8px rgba(0,0,0,.7)";
  return (
    <div style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 60, top: 52, width: 960, fontSize: 34, fontWeight: 700, letterSpacing: 6, color: ACENTO, textShadow: sombra }}>{FMT.cabecera}</div>
      <div style={{ position: "absolute", left: 60, top: 112, width: 960, display: "flex", gap: 10 }}>
        {caps.map((c) => (
          <div key={c.id} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,.35)", overflow: "hidden" }}>
            <div style={{ width: "100%", height: 8, background: ACENTO, transformOrigin: "0 50%", transform: `scaleX(${tramo(f, s(c.inicio), s(c.inicio + c.duracion), 0, 1)})` }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, top: 150, width: 960, color: "white", fontSize: 32, fontWeight: 600, textShadow: sombra, opacity: capOp, display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: color, display: "inline-block" }} />
        {(FMT.capitulos as Record<string, string>)[cap.id]}
      </div>
      <div style={{ position: "absolute", right: 48, bottom: 60, fontSize: 40, fontWeight: 600, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 6px rgba(0,0,0,0.6)", letterSpacing: 1 }}>{FMT.firma}</div>
    </div>
  );
};

export const Mascaras: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000", color: "white", fontFamily: FONT }}>
      <style>{fuentesCss}</style>
      {LT.escenas.map((e) => {
        const Escena = ESCENAS[e.id];
        const desde = s(e.inicio);
        const hasta = s(e.inicio + e.duracion);
        return (
          <Sequence key={e.id} name={e.id} from={desde} durationInFrames={hasta - desde}>
            <Escena />
          </Sequence>
        );
      })}
      <Grano />
      <Subtitulos />
      <Marco />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.55} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
