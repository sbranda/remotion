import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, ESC, F, M, local, s } from "./estilo";
import { Entra, Foto, Negro, Velos, ease, estilos, tramo, useFundido } from "./piezas";

const fmt = (n: number) => Math.round(n).toLocaleString("es-AR");

/** Temblor de cámara determinista a partir de un frame. */
const temblor = (f: number, desde: number, fuerza: number) => {
  const d = f - desde;
  if (d < 0 || d > s(0.7)) return { x: 0, y: 0 };
  const caida = 1 - d / s(0.7);
  return { x: Math.sin(d * 2.1) * fuerza * caida, y: Math.cos(d * 2.7) * fuerza * 0.7 * caida };
};

// ---------- 1. La caída ----------
export const Caida: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const alt = tramo(f, s(0.3), D - s(0.6), 3000, 0, ease.in2);
  const rojo = f > D - s(1.6);
  const negro = tramo(f, D - s(0.32), D - 1, 0, 1, ease.in2);
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.caida.imagen} escala={[1.18, 1.04]} y={[-60, 40]} e={ease.out2} rotar={[-1.2, 1]} />
      <Velos />
      <Entra en={s(0.15)} dy={-16} style={{ left: 120, top: 300, width: 760, ...estilos.kicker }}>
        24 de diciembre de 1971 · <b style={{ color: C.ambar, fontWeight: 700 }}>Vuelo LANSA 508</b>
      </Entra>
      <Entra en={s(0.3)} dx={-30} style={{ left: 120, top: 380, width: 620 }}>
        <div style={estilos.etiqueta}>Altitud</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 12 }}>
          <span style={{ ...estilos.cifra, color: rojo ? C.alerta : C.tinta }}>{fmt(Math.round(alt / 10) * 10)}</span>
          <span style={{ font: `500 54px ${F.titular}`, color: C.ambar }}>m</span>
        </div>
      </Entra>
      <Entra en={s(0.4)} style={{ left: 120, top: 600, width: 8, height: 320, background: "rgba(244,239,230,.18)", borderRadius: 4 }}>
        <div
          style={{
            position: "absolute", left: 0, bottom: 0, width: 8, height: 320, background: C.ambar, borderRadius: 4,
            transformOrigin: "50% 100%", transform: `scaleY(${alt / 3000})`,
          }}
        />
      </Entra>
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
  const golpe = f >= tRayo;
  const flash = [[tRayo - s(0.12), 0.85], [tRayo + s(0.14), 0.55], [tPartio - s(0.05), 0.7]]
    .map(([t, o]) => (f < t ? 0 : f < t + 2 ? o : o * Math.max(0, 1 - (f - t - 2) / s(0.22))))
    .reduce((a, b) => Math.max(a, b), 0);
  const t1 = temblor(f, tRayo, 14);
  const t2 = temblor(f, tPartio, 16);
  const parpadeo = f < tPartio ? 0 : interpolate(f, [tPartio, tPartio + 4, tPartio + 8, tPartio + 15], [0, 1, 0.35, 1], { extrapolateRight: "clamp" });
  const negro = Math.max(tramo(f, 0, s(0.5), 1, 0, ease.out2), f >= D - 3 ? 1 : 0);
  const color = golpe ? C.alerta : C.ambar;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.rayo.imagen} escala={[1.05, 1.22]} x={[30, -40]} y={[40, -30]} temblor={{ x: t1.x + t2.x, y: t1.y + t2.y }} />
      <Velos />
      <Entra en={s(0.4)} dy={-20} style={{ left: 120, top: 300, width: 760 }}>
        <div style={estilos.etiqueta}>Ruta</div>
        <div style={{ position: "relative", height: 120, marginTop: 14 }}>
          <div style={{ position: "absolute", left: 0, top: 0, font: `700 58px/1 ${F.titular}`, letterSpacing: ".02em" }}>LIMA</div>
          <div style={{ position: "absolute", right: 0, top: 0, font: `700 58px/1 ${F.titular}`, letterSpacing: ".02em" }}>PUCALLPA</div>
          <div style={{ position: "absolute", left: 0, top: 88, width: 760, height: 4, background: "rgba(244,239,230,.25)" }} />
          <div style={{ position: "absolute", left: 0, top: 88, width: 760, height: 4, background: color, transformOrigin: "0 50%", transform: `scaleX(${avance})` }} />
          <div
            style={{
              position: "absolute", left: -9, top: 81, width: 18, height: 18, borderRadius: "50%", background: color,
              boxShadow: `0 0 ${golpe ? 24 : 18}px ${color}`, transform: `translateX(${760 * avance}px)`,
            }}
          />
        </div>
      </Entra>
      <div
        style={{
          position: "absolute", left: 120, top: 470, width: 760, font: `700 40px/1.2 ${F.titular}`,
          letterSpacing: ".12em", color: C.alerta, textTransform: "uppercase", opacity: parpadeo,
        }}
      >
        ● Contacto perdido
      </div>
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
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.asientos.imagen} escala={[1.0, 1.16]} y={[60, -20]} />
      <Velos />
      <Entra en={s(1.4)} dy={20} style={{ left: 120, top: 300, width: 600 }}>
        <div style={estilos.etiqueta}>25 de diciembre</div>
        <div style={{ ...estilos.cifra, fontSize: 120, marginTop: 10 }}>DÍA 1</div>
      </Entra>
      {HERIDAS.map(([k, txt], i) => (
        <Entra key={k} en={local(M[k], "asientos") - s(0.1)} dur={0.4} dx={-24} style={{ left: 120, top: 538 + i * 64, width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ width: 14, height: 14, borderRadius: "50%", background: C.alerta, boxShadow: `0 0 12px ${C.alerta}` }} />
            <span style={{ font: `500 40px/1.15 ${F.titular}`, letterSpacing: ".04em", textTransform: "uppercase" }}>{txt}</span>
          </div>
        </Entra>
      ))}
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};

