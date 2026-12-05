/**
 * Reel "La plaga del baile" (Estrasburgo, julio de 1518): Frau Troffea empieza a bailar sola en la calle
 * y en un mes cientos de personas no pueden parar. Imágenes de Seba (recreaciones hechas con IA) que son
 * horizontales: se recortan a vertical y se recorren con paneos lentos.
 * Estilo "Misterio" (etiqueta magenta arriba, subtítulos grandes con la palabra en caja magenta,
 * "@sebranda" abajo al centro). Debajo del capítulo, una pastilla dice si lo que se cuenta está
 * comprobado, es dudoso o es una teoría, y otra avisa cuando la imagen es una recreación.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import {
  Caja, Chip, Desfase, Ficha, Firma, Fundido, Grano, Lienzo, Sello, MAGENTA, NARANJA, ORO, SANGRE, TITULO, VERDE, MANO,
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

/**
 * Imagen a pantalla completa recortada a vertical. `x` es la posición horizontal del recorte (0 = borde izquierdo
 * de la imagen, 100 = borde derecho) y puede ir de un valor a otro durante la escena; `escala` hace un zoom lento.
 * `pasos` permite que el paneo se detenga en momentos clave: lista de [segundo absoluto, x].
 */
const Foto: React.FC<{ src: string; x?: [number, number]; pasos?: [number, number][]; escala?: [number, number]; origen?: string; y?: number; filtro?: string; opacidad?: number }> = ({
  src, x = [50, 50], pasos, escala = [1.02, 1.12], origen = "50% 50%", y = 50, filtro, opacidad = 1,
}) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  const sc = lerp(escala[0], escala[1], p) + golpe(abs);
  const px = pasos
    ? interpolate(abs / FPS, pasos.map((q) => q[0]), pasos.map((q) => q[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) })
    : lerp(x[0], x[1], p);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: opacidad }}>
      <Img
        src={staticFile(`imagenes/${src}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${px}% ${y}%`, transformOrigin: origen, filter: filtro, transform: `translate(${t.x}px, ${t.y}px) scale(${sc})` }}
      />
    </AbsoluteFill>
  );
};

const Texto: React.FC<{ en: number; hasta?: number; top: number; children: React.ReactNode; tam?: number }> = ({ en, hasta, top, children, tam = 120 }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 11, stiffness: 190 });
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(abs, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  if (sale <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.22, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
      {children}
    </div>
  );
};

/** Número grande que cuenta de `desde` a `hasta` entre dos segundos absolutos. */
const Contador: React.FC<{ en: number; fin: number; desde: number; hasta: number; top: number; texto: string; color?: string }> = ({ en, fin, desde, hasta, top, texto, color = ORO }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 12, stiffness: 200 });
  if (p === 0) return null;
  const v = Math.round(interpolate(abs / FPS, [en, fin], [desde, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const llego = abs / FPS >= fin;
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, textAlign: "center", fontFamily: TITULO, color: "white", opacity: Math.min(1, p * 2), transform: `scale(${(1.5 - 0.5 * p) * (llego ? 1 + golpe(abs) * 3 : 1)})` }}>
      <div style={{ fontSize: 230, lineHeight: 1, color, textShadow: contorno(8) }}>{v > 1 && hasta > 1 ? `+${v}` : v}</div>
      <div style={{ fontSize: 64, textShadow: contorno(4), marginTop: 6 }}>{texto}</div>
    </div>
  );
};

