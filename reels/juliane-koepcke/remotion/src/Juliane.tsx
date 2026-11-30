import React, { useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Arroyo, Asientos, Caida, Cierre, Madereros, Rayo } from "./escenas";
import { C, F, FPS, LT, fuentesCss, s } from "./estilo";
import { tramo } from "./piezas";

const ESCENAS: Record<string, React.FC> = {
  caida: Caida,
  rayo: Rayo,
  asientos: Asientos,
  arroyo: Arroyo,
  madereros: Madereros,
  cierre: Cierre,
};

/** Espera a que carguen las fuentes antes de renderizar cualquier frame. */
const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    document.fonts.ready.then(() =>
      Promise.all(
        ["500 10px 'Reel Titular'", "700 10px 'Reel Titular'", "500 10px 'Reel Texto'", "800 10px 'Reel Texto'", "italic 400 10px 'Reel Cita'", "italic 500 10px 'Reel Cita'"].map((f) => document.fonts.load(f)),
      ).then(() => continueRender(handle)),
    );
  }, [handle]);
};

/** Subtítulos tipo karaoke: la palabra que suena en ámbar, las dichas en blanco. */
const Subtitulos: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const grupo = LT.subtitulos.find((g) => t >= g.inicio - 0.05 && t < g.fin);
  if (!grupo) return null;
  const entra = tramo(f, s(grupo.inicio - 0.05), s(grupo.inicio - 0.05) + s(0.14), 0, 1);
  return (
    <div style={{ position: "absolute", left: 120, top: 1080, width: 768, height: 168, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center" }}>
      <div style={{ maxWidth: 768, opacity: entra, transform: `translateY(${14 * (1 - entra)}px)` }}>
        <span
          style={{
            font: `800 54px/1.24 ${F.texto}`, letterSpacing: "-0.01em", background: "rgba(5,6,7,.55)", padding: "6px 20px 10px",
            borderRadius: 16, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone", textShadow: "0 2px 10px rgba(0,0,0,.6)",
          }}
        >
          {grupo.palabras.map((p, i) => {
            const color = t < p.inicio ? C.tintaSuave : t < p.fin ? C.ambar : C.tinta;
            return (
              <React.Fragment key={i}>
                <span style={{ color }}>{p.texto}</span>
                {i < grupo.palabras.length - 1 ? " " : ""}
              </React.Fragment>
            );
          })}
        </span>
      </div>
    </div>
  );
};

/** Descripciones de sonido ambiente, al estilo de los subtítulos para sordos. */
const Ambiente: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {LT.ambiente.map((a, i) => {
        const ini = s(a.inicio);
        const fin = s(a.inicio + a.duracion);
        if (f < ini || f >= fin) return null;
        const o = Math.min(tramo(f, ini, ini + s(0.3), 0, 1), tramo(f, fin - s(0.32), fin - s(0.02), 1, 0));
        return (
          <div key={i} style={{ position: "absolute", left: 120, top: 1000, width: 768, textAlign: "center", opacity: o, transform: `translateY(${8 * (1 - Math.min(1, o * 2))}px)` }}>
            <span style={{ font: `400 italic 42px/1 ${F.cita}`, letterSpacing: ".02em", color: "rgba(244,239,230,.82)", textShadow: "0 2px 12px rgba(0,0,0,.85)" }}>
              [ {a.texto} ]
            </span>
          </div>
        );
      })}
    </>
  );
};

const Progreso: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute", left: 0, top: 0, width: 1080, height: 6, background: C.ambar, transformOrigin: "0 50%",
        transform: `scaleX(${f / (LT.duracion * FPS)})`,
      }}
    />
  );
};

export const Juliane: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: C.fondo, color: C.tinta, fontFamily: F.texto }}>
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
      <Ambiente />
      <Subtitulos />
      <Progreso />
      <Audio src={staticFile("audio/ambiente.wav")} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