// ---------- 4. El arroyo ----------
export const Arroyo: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const tRegla = local(M.regla, "arroyo");
  const tCamino = local(M.camino, "arroyo");
  const dia = Math.floor(tramo(f, tCamino, D - s(0.5), 1, 9, ease.in1));
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.arroyo.imagen} escala={[1.2, 1.04]} y={[-40, 50]} />
      <Velos />
      <Entra en={s(0.4)} dy={20} style={{ left: 120, top: 300, width: 600 }}>
        <div style={estilos.etiqueta}>Sola en la selva</div>
        <div style={{ ...estilos.cifra, fontSize: 120, marginTop: 10 }}>DÍA {dia}</div>
      </Entra>
      <Entra
        en={tRegla - s(0.15)}
        dur={0.7}
        dy={30}
        sale={tCamino - s(0.3)}
        saleDy={-20}
        style={{ left: 120, top: 560, width: 780, font: `500 italic 76px/1.12 ${F.cita}`, color: C.tinta, textShadow: "0 4px 24px rgba(0,0,0,.7)" }}
      >
        <span style={{ color: C.ambar }}>«</span>Si te perdés en la selva, seguí el agua.<span style={{ color: C.ambar }}>»</span>
      </Entra>
      <Negro opacidad={useFundido()} />
    </AbsoluteFill>
  );
};

// ---------- 5. Los madereros ----------
const PASOS: [keyof typeof M, string, string][] = [
  ["noveno", "DÍA 9", "Un refugio de madereros"],
  ["encontraron", "DÍA 10", "La encuentran"],
  ["pueblo", "DÍA 11", "A salvo"],
];

export const Madereros: React.FC = () => {
  const f = useCurrentFrame();
  let top = 340;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.madereros.imagen} escala={[1.04, 1.18]} x={[-20, 30]} y={[20, -20]} />
      <Velos />
      {PASOS.map(([k, d, t], i) => {
        const siguiente = PASOS[i + 1] ? local(M[PASOS[i + 1][0]], "madereros") - s(0.15) : Infinity;
        const atenuado = Number.isFinite(siguiente) ? tramo(f, siguiente, siguiente + s(0.3), 1, 0.45) : 1;
        const grande = i === 2;
        const y = top;
        top += grande ? 110 : 78;
        return (
          <Entra key={k} en={local(M[k], "madereros") - s(0.15)} dur={0.45} dx={-30} style={{ left: 120, top: y, width: 760 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22, opacity: atenuado }}>
              <span style={{ ...estilos.cifra, fontSize: grande ? 96 : 64, color: grande ? C.ambar : C.tinta }}>{d}</span>
              <span style={{ font: `500 34px/1.1 ${F.titular}`, letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(244,239,230,.85)" }}>{t}</span>
            </div>
          </Entra>
        );
      })}
      <Negro opacidad={useFundido(0.45, 0.6)} />
    </AbsoluteFill>
  );
};

