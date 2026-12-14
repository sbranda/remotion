import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACENTO, COL, ESC, FMT, FONT, LT, M, MANO, MAQUINA, NARANJA, PLOMO, ROJO, TITULO, local, s } from "./estilo";
import { Destello, Entra, Foto, Marcador, Maquina, Negro, Sello, Tarjeta, TituloPlomo, Velos, ease, sacudida, tramo, useFundido } from "./piezas";

const img = (id: string) => ESC[id].imagen;
const sombra = "0 4px 18px rgba(0,0,0,.85)";

/** Etiqueta de lugar y fecha a máquina de escribir, arriba al centro. */
const Lugar: React.FC<{ en: number; linea1: string; linea2?: string; top?: number }> = ({ en, linea1, linea2, top = 250 }) => (
  <>
    <Maquina en={en} texto={linea1} style={{ left: 60, top, width: 960, textAlign: "center", fontSize: 50, color: "white", textShadow: sombra, letterSpacing: 4 }} cursor={false} />
    {linea2 && <Maquina en={en + s(0.7)} texto={linea2} style={{ left: 60, top: top + 70, width: 960, textAlign: "center", fontSize: 40, color: ACENTO, textShadow: sombra, letterSpacing: 6 }} />}
  </>
);

// 1 · Un chico remonta un barrilete en el cerro
export const Barrilete: React.FC = () => {
  const neg = useFundido(0.6, 0);
  return (
    <AbsoluteFill>
      <Foto src={img("barrilete")} escala={[1.18, 1.04]} y={[160, -40]} origen="50% 30%" />
      <Velos />
      <Lugar en={s(0.5)} linea1="NITERÓI · BRASIL" linea2="AGOSTO DE 1966" />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 2 · El gancho: las máscaras de plomo
export const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const golpe = local(M.mascaras, "gancho");
  const t = sacudida(f, golpe, 26, 16);
  return (
    <AbsoluteFill>
      <Foto src={img("gancho")} escala={[1.35, 1.12]} y={[60, 0]} temblor={t} filtro={`saturate(${f < golpe ? 0.6 : 0.9}) contrast(1.15)`} />
      <Velos />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,.7) 100%)", opacity: tramo(f, 0, golpe, 0.9, 0.3) }} />
      <TituloPlomo en={golpe} lineas={["Las máscaras", "de plomo"]} top={280} size={160} brillo={golpe + 18} />
      <Destello en={0} dur={6} />
      <Destello en={golpe} dur={10} max={0.75} />
    </AbsoluteFill>
  );
};

/** Ficha de expediente con nombre. */
const Ficha: React.FC<{ en: number; n: string; nombre: string; top: number }> = ({ en, n, nombre, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute", left: 60, top, width: 960, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -120}px) rotate(${-1.2 + 0.6 * Number(n)}deg)`,
        background: "#efe6cf", color: "#1b1b1b", borderRadius: 8, padding: "22px 32px 18px", boxShadow: "0 18px 40px rgba(0,0,0,.6)",
        borderLeft: `12px solid ${COL.quienes}`,
      }}
    >
      <div style={{ fontFamily: MAQUINA, fontSize: 28, letterSpacing: 3, color: "#7a2a2a" }}>EXPEDIENTE Nº 0{n} · 1966</div>
      <div style={{ fontFamily: TITULO, fontSize: 70, letterSpacing: 1, lineHeight: 1.1, marginTop: 6 }}>{nombre}</div>
    </div>
  );
};