/** Barra de los 3 pasos del contagio. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`paso${n}`].inicio, 0.4);
  return (
    <div style={{ position: "absolute", left: 140, top: 330, width: 800, display: "flex", gap: 18, opacity: e }}>
      {[1, 2, 3].map((k) => (
        <div key={k} style={{ flex: 1, textAlign: "center", fontFamily: TITULO, fontSize: 46, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
          PASO {k}
        </div>
      ))}
    </div>
  );
};

/** Ondas que salen de un punto: el miedo que se contagia de persona a persona. */
const Ondas: React.FC<{ x: number; y: number; fuerza: number }> = ({ x, y, fuerza }) => {
  const f = useCurrentFrame();
  if (fuerza <= 0) return null;
  return (
    <Lienzo>
      {[0, 1, 2, 3].map((k) => {
        const q = ((f + k * 18) % 72) / 72;
        return <circle key={k} cx={x} cy={y} r={60 + q * 620} fill="none" stroke={MAGENTA} strokeWidth={10 * (1 - q)} opacity={fuerza * (1 - q) * 0.9} />;
      })}
    </Lienzo>
  );
};

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const abs = useAbs();
  return (
    <AbsoluteFill>
      <Foto src="1-pies" x={[52, 56]} escala={[1.25, 1.55]} origen="50% 55%" />
      <Texto en={M.parar - 0.05} top={420} tam={130}>
        Y NO PUEDEN
        <br />
        <Caja>PARAR</Caja>
      </Texto>
      {abs < s(0.8) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.8) }} />}
    </AbsoluteFill>
  );
};