// ---------- 6. Cierre: 1 de 92 ----------
const ESPECIAL = 46;
// Orden pseudoaleatorio fijo para que los puntos aparezcan salteados
const ORDEN = Array.from({ length: 92 }, (_, i) => (i * 37) % 92);

export const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const t92 = local(M.noventaydos, "cierre");
  const tUna = local(M.una, "cierre");
  const tBio = local(M.biologa, "cierre");
  const negro = Math.max(tramo(f, 0, s(0.7), 1, 0, ease.out2), tramo(f, D - s(1.05), D - 1, 0, 1, ease.in1));
  const salidaGrafico = tramo(f, tBio - s(0.6), tBio - s(0.1), 0, 1, ease.in2);
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Foto src={ESC.cierre.imagen} escala={[1.12, 1.0]} opacidad={0.28} />
      <Velos soloVineta />
      <div style={{ opacity: 1 - salidaGrafico, transform: `translateY(${-30 * salidaGrafico}px)` }}>
        <Entra en={t92 - s(0.2)} dy={20} style={{ left: 120, top: 300, width: 840 }}>
          <div style={estilos.etiqueta}>A bordo</div>
          <div style={{ ...estilos.cifra, marginTop: 10 }}>
            <span style={{ color: C.ambar, opacity: tramo(f, tUna, tUna + s(0.3), 0, 1) }}>1</span>{" "}
            <span style={{ fontSize: 90, color: "rgba(244,239,230,.75)", opacity: tramo(f, tUna, tUna + s(0.3), 0, 1) }}>de</span> 92
          </div>
        </Entra>
        <div style={{ position: "absolute", left: 250, top: 520, width: 518, height: 518 }}>
          {Array.from({ length: 92 }, (_, i) => {
            const especial = i === ESPECIAL;
            const entra = t92 - s(0.1) + Math.round(ORDEN[i] * 0.012 * 30);
            const p = tramo(f, entra, entra + s(0.25), 0, 1, ease.out3);
            const apaga = especial ? 0 : tramo(f, tUna + Math.round(ORDEN[i] * 0.004 * 30), tUna + Math.round(ORDEN[i] * 0.004 * 30) + s(0.5), 0, 1, ease.sine);
            const brillo = especial ? tramo(f, tUna, tUna + s(0.5), 0, 1, ease.out3) : 0;
            return (
              <span
                key={i}
                style={{
                  position: "absolute", left: (i % 10) * 54, top: Math.floor(i / 10) * 54, width: 32, height: 32, borderRadius: "50%",
                  background: especial ? C.ambar : C.tinta,
                  opacity: p * (0.9 - 0.78 * apaga) + (especial ? 0.1 * brillo : 0),
                  transform: `scale(${(0.2 + 0.8 * p) * (1 + 0.5 * brillo)})`,
                  boxShadow: `0 0 ${40 * brillo}px ${C.ambar}`,
                }}
              />
            );
          })}
        </div>
      </div>
      <Entra en={tBio - s(0.1)} dur={0.8} dy={30} style={{ left: 120, top: 560, width: 740 }}>
        <div style={{ font: `500 italic 96px/1.05 ${F.cita}` }}>Juliane Koepcke</div>
        <div style={{ marginTop: 26, font: `500 34px/1.35 ${F.texto}`, color: "rgba(244,239,230,.85)" }}>
          Hoy es bióloga y dirige Panguana, la estación de investigación que fundaron sus padres en la selva peruana.
        </div>
        <div style={{ marginTop: 34, font: `500 28px/1.3 ${F.texto}`, letterSpacing: ".05em", color: "rgba(244,239,230,.55)", textTransform: "uppercase" }}>
          Imágenes recreadas con IA · Historia real
        </div>
      </Entra>
      <Negro opacidad={negro} />
    </AbsoluteFill>
  );
};