// 3 · Quiénes eran
export const Tecnicos: React.FC = () => {
  const neg = useFundido(0.25, 0.2);
  return (
    <AbsoluteFill>
      <Foto src={img("tecnicos")} escala={[1.04, 1.16]} x={[30, -30]} origen="50% 70%" />
      <Velos />
      <Ficha en={local(M.manoel, "tecnicos")} n="1" nombre="MANOEL PEREIRA DA CRUZ" top={240} />
      <Ficha en={local(M.miguel, "tecnicos")} n="2" nombre="MIGUEL JOSÉ VIANA" top={420} />
      <Sello en={local(M.tecnicos, "tecnicos")} texto="TÉCNICOS EN ELECTRÓNICA" x={540} y={680} size={50} color={ACENTO} rot={-4} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 4 · El viaje: Campos dos Goytacazes → Niterói
export const Ruta: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const neg = useFundido(0.2, 0.2);
  const p = tramo(f, s(0.6), durationInFrames - s(1.2), 0, 1, ease.sine);
  const largo = 700;
  return (
    <AbsoluteFill>
      <Foto src={img("ruta")} escala={[1.02, 1.1]} y={[-20, 40]} />
      <Velos />
      <Entra en={s(0.1)} dy={-30} style={{ left: 60, top: 230, width: 960 }}>
        <div style={{ background: "rgba(14,20,30,.78)", borderRadius: 30, borderLeft: `12px solid ${COL.quienes}`, padding: "28px 36px 30px", fontFamily: FONT, color: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MAQUINA, fontSize: 30, letterSpacing: 3, color: ACENTO }}>
            <span>17 · 08 · 1966</span>
            <span>EN COLECTIVO</span>
          </div>
          <svg width={888} height={110} style={{ marginTop: 14, overflow: "visible" }}>
            <line x1={94} y1={55} x2={94 + largo} y2={55} stroke="rgba(255,255,255,.3)" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
            <line x1={94} y1={55} x2={94 + largo * p} y2={55} stroke={ACENTO} strokeWidth={6} strokeLinecap="round" />
            <circle cx={94} cy={55} r={16} fill={ACENTO} />
            <circle cx={94 + largo} cy={55} r={16} fill={p > 0.98 ? ROJO : "rgba(255,255,255,.4)"} />
            <circle cx={94 + largo * p} cy={55} r={11} fill="white" />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 38, fontWeight: 700, marginTop: 6 }}>
            <span>Campos dos Goytacazes</span>
            <span style={{ color: p > 0.98 ? ROJO : "white" }}>Niterói</span>
          </div>
        </div>
      </Entra>
      <Entra en={s(2.4)} dy={20} style={{ left: 60, top: 620, width: 960, textAlign: "center" }}>
        <span style={{ fontFamily: MANO, fontSize: 64, color: "white", textShadow: sombra }}>“a comprar materiales”</span>
      </Entra>
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 5 · El bar y el reloj
export const Bar: React.FC = () => {
  const f = useCurrentFrame();
  const neg = useFundido(0.2, 0.2);
  const reloj = local(M.reloj, "bar");
  // zoom hacia el reloj de la muñeca (abajo a la izquierda de la imagen)
  const z = tramo(f, reloj - s(0.6), reloj + s(1.2), 0, 1, ease.sine);
  const segundos = Math.floor(f / 15);
  return (
    <AbsoluteFill>
      <Foto src={img("bar")} escala={[1.05 + 0.75 * z, 1.05 + 0.75 * z]} origen="62% 57%" y={[0, 0]} e={(x) => x} filtro="sepia(.25)" />
      <Velos />
      <Entra en={s(0.2)} dy={-30} style={{ left: 60, top: 240, width: 960, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 170, color: "white", lineHeight: 1, textShadow: sombra, letterSpacing: 4 }}>
          14:30<span style={{ fontSize: 80, color: ACENTO }}>:{String(segundos % 60).padStart(2, "0")}</span>
        </div>
        <div style={{ fontFamily: MAQUINA, fontSize: 36, color: ACENTO, letterSpacing: 6, textShadow: sombra }}>LLEGAN A NITERÓI</div>
      </Entra>
      <Tarjeta desde={reloj - s(0.2)} color={ACENTO} tag="LA MOZA DEL BAR" titulo="“Miraba el reloj todo el tiempo”" top={560} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 6 · El cerro: Morro do Vintém
export const Cerro: React.FC = () => {
  const f = useCurrentFrame();
  const neg = useFundido(0.2, 0.15);
  return (
    <AbsoluteFill>
      <Foto src={img("cerro")} escala={[1.0, 1.22]} origen="62% 40%" y={[-60, 40]}>
        <Marcador en={s(0.9)} x="62%" y="38%" r={60} />
      </Foto>
      <Velos />
      <Entra en={s(0.1)} dy={-30} style={{ left: 0, top: 250, width: 1080, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 120, color: "white", lineHeight: 1, textShadow: sombra, letterSpacing: 2 }}>MORRO DO VINTÉM</div>
      </Entra>
      <Maquina en={s(0.6)} texto="20 · 08 · 1966 — HALLAZGO" style={{ left: 60, top: 390, width: 960, textAlign: "center", fontSize: 40, color: ROJO, letterSpacing: 4, textShadow: sombra }} />
      <Tarjeta desde={local(M.traje, "cerro")} color={COL.escena} tag="CÓMO ESTABAN" titulo="De traje y con piloto" cuerpo="Acostados uno al lado del otro" top={1440} hasta={undefined} />
      <Negro opacidad={neg} />
      <Destello en={0} dur={5} max={0.4} />
    </AbsoluteFill>
  );
};

/** Ficha de elemento químico: Pb, plomo. */
const Plomo: React.FC<{ en: number }> = ({ en }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 13 } });
  return (
    <div
      style={{
        position: "absolute", right: 60, top: 230, width: 200, height: 220, opacity: Math.min(1, p), transform: `scale(${0.6 + 0.4 * p}) rotate(${4 * (1 - p)}deg)`,
        background: "linear-gradient(150deg, #cfd5db, #7c848e)", borderRadius: 18, color: "#15181d", fontFamily: FONT, padding: "14px 18px", boxShadow: "0 14px 30px rgba(0,0,0,.6)",
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700 }}>82</div>
      <div style={{ fontFamily: TITULO, fontSize: 100, lineHeight: 1, textAlign: "center" }}>Pb</div>
      <div style={{ fontSize: 30, fontWeight: 700, textAlign: "center" }}>Plomo</div>
    </div>
  );
};

