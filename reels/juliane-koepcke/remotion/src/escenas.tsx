import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACENTO, COL, ESC, FMT, FONT, M, ROJO, local, s } from "./estilo";
import { Foto, Negro, Tarjeta, Velos, ease, tramo, useFundido } from "./piezas";

const fmt = (n: number) => Math.round(n).toLocaleString("es-AR");

/** Temblor de cámara determinista a partir de un frame. */
const temblor = (f: number, desde: number, fuerza: number) => {
  const d = f - desde;
  if (d < 0 || d > s(0.7)) return { x: 0, y: 0 };
  const caida = 1 - d / s(0.7);
  return { x: Math.sin(d * 2.1) * fuerza * caida, y: Math.cos(d * 2.7) * fuerza * 0.7 * caida };
};

/** Fila que entra desde la izquierda (heridas, días). */
const Fila: React.FC<{ en: number; opacidad?: number; children: React.ReactNode }> = ({ en, opacidad = 1, children }) => {
  const f = useCurrentFrame();
  const p = tramo(f, en, en + s(0.4), 0, 1, ease.out3);
  return <div style={{ opacity: p * opacidad, transform: `translateX(${-24 * (1 - p)}px)` }}>{children}</div>;
};

// ---------- 1. La caída ----------
const T_ALT = 3.3;
export const Caida: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D, fps } = useVideoConfig();
  const alt = tramo(f, s(T_ALT), D - s(0.6), 3000, 0, ease.in2);
  const negro = tramo(f, D - s(0.32), D - 1, 0, 1, ease.in2);
  const titulo = spring({ frame: f - 3, fps, config: { damping: 13 } });
  const introSale = tramo(f, s(T_ALT - 0.35), s(T_ALT), 0, 1, ease.in2);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Foto src={ESC.caida.imagen} escala={[1.18, 1.04]} y={[-60, 40]} e={ease.out2} rotar={[-1.2, 1]} />
      <Velos />
      <div style={{ position: "absolute", left: 70, top: 560, width: 940, textAlign: "center", fontFamily: FONT, color: "white", opacity: 1 - introSale, transform: `translateY(${40 * introSale}px)` }}>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 6, color: ACENTO }}>PERÚ · 24 DE DICIEMBRE DE 1971</div>
        <div style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.02, marginTop: 24, transform: `scale(${0.6 + 0.4 * titulo})`, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>
          La chica que cayó del cielo
        </div>
      </div>
      <Tarjeta
        desde={s(T_ALT)}
        color={COL.caida}
        tag="ALTITUD"
        titulo={
          <>
            <span style={{ fontSize: 110, lineHeight: 1, fontVariantNumeric: "tabular-nums", color: f > D - s(1.6) ? ROJO : "white" }}>{fmt(Math.round(alt / 10) * 10)}</span>{" "}
            <span style={{ fontSize: 60, color: ACENTO }}>m</span>
          </>
        }
        cuerpo="Vuelo LANSA 508, de Lima a Pucallpa. 92 personas a bordo."
      />
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};

