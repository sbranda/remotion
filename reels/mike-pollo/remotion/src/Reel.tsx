/**
 * Reel "Mike, el pollo sin cabeza" (Colorado, 1945): sobrevivió 18 meses a un hachazo, salió de gira y murió por una jeringa olvidada.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la
 * etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y
 * "@sebranda" abajo al centro. El porqué se explica en 3 razones.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import {
  Balanza, Banderines, Botella, CabezaHumana, CabezaPollo, Cajon, Camioneta, Carpa, Cartel, Foto, Gato, Globo, Gotero, Granja, Habitacion, Hacha, Jeringa, Moneda, Motel, Persona, Pluma,
  Pollo, Revista, Tronco, Valija,
} from "./dibujos";
import {
  Caja, Chip, Desfase, Firma, Fundido, Grano, Lienzo, Marca, Sello, MAGENTA, MAQUINA, ORO, SANGRE, TITULO, VERDE,
  clamp, contorno, fuentesCss, lerp, s, useAbs, useAt, useEntrada, useFuentes,
} from "./comun";

export const LT = lt;
const FPS = lt.fps;
const M = lt.marcas as Record<string, number>;
const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;

const golpe = (f: number) =>
  lt.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 14 ? acc : acc + 0.04 * Math.exp(-d / 4);
  }, 0);
const temblor = (f: number) =>
  lt.golpes.reduce(
    (acc, g) => {
      const d = f - s(g);
      if (d < 0 || d > 10) return acc;
      const k = (1 - d / 10) * 10;
      return { x: acc.x + (random(`tx${f}`) - 0.5) * k, y: acc.y + (random(`ty${f}`) - 0.5) * k };
    },
    { x: 0, y: 0 },
  );

const Texto: React.FC<{ en: number; hasta?: number; top: number; children: React.ReactNode; tam?: number }> = ({ en, hasta, top, children, tam = 120 }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 11, stiffness: 190 });
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(abs, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  if (sale <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.34, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
      {children}
    </div>
  );
};

/** Dibujo a pantalla completa con un zoom lento hacia (ox, oy). `zoom` puede tener pasos [segundo absoluto, z, ox, oy]. */
const Dibujo: React.FC<{ children: React.ReactNode; zoom?: [number, number]; ox?: number; oy?: number; pasos?: [number, number, number, number][]; subir?: number }> = ({ children, zoom = [1, 1.06], ox = 540, oy = 900, pasos, subir = 200 }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let z = lerp(zoom[0], zoom[1], p), cx = ox, cy = oy;
  if (pasos) {
    const t = abs / FPS;
    const opt = { ...clamp, easing: Easing.inOut(Easing.cubic) };
    z = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[1]), opt);
    cx = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[2]), opt);
    cy = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[3]), opt);
  }
  const tb = temblor(abs);
  const sc = z + golpe(abs);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Lienzo>
        <g transform={`translate(${tb.x}, ${tb.y}) translate(${cx}, ${cy}) scale(${sc}) translate(${-cx}, ${-cy})`}><g transform={`translate(0, ${-subir})`}>{children}</g></g>
      </Lienzo>
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- piezas propias
const useT = () => useAbs() / FPS;

/** Fondo liso con un círculo de luz (para primeros planos). */
const FondoFoco: React.FC<{ color?: string }> = ({ color = "#1b1d2a" }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={color} />
    <circle cx={540} cy={1100} r={760} fill="url(#farol)" opacity={0.32} />
  </g>
);