const Ciudad: React.FC = () => (
  <AbsoluteFill>
    <Foto src="2-ciudad" pasos={[[ESC.ciudad.inicio, 20], [M.verdad, 45], [M.ciudad, 62], [ESC.mapa.inicio, 75]]} escala={[1.0, 1.08]} />
    <Chip en={M.verdad - 0.1} hasta={M.persona - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={56}>📍 ESTRASBURGO · JULIO DE 1518</Chip>
    <Chip en={M["500"] - 0.1} hasta={M.persona - 0.3} x={540} y={450} tam={52}>HACE MÁS DE 500 AÑOS</Chip>
    <Texto en={M.ciudad - 0.1} top={400} tam={118}>
      UNA CIUDAD
      <br />
      <Caja>ENTERA</Caja>
    </Texto>
    <Fundido />
  </AbsoluteFill>
);

const Mapa: React.FC = () => (
  <AbsoluteFill>
    <Foto src="3-estrasburgo" x={[52, 53]} escala={[1.0, 1.45]} origen="50% 30%" />
    <Chip en={M.francia - 0.1} x={540} y={330} fondo={ORO} color="#111" tam={56}>📍 HOY QUEDA EN FRANCIA</Chip>
    <Chip en={M.murallas - 0.1} x={300} y={450} tam={50}>🏰 MURALLAS</Chip>
    <Chip en={M.catedral - 0.1} x={720} y={450} tam={50}>⛪ CATEDRAL ALTÍSIMA</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Troffea: React.FC = () => (
  <AbsoluteFill>
    <Foto src="4-troffea" pasos={[[ESC.troffea.inicio, 34], [M.frau, 30], [M.nadie, 30], [M.nadie + 1.2, 62], [M.solo + 0.2, 30]]} escala={[1.05, 1.22]} origen="40% 55%" />
    <Chip en={M["14"] - 0.1} hasta={M.frau - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={60}>14 DE JULIO DE 1518</Chip>
    <Texto en={M.frau - 0.1} hasta={M.angosta - 0.3} top={340} tam={116}>
      FRAU <Caja>TROFFEA</Caja>
      <div style={{ fontFamily: MANO, fontSize: 64, color: "#ffe2b0", textShadow: contorno(2), marginTop: 10 }}>(&quot;Frau&quot; = señora, en alemán)</div>
    </Texto>
    <Chip en={M["música11"] - 0.1} hasta={M.nadie - 0.2} x={540} y={330} tam={56}>🔇 SIN MÚSICA</Chip>
    <Chip en={M.nadie - 0.1} hasta={M.solo - 0.2} x={540} y={330} tam={56}>👀 NADIE LA MIRA... ¿O SÍ?</Chip>
    <Sello en={M.solo} texto="SOLO BAILA" x={540} y={520} rot={-5} tam={96} color={ORO} />
    <Fundido />
  </AbsoluteFill>
);

const Dias: React.FC = () => {
  const at = useAt();
  const noche = at(M.dormida - 0.3, 1.2);
  return (
    <AbsoluteFill>
      <Foto src="5-noche" x={[24, 30]} escala={[1.08, 1.26]} origen="35% 50%" filtro={`brightness(${1.25 - 0.45 * noche}) saturate(${1 - 0.3 * noche})`} />
      <AbsoluteFill style={{ background: "#ffb860", opacity: 0.18 * (1 - noche), mixBlendMode: "overlay" }} />
      <Chip en={M.mañana - 0.1} hasta={M.dormida - 0.3} x={300} y={330} fondo={ORO} color="#111" tam={56}>☀️ MAÑANA</Chip>
      <Chip en={M.tarde - 0.1} hasta={M.dormida - 0.3} x={760} y={330} fondo={NARANJA} color="#111" tam={56}>🌇 TARDE</Chip>
      <Chip en={M.dormida - 0.1} hasta={M.semana - 0.3} x={540} y={330} fondo="#1d3a6e" tam={56}>🌙 SE DUERME... Y SIGUE</Chip>
      <Texto en={M.semana - 0.1} top={400} tam={120}>
        <span style={{ color: ORO }}>4 A 6 DÍAS</span>
        <br />
        <Caja>BAILANDO</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso1: React.FC = () => (
  <AbsoluteFill>
    <Foto src="6-curiosos" pasos={[[ESC.paso1.inicio, 42], [M.ríen - 0.2, 12], [M.asustan - 0.2, 88]]} escala={[1.06, 1.12]} />
    <BarraPasos n={1} />
    <Chip en={M.mirar - 0.1} x={540} y={460} tam={56}>👀 LA GENTE SE JUNTA</Chip>
    <Chip en={M.ríen - 0.1} hasta={M.asustan - 0.2} x={540} y={580} fondo={ORO} color="#111" tam={56}>😂 ALGUNOS SE RÍEN</Chip>
    <Chip en={M.asustan - 0.1} x={540} y={580} fondo={SANGRE} tam={56}>😨 OTROS SE ASUSTAN</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Paso2: React.FC = () => (
  <AbsoluteFill>
    <Foto src="7-treinta" pasos={[[ESC.paso2.inicio, 50], [M.otra1, 22], [M.otra2, 60], [M.otra3, 86], [M["30"], 50]]} escala={[1.04, 1.1]} />
    <BarraPasos n={2} />
    <Contador en={M.otra1 - 0.1} fin={M["30"] + 0.4} desde={1} hasta={30} top={440} texto="EN UNA SEMANA" />
    <Fundido />
  </AbsoluteFill>
);

const Paso3: React.FC = () => (
  <AbsoluteFill>
    <Foto src="8-cientos" x={[30, 62]} escala={[1.04, 1.2]} />
    <BarraPasos n={3} />
    <Contador en={M.escrito} fin={M["400"] + 0.3} desde={30} hasta={400} top={440} texto="PERSONAS EN UN MES" />
    <Chip en={M["400"] + 0.4} hasta={M.hinchan - 0.2} x={540} y={790} fondo={ORO} color="#111" tam={42}>📜 SEGÚN UNA SOLA CRÓNICA (FAMILIA IMLIN)</Chip>
    <Chip en={M.hinchan - 0.1} x={540} y={460} fondo={SANGRE} tam={52}>🦶 PIES HINCHADOS</Chip>
    <Chip en={M.desmayan - 0.1} x={540} y={580} tam={52}>😵 DESMAYOS</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Hambre: React.FC = () => (
  <AbsoluteFill>
    <Foto src="9-hambre" pasos={[[ESC.hambre.inicio, 30], [M.cosechas, 38], [M.hambre, 25], [M.enfermedades, 82], [M.asustada, 40]]} escala={[1.05, 1.15]} filtro="saturate(.8)" />
    <Chip en={M.cosechas - 0.1} x={540} y={330} fondo={NARANJA} color="#111" tam={54}>🌾 COSECHAS PERDIDAS = HAMBRE</Chip>
    <Chip en={M.enfermedades - 0.1} x={540} y={450} fondo={SANGRE} tam={54}>🤒 ENFERMEDADES NUEVAS</Chip>
    <Chip en={M.asustada - 0.1} x={540} y={570} tam={54}>😟 MIEDO + CANSANCIO</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Vito: React.FC = () => (
  <AbsoluteFill>
    <Foto src="10-iglesia" pasos={[[ESC.vito.inicio, 30], [M.santo, 10], [M.maldición - 0.4, 10], [M.maldición + 0.6, 70]]} escala={[1.04, 1.16]} />
    <Texto en={M.vito - 0.1} hasta={M.maldición - 0.3} top={340} tam={120}>
      SAN <Caja>VITO</Caja>
      <div style={{ fontFamily: MANO, fontSize: 62, color: "#ffe2b0", textShadow: contorno(2), marginTop: 10 }}>(creían que castigaba haciendo bailar)</div>
    </Texto>
    <Sello en={M.maldición} texto="¡LA MALDICIÓN!" x={540} y={470} rot={-5} tam={104} color={SANGRE} />
    <Fundido />
  </AbsoluteFill>
);

const Medicos: React.FC = () => {
  const at = useAt();
  const dos = at(M.castigo - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <Foto src="11-medicos" x={[6, 14]} escala={[1.05, 1.15]} />
      <Foto src="12-medicos-2" x={[60, 52]} escala={[1.05, 1.12]} opacidad={dos} />
      <Chip en={M.médicos - 0.1} hasta={M.sangre - 0.3} x={540} y={330} tam={56}>🩺 LLAMAN A LOS MÉDICOS</Chip>
      <Texto en={M.sangre - 0.1} hasta={M.cura - 0.3} top={340} tam={104}>
        &quot;ES LA SANGRE,
        <br />
        <Caja>DEMASIADO CALIENTE</Caja>&quot;
      </Texto>
      <Texto en={M.cura - 0.1} top={400} tam={140}>
        ¿LA <Caja>CURA?</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Escenario: React.FC = () => (
  <AbsoluteFill>
    <Foto src="13-escenario" pasos={[[ESC.escenario.inicio, 55], [M.escenarios, 35], [M.salones + 0.5, 70]]} escala={[1.04, 1.14]} />
    <Sello en={M.bailar31} hasta={M.escenarios - 0.2} texto="¡BAILAR MÁS!" x={540} y={460} rot={-6} tam={130} color={ORO} />
    <Chip en={M.escenarios - 0.1} x={540} y={330} fondo={ORO} color="#111" tam={50}>🪵 ESCENARIOS EN LAS PLAZAS</Chip>
    <Chip en={M.plazas + 0.3} x={540} y={450} tam={40}>MERCADO DE CABALLOS Y DE GRANOS</Chip>
    <Chip en={M.salones - 0.1} x={540} y={560} tam={46}>🏛 Y SALONES PRESTADOS</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Musicos: React.FC = () => (
  <AbsoluteFill>
    <Foto src="14-musicos" pasos={[[ESC.musicos.inicio, 14], [M.fuerte - 0.2, 14], [M.fuerte + 0.8, 86], [M.curaron, 86], [M.todavía, 50]]} escala={[1.05, 1.15]} />
    <Chip en={M.músicos - 0.1} hasta={M.fuerte - 0.2} x={540} y={330} fondo={ORO} color="#111" tam={54}>🥁 MÚSICOS PAGADOS</Chip>
    <Chip en={M.fuerte - 0.1} hasta={M.curaron - 0.2} x={540} y={330} tam={50}>💪 GENTE PARA SOSTENERLOS</Chip>
    <Texto en={M.curaron - 0.1} hasta={M.todavía - 0.2} top={360} tam={120}>
      ¿SE CURARON?
    </Texto>
    <Sello en={M.no34} hasta={M.todavía - 0.2} texto="NO" x={540} y={560} rot={-8} tam={150} color={SANGRE} />
    <Chip en={M.todavía - 0.1} x={540} y={330} fondo={SANGRE} tam={54}>📈 MÁS GENTE BAILANDO</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Silencio: React.FC = () => {
  const abs = useAbs();
  const corte = abs >= s(M.prohibieron2) && abs < s(M.prohibieron2) + 3;
  return (
    <AbsoluteFill>
      <Foto src="15-prohibicion" pasos={[[ESC.silencio.inicio, 60], [M.desarmaron, 70], [M.prohibieron2 - 0.2, 70], [M.prohibieron2 + 0.4, 6]]} escala={[1.04, 1.12]} filtro="saturate(.75)" />
      {corte && <AbsoluteFill style={{ background: "#000" }} />}
      <Chip en={M.cambió - 0.1} hasta={M.prohibieron1 - 0.2} x={540} y={330} tam={54}>🔄 CAMBIAN DE IDEA</Chip>
      <Sello en={M.prohibieron1} hasta={M.prohibieron2 - 0.1} texto="🚫 PROHIBIDO BAILAR" x={540} y={460} rot={-5} tam={84} color={SANGRE} />
      <Sello en={M.prohibieron2 + 0.1} texto="🔇 SIN MÚSICA" x={540} y={460} rot={4} tam={96} color={SANGRE} />
      <Chip en={M.bodas - 0.1} x={540} y={600} fondo={ORO} color="#111" tam={40}>SOLO MÚSICA SUAVE EN BODAS · SIN TAMBORES</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Viaje: React.FC = () => (
  <AbsoluteFill>
    <Foto src="19-carretas" x={[14, 62]} escala={[1.06, 1.14]} />
    <Chip en={M.carretas - 0.1} x={540} y={330} tam={54}>🐂 EN CARRETAS A LAS MONTAÑAS</Chip>
    <Chip en={M.capilla - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={50}>⛪ CAPILLA DE SAN VITO</Chip>
    <Chip en={M.saverne - 0.1} x={540} y={570} tam={46}>📍 CERCA DE SAVERNE · ~40 KM</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Zapatos: React.FC = () => (
  <AbsoluteFill>
    <Foto src="18-zapatos" pasos={[[ESC.zapatos.inicio, 72], [M.crucecita + 0.4, 72], [M.rojos, 40], [M.septiembre, 45]]} escala={[1.05, 1.28]} origen="45% 70%" />
    <Chip en={M.crucecita - 0.1} hasta={M.rojos - 0.2} x={540} y={330} tam={54}>✝ UNA CRUCECITA</Chip>
    <Sello en={M.rojos} hasta={M.septiembre - 0.2} texto="ZAPATOS ROJOS" x={540} y={460} rot={-5} tam={104} color={SANGRE} />
    <Chip en={M.aceite - 0.1} hasta={M.septiembre - 0.2} x={540} y={620} tam={44}>CON CRUCES DE ACEITE BENDECIDO</Chip>
    <Texto en={M.terminó - 0.1} top={360} tam={104}>
      SEPTIEMBRE:
      <br />
      <Caja>SE TERMINÓ</Caja>
    </Texto>
    <Fundido />
  </AbsoluteFill>
);

const Muertos: React.FC = () => {
  const at = useAt();
  const tacha = at(M.muertos - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <Foto src="17-registro" pasos={[[ESC.muertos.inicio, 22], [M.papeles, 30], [M.después, 42]]} escala={[1.05, 1.3]} origen="40% 50%" filtro="brightness(.8)" />
      <Texto en={M["15"] - 0.1} hasta={M.después - 0.3} top={360} tam={120}>
        &quot;15 MUERTOS
        <br />
        POR DÍA&quot;
      </Texto>
      {tacha > 0 && (
        <Lienzo>
          <line x1={110} y1={560} x2={110 + 860 * tacha} y2={400 + 140 * (1 - tacha)} stroke={SANGRE} strokeWidth={22} strokeLinecap="round" opacity={at(M.después - 0.3, 0.3) < 1 ? 1 : 0} />
        </Lienzo>
      )}
      <Sello en={M.ojo} hasta={M.después - 0.3} texto="⚠ DUDOSO" x={540} y={720} rot={-6} tam={96} color={NARANJA} />
      <Ficha en={M.después - 0.1} x={110} y={340} ancho={860} rot={-2} tam={48} lineas={["LO QUE DICEN LOS PAPELES", "Registros de 1518:", "no hablan de muertos.", "El número es de relatos", "escritos mucho después."]} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Hongo: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Foto src="20-cornezuelo" pasos={[[ESC.hongo.inicio, 85], [M.hongo, 55], [M.problema, 55], [M.problema + 1, 70]]} escala={[1.05, 1.3]} origen="55% 60%" filtro={`brightness(${1 - 0.3 * at(M.problema, 0.6)})`} />
      <Chip en={M.dos - 0.1} hasta={M.hongo - 0.2} x={540} y={330} tam={60}>2 IDEAS</Chip>
      <Chip en={M.hongo - 0.1} x={540} y={330} fondo={ORO} color="#111" tam={50}>IDEA 1: UN HONGO EN EL PAN</Chip>
      <Chip en={M.cornezuelo - 0.1} hasta={M.problema - 0.2} x={540} y={450} tam={48}>🍄 CORNEZUELO (EN EL CENTENO)</Chip>
      <Chip en={M.alucinar - 0.1} hasta={M.problema - 0.2} x={540} y={570} fondo={MAGENTA} tam={42}>ALUCINAR = VER COSAS QUE NO ESTÁN</Chip>
      <Chip en={M.circulación - 0.1} x={540} y={450} fondo={SANGRE} tam={46}>🩸 CORTA LA CIRCULACIÓN</Chip>
      <Sello en={M.nadie50} texto="✗ NO PODRÍAN BAILAR DÍAS" x={540} y={640} rot={-5} tam={66} color={SANGRE} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Miedo: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Foto src="6-curiosos" pasos={[[ESC.miedo.inicio, 85], [M.histeria, 70], [M.bostezo52, 42], [M.hambre53, 30], [M.creía + 1, 50]]} escala={[1.15, 1.3]} origen="50% 40%" filtro="saturate(.7) contrast(1.1)" />
      <Ondas x={540} y={760} fuerza={at(M.miedo52 - 0.2, 0.6)} />
      <Chip en={M.segunda - 0.1} hasta={M.histeria - 0.2} x={540} y={330} fondo={ORO} color="#111" tam={50}>IDEA 2: LA MÁS ACEPTADA</Chip>
      <Texto en={M.histeria - 0.1} hasta={M.hambre53 - 0.3} top={340} tam={108}>
        HISTERIA
        <br />
        <Caja>COLECTIVA</Caja>
      </Texto>
      <Chip en={M.bostezo52 - 0.1} hasta={M.hambre53 - 0.3} x={540} y={640} tam={46}>🥱 EL MIEDO SE CONTAGIA, COMO UN BOSTEZO</Chip>
      <Chip en={M.hambre53 - 0.1} x={540} y={330} fondo={NARANJA} color="#111" tam={48}>HAMBRE + ENFERMEDAD + MALDICIÓN</Chip>
      <Chip en={M.creía - 0.1} x={540} y={450} fondo={MAGENTA} tam={50}>= CREYERON QUE IBAN A BAILAR</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Otras: React.FC = () => (
  <AbsoluteFill>
    <Foto src="3-estrasburgo" x={[20, 30]} escala={[1.1, 1.3]} origen="30% 30%" filtro="sepia(.8) brightness(.7)" />
    <Texto en={M.única - 0.1} hasta={M.epidemias - 0.3} top={380} tam={110}>
      NO FUE
      <br />
      LA <Caja>ÚNICA</Caja>
    </Texto>
    <Ficha en={M.epidemias - 0.1} x={110} y={340} ancho={860} rot={-2} tam={52} lineas={["OTRA EPIDEMIA DE BAILE", "1374", "Cerca del río Rin"]} />
    <Chip en={M.epidemias + 0.4} hasta={M["1518b"] - 0.2} x={540} y={760} fondo={MAGENTA} tam={40}>EPIDEMIA = ALGO QUE SE CONTAGIA A MUCHOS</Chip>
    <Chip en={M["1518b"] - 0.1} x={540} y={760} fondo={ORO} color="#111" tam={48}>📜 1518: LA MEJOR DOCUMENTADA</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Final: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const portada = at(M.creés - 0.4, 0.8);
  const oscuro = interpolate(abs, [s(lt.finVoz), s(lt.finVoz + 0.6)], [0, 0.5], clamp);
  return (
    <AbsoluteFill>
      <Foto src="18-zapatos" x={[42, 42]} escala={[1.4, 1.9]} origen="50% 75%" filtro="brightness(.8)" />
      <Foto src="16-portada" x={[50, 50]} escala={[1.0, 1.0]} opacidad={portada} filtro={`blur(${2 * at(lt.finVoz, 0.6)}px)`} />
      <Texto en={M.virus - 0.1} hasta={M.miedo58 - 0.2} top={380} tam={110}>
        NO FUE UN VIRUS
      </Texto>
      <Texto en={M.miedo58 - 0.1} hasta={M.creés - 0.4} top={380} tam={140}>
        FUE EL <Caja>MIEDO</Caja>
      </Texto>
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      <Fundido />
    </AbsoluteFill>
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
      <div style={{ position: "absolute", left: 40, top: 700, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>¿QUÉ CREÉS QUE PASÓ?</div>
        <div style={{ fontSize: 118, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿HONGO, MIEDO
          <br />
          <Caja>O MALDICIÓN?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "ESTRASBURGO · 1518", ciudad: "ESTRASBURGO · 1518", mapa: "DÓNDE PASÓ", troffea: "LA PRIMERA", dias: "LA PRIMERA",
  paso1: "EL CONTAGIO", paso2: "EL CONTAGIO", paso3: "EL CONTAGIO", hambre: "¿POR QUÉ TANTO MIEDO?", vito: "¿POR QUÉ TANTO MIEDO?",
  medicos: "LA PEOR IDEA", escenario: "LA PEOR IDEA", musicos: "LA PEOR IDEA", silencio: "MARCHA ATRÁS", viaje: "MARCHA ATRÁS", zapatos: "MARCHA ATRÁS",
  muertos: "¿MURIÓ GENTE?", hongo: "¿POR QUÉ PASÓ?", miedo: "¿POR QUÉ PASÓ?", otras: "NO FUE LA ÚNICA", final: "LA PLAGA DEL BAILE",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  ciudad: OK, mapa: OK, troffea: OK, dias: OK, paso1: OK, paso2: OK, paso3: ["⚠ SEGÚN UNA SOLA CRÓNICA", ORO, "#111"], hambre: OK, vito: ["✓ ASÍ LO CREÍAN", VERDE, "#06210f"],
  medicos: OK, escenario: OK, musicos: OK, silencio: OK, viaje: OK, zapatos: OK, muertos: ["⚠ DUDOSO", NARANJA, "#111"],
  hongo: ["? TEORÍA POCO PROBABLE", "#b9a6ff", "#140a33"], miedo: ["? TEORÍA MÁS ACEPTADA", "#7de3ff", "#04212b"], otras: OK,
};

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...lt.escenas].reverse().find((e) => t >= e.inicio) ?? lt.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < lt.finVoz + 0.3 ? CERTEZA[esc.id] : undefined;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
          MISTERIO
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
        <div style={{ position: "absolute", right: 30, top: 1220, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)" }}>
          🎨 IMAGEN RECREADA
        </div>
      )}
    </>
  );
};

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = [0, ...lt.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, ciudad: Ciudad, mapa: Mapa, troffea: Troffea, dias: Dias, paso1: Paso1, paso2: Paso2, paso3: Paso3, hambre: Hambre, vito: Vito,
  medicos: Medicos, escenario: Escenario, musicos: Musicos, silencio: Silencio, viaje: Viaje, zapatos: Zapatos, muertos: Muertos, hongo: Hongo, miedo: Miedo,
  otras: Otras, final: Final,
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
      <Sequence name="outro" from={s(lt.finVoz + 0.4)}>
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
      <Img src={staticFile("imagenes/16-portada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.8), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>MISTERIO</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 210, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.22 }}>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>LA CIUDAD QUE</div>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>NO PODÍA DEJAR</div>
        <div style={{ fontSize: 150, marginTop: 10 }}><Caja>DE BAILAR</Caja></div>
        <div style={{ fontSize: 64, color: ORO, textShadow: contorno(4), marginTop: 26 }}>ESTRASBURGO · 1518</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