// ---------- 2. El rayo ----------
export const Rayo: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const tRayo = local(M.rayo, "rayo");
  const tPartio = local(M.partio, "rayo");
  const avance = tramo(f, s(0.6), tRayo, 0, 0.62);
  const color = f >= tRayo ? ROJO : ACENTO;
  const flash = [[tRayo - s(0.12), 0.85], [tRayo + s(0.14), 0.55], [tPartio - s(0.05), 0.7]]
    .map(([t, o]) => (f < t ? 0 : f < t + 2 ? o : o * Math.max(0, 1 - (f - t - 2) / s(0.22))))
    .reduce((a, b) => Math.max(a, b), 0);
  const t1 = temblor(f, tRayo, 14);
  const t2 = temblor(f, tPartio, 16);
  const negro = Math.max(tramo(f, 0, s(0.5), 1, 0, ease.out2), f >= D - 3 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Foto src={ESC.rayo.imagen} escala={[1.05, 1.22]} x={[30, -40]} y={[40, -30]} temblor={{ x: t1.x + t2.x, y: t1.y + t2.y }} />
      <Velos />
      <Tarjeta
        desde={s(0.4)}
        hasta={tPartio - s(0.45)}
        color={COL["rayo-ruta"]}
        tag="LA RUTA"
        titulo="Lima → Pucallpa"
        cuerpo={
          <>
            Juliane viajaba con su madre para pasar la Navidad con su padre.
            <div style={{ position: "relative", height: 46, marginTop: 22 }}>
              <div style={{ position: "absolute", left: 0, top: 20, width: 884, height: 6, borderRadius: 3, background: "rgba(255,255,255,.3)" }} />
              <div style={{ position: "absolute", left: 0, top: 20, width: 884, height: 6, borderRadius: 3, background: color, transformOrigin: "0 50%", transform: `scaleX(${avance})` }} />
              <div style={{ position: "absolute", left: -12, top: 11, width: 24, height: 24, borderRadius: "50%", background: color, boxShadow: `0 0 18px ${color}`, transform: `translateX(${884 * avance}px)` }} />
            </div>
          </>
        }
      />
      <Tarjeta desde={tPartio} color={ROJO} tag="ALERTA" titulo="Contacto perdido" cuerpo="El avión se partió en el aire." />
      <AbsoluteFill style={{ background: "#E9F1FF", opacity: flash }} />
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};

// ---------- 3. Los asientos ----------
const HERIDAS: [keyof typeof M, string][] = [
  ["clavicula", "Clavícula rota"],
  ["corte", "Corte profundo en el brazo"],
  ["sola", "Conmoción cerebral"],
];

export const Asientos: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const negro = Math.max(tramo(f, s(0.6), s(2.4), 1, 0, ease.sine), tramo(f, D - s(0.37), D - 1, 0, 1, ease.in2));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Foto src={ESC.asientos.imagen} escala={[1.0, 1.16]} y={[60, -20]} />
      <Velos />
      <Tarjeta
        desde={s(1.4)}
        color={COL.asientos}
        tag="DÍA 1 · 25 DE DICIEMBRE"
        titulo="Despertó sola en la selva"
        cuerpo={HERIDAS.map(([k, txt]) => (
          <Fila key={k} en={local(M[k], "asientos") - s(0.1)}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: ROJO }} />
              {txt}
            </div>
          </Fila>
        ))}
      />
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};

// ---------- 4. El arroyo ----------
export const Arroyo: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const tCamino = local(M.camino, "arroyo");
  const dia = Math.floor(tramo(f, tCamino, D - s(0.6), 1, 9, ease.in1));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Foto src={ESC.arroyo.imagen} escala={[1.2, 1.04]} y={[-40, 50]} />
      <Velos />
      <Tarjeta
        desde={s(0.5)}
        hasta={tCamino - s(0.45)}
        color={COL.arroyo}
        tag="LA REGLA"
        titulo="«Si te perdés en la selva, seguí el agua.»"
        cuerpo="Se lo habían enseñado sus padres, biólogos: el agua lleva hasta la gente."
      />
      <Tarjeta
        desde={tCamino}
        color={COL.arroyo}
        tag={`DÍA ${dia}`}
        titulo="Sola, herida y sin comida"
        cuerpo="Caminó y nadó por el arroyo, siempre a favor de la corriente."
      />
      <Negro opacidad={useFundido(0.5, 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- 5. Los madereros ----------
const PASOS: [keyof typeof M, string, string][] = [
  ["noveno", "Día 9", "Un refugio de madereros"],
  ["encontraron", "Día 10", "La encuentran"],
  ["pueblo", "Día 11", "A salvo, en canoa hasta un pueblo"],
];

export const Madereros: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Foto src={ESC.madereros.imagen} escala={[1.04, 1.18]} x={[-20, 30]} y={[20, -20]} />
      <Velos />
      <Tarjeta
        desde={s(0.3)}
        color={COL.madereros}
        tag="EL RESCATE"
        titulo="La encontraron unos madereros"
        cuerpo={PASOS.map(([k, d, t], i) => {
          const sig = PASOS[i + 1] ? local(M[PASOS[i + 1][0]], "madereros") - s(0.15) : null;
          const aten = sig === null ? 1 : tramo(f, sig, sig + s(0.3), 1, 0.5);
          return (
            <Fila key={k} en={local(M[k], "madereros") - s(0.15)} opacidad={aten}>
              <div style={{ display: "flex", gap: 22, marginTop: 12 }}>
                <span style={{ fontWeight: 700, color: i === 2 ? ACENTO : "white", minWidth: 150 }}>{d}</span>
                <span>{t}</span>
              </div>
            </Fila>
          );
        })}
      />
      <Negro opacidad={useFundido(0.5, 0.6)} />
    </AbsoluteFill>
  );
};