/** Rayos que giran detrás de algo importante. */
const Rayos: React.FC<{ x: number; y: number; f: number; color?: string; o?: number }> = ({ x, y, f, color = ORO, o = 0.22 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${f * 0.35})`} opacity={o}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 0 0 L -110 -1500 L 110 -1500 Z" fill={color} transform={`rotate(${(i * 360) / 14})`} />)}
  </g>
);

const Zzz: React.FC<{ x: number; y: number; f: number; k?: number }> = ({ x, y, f, k = 1 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const q = (f / 80 + i / 3) % 1;
      return <text key={i} x={x + q * 90 * k + Math.sin(q * 7) * 12} y={y - q * 170 * k} fontFamily="'Reel Anton'" fontSize={(40 + q * 40) * k} fill="#fff" stroke="#000" strokeWidth={3} opacity={Math.sin(q * Math.PI)}>Z</text>;
    })}
  </g>
);

const Burbujas: React.FC<{ x: number; y: number; f: number; k?: number }> = ({ x, y, f, k = 1 }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const q = (f / 42 + i / 9) % 1;
      return <circle key={i} cx={x + Math.sin(i * 2.3 + q * 5) * 44 * k} cy={y - q * 230 * k} r={(8 + (i % 4) * 6) * k} fill="#d9f3ff" fillOpacity={0.55} stroke="#fff" strokeWidth={4} opacity={1 - q} />;
    })}
  </g>
);

/** Placa negra de impacto con el "¡ZAC!". */
const Zac: React.FC<{ en: number; dura?: number }> = ({ en, dura = 0.75 }) => {
  const t = useT();
  if (t < en || t > en + dura) return null;
  const q = (t - en) / dura;
  return (
    <AbsoluteFill style={{ background: "#0a0608" }}>
      <Lienzo>
        <path d={`M ${1300 - q * 60} 500 L -200 1330 L -200 1400 L ${1300 - q * 60} 620 Z`} fill="#fff" opacity={1 - q * 0.6} />
        {[[300, 760, -30], [760, 1180, 40], [540, 660, 10], [240, 1170, 70]].map(([x, y, r], i) => <Pluma key={i} x={x + q * (x - 540) * 0.4} y={y + q * 60} k={1} rot={r + q * 90} />)}
      </Lienzo>
      <div style={{ position: "absolute", top: 760, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 300, color: ORO, textShadow: contorno(10), transform: `rotate(-8deg) scale(${1 + q * 0.12})` }}>¡ZAC!</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.otro1 - 0.25 ? "hacha" : t < M.mike3 - 0.5 ? "alba" : t < M.cuento - 0.5 ? "mike" : "prueba";
  const de_pie = at(M.levantas - 0.25, 0.4);
  return (
    <AbsoluteFill>
      {etapa === "hacha" && (
        <Dibujo pasos={[[0, 1.0, 540, 1250], [M.cabeza1, 1.12, 560, 1250]]}>
          <FondoFoco color="#7a2a2c" />
          <Rayos x={500} y={1150} f={f} color="#ff9a5a" o={0.18} />
          <Tronco x={400} y={1660} k={1.4} />
          <Pollo x={400} y={1484} k={1.25} f={f} cabeza ojo="susto" rot={Math.sin(f / 1.5) * 1.2} />
          <Hacha x={960} y={1400} k={1.35} rot={lerp(34, 16, at(0, 0.8)) + 5 * Math.sin(f / 5) - 66 * at(M.cabeza1 - 0.28, 0.25)} />
        </Dibujo>
      )}
      {etapa === "alba" && (
        <Dibujo pasos={[[M.otro1 - 0.25, 1.0, 540, 1250], [M.pollo2, 1.12, 540, 1250], [M.mike3, 1.4, 560, 1200]]}>
          <Granja y0={1330} hora="alba" f={f} sol={at(M.otro1 - 0.2, 1)} granero={false} />
          <Pollo x={500} y={1500} k={1.25} f={f} echado={de_pie < 0.3} aletea={de_pie > 0.3 && t < M.pollo2 ? 1 : 0} estira={Math.sin(de_pie * Math.PI) * 0.7} />
          {de_pie < 0.3 && <Zzz x={640} y={1160} f={f} />}
          {t < M.pollo2 - 0.2 && <Globo x={770} y={960} p={at(M.levantas, 0.25)} texto={["¡Buen día!"]} desdeX={640} desdeY={1140} ancho={230} tam={78} />}
        </Dibujo>
      )}
      {etapa === "mike" && (
        <Dibujo pasos={[[M.mike3 - 0.5, 1.0, 540, 1200], [M.cuento, 1.1, 540, 1200]]}>
          <Granja y0={1330} f={f} />
          <Pollo x={lerp(120, 560, at(M.mike3 - 0.5, 3.4))} y={1490} k={1.35} f={f} camina={t < M.mike3 + 2.6} />
        </Dibujo>
      )}
      {etapa === "prueba" && (
        <Dibujo pasos={[[M.cuento - 0.5, 1.0, 540, 1150], [ESC.granja.inicio, 1.08, 540, 1150]]}>
          <FondoFoco color="#3a2c24" />
          <Foto x={300} y={1130 + 700 * (1 - at(M.fotos - 0.4, 0.4))} k={0.92} rot={-7} pie="Mike, 1945"><Pollo x={-10} y={120} k={1.0} color="#eeeae2" /></Foto>
          <Foto x={760} y={1190 + 700 * (1 - at(M.universidad - 0.9, 0.4))} k={0.92} rot={6} pie="Univ. de Utah">
            <Persona x={-90} y={260} k={0.72} color="#f2f2f0" ropa="remera" pelo="#4a4a4a" gesto="señala" mira={1} boca="o" /><Pollo x={90} y={122} k={0.6} color="#eeeae2" />
          </Foto>
        </Dibujo>
      )}
      <Zac en={M.cabeza1} dura={M.otro1 - 0.25 - M.cabeza1} />
      <Texto en={-1} hasta={M.cabeza1 - 0.15} top={400} tam={112}>
        ¿Y SI TE CORTAN
        <br />
        <Caja>LA CABEZA?</Caja>
      </Texto>
      <Chip en={M.otro1 - 0.1} hasta={M.pollo2 - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={58}>☀️ AL OTRO DÍA…</Chip>
      <Sello en={M.pollo2 + 0.1} hasta={M.mike3 - 0.5} texto="ESTE POLLO" x={540} y={490} rot={-5} tam={110} color={ORO} />
      <Texto en={M.mike3 - 0.1} top={400} hasta={M.dieciocho - 0.2} tam={170}><Caja>MIKE</Caja></Texto>
      <Sello en={M.dieciocho} hasta={M.cuento - 0.5} texto="18 MESES" x={540} y={470} rot={-5} tam={140} color={ORO} />
      <Chip en={M.sin3 - 0.1} hasta={M.cuento - 0.6} x={540} y={590} fondo={SANGRE} tam={60}>SIN CABEZA</Chip>
      <Chip en={M.cuento - 0.1} x={540} y={430} fondo={VERDE} color="#06210f" tam={58}>✓ PASÓ DE VERDAD</Chip>
    </AbsoluteFill>
  );
};

const GranjaEscena: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.lloyd6 - 0.9 ? "lugar" : t < M.levanto - 0.3 ? "hacha" : t < M.entendia - 0.9 ? "camina" : t < M.abrio - 0.9 ? "noche" : "dia";
  const abre = at(M.abrio - 0.1, 0.5);
  return (
    <AbsoluteFill>
      {etapa === "lugar" && (
        <Dibujo pasos={[[ESC.granja.inicio, 1.0, 540, 1200], [M.lloyd6, 1.12, 640, 1250]]}>
          <Granja y0={1300} f={f} />
          <Pollo x={((f * 3) % 1500) - 200} y={1430} k={0.55} f={f} cabeza camina />
          <Pollo x={760} y={1500} k={0.7} f={f + 9} cabeza mira={-1} color="#d9a066" /><Pollo x={260} y={1520} k={0.8} f={f + 30} cabeza />
        </Dibujo>
      )}
      {etapa === "hacha" && (
        <Dibujo pasos={[[M.lloyd6 - 0.9, 1.0, 540, 1200], [M.hacha6, 1.0, 540, 1200], [M.golpe7, 1.18, 480, 1150], [M.levanto, 1.2, 480, 1150]]}>
          <Granja y0={1300} f={f} />
          <Persona x={380} y={1560} k={1.1} ropa="jardinero" color="#c8593f" sombrero="paja" gesto={t > M.hacha6 - 0.4 ? "hacha" : "saluda"} boca={t > M.hacha6 - 0.4 ? "seria" : "sonrisa"} mira={1} />
          <Tronco x={760} y={1560} k={0.95} />
          <Pollo x={760} y={1436} k={0.75} f={f} cabeza mira={-1} ojo={t > M.hacha6 ? "susto" : "normal"} />
        </Dibujo>
      )}
      {etapa === "camina" && (
        <Dibujo pasos={[[M.levanto - 0.3, 1.0, 540, 1200], [M.entendia - 0.9, 1.1, 600, 1250]]}>
          <Granja y0={1300} f={f} />
          <Persona x={230} y={1540} k={1.05} ropa="jardinero" color="#c8593f" sombrero="paja" gesto="cabeza" boca="o" mira={1} />
          <Tronco x={480} y={1560} k={0.8} />
          <Pollo x={lerp(520, 860, at(M.levanto + 0.5, 1.9))} y={1530} k={1.05} f={f} camina={t > M.levanto + 0.5} estira={1 - at(M.levanto, 0.5)} aletea={1 - at(M.levanto + 0.4, 0.4)} />
        </Dibujo>
      )}
      {etapa === "noche" && (
        <Dibujo pasos={[[M.entendia - 0.9, 1.0, 540, 1200], [M.caja8, 1.0, 540, 1250], [M.abrio - 0.9, 1.15, 600, 1300]]}>
          <Granja y0={1300} hora="noche" f={f} />
          <Persona x={lerp(270, -160, at(M.dormir - 0.9, 1.5))} y={1540} k={1.05} ropa="jardinero" color="#a04a38" sombrero="paja" gesto={t < M.caja8 - 0.5 ? "cabeza" : "nada"} boca="seria" cejas="pena" mira={t < M.dormir - 0.9 ? 1 : -1} />
          <Cajon x={670} y={1530} k={1.05} abre={1 - at(M.caja8 + 0.5, 0.4)}>{t < M.caja8 + 0.7 && <Pollo x={0} y={-50} k={0.85} f={f} echado />}</Cajon>
          {t > M.dormir - 0.2 && <Zzz x={720} y={1240} f={f} k={1.1} />}
        </Dibujo>
      )}
      {etapa === "dia" && (
        <Dibujo pasos={[[M.abrio - 0.9, 1.0, 540, 1250], [M.vivo - 0.4, 1.0, 540, 1250], [M.vivo + 0.3, 1.18, 620, 1230], [ESC.pregunta.inicio, 1.22, 620, 1230]]}>
          <Granja y0={1300} hora="alba" f={f} granero={false} />
          <Persona x={230} y={1550} k={1.08} ropa="jardinero" color="#c8593f" sombrero="paja" gesto={t > M.vivo - 0.2 ? "levanta" : "señala"} boca={t > M.vivo - 0.2 ? "o" : "seria"} mira={1} />
          <Cajon x={680} y={1540} k={1.05} abre={abre}><Pollo x={0} y={lerp(-10, -90, at(M.vivo - 0.5, 0.35))} k={0.95} f={f} aletea={t > M.vivo - 0.4 ? 1 : 0} />{t < M.abrio && <rect x={-200} y={-420} width={400} height={215} fill="none" />}</Cajon>
        </Dibujo>
      )}
      <Zac en={M.golpe7 + 0.05} dura={0.8} />
      <Chip en={M.granja5 - 0.1} hasta={M.lloyd6 - 1.0} x={540} y={430} tam={56}>📍 FRUITA, COLORADO</Chip>
      <Chip en={M.año5 - 0.1} hasta={M.lloyd6 - 1.0} x={540} y={545} fondo={ORO} color="#111" tam={54}>📅 10 DE SEPTIEMBRE DE 1945</Chip>
      <Chip en={M.lloyd6 - 0.1} hasta={M.golpe7 - 0.1} x={540} y={430} tam={56}>👨‍🌾 LLOYD OLSEN, GRANJERO</Chip>
      <Sello en={M.levanto} hasta={M.entendia - 0.9} texto="¿¿QUÉ??" x={540} y={480} rot={-6} tam={140} color={ORO} />
      <Chip en={M.caja8 - 0.1} hasta={M.abrio - 1.0} x={540} y={430} tam={56}>🍎 UNA NOCHE EN LA CAJA</Chip>
      <Sello en={M.vivo} texto="¡VIVO!" x={540} y={480} rot={-6} tam={160} color={VERDE} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Pregunta: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1, 1.12]} oy={1200}>
        <FondoFoco color="#23204a" />
        <Rayos x={540} y={1200} f={f} color="#7a6aff" o={0.2} />
        <Pollo x={540} y={1480} k={1.5} f={f} />
        {[[190, 1080, -14], [890, 1040, 12], [830, 1330, 20], [230, 1360, -18]].map(([x, y, r], i) => {
          const p = at(M.como10 + i * 0.12, 0.3);
          return <text key={i} transform={`translate(${x}, ${y + Math.sin(f / 9 + i) * 12}) rotate(${r}) scale(${p})`} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={190} fill={ORO} stroke="#000" strokeWidth={9}>?</text>;
        })}
      </Dibujo>
      <Texto en={M.tres10 - 0.1} top={410} tam={120}><Caja>3 RAZONES</Caja></Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const NOMBRES = ["🧠 EL CEREBRO", "🕹 EL PILOTO", "🍀 LA SUERTE"];
/** Barra de las 3 razones. */
const BarraRazones: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`razon${n}`].inicio, 0.4);
  return (
    <div style={{ position: "absolute", left: 40, top: 330, width: 1000, display: "flex", gap: 12, opacity: e }}>
      {NOMBRES.map((nom, i) => {
        const k = i + 1;
        return (
          <div key={k} style={{ flex: 1, textAlign: "center", whiteSpace: "nowrap", fontFamily: TITULO, fontSize: 40, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
            {k}. {nom}
          </div>
        );
      })}
    </div>
  );
};

const Razon1: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const humano = t < M.pollo12 - 0.7;
  const corte = at(M.hacha13 + 0.35, 1.6);
  return (
    <AbsoluteFill>
      {humano && (
        <Dibujo pasos={[[ESC.razon1.inicio, 1.0, 540, 1150], [M.nuestro, 1.0, 540, 1150], [M.pollo12, 1.14, 540, 1080]]}>
          <FondoFoco color="#1d3a44" />
          <CabezaHumana x={500} y={1130} k={1.15} f={f} />
          <path d="M 930 890 Q 870 850 740 930" stroke={ORO} strokeWidth={14} fill="none" strokeLinecap="round" opacity={at(M.frente - 0.3, 0.3)} /><path d="M 768 884 L 736 932 L 794 938" stroke={ORO} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={at(M.frente - 0.3, 0.3)} />
        </Dibujo>
      )}
      {!humano && (
        <Dibujo pasos={[[M.pollo12 - 0.7, 1.0, 540, 1150], [M.hacha13, 1.05, 480, 1150], [M.dejo13, 1.05, 480, 1150], [ESC.razon2.inicio, 1.22, 420, 1130]]}>
          <FondoFoco color="#2c2434" />
          <CabezaPollo x={500} y={1160} k={1.05} f={f} brillo={at(M.atras12 - 0.2, 0.4)} corte={corte} />
          {t > M.hacha13 - 0.3 && corte < 0.75 && <Hacha x={1010} y={1240} k={1.0} rot={lerp(38, -34, at(M.hacha13 + 0.25, 0.55))} />}
          {t > M.atras12 && t < M.hacha13 - 0.3 && <path d="M 150 1010 L 330 1090 M 282 1044 L 332 1092 L 264 1108" stroke={ORO} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={at(M.atras12, 0.3)} />}
        </Dibujo>
      )}
      <BarraRazones n={1} />
      <Chip en={M.nuestro - 0.1} hasta={M.pollo12 - 0.8} x={540} y={450} tam={56}>🧍 NOSOTROS: ARRIBA</Chip>
      <Chip en={M.pollo12 - 0.1} hasta={M.hacha13 - 0.2} x={540} y={450} fondo={ORO} color="#111" tam={56}>🐔 EL POLLO: ATRÁS</Chip>
      <Chip en={M.llevo - 0.1} hasta={M.dejo13 - 0.2} x={540} y={450} fondo={SANGRE} tam={56}>✗ PICO Y OJOS</Chip>
      <Chip en={M.dejo13 - 0.1} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ QUEDÓ HASTA EL 80 %</Chip>
      <Chip en={M.dejo13 + 0.4} x={540} y={560} tam={38}>(CÁLCULO DE UN EXPERTO EN CEREBROS DE AVES)</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Razon2: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const llaves: [string, string, number][] = [["RESPIRAR", "🫁", M.respirar], ["CORAZÓN", "🫀", M.corazon], ["EQUILIBRIO", "🐾", M.caerte]];
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.razon2.inicio, 1.0, 540, 1150], [M.respirar, 1.0, 540, 1150], [ESC.razon3.inicio, 1.04, 540, 1180]]} subir={240}>
        <FondoFoco color="#17344a" />
        <rect x={-600} y={1118} width={2280} height={20} fill="#0d2030" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={(((i * 180 - f * 6) % 2160) + 2160) % 2160 - 500} y={1122} width={90} height={9} fill="#3d7a9a" />)}
        <Pollo x={540} y={1118} k={0.86} f={f} camina />
        <circle cx={612} cy={894} r={90} fill="url(#brilloMagenta)" opacity={0.6 + 0.3 * Math.sin(f / 6)} />
        {/* tablero */}
        <rect x={90} y={1160} width={900} height={322} rx={34} fill="#3a4450" stroke="#0a1018" strokeWidth={9} />
        <rect x={270} y={1180} width={540} height={66} rx={14} fill="#0a1a12" /><text x={540} y={1230} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={44} letterSpacing={3} fill={t > M.piloto ? VERDE : "#2a5a3a"}>PILOTO AUTOMÁTICO</text>
        {llaves.map(([nom, , m], i) => {
          const p = at(m - 0.1, 0.25);
          return (
            <g key={nom} transform={`translate(${250 + i * 290}, 1340)`}>
              <circle r={26} cx={-72} cy={0} fill={p > 0.5 ? VERDE : "#5a2020"} stroke="#0a1018" strokeWidth={6} />{p > 0.5 && <circle cx={-72} r={70} fill={VERDE} opacity={0.16 + 0.1 * Math.sin(f / 5)} />}
              <rect x={-22} y={-54} width={92} height={100} rx={18} fill="#1a222c" /><rect x={2} y={lerp(6, -44, p)} width={44} height={42} rx={10} fill="#e8edf0" stroke="#0a1018" strokeWidth={5} />
              <text textAnchor="middle" y={104} fontFamily="'Reel Anton'" fontSize={44} letterSpacing={1.5} fill="#fff">{nom}</text>
            </g>
          );
        })}
      </Dibujo>
      <BarraRazones n={2} />
      <Chip en={M.atras14 - 0.1} hasta={M.respirar - 0.2} x={540} y={450} fondo={ORO} color="#111" tam={54}>LO QUE HACÉS SIN PENSAR</Chip>
      <Chip en={M.respirar - 0.1} hasta={M.tenia - 1.2} x={540} y={450} tam={54}>🫁 RESPIRAR · 🫀 LATIR · 🐾 CAMINAR</Chip>
      <Chip en={M.tenia - 0.6} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ MIKE LO TENÍA PRENDIDO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Razon3: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const rodilla = t < M.cuello17 - 1.6;
  const cas = at(M.cascarita - 0.4, 0.7);
  return (
    <AbsoluteFill>
      {rodilla && (
        <Dibujo pasos={[[ESC.razon3.inicio, 1.0, 540, 1150], [M.rodilla, 1.0, 540, 1150], [M.cascarita, 1.22, 520, 1090]]}>
          <FondoFoco color="#2b4a2c" />
          <g strokeLinejoin="round" strokeLinecap="round" fill="none">
            <path d="M 60 1330 L 520 1090 L 640 1560" stroke="#2a1d16" strokeWidth={222} /><path d="M 60 1330 L 520 1090 L 640 1560" stroke="#e8b98f" strokeWidth={206} />
            <path d="M -200 1466 L 180 1268" stroke="#2a1d16" strokeWidth={272} strokeLinecap="butt" /><path d="M -200 1466 L 180 1268" stroke="#3f5f94" strokeWidth={256} strokeLinecap="butt" />
          </g>
          <path d="M 460 1046 Q 510 1010 570 1040 Q 610 1080 580 1130 Q 530 1160 480 1130 Q 440 1090 460 1046 Z" fill={cas > 0.5 ? "#7a3a24" : "#e0605a"} stroke={cas > 0.5 ? "#55240f" : "#c04040"} strokeWidth={8} />
          {cas > 0.5 && <path d="M 490 1060 l 30 14 M 540 1066 l 20 26 M 486 1104 l 34 10 M 540 1120 l 22 -10" stroke="#55240f" strokeWidth={6} strokeLinecap="round" />}
          <g transform={`translate(800, 960) scale(${at(M.cascarita, 0.3)})`}><text textAnchor="middle" fontSize={130}>🩹</text></g>
        </Dibujo>
      )}
      {!rodilla && (
        <Dibujo pasos={[[M.cuello17 - 1.6, 1.0, 540, 1200], [M.cuello17, 1.5, 670, 960], [M.justo, 1.9, 670, 930], [ESC.comida.inicio, 1.9, 670, 930]]}>
          <Granja y0={1400} f={f} granero={false} />
          <Pollo x={500} y={1540} k={1.9} f={f} tapon={at(M.tapon - 0.2, 0.35)} />
        </Dibujo>
      )}
      <BarraRazones n={3} />
      <Chip en={M.rodilla - 0.1} hasta={M.cascarita - 0.4} x={540} y={450} tam={56}>🤕 TE RASPÁS…</Chip>
      <Chip en={M.cascarita - 0.1} hasta={M.cuello17 - 1.7} x={540} y={450} fondo={ORO} color="#111" tam={56}>🩹 …Y SE TAPA SOLA</Chip>
      <Chip en={M.tapon - 0.1} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ UN TAPÓN JUSTO A TIEMPO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Comida: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.leche - 0.7 ? "problema" : t < M.jeringa20 - 0.9 ? "gotero" : t < M.engordaba - 1.6 ? "jeringa" : t < M.cantar - 1.0 ? "peso" : "canta";
  const gordo = at(M.gato - 0.5, 0.6);
  const ojo = at(M.acordate20 - 0.2, 0.4);
  return (
    <AbsoluteFill>
      {etapa === "problema" && (
        <Dibujo pasos={[[ESC.comida.inicio, 1.0, 540, 1200], [M.leche, 1.1, 540, 1250]]}>
          <Granja y0={1300} f={f} />
          <Pollo x={400} y={1500} k={1.25} f={f} />
          <path d="M 640 1430 L 960 1430 Q 940 1520 860 1520 L 740 1520 Q 660 1520 640 1430 Z" fill="#c8593f" stroke="#2a1d16" strokeWidth={7} />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={670 + (i % 13) * 22} cy={1424 - (i > 12 ? 16 : 0) - (i % 3) * 4} r={13} fill={i % 2 ? "#ffd24a" : "#f0b02a"} stroke="#a06a10" strokeWidth={3} />)}
        </Dibujo>
      )}
      {etapa === "gotero" && (
        <Dibujo pasos={[[M.leche - 0.7, 1.0, 540, 1150], [M.jeringa20, 1.22, 640, 1050]]}>
          <Granja y0={1420} f={f} granero={false} />
          <Pollo x={440} y={1560} k={1.75} f={f} estira={0.1} />
          <Gotero x={612} y={930} k={1.0} f={f} caida={90} />
          <g fill="none" strokeLinecap="round"><path d="M 1200 760 Q 900 820 690 730" stroke="#2a1d16" strokeWidth={92} /><path d="M 1200 760 Q 900 820 690 730" stroke="#c8593f" strokeWidth={78} /></g>
          <circle cx={672} cy={716} r={44} fill="#e8b98f" stroke="#2a1d16" strokeWidth={6} /><path d="M 676 690 Q 620 676 590 704 M 676 730 Q 626 730 600 750" stroke="#2a1d16" strokeWidth={34} strokeLinecap="round" fill="none" /><path d="M 676 690 Q 620 676 590 704 M 676 730 Q 626 730 600 750" stroke="#e8b98f" strokeWidth={24} strokeLinecap="round" fill="none" />
        </Dibujo>
      )}
      {etapa === "jeringa" && (
        <Dibujo pasos={[[M.jeringa20 - 0.9, 1.0, 540, 1130], [M.acordate20 - 0.2, 1.0, 540, 1130], [M.acordate20 + 0.5, 1.2, 540, 1110], [M.engordaba, 1.25, 540, 1110]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill={ojo > 0.5 ? "#14101c" : "#2f4a5a"} />
          {ojo > 0 ? <Rayos x={540} y={1100} f={f} color={MAGENTA} o={0.3 * ojo} /> : <circle cx={540} cy={1100} r={760} fill="url(#farol)" opacity={0.32} />}
          {ojo > 0 && <circle cx={540} cy={1100} r={420} fill="url(#brilloOro)" opacity={0.5 * ojo} />}
          <g transform={`translate(0, ${Math.sin(f / 14) * 10})`}><Jeringa x={540} y={1110} k={1.35} rot={-14} f={f} /></g>
        </Dibujo>
      )}
      {etapa === "peso" && (
        <Dibujo pasos={[[M.engordaba - 1.6, 1.0, 540, 1150], [M.cantar - 1.0, 1.05, 540, 1200]]}>
          <FondoFoco color="#2c4a34" />
          <Balanza
            y={960} inc={Math.sin(f / 12) * 1.6}
            izq={<Pollo x={0} y={0} k={lerp(0.6, 0.8, gordo)} f={f} gordo={gordo} />}
            der={gordo < 0.5 ? (t > M.botella - 0.4 ? <Botella x={0} y={0} k={0.95} /> : null) : <Gato x={0} y={0} k={0.95} f={f} />}
          />
        </Dibujo>
      )}
      {etapa === "canta" && (
        <Dibujo pasos={[[M.cantar - 1.0, 1.0, 540, 1200], [M.gorgoteo - 0.2, 1.0, 600, 1150], [M.gorgoteo + 0.5, 1.12, 600, 1150], [ESC.gira.inicio, 1.2, 600, 1150]]}>
          <Granja y0={1420} hora="alba" f={f} />
          <rect x={250} y={1450} width={500} height={34} rx={8} fill="#8a5a34" stroke="#2a1d16" strokeWidth={6} />{[330, 640].map((x) => <rect key={x} x={x} y={1484} width={34} height={300} fill="#7a4a28" stroke="#2a1d16" strokeWidth={6} />)}
          <Pollo x={480} y={1452} k={1.25} f={f} gordo={0.8} estira={0.5 + 0.4 * Math.sin(f / 5)} aletea={0.5} />
          {t > M.quiqui - 0.2 && t < M.gorgoteo - 0.2 && <Globo x={740} y={850} p={at(M.quiqui - 0.2, 0.25)} texto={["¿Quiquiriquí?"]} desdeX={640} desdeY={1010} ancho={250} tam={64} />}
          {t > M.gorgoteo && <Burbujas x={606} y={1010} f={f} k={1.2} />}
        </Dibujo>
      )}
      <Sello en={M.come - 0.1} hasta={M.leche - 0.8} texto="¿Y EL PICO?" x={540} y={480} rot={-5} tam={120} color={ORO} />
      <Chip en={M.leche - 0.1} hasta={M.jeringa20 - 1.0} x={300} y={430} tam={48}>🥛 LECHE + 💧 AGUA</Chip>
      <Chip en={M.garganta - 0.2} hasta={M.jeringa20 - 1.0} x={760} y={1000} fondo={ORO} color="#111" tam={42}>A LA GARGANTA</Chip>
      <Chip en={M.jeringa20 - 0.1} hasta={M.acordate20 - 0.3} x={540} y={430} tam={56}>LA JERINGA = LIMPIAR MOCOS</Chip>
      <Texto en={M.acordate20 - 0.1} hasta={M.engordaba - 1.7} top={410} tam={104}><Caja>ACORDATE DE ESTO</Caja></Texto>
      <Sello en={M.engordaba} hasta={M.botella - 0.4} texto="¡ENGORDABA!" x={540} y={480} rot={-5} tam={120} color={ORO} />
      <Chip en={M.botella - 0.1} hasta={M.gato - 0.4} x={540} y={430} tam={60}>💧 1,1 KILOS</Chip>
      <Chip en={M.gato - 0.1} hasta={M.cantar - 1.1} x={540} y={430} fondo={ORO} color="#111" tam={60}>🐱 3,6 KILOS</Chip>
      <Sello en={M.gorgoteo + 0.1} texto="¡GLU GLU GLU!" x={540} y={480} rot={-5} tam={120} color="#7de3ff" />
      <Fundido />
    </AbsoluteFill>
  );
};

const Gira: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.fila - 1.0 ? "idea" : t < M.revistas - 1.0 ? "fila" : t < M.cruel - 1.0 ? "revistas" : t < M.otros - 0.3 ? "cartas" : "copia";
  const gente: [string, string, "vestido" | "remera" | "traje", "o" | "sonrisa", "bombin" | "paja" | undefined][] = [["#3f8a6a", "#6a3a1c", "vestido", "o", undefined], ["#4a5a8a", "#2a2018", "traje", "sonrisa", "bombin"], ["#c06a8a", "#c89a4a", "vestido", "sonrisa", undefined], ["#a07a3a", "#3a2a1c", "remera", "o", "paja"]];
  return (
    <AbsoluteFill>
      {etapa === "idea" && (
        <Dibujo pasos={[[ESC.gira.inicio, 1.0, 540, 1200], [M.fila - 1.0, 1.08, 560, 1200]]}>
          <Granja y0={1300} f={f} />
          <Persona x={220} y={1540} k={1.0} ropa="jardinero" color="#c8593f" sombrero="paja" boca={t > M.gira23 ? "sonrisa" : "o"} mira={1} gesto={t > M.gira23 ? "levanta" : "nada"} />
          <Pollo x={480} y={1540} k={0.85} f={f} gordo={0.6} />
          <Persona x={lerp(1250, 820, at(M.hombre23 - 0.9, 0.8))} y={1540} k={1.05} ropa="traje" color="#5a2a68" sombrero="bombin" bigote pelo="#2a2018" boca="sonrisa" cejas="feliz" mira={-1} gesto="señala" espejo />
          {t > M.gira23 - 0.6 && <Globo x={530} y={830} p={at(M.gira23 - 0.6, 0.25)} texto={["¡De gira!"]} desdeX={750} desdeY={1010} ancho={210} tam={86} />}
        </Dibujo>
      )}
      {etapa === "fila" && (
        <Dibujo pasos={[[M.fila - 1.0, 1.0, 540, 1200], [M.moneda, 1.05, 540, 1200], [M.revistas - 1.0, 1.12, 540, 1150]]}>
          <Carpa y0={1390} f={f}>
            <Cartel x={540} y={1130} k={0.72} />
            {gente.map(([c, p, r, b, s_], i) => <Persona key={i} x={lerp(-250, 130 + i * 118 + (i > 1 ? 350 : 0), at(M.fila - 1.0 + i * 0.12, 0.8))} y={1590 + (i % 2) * 24} k={0.9} color={c} pelo={p} ropa={r} boca={b} sombrero={s_} mira={i < 2 ? 1 : -1} cejas="feliz" />)}
          </Carpa>
          {t > M.moneda - 0.3 && <Moneda x={540} y={lerp(1500, 1380, at(M.moneda - 0.3, 0.4)) + Math.sin(f / 8) * 8} k={1.2} f={f} />}
        </Dibujo>
      )}
      {etapa === "revistas" && (
        <Dibujo pasos={[[M.revistas - 1.0, 1.0, 540, 1120], [M.cruel - 1.0, 1.1, 540, 1120]]}>
          <FondoFoco color="#5a2430" />
          <Rayos x={540} y={1120} f={f} o={0.25} />
          <Revista x={330} y={1130 + 900 * (1 - at(M.revistas - 0.9, 0.45))} rot={-8 - 40 * (1 - at(M.revistas - 0.9, 0.45))} k={1.0} titulo="NOTICIAS" color="#b8202c" bajada="¡SIN CABEZA!" />
          <Revista x={740} y={1170 + 900 * (1 - at(M.revistas - 0.5, 0.45))} rot={7 + 40 * (1 - at(M.revistas - 0.5, 0.45))} k={1.0} titulo="MUNDO" color="#1f4fa8" bajada="EL POLLO MILAGRO" />
        </Dibujo>
      )}
      {etapa === "cartas" && (
        <Dibujo pasos={[[M.cruel - 1.0, 1.0, 540, 1150], [M.otros - 0.3, 1.08, 540, 1150]]}>
          <FondoFoco color="#3a2024" />
          <Persona x={540} y={1640} k={1.15} ropa="jardinero" color="#c8593f" sombrero="paja" boca="triste" cejas="pena" gesto="sostiene" />
          {[[150, 960], [930, 940], [250, 1130], [850, 1110], [120, 1290], [950, 1280], [270, 1420], [820, 1430]].map(([x, y], i) => {
            const p = at(M.cruel - 0.6 + i * 0.13, 0.4);
            return p <= 0 ? null : (
              <g key={i} transform={`translate(${x}, ${lerp(500, y, p)}) rotate(${-24 + ((i * 53) % 48)})`} stroke="#2a1d16" strokeWidth={5}>
                <rect x={-88} y={-58} width={176} height={116} rx={6} fill="#f6ecd2" /><path d="M -88 -58 L 0 16 L 88 -58" fill="none" /><text y={46} textAnchor="middle" fontSize={46} stroke="none">😡</text>
              </g>
            );
          })}
        </Dibujo>
      )}
      {etapa === "copia" && (
        <Dibujo pasos={[[M.otros - 0.3, 1.0, 540, 1200], [ESC.motel.inicio, 1.08, 540, 1250]]}>
          <Granja y0={1300} f={f} />
          <Persona x={250} y={1550} k={1.05} ropa="jardinero" color="#6a8a3a" sombrero="paja" bigote pelo="#8a3a1c" gesto={t > M.salio26 - 0.3 ? "cabeza" : "hacha"} boca={t > M.salio26 - 0.3 ? "triste" : "sonrisa"} cejas={t > M.salio26 - 0.3 ? "pena" : "feliz"} mira={1} />
          {[0, 1, 2].map((i) => <Pollo key={i} x={lerp(520 + i * 170, 1250 + i * 170, at(M.otros + 0.9 + i * 0.2, 2.2))} y={1500 + (i % 2) * 50} k={0.72} f={f + i * 4} cabeza ojo="susto" camina={t > M.otros + 0.9} aletea={t > M.otros + 0.9 ? 1 : 0} color={["#d9a066", "#f6efdf", "#b86a4a"][i]} />)}
        </Dibujo>
      )}
      <Chip en={M.noticia - 0.1} hasta={M.gira23 - 0.4} x={540} y={430} tam={56}>🗞 ¡CORRE LA NOTICIA!</Chip>
      <Chip en={M.fila - 0.1} hasta={M.moneda - 0.2} x={540} y={400} tam={54}>🎪 PASEN Y VEAN</Chip>
      <Chip en={M.moneda - 0.1} hasta={M.revistas - 1.1} x={540} y={400} fondo={ORO} color="#111" tam={54}>🎟 ENTRADA: 25 CENTAVOS</Chip>
      <Chip en={M.revistas - 0.1} hasta={M.cruel - 1.1} x={540} y={430} fondo={ORO} color="#111" tam={56}>📰 SALIÓ EN TIME Y EN LIFE</Chip>
      <Sello en={M.cruel} hasta={M.otros - 0.4} texto="¡ES CRUEL!" x={540} y={480} rot={-6} tam={120} color="#ff5a6a" />
      <Chip en={M.otros - 0.1} hasta={M.salio26 - 0.4} x={540} y={430} tam={56}>🪓 “¡YO QUIERO UNO!”</Chip>
      <Sello en={M.salio26 - 0.1} texto="NO LES SALIÓ" x={540} y={480} rot={-6} tam={120} color="#ff5a6a" />
      <Fundido />
    </AbsoluteFill>
  );
};

const MotelEscena: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.ruido - 0.7 ? "afuera" : t < M.busco - 0.5 ? "cuarto" : t < M.olvidado - 0.6 ? "busca" : t < M.murio - 1.5 ? "feria" : "adios";
  const q = at(M.murio - 1.3, 4);
  return (
    <AbsoluteFill>
      {etapa === "afuera" && (
        <Dibujo pasos={[[ESC.motel.inicio, 1.0, 540, 1150], [M.ruido - 0.7, 1.12, 100, 1250]]}>
          <Motel y0={1400} f={f} />
        </Dibujo>
      )}
      {etapa === "cuarto" && (
        <Dibujo pasos={[[M.ruido - 0.7, 1.0, 540, 1200], [M.ahogando - 0.3, 1.0, 540, 1200], [M.busco - 0.5, 1.2, 380, 1280]]}>
          <Habitacion y0={1440} luz={at(M.ruido + 0.6, 0.2)} />
          {t < M.ruido + 0.5 ? (
            <g><g transform="translate(880, 1300) rotate(90) scale(0.75)"><Persona x={0} y={500} ropa="pijama" color="#6a8ab8" cerrados /></g><rect x={500} y={1340} width={330} height={104} rx={14} fill="#8a3a4a" stroke="#2a1d16" strokeWidth={6} /><Zzz x={880} y={1200} f={f} /></g>
          ) : (
            <Persona x={720} y={1520} k={0.95} ropa="pijama" color="#6a8ab8" boca="o" cejas="pena" mira={-1} gesto="cabeza" />
          )}
          <Pollo x={280} y={1520} k={0.95} f={f} gordo={0.6} rot={t > M.ruido ? Math.sin(f / 2.4) * 4 : 0} estira={t > M.ruido ? 0.3 + 0.3 * Math.sin(f / 3) : 0} />
        </Dibujo>
      )}
      {etapa === "busca" && (
        <Dibujo pasos={[[M.busco - 0.5, 1.0, 540, 1250], [M.olvidado - 0.6, 1.14, 640, 1280]]}>
          <Habitacion y0={1440} luz={1} />
          <Pollo x={200} y={1530} k={0.85} f={f} gordo={0.6} rot={Math.sin(f / 2.4) * 4} />
          <Persona x={620 + Math.sin(f / 5) * 18} y={1530} k={0.95} ropa="pijama" color="#6a8ab8" boca="o" cejas="pena" mira={Math.sin(f / 6) > 0 ? 1 : -1} gesto="sostiene" />
          <Valija x={840} y={1550} k={1.0} />
          {Array.from({ length: 4 }, (_, i) => {
            const p = ((t - M.busco) / 1.1 + i * 0.25) % 1;
            return t < M.busco ? null : <rect key={i} x={-40} y={-26} width={80} height={52} rx={8} fill={["#7a9ac0", "#e6dcc4", "#c8593f", "#6a8a3a"][i]} stroke="#2a1d16" strokeWidth={5} transform={`translate(${840 + (i - 1.5) * 150 * p}, ${1430 - Math.sin(p * Math.PI) * 330}) rotate(${p * 260})`} opacity={p > 0.92 ? 0 : 1} />;
          })}
          {t > M.acordas - 0.4 && <g opacity={at(M.acordas - 0.4, 0.3)}><circle cx={300} cy={1040} r={170} fill="#fff" opacity={0.94} /><circle cx={478} cy={1090} r={22} fill="#fff" /><circle cx={530} cy={1090} r={12} fill="#fff" /><Jeringa x={296} y={1040} k={0.5} rot={-14} f={f} /></g>}
        </Dibujo>
      )}
      {etapa === "feria" && (
        <Dibujo pasos={[[M.olvidado - 0.6, 1.0, 540, 1200], [M.murio - 1.5, 1.35, 540, 1330]]}>
          <Carpa y0={1390} apagada f={f} />
          <path d="M 540 700 L 250 1500 L 830 1500 Z" fill="#fff3c0" opacity={0.16} /><ellipse cx={540} cy={1500} rx={290} ry={40} fill="#fff3c0" opacity={0.16} />
          <g stroke="#2a1d16" strokeWidth={6}><rect x={330} y={1360} width={420} height={30} rx={6} fill="#8a5a34" /><rect x={360} y={1390} width={28} height={150} fill="#6a4428" /><rect x={692} y={1390} width={28} height={150} fill="#6a4428" /></g>
          <Jeringa x={530} y={1328} k={0.62} rot={-3} f={f} />
        </Dibujo>
      )}
      {etapa === "adios" && (
        <Dibujo pasos={[[M.murio - 1.5, 1.0, 540, 1200], [ESC.secreto.inicio, 1.1, 540, 1250]]}>
          <Granja y0={1330} hora="noche" f={f} />
          <Cajon x={540} y={1530} k={1.0} abre={1} />
          <Pluma x={540 + Math.sin(q * 11) * 150} y={lerp(700, 1300, q)} k={1.1} rot={Math.sin(q * 11 + 1) * 46} />
        </Dibujo>
      )}
      <Chip en={M.año27 - 0.1} hasta={M.ruido - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={56}>📅 MARZO DE 1947</Chip>
      <Chip en={M.motel - 0.1} hasta={M.ruido - 0.8} x={540} y={545} tam={54}>📍 PHOENIX, ARIZONA</Chip>
      <Sello en={M.ahogando - 0.1} hasta={M.busco - 0.6} texto="¡SE AHOGA!" x={540} y={480} rot={-5} tam={130} color="#ff5a6a" />
      <Texto en={M.busco} hasta={M.olvidado - 0.7} top={410} tam={104}>¿Y LA <Caja>JERINGA?</Caja></Texto>
      <Sello en={M.olvidado} hasta={M.murio - 1.6} texto="OLVIDADA" x={540} y={480} rot={-7} tam={140} color="#ff5a6a" />
      <Chip en={M.murio - 0.1} x={540} y={430} tam={60}>🕊 MIKE · 1945 – 1947</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Secreto: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.viejo - 1.1 ? "mentira" : t < M.hoy - 0.4 ? "verdad" : "fiesta";
  return (
    <AbsoluteFill>
      {etapa === "mentira" && (
        <Dibujo pasos={[[ESC.secreto.inicio, 1.0, 540, 1200], [M.viejo - 1.1, 1.1, 480, 1200]]}>
          <Granja y0={1300} f={f} />
          <Persona x={330} y={1550} k={1.12} ropa="jardinero" color="#c8593f" sombrero="paja" boca={t > M.vendido - 0.5 ? "sonrisa" : "triste"} cejas="pena" mira={t > M.vendido - 0.5 ? -1 : 0} gesto={t > M.vendido - 0.5 ? "saluda" : "nada"} />
          <Persona x={840} y={1550} k={1.0} ropa="vestido" color="#3f8a6a" pelo="#6a3a1c" mira={-1} boca="seria" />
          {t > M.vendido - 0.8 && <Globo x={620} y={850} p={at(M.vendido - 0.8, 0.25)} texto={["Eh… lo vendí."]} desdeX={400} desdeY={980} ancho={300} tam={80} />}
          {t > M.vendido - 0.5 && <path d={`M 412 ${1000 + ((f * 2) % 60)} q -12 22 0 30 q 12 -8 0 -30 Z`} fill="#8fd6f5" stroke="#2a1d16" strokeWidth={4} />}
        </Dibujo>
      )}
      {etapa === "verdad" && (
        <Dibujo pasos={[[M.viejo - 1.1, 1.0, 540, 1250], [M.hoy - 0.4, 1.12, 540, 1250]]}>
          <Granja y0={1300} hora="alba" f={f} sol={0.6} />
          <Persona x={390} y={1550} k={1.08} ropa="jardinero" color="#8a6a5a" sombrero="paja" pelo="#e6e2da" bigote boca="triste" cejas="pena" mira={1} gesto="sostiene" />
          <Persona x={700} y={1550} k={0.68} color="#3f8ac0" pelo="#6a3a1c" boca="o" mira={-1} />
          {t > M.verdad - 0.4 && <g opacity={at(M.verdad - 0.4, 0.3)}><circle cx={700} cy={930} r={130} fill="#fff" stroke="#111" strokeWidth={6} /><circle cx={545} cy={1000} r={18} fill="#fff" stroke="#111" strokeWidth={4} /><Pluma x={700} y={930} k={1.0} rot={24} /></g>}
        </Dibujo>
      )}
      {etapa === "fiesta" && (
        <Dibujo pasos={[[M.hoy - 0.4, 1.0, 540, 1200], [ESC.final.inicio, 1.07, 540, 1200]]}>
          <Granja y0={1300} f={f} granero={false} />
          <Banderines y={840} f={f} />
          <g stroke="#2a1d16" strokeWidth={6}><rect x={410} y={1230} width={260} height={150} fill="#9a948a" /><rect x={390} y={1212} width={300} height={28} fill="#b4aea4" /><rect x={440} y={1270} width={200} height={76} fill="#d8b04a" /></g>
          <text x={540} y={1328} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={62} letterSpacing={5} fill="#2a1d16">MIKE</text>
          <Pollo x={530} y={1212} k={0.95} color="#c9a25a" />
          {[0, 1, 2, 3].map((i) => <Persona key={i} x={(((f * 9 + i * 340) % 1500) + 1500) % 1500 - 200} y={1590 + (i % 2) * 30} k={0.72} f={f + i * 5} gesto="corre" color={["#e0245e", "#2fa8c8", "#ffc857", "#6fbf4a"][i]} sombrero="pollo" boca="sonrisa" cejas="feliz" mira={1} />)}
        </Dibujo>
      )}
      <Chip en={M.contarlo - 0.1} hasta={M.vendido - 1.1} x={540} y={430} tam={56}>🤐 NO LO CONTÓ</Chip>
      <Chip en={M.viejo - 0.1} hasta={M.hoy - 0.5} x={540} y={430} fondo={ORO} color="#111" tam={56}>👴 AÑOS DESPUÉS, LA VERDAD</Chip>
      <Chip en={M.hoy - 0.1} x={540} y={400} fondo={ORO} color="#111" tam={56}>🎉 FIESTA DE MIKE, DESDE 1999</Chip>
      <Chip en={M.carrera - 0.2} x={540} y={510} tam={52}>🏃 CARRERA “SIN CABEZA” DE 5 KM</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.pierdas - 1.5 ? "duelo" : t < M.acordate36 - 0.3 ? "pavada" : "gira";
  const vuela = at(M.pierdas - 0.1, 0.5);
  return (
    <AbsoluteFill>
      {etapa === "duelo" && (
        <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1150], [M.olvido - 0.3, 1.0, 540, 1150], [M.olvido + 0.4, 1.05, 760, 1150], [M.pierdas - 1.5, 1.07, 760, 1150]]}>
          <rect x={-600} y={-400} width={1140} height={2720} fill="#23506a" /><rect x={540} y={-400} width={1140} height={2720} fill={t > M.olvido - 0.8 ? "#7a1f34" : "#3a2a40"} />
          <rect x={532} y={-400} width={16} height={2720} fill="#fff" />
          <g opacity={at(M.pensalo - 0.6, 0.3)}><Hacha x={270} y={1370} k={1.25} rot={-6} /></g>
          <Marca tipo="si" x={270} y={1400} tam={90} p={at(M.hachazo + 0.2, 0.3)} />
          {t < M.olvido - 0.4 && <text x={810} y={1230 + Math.sin(f / 7) * 12} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={330} fill={ORO} stroke="#000" strokeWidth={12} opacity={at(M.pensalo - 0.4, 0.3)}>?</text>}
          <g opacity={at(M.olvido - 0.5, 0.3)}><Jeringa x={810} y={1130} k={0.82} rot={-20} f={f} /></g>
          <Marca tipo="no" x={810} y={1400} tam={90} p={at(M.olvido + 0.1, 0.3)} />
        </Dibujo>
      )}
      {etapa === "pavada" && (
        <Dibujo pasos={[[M.pierdas - 1.5, 1.0, 540, 1150], [M.acordate36 - 0.3, 1.1, 540, 1150]]}>
          <FondoFoco color="#4a2a5a" />
          <Rayos x={540} y={1150} f={f} color="#ff6a8a" o={0.15} />
          <Persona x={540 + Math.sin(f / 1.4) * 5 * (1 - vuela)} y={1720} k={1.35} color="#2f8f9a" gesto="cabeza" boca={vuela > 0.3 ? "o" : "enojada"} cejas="enojo" />
          {[[-150, 0], [-60, -70], [60, -70], [150, 0]].map(([dx, dy], i) => <g key={i} transform={`translate(${540 + dx * 1.5}, ${900 + dy - ((f * 3 + i * 20) % 70)})`} opacity={0.85}><circle r={34} fill="#fff" /><circle cx={30} cy={10} r={24} fill="#fff" /><circle cx={-28} cy={12} r={22} fill="#fff" /></g>)}
          <text x={200} y={1010 + Math.sin(f / 4) * 8} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={110} fill="#ff5060" stroke="#000" strokeWidth={6} transform="rotate(-12, 200, 1010)">#@!</text>
          <text x={890} y={1040 + Math.cos(f / 4) * 8} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={110} fill="#ff5060" stroke="#000" strokeWidth={6} transform="rotate(12, 890, 1040)">$%!!</text>
        </Dibujo>
      )}
      {etapa === "gira" && (
        <Dibujo pasos={[[M.acordate36 - 0.3, 1.35, 430, 1250], [M.perdio, 1.3, 430, 1250], [M.gira37, 1.0, 540, 1250], [lt.duracion, 1.0, 540, 1250]]}>
          <Granja y0={1330} hora="alba" f={f} granero={false} />
          <rect x={-600} y={1450} width={2280} height={170} fill="#6a5648" /><path d="M -600 1536 L 1700 1536" stroke="#f2e2a0" strokeWidth={9} strokeDasharray="70 60" strokeDashoffset={f * 14} />
          <Camioneta x={540} y={1530} k={1.15} f={f} />
          {Array.from({ length: 7 }, (_, i) => { const q = (f / 26 + i / 7) % 1; return <circle key={i} cx={180 - q * 260} cy={1510 - q * 50} r={16 + q * 40} fill="#e8dcc4" opacity={0.6 * (1 - q)} />; })}
        </Dibujo>
      )}
      <Chip en={M.hachazo - 0.1} hasta={M.pierdas - 1.6} x={270} y={470} fondo={VERDE} color="#06210f" tam={50}>🪓 SOBREVIVIÓ</Chip>
      <Chip en={M.olvido - 0.1} hasta={M.pierdas - 1.6} x={810} y={470} fondo={SANGRE} tam={50}>💭 UN OLVIDO</Chip>
      <Sello en={M.pierdas} hasta={M.acordate36 - 0.4} texto="¡GRRR!" x={540} y={480} rot={-6} tam={140} color={ORO} />
      <Texto en={M.perdio - 0.2} hasta={M.gira37 - 0.35} top={410} tam={104}>LA PERDIÓ <Caja>DE VERDAD</Caja></Texto>
      <Texto en={M.gira37 - 0.2} hasta={lt.finVoz + 0.9} top={400} tam={128}>
        …Y SE FUE
        <br />
        <Caja>¡DE GIRA!</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- outro
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(10);
  const c = entra(30);
  const negro = interpolate(f, [durationInFrames - 12, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 620, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>¿VOS QUÉ DECÍS?</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿FUE UN MILAGRO
          <br />
          <Caja>O UNA CRUELDAD?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>A miracle, or just cruel?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const COMO = "¿CÓMO PUEDE SER?";
const CAPITULOS: Record<string, string> = {
  gancho: "COLORADO · 1945", granja: "EL HACHAZO", pregunta: COMO, razon1: COMO, razon2: COMO, razon3: COMO, comida: "¿CÓMO COME SIN PICO?", gira: "MIKE, LA ESTRELLA",
  motel: "LA NOCHE DEL MOTEL", secreto: "EL SECRETO DE LLOYD", final: "MIKE, EL POLLO SIN CABEZA",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  granja: OK, pregunta: OK, razon1: OK, razon2: OK, razon3: OK, comida: OK, gira: OK, motel: CONTADA, secreto: CONTADA, final: OK,
};
/** El festival está documentado; el resto del secreto es relato de la familia. */
const certeza = (id: string, t: number) => (id === "secreto" && t > M.hoy - 0.4 ? OK : CERTEZA[id]);

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...lt.escenas].reverse().find((e) => t >= e.inicio) ?? lt.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < lt.finVoz + 0.3 ? certeza(esc.id, t) : undefined;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
          HISTORIA REAL
        </div>
        <div
          style={{
            fontFamily: TITULO, fontSize: capitulo ? 44 : 40, letterSpacing: capitulo ? 2 : 4, color: capitulo ? "#111" : "white", background: capitulo ? "#f1ead8" : "transparent",
            borderRadius: 10, padding: capitulo ? "6px 20px 2px" : 0, textShadow: capitulo ? "none" : contorno(3), transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5),
          }}
        >
          {CAPITULOS[esc.id]}
        </div>
        {cert && (
          <div style={{ fontFamily: TITULO, fontSize: 34, letterSpacing: 2, color: cert[2], background: cert[1], borderRadius: 999, padding: "4px 20px 1px", boxShadow: "0 0 0 3px #000", transform: `scale(${0.7 + 0.3 * q})`, opacity: Math.min(1, q * 1.5) }}>
            {cert[0]}
          </div>
        )}
      </div>
      {t < lt.finVoz + 0.3 && t > 1 && (
        <div style={{ position: "absolute", right: 30, top: 1758, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)" }}>
          ✏ DIBUJO RECREADO
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- subtítulos
type Palabra = { texto: string; inicio: number; fin: number; finFrase?: boolean };
const GOLPES: { palabras: Palabra[]; inicio: number; fin: number }[] = [];
{
  let actual: Palabra[] = [];
  const cerrar = () => {
    if (actual.length) GOLPES.push({ palabras: actual, inicio: actual[0].inicio, fin: actual[actual.length - 1].fin });
    actual = [];
  };
  for (const p of lt.palabras as Palabra[]) {
    const largo = actual.map((a) => a.texto).join(" ").length;
    if (actual.length >= 3 || (actual.length > 0 && largo + p.texto.length > 15)) cerrar();
    actual.push(p);
    if (p.finFrase) cerrar();
  }
  cerrar();
  GOLPES.forEach((g, i) => {
    const sig = GOLPES[i + 1];
    g.fin = sig ? Math.min(sig.inicio, g.fin + 0.5) : g.fin + 0.3;
  });
}

const Subtitulos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const g = GOLPES.find((x) => t >= x.inicio - 0.03 && t < x.fin);
  if (!g) return null;
  const pop = spring({ frame: f - s(g.inicio - 0.03), fps, config: { damping: 12, stiffness: 260 } });
  let activa = g.palabras.findIndex((p) => t >= p.inicio && t < p.fin);
  if (activa < 0) activa = t >= g.palabras[g.palabras.length - 1].fin ? g.palabras.length - 1 : 0;
  const largo = g.palabras.map((p) => p.texto).join(" ").length;
  const tam = largo > 14 ? 100 : 118;
  return (
    <div style={{ position: "absolute", left: 50, top: 1290, width: 980, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px", transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.palabras.map((p, i) => {
        const on = i === activa;
        return (
          <span
            key={i}
            style={{
              fontFamily: TITULO, fontSize: tam, lineHeight: 1.15, textTransform: "uppercase", color: "white",
              textShadow: on ? "0 4px 14px rgba(0,0,0,.45)" : contorno(5),
              background: on ? MAGENTA : "transparent", borderRadius: 14, padding: on ? "0 18px" : "0", margin: on ? "0 -18px" : 0,
              boxShadow: on ? "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)" : undefined, position: "relative", zIndex: on ? 1 : 0,
            }}
          >
            {p.texto.replace(/[.,:…]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

/** Traducción al inglés de la frase que se está diciendo, debajo del subtítulo en español. */
const Ingles: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const v = lt.voces.find((x) => t >= x.inicio - 0.05 && t < x.inicio + x.duracion + 0.35);
  if (!v) return null;
  const texto = (ingles as Record<string, string>)[v.id];
  if (!texto) return null;
  const p = spring({ frame: f - s(v.inicio - 0.05), fps, config: { damping: 16, stiffness: 220 } });
  const sale = interpolate(t, [v.inicio + v.duracion + 0.2, v.inicio + v.duracion + 0.35], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 50, top: 1520, width: 980, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5) * sale }}>
      <div
        style={{
          fontFamily: "'Reel Elite', monospace", fontSize: 40, lineHeight: 1.22, color: "#fff4c4", textAlign: "center", background: "rgba(0,0,0,.62)",
          borderRadius: 14, padding: "8px 22px", boxShadow: "0 8px 20px rgba(0,0,0,.4)", transform: `translateY(${(1 - p) * 14}px)`,
        }}
      >
        <span style={{ fontFamily: TITULO, fontSize: 30, letterSpacing: 2, color: "white", background: "#1f4fa8", borderRadius: 6, padding: "1px 8px 0", marginRight: 12, verticalAlign: "4px" }}>EN</span>
        {texto}
      </div>
    </div>
  );
};

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = lt.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, granja: GranjaEscena, pregunta: Pregunta, razon1: Razon1, razon2: Razon2, razon3: Razon3, comida: Comida, gira: Gira, motel: MotelEscena, secreto: Secreto, final: Final,
};

export const Reel: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const conVoz = f < s(lt.finVoz + 0.25);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      {lt.escenas.map((e) => {
        const C = ESCENAS[e.id];
        return (
          <Sequence key={e.id} name={e.id} from={s(e.inicio)} durationInFrames={s(e.inicio + e.duracion) - s(e.inicio)}>
            <Desfase.Provider value={s(e.inicio)}>
              <C />
            </Desfase.Provider>
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, background: "linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 760, background: "linear-gradient(0deg, rgba(0,0,0,.7), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      {conVoz && <Ingles />}
      <Sequence name="outro" from={s(lt.finVoz + 1.1)}>
        <AbsoluteFill style={{ background: "rgba(0,0,0,.55)" }} />
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.5} />
      {lt.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Portada para el posteo (un solo cuadro). */
export const Portada: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Lienzo>
        <Granja y0={1430} hora="alba" granero={false} />
        <Tronco x={520} y={1700} k={1.6} />
        <Hacha x={930} y={1660} k={1.05} rot={-38} />
        <Pollo x={520} y={1500} k={1.75} f={6} />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>MIKE, EL POLLO</div>
        <div style={{ fontSize: 160, marginTop: 34 }}><Caja>SIN CABEZA</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>VIVIÓ 18 MESES ASÍ</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>COLORADO · 1945</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>Mike the Headless Chicken</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