// 7 · Las máscaras: sin heridas, sin pelea
export const Mascaras: React.FC = () => {
  const f = useCurrentFrame();
  const neg = useFundido(0.2, 0.2);
  const h = local(M.herida, "mascaras");
  const p = local(M.pelea, "mascaras");
  const t1 = sacudida(f, h, 12, 10);
  const t2 = sacudida(f, p, 12, 10);
  return (
    <AbsoluteFill>
      <Foto src={img("mascaras")} escala={[1.1, 1.32]} origen="45% 52%" temblor={{ x: t1.x + t2.x, y: t1.y + t2.y }} filtro="contrast(1.1)" />
      <Velos />
      <Plomo en={s(0.5)} />
      <Entra en={s(0.2)} dx={-40} style={{ left: 60, top: 250, width: 700 }}>
        <div style={{ fontFamily: MAQUINA, fontSize: 34, color: ACENTO, letterSpacing: 4, textShadow: sombra }}>SOBRE LOS OJOS</div>
        <div style={{ fontFamily: TITULO, fontSize: 92, color: "white", lineHeight: 1.05, textShadow: sombra }}>MÁSCARAS<br />HECHAS A MANO</div>
      </Entra>
      <Sello en={h} texto="SIN HERIDAS" x={540} y={760} size={74} rot={-7} />
      <Sello en={p} texto="SIN SEÑALES DE PELEA" x={540} y={980} size={56} rot={4} />
      <Destello en={h} dur={5} color={ROJO} max={0.35} />
      <Destello en={p} dur={5} color={ROJO} max={0.35} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

/** Etiqueta de evidencia amarilla, estilo policial. */
const Evidencia: React.FC<{ en: number; n: number; texto: string; top: number }> = ({ en, n, texto, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 13 } });
  return (
    <div style={{ position: "absolute", left: 60, top, width: 960, display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * 140}px)` }}>
      <div style={{ width: 130, height: 130, flex: "none", background: "#f4c430", color: "#111", borderRadius: 12, fontFamily: TITULO, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(0,0,0,.6)", transform: "rotate(-4deg)" }}>
        {n}
      </div>
      <div style={{ background: "rgba(14,20,30,.8)", borderRadius: 24, borderLeft: `12px solid #f4c430`, padding: "18px 30px", flex: 1 }}>
        <div style={{ fontFamily: MAQUINA, fontSize: 26, color: "#f4c430", letterSpacing: 4 }}>EVIDENCIA Nº {n}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, color: "white", lineHeight: 1.15 }}>{texto}</div>
      </div>
    </div>
  );
};