// ---------- 6. Cierre: 1 de 92 ----------
const ESPECIAL = 46;
const ORDEN = Array.from({ length: 92 }, (_, i) => (i * 37) % 92);

export const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D, fps } = useVideoConfig();
  const t92 = local(M.noventaydos, "cierre");
  const tUna = local(M.una, "cierre");
  const tBio = local(M.biologa, "cierre");
  const negro = Math.max(tramo(f, 0, s(0.7), 1, 0, ease.out2), tramo(f, D - s(0.85), D - 1, 0, 1, ease.in1));
  const salePuntos = tramo(f, tBio - s(0.6), tBio - s(0.2), 0, 1, ease.in2);
  const titulo = spring({ frame: f - (tBio - s(0.2)), fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: FONT, color: "white" }}>
      <Foto src={ESC.cierre.imagen} escala={[1.12, 1.0]} opacidad={0.45 - 0.15 * salePuntos} />
      <Tarjeta
        desde={t92 - s(0.2)}
        hasta={tBio - s(0.6)}
        color={COL.cierre}
        tag="A BORDO"
        titulo={
          <>
            <span style={{ color: ACENTO, opacity: tramo(f, tUna, tUna + s(0.3), 0, 1) }}>1 de </span>92 personas
          </>
        }
      />
      <div style={{ position: "absolute", left: 271, top: 470, width: 518, height: 518, opacity: 1 - salePuntos }}>
        {Array.from({ length: 92 }, (_, i) => {
          const especial = i === ESPECIAL;
          const entra = t92 - s(0.1) + Math.round(ORDEN[i] * 0.012 * 30);
          const p = tramo(f, entra, entra + s(0.25), 0, 1, ease.out3);
          const ap = tUna + Math.round(ORDEN[i] * 0.004 * 30);
          const apaga = especial ? 0 : tramo(f, ap, ap + s(0.5), 0, 1, ease.sine);
          const brillo = especial ? tramo(f, tUna, tUna + s(0.5), 0, 1, ease.out3) : 0;
          return (
            <span
              key={i}
              style={{
                position: "absolute", left: (i % 10) * 54, top: Math.floor(i / 10) * 54, width: 32, height: 32, borderRadius: "50%",
                background: especial ? ACENTO : "white", opacity: p * (0.9 - 0.78 * apaga) + 0.1 * brillo,
                transform: `scale(${(0.2 + 0.8 * p) * (1 + 0.5 * brillo)})`, boxShadow: `0 0 ${40 * brillo}px ${ACENTO}`,
              }}
            />
          );
        })}
      </div>
      {f >= tBio - s(0.2) && (
        <div style={{ position: "absolute", left: 80, top: 300, width: 920 }}>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, marginBottom: 40, opacity: Math.min(1, titulo), transform: `translateY(${30 * (1 - titulo)}px)` }}>
            {FMT.cierre.titulo}
          </div>
          {FMT.cierre.lineas.map((l, i) => {
            const p = spring({ frame: f - (tBio + s(0.4 + i * 0.6)), fps, config: { damping: 14 } });
            return (
              <div key={l} style={{ fontSize: 46, fontWeight: 500, lineHeight: 1.3, margin: "16px 0", paddingLeft: 26, borderLeft: `10px solid ${FMT.cierre.colores[i]}`, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -40}px)` }}>
                {l}
              </div>
            );
          })}
        </div>
      )}
      <div style={{ position: "absolute", left: 80, bottom: 130, width: 700, fontSize: 28, lineHeight: 1.4, opacity: tramo(f, tBio + s(2.2), tBio + s(2.8), 0, 0.85) }}>
        {FMT.cierre.fuentes}
      </div>
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};
