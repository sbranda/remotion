import React, { useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Arroyo, Asientos, Caida, Cierre, Madereros, Rayo } from "./escenas";
import { ACENTO, FMT, FONT, FPS, LT, fuentesCss, s } from "./estilo";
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
        ["500 10px 'Reel Fredoka'", "600 10px 'Reel Fredoka'", "700 10px 'Reel Fredoka'"].map((f) => document.fonts.load(f)),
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
            font: `600 56px/1.25 ${FONT}`, color: "white", background: "rgba(14,20,30,.6)", padding: "6px 22px 10px",
            borderRadius: 18, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone", textShadow: "0 2px 8px rgba(0,0,0,.5)",
          }}
        >
          {grupo.palabras.map((p, i) => {
            const color = t < p.inicio ? "rgba(255,255,255,0.6)" : t < p.fin ? ACENTO : "white";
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
          <div key={i} style={{ position: "absolute", left: 120, top: 1004, width: 768, textAlign: "center", opacity: o, transform: `translateY(${8 * (1 - Math.min(1, o * 2))}px)` }}>
            <span style={{ font: `500 36px/1 ${FONT}`, letterSpacing: 1, color: "rgba(255,255,255,.85)", textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>
              [ {a.texto} ]
            </span>
          </div>
        );
      })}
    </>
  );
};

/** Cabecera "HISTORIA ÚNICA" con barra de capítulos, y la firma abajo a la derecha (formato Punta Tombo). */
const Marco: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const actual = LT.escenas.findIndex((e) => t >= e.inicio && t < e.inicio + e.duracion);
  const esc = LT.escenas[Math.max(0, actual)];
  const capOp = tramo(f, s(esc.inicio + 0.15), s(esc.inicio + 0.65), 0, 1);
  const sombra = "0 2px 8px rgba(0,0,0,.6)";
  return (
    <div style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 60, top: 52, width: 960, fontSize: 34, fontWeight: 700, letterSpacing: 6, color: ACENTO, textShadow: sombra }}>
        {FMT.cabecera}
      </div>
      <div style={{ position: "absolute", left: 60, top: 112, width: 960, display: "flex", gap: 10 }}>
        {LT.escenas.map((e, i) => (
          <div key={e.id} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,.35)", overflow: "hidden" }}>
            <div style={{ width: "100%", height: 8, background: ACENTO, transformOrigin: "0 50%", transform: `scaleX(${tramo(f, s(e.inicio), s(e.inicio + e.duracion), 0, 1)})` }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, top: 150, width: 960, color: "white", fontSize: 32, fontWeight: 600, textShadow: sombra, opacity: capOp }}>
        {(FMT.capitulos as Record<string, string>)[esc.id]}
      </div>
      <div style={{ position: "absolute", right: 48, bottom: 60, fontSize: 40, fontWeight: 600, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 6px rgba(0,0,0,0.6)", letterSpacing: 1 }}>
        {FMT.firma}
      </div>
    </div>
  );
};

export const Juliane: React.FC = () => {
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
      <Ambiente />
      <Subtitulos />
      <Marco />
      <Audio src={staticFile("audio/ambiente.wav")} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