// 8 · Lo que había al lado
export const Objetos: React.FC = () => {
  const neg = useFundido(0.2, 0.2);
  return (
    <AbsoluteFill>
      <Foto src={img("objetos")} escala={[1.4, 1.5]} origen="50% 60%" filtro="blur(10px) brightness(.45) saturate(.6)" />
      <Velos />
      <Evidencia en={local(M.botella, "objetos")} n={1} texto="Una botella de agua vacía" top={250} />
      <Evidencia en={local(M.toallas, "objetos")} n={2} texto="Dos toallas mojadas" top={430} />
      <Evidencia en={local(M.libreta, "objetos")} n={3} texto="Una libreta con una nota" top={610} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 9 · La nota escrita a mano
const RENGLONES: [keyof typeof M, string, string][] = [
  ["n1", "16:30 estar no local determinado", "16:30 estar en el lugar indicado"],
  ["n2", "18:30 ingerir cápsulas", "18:30 tomar las cápsulas"],
  ["n3", "após efeito proteger metais", "después del efecto, proteger metales"],
  ["n4", "aguardar sinal", "esperar la señal"],
  ["n5", "máscara", "máscara"],
];

export const Nota: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const neg = useFundido(0.25, 0.3);
  const entra = spring({ frame: f - s(0.1), fps, config: { damping: 16 } });
  const zoom = interpolate(f, [0, durationInFrames], [1, 1.06]);
  const ultimo = local(M.n5, "nota");
  const t = sacudida(f, ultimo, 14, 12);
  return (
    <AbsoluteFill style={{ background: "#0b0c0e" }}>
      <Foto src={img("nota")} escala={[1.5, 1.6]} filtro="blur(14px) brightness(.35)" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,200,87,.12), rgba(0,0,0,.6) 70%)" }} />
      <div
        style={{
          position: "absolute", left: 70, top: 240, width: 940, height: 1250,
          transform: `translate(${t.x}px, ${(1 - entra) * 900 + t.y}px) rotate(${-2.5 + entra * 1}deg) scale(${zoom})`,
          background: "linear-gradient(170deg, #f3ead2 0%, #e7dab8 60%, #d8c79f 100%)", borderRadius: 6,
          boxShadow: "0 30px 80px rgba(0,0,0,.8), inset 0 0 60px rgba(120,90,40,.35)",
          backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 118px, rgba(60,90,140,.35) 118px 120px), linear-gradient(170deg, #f3ead2 0%, #e7dab8 60%, #d8c79f 100%)",
        }}
      >
        <div style={{ position: "absolute", left: 80, top: 0, bottom: 0, width: 3, background: "rgba(200,60,60,.45)" }} />
        <div style={{ position: "absolute", right: 40, top: 30, fontFamily: MAQUINA, fontSize: 28, color: "#7a2a2a", letterSpacing: 3 }}>LIBRETA · EVIDENCIA Nº 3</div>
        {RENGLONES.map(([marca, pt, es], i) => {
          const en = local(M[marca], "nota");
          const p = tramo(f, en, en + s(0.9), 0, 1, ease.out2);
          const q = tramo(f, en + s(0.5), en + s(1.0), 0, 1);
          const esUltimo = i === RENGLONES.length - 1;
          return (
            <div key={i} style={{ position: "absolute", left: 110, top: 120 + i * 220, width: 800 }}>
              <div
                style={{
                  fontFamily: MANO, fontSize: esUltimo ? 104 : pt.length > 26 ? 60 : 72, lineHeight: 1.05, color: esUltimo ? "#8b1a1a" : "#1d2a4a", whiteSpace: "nowrap",
                  clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`, transform: `rotate(${(i % 2 ? 0.6 : -0.6)}deg)`,
                }}
              >
                {pt}
              </div>
              {!esUltimo && (
                <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, color: "#5a4a2a", opacity: q, marginTop: 4 }}>↳ {es}</div>
              )}
            </div>
          );
        })}
      </div>
      <Destello en={ultimo} dur={8} color={ROJO} max={0.3} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 10 · La luz naranja
export const Luz: React.FC = () => {
  const f = useCurrentFrame();
  const neg = useFundido(0.3, 0.2);
  const luz = local(M.luz, "luz");
  const diario = local(M.diario, "luz");
  const brillo = f < luz - s(0.5) ? 0.25 : 0.6 + 0.4 * Math.sin((f - luz) / 6) ** 2;
  return (
    <AbsoluteFill>
      <Foto src={img("luz")} escala={[1.05, 1.25]} origen="49% 41%">
        <div
          style={{
            position: "absolute", left: "49%", top: "41%", width: 360, height: 360, transform: "translate(-50%, -50%)", borderRadius: "50%",
            background: `radial-gradient(circle, rgba(255,140,40,${0.9 * brillo}) 0%, rgba(255,110,20,${0.35 * brillo}) 35%, rgba(255,90,0,0) 70%)`, mixBlendMode: "screen",
          }}
        />
      </Foto>
      <Velos />
      <Sello en={s(0.4)} texto="CAUSA DE MUERTE: INDETERMINADA" x={540} y={300} size={44} rot={-3} />
      <Tarjeta desde={diario} color={NARANJA} tag="DIARIO LOCAL · 1966" titulo="Una luz naranja sobre el cerro" cuerpo="Un vecino dijo haberla visto esa misma noche" top={1420} />
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 11 · El grupo que buscaba contacto
export const Grupo: React.FC = () => {
  const neg = useFundido(0.2, 0.25);
  return (
    <AbsoluteFill>
      <Foto src={img("grupo")} escala={[1.18, 1.04]} x={[-30, 30]} origen="40% 70%" />
      <Velos />
      <Tarjeta desde={s(0.3)} color={COL.misterio} tag="SEGÚN UN AMIGO" titulo="Buscaban contacto con seres de otro mundo" top={240} />
      <Entra en={s(2.2)} dy={30} style={{ left: 60, top: 1440, width: 960 }}>
        <div style={{ background: "rgba(14,20,30,.78)", borderRadius: 24, borderLeft: `12px solid ${PLOMO}`, padding: "20px 30px", fontFamily: FONT, color: "white" }}>
          <div style={{ fontFamily: MAQUINA, fontSize: 26, color: PLOMO, letterSpacing: 4 }}>EN SUS CASAS</div>
          <div style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3 }}>Herramientas para hacer máscaras y un libro subrayado sobre una “luminosidad intensa”</div>
        </div>
      </Entra>
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};

// 12 · Cierre
export const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const neg = useFundido(0.4, 0);
  const nadie = local(M.nadie, "cierre");
  const l12 = LT.voces[LT.voces.length - 1];
  const finVoz = local(l12.inicio + l12.duracion + 0.3, "cierre");
  const reflejo = 0.35 + 0.25 * Math.sin(f / 9) ** 2;
  const oscuro = tramo(f, finVoz, finVoz + s(0.6), 0, 0.55);
  return (
    <AbsoluteFill>
      <Foto src={img("cierre")} escala={[1.25, 1.05]} origen="45% 52%" filtro="brightness(.7) saturate(.7)">
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, rgba(255,120,30,${reflejo}) 0%, rgba(255,120,30,0) 45%)`, mixBlendMode: "screen" }} />
      </Foto>
      <Velos />
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      <div style={{ opacity: tramo(f, finVoz - 2, finVoz + 6, 1, 0) }}>
        <TituloPlomo en={s(0.3)} lineas={["¿Qué señal", "esperaban?"]} top={270} size={140} brillo={s(1.3)} />
      </div>
      <Sello en={nadie} texto="CASO SIN RESOLVER" x={540} y={760} size={78} rot={-6} />
      {FMT.cierre.lineas.map((l, i) => {
        const en = finVoz + s(0.3) + i * s(0.35);
        if (f < en) return null;
        const p = spring({ frame: f - en, fps, config: { damping: 15 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: 60, top: 960 + i * 118, width: 960, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -80}px)`,
              background: "rgba(14,20,30,.78)", borderRadius: 24, borderLeft: `12px solid ${FMT.cierre.colores[i]}`, padding: "16px 28px",
              fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "white",
            }}
          >
            {l}
          </div>
        );
      })}
      <Entra en={finVoz + s(1.4)} dy={20} style={{ left: 60, top: 1340, width: 960, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 84, color: ACENTO, textShadow: sombra }}>¿VOS QUÉ CREÉS?</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "white", marginTop: 4 }}>Contámelo en los comentarios ↓</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,.65)", marginTop: 26 }}>{FMT.cierre.fuentes}</div>
      </Entra>
      <Negro opacidad={neg} />
    </AbsoluteFill>
  );
};
