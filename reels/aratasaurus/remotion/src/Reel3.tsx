/**
 * Versión 3 del reel "Sangre de dinosaurio" (Aratasaurus museunacionali): las mismas 4 imágenes de Seba
 * (recreaciones hechas con IA) que la versión 2, con la narración explicada como para un chico de 10 años
 * (cada palabra difícil se explica: fósil, microbio, glóbulo rojo, hemo, célula, ADN). Mismo estilo que la versión 1
 * (etiqueta CIENCIA, subtítulos grandes, pastilla de certeza) y una pastilla extra que avisa cuando
 * lo que se ve es una imagen recreada. El cierre explica qué tiene de distinto este hueso.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo-3.json";
import {
  Brasas, Caja, Chip, Desfase, Ficha, Firma, Fundido, Globulo, Grano, Hemo, Hueso, Lienzo, Llamas, Marca, Microscopio, Sello,
  HUESO, MAGENTA, ORO, PIEDRA, SANGRE, TITULO, VERDE, MANO, clamp, contorno, fuentesCss, lerp, s, useAbs, useAt, useEntrada, useFuentes,
} from "./Reel";

export const LT3 = lt;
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

/** Imagen a pantalla completa con zoom/paneo lento; `escala` e `y` pueden ser números fijos o funciones del segundo absoluto. */
const Foto: React.FC<{ src: string; escala: [number, number]; origen: string; y?: (abs: number) => number; filtro?: string }> = ({ src, escala, origen, y, filtro }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  const sc = lerp(escala[0], escala[1], p) + golpe(abs);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transformOrigin: origen, filter: filtro, transform: `translate(${t.x}px, ${(y ? y(abs / FPS) : 0) + t.y}px) scale(${sc})` }}
      />
    </AbsoluteFill>
  );
};

/** Brillo rojo que late como un corazón, en un punto de la pantalla. */
const Latido: React.FC<{ x: number; y: number; r: number; fuerza?: number }> = ({ x, y, r, fuerza = 1 }) => {
  const f = useCurrentFrame();
  const lat = Math.max(0, Math.sin(((f % 28) / 28) * Math.PI * 2)) ** 6;
  return (
    <div
      style={{
        position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", mixBlendMode: "screen",
        background: "radial-gradient(circle, rgba(255,40,60,.85) 0%, rgba(255,40,60,0) 70%)", opacity: fuerza * (0.35 + 0.65 * lat), transform: `scale(${1 + lat * 0.15})`,
      }}
    />
  );
};

const Texto: React.FC<{ en: number; hasta?: number; top: number; children: React.ReactNode; tam?: number }> = ({ en, hasta, top, children, tam = 120 }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 11, stiffness: 190 });
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(abs, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.05, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const abs = useAbs();
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-hueso.jpg" escala={[1.0, 1.4]} origen="32% 36%" />
      <AbsoluteFill style={{ background: "rgba(20,0,4,.25)" }} />
      <Latido x={347} y={671} r={260} />
      <Texto en={M.sangre - 0.05} hasta={M.distinto - 0.4} top={400}>
        SANGRE DE
        <br />
        <span style={{ color: "#ff3b52" }}>DINOSAURIO</span>
      </Texto>
      <Chip en={M["115"] - 0.05} hasta={M.distinto - 0.4} x={540} y={285} fondo={ORO} color="#111" tam={60}>115 MILLONES DE AÑOS</Chip>
      <Sello en={M.distinto} texto="¿QUÉ LO HACE DISTINTO?" x={540} y={560} rot={-5} tam={80} color="#ffffff" />
      {abs < s(0.5) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.5) }} />}
    </AbsoluteFill>
  );
};

const Dino: React.FC = () => (
  <AbsoluteFill>
    <Foto src="imagenes/2-aratasaurus.jpg" escala={[1.02, 1.22]} origen="72% 32%" />
    <Texto en={M.aratasaurus - 0.1} hasta={M.carnívoro + 1.2} top={330} tam={108}>ARATASAURUS</Texto>
    <Chip en={M.carnívoro - 0.1} hasta={M.metros - 0.4} x={300} y={480} fondo={SANGRE} tam={56}>🍖 COMÍA CARNE</Chip>
    <Chip en={M.patas - 0.1} hasta={M.metros - 0.4} x={300} y={590} tam={56}>🦶 2 PATAS</Chip>
    <Chip en={M.metros - 0.1} hasta={M.plumas - 0.4} x={400} y={340} fondo={ORO} color="#111" tam={48}>≈ 3 METROS (UN AUTO CHICO)</Chip>
    <Chip en={M.kilos - 0.1} hasta={M.plumas - 0.4} x={400} y={450} fondo={ORO} color="#111" tam={48}>≈ 34 KILOS (UN CHICO DE 10)</Chip>
    <Chip en={M.plumas - 0.1} x={300} y={340} tam={52}>🪶 PLUMAS: PROBABLE</Chip>
    <Chip en={M.joven - 0.1} x={300} y={450} fondo={SANGRE} tam={52}>JOVEN · ≈ 4 AÑOS</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Hallazgo: React.FC = () => {
  const at = useAt();
  const fuego = at(M.museo - 0.2, 0.8) * (1 - 0.6 * at(M.salvó, 0.8));
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-hueso.jpg" escala={[1.15, 1.0]} origen="50% 55%" filtro="sepia(.35) brightness(.75)" />
      <AbsoluteFill style={{ background: "#ff5a1f", opacity: fuego * 0.25, mixBlendMode: "overlay" }} />
      <Lienzo>
        <Llamas x={0} y={1290} ancho={1080} alto={560} intensidad={fuego} />
      </Lienzo>
      <Brasas intensidad={fuego} />
      <Ficha en={M.pata - 0.2} hasta={M.museo - 0.3} x={120} y={330} ancho={840} rot={-2} tam={56} lineas={["2008 · EL HALLAZGO", "Una mina en Brasil", "(Ceará)", "Solo una pata"]} />
      <Chip en={M.museo - 0.1} hasta={M.nombre - 0.3} x={540} y={330} fondo={SANGRE} tam={56}>🔥 MUSEO NACIONAL · RÍO · 2018</Chip>
      <Sello en={M.salvó} hasta={M.nombre - 0.3} texto="SE SALVÓ" x={540} y={560} rot={-6} tam={120} color={ORO} />
      <Texto en={M.nacido - 0.1} top={360} tam={96}>
        <span style={{ color: ORO }}>ARA + ATÁ</span>
        <br />
        NACIDO DEL FUEGO
        <div style={{ fontFamily: MANO, fontSize: 60, color: "#ffd9a0", textShadow: contorno(2) }}>(en tupí, un idioma indígena de Brasil)</div>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Entierro: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  // paneo: arriba el agua, después la capa de microbios y por último el hueso enterrado
  const y = (t: number) => -760 * Easing.inOut(Easing.cubic)(interpolate(t, [M.tapado, M.barro + 0.8, M.oxígeno, M.manganeso], [0, 0.5, 0.5, 1], clamp));
  const mang = at(M.manganeso - 0.1, 1.2);
  const desplaza = y(useAbs() / FPS);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/4-entierro.jpg" escala={[1.38, 1.4]} origen="50% 0%" y={y} />
      {/* brillitos del mineral de manganeso que entra al hueso */}
      {mang > 0 &&
        Array.from({ length: 40 }, (_, i) => {
          const x = 120 + random(`mx${i}`) * 840;
          const yy = 1680 + desplaza + random(`my${i}`) * 260;
          const tw = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.7);
          return <div key={i} style={{ position: "absolute", left: x, top: yy, width: 9, height: 9, borderRadius: 9, background: "#ffe9a8", boxShadow: "0 0 14px #ffcf5a", opacity: mang * tw }} />;
        })}
      <Chip en={M.agua - 0.1} hasta={M.microbios - 0.3} x={540} y={330} tam={52}>🌊 AGUA Y BARRO, MUY RÁPIDO</Chip>
      <Chip en={M.microbios - 0.1} hasta={M.oxígeno - 0.3} x={540} y={330} fondo="#2f8a4a" tam={52}>🦠 MICROBIOS: SERES VIVOS DIMINUTOS</Chip>
      <Chip en={M.oxígeno - 0.1} hasta={M.manganeso - 0.3} x={540} y={330} fondo="#1d6fb0" tam={50}>SIN AIRE = SE PUDRE MÁS DESPACIO</Chip>
      <Chip en={M.manganeso - 0.1} hasta={M.fósil - 0.3} x={540} y={330} fondo={PIEDRA} tam={50}>UN MINERAL LO PROTEGIÓ</Chip>
      <Chip en={M.fósil - 0.1} x={540} y={330} fondo={ORO} color="#111" tam={46}>FÓSIL = RESTO QUE SE VOLVIÓ PIEDRA</Chip>
      <Sello en={M.cápsula} hasta={M.fósil - 0.3} texto="CAJA FUERTE" x={540} y={520} rot={-5} tam={84} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Laboratorio: React.FC = () => {
  const at = useAt();
  const sierra = at(M.láminas - 0.2, 0.9);
  const lamina = at(M.pelo - 0.3, 0.9);
  const micro = at(M.microscopio - 0.3, 0.7);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #1b2433 0%, #05070b 75%)" }}>
      <Lienzo>
        <g opacity={1 - micro * 0.6}>
          <Hueso x1={150} y1={800} x2={930} y2={800} g={120} />
          <line x1={560} y1={640} x2={560} y2={640 + 320 * sierra} stroke="#7de3ff" strokeWidth={8} opacity={sierra < 1 ? 1 : 0.4} />
          {sierra > 0 && sierra < 1 && <circle cx={560} cy={640 + 320 * sierra} r={20} fill="#7de3ff" filter="url(#blurSuave)" />}
        </g>
        {lamina > 0 && (
          <g transform={`translate(${lerp(560, 540, micro)}, ${lerp(800 + 240 * lamina, 760, micro)}) scale(${lerp(1, 0.55, micro)})`}>
            <rect x={-170} y={-70} width={340} height={140} rx={8} fill="#cfe9f5" opacity={0.75} stroke="#7de3ff" strokeWidth={4} />
            <ellipse rx={120} ry={56} fill={HUESO} opacity={0.85} />
            <ellipse rx={44} ry={22} fill="#5a3a2a" opacity={0.85} />
          </g>
        )}
        {micro > 0 && <g opacity={micro}><Microscopio x={540} y={720} k={1.3} /></g>}
      </Lienzo>
      <Chip en={M["2024"] - 0.1} hasta={M.láminas - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={60}>2024 · LABORATORIO EN AUSTRALIA</Chip>
      <Chip en={M.pelo - 0.1} hasta={M.microscopio - 0.3} x={540} y={330} tam={54}>MÁS FINAS QUE UN PELO</Chip>
      <Chip en={M.gigantes - 0.1} x={540} y={330} tam={50}>🔬 MICROSCOPIO: AGRANDA LO CHIQUITO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Canales: React.FC = () => {
  const at = useAt();
  const brilla = at(M.muchísimas - 0.1, 0.8) * (1 - at(M.ojo - 0.2, 0.5));
  const real = at(M.centésimas - 0.2, 0.6);
  return (
    <AbsoluteFill>
      {/* la escala de "20 µm" de la imagen queda fuera de cuadro por el zoom */}
      <Foto src="imagenes/3-globulos.jpg" escala={[1.18, 1.55]} origen="52% 46%" filtro={`saturate(${1 + brilla * 0.4})`} />
      <Latido x={540} y={880} r={430} fuerza={brilla * 0.7} />
      <AbsoluteFill style={{ background: "#000", opacity: real * 0.5 }} />
      <Chip en={M.túneles - 0.1} hasta={M.muchísimas - 0.3} x={540} y={330} tam={50}>TUBITOS: POR AHÍ PASABA LA SANGRE</Chip>
      <Chip en={M.glóbulo - 0.1} hasta={M.pelotitas - 0.3} x={540} y={330} fondo={SANGRE} tam={56}>FORMA DE GLÓBULO ROJO</Chip>
      <Chip en={M.pelotitas - 0.1} hasta={M.ojo - 0.3} x={540} y={330} fondo={SANGRE} tam={48}>GLÓBULO ROJO = PELOTITA DE LA SANGRE</Chip>
      <Sello en={M.recreación - 0.05} texto="ES UN DIBUJO" x={540} y={560} rot={-5} tam={80} color="#ffffff" />
      {real > 0 && (
        <div style={{ position: "absolute", left: 140, top: 760, width: 800, textAlign: "center", fontFamily: TITULO, color: "white", opacity: real }}>
          <div style={{ fontSize: 54, textShadow: contorno(3) }}>EN 1 MILÍMETRO ENTRAN</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, marginTop: 20 }}>
            <div style={{ width: 4, height: 4, borderRadius: 4, background: "#ff5a6a", boxShadow: "0 0 0 2px #fff" }} />
            <div style={{ fontSize: 100, color: ORO, textShadow: contorno(5) }}>50 BOLITAS</div>
          </div>
          <div style={{ fontFamily: MANO, fontSize: 56, color: "#ffd9a0", textShadow: contorno(2), marginTop: 6 }}>(son diminutas)</div>
        </div>
      )}
      <Fundido />
    </AbsoluteFill>
  );
};

const Quimica: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const dudas = at(M.forma - 0.2, 0.6) * (1 - at(M.química - 0.2, 0.5));
  const lupa = at(M.química - 0.2, 1.4);
  const hemo = at(M.hemo - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/3-globulos.jpg" escala={[1.5, 1.7]} origen="50% 50%" filtro="blur(6px) brightness(.45)" />
      <Lienzo>
        {dudas > 0 && (
          <g opacity={dudas}>
            <Globulo x={300} y={820} r={150} color="#b33a45" aplanado={0.86} />
            <g transform="translate(780, 820)">
              <circle r={140} fill="#a79a6a" stroke="#000" strokeWidth={6} />
              {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.cos(i) * 80 * random(`pr${i}`)} cy={Math.sin(i * 1.3) * 80 * random(`pq${i}`)} r={22} fill="#d8c98a" opacity={0.6} />)}
            </g>
            <text x={300} y={1040} textAnchor="middle" fontFamily={TITULO} fontSize={60} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">¿CÉLULA?</text>
            <text x={780} y={1040} textAnchor="middle" fontFamily={TITULO} fontSize={60} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">¿MINERAL?</text>
          </g>
        )}
        {lupa > 0 && hemo < 1 && (
          <g transform={`translate(${lerp(250, 760, lupa)}, ${820 + Math.sin(f / 6) * 30})`} opacity={1 - hemo}>
            <circle r={110} fill="rgba(125,227,255,.15)" stroke="#dfe7ee" strokeWidth={14} />
            <line x1={78} y1={78} x2={170} y2={170} stroke="#dfe7ee" strokeWidth={26} strokeLinecap="round" />
          </g>
        )}
        {hemo > 0 && <Hemo x={540} y={800} k={lerp(0.4, 1.35, hemo)} hierro={at(M.hierro - 0.1, 0.5)} oxigeno={at(M.oxígeno23 - 0.2, 0.8)} trazo={at(M.hemo - 0.1, 1.0)} />}
      </Lienzo>
      <Chip en={M.hemo - 0.05} x={540} y={330} fondo={SANGRE} tam={84}>HEMO</Chip>
      <Chip en={M.hierro - 0.05} x={290} y={1130} fondo="#c76b2a" tam={50}>Fe = HIERRO</Chip>
      <Chip en={M.roja - 0.05} x={790} y={1130} fondo="#1d6fb0" tam={50}>ROJO + OXÍGENO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Trampa: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const compara = at(M.comparan - 0.2, 0.7);
  const verde = at(M.plantas - 0.1, 0.9);
  const poco = at(M.poquito - 0.1, 0.6);
  const rojo = at(M.hueso25 - 0.2, 0.9);
  const frascos = [
    { x: 290, titulo: "BARRO", capas: [{ c: "#2fbf5a", v: 0.8 * verde }, { c: SANGRE, v: 0.07 * poco }] },
    { x: 790, titulo: "HUESO", capas: [{ c: SANGRE, v: 0.85 * rojo }] },
  ];
  return (
    <AbsoluteFill>
      <Foto src="imagenes/4-entierro.jpg" escala={[1.4, 1.44]} origen="50% 50%" y={() => -300} filtro={`brightness(${1 - compara * 0.6})`} />
      <Lienzo>
        {compara > 0 &&
          frascos.map((fr, i) => {
            let base = 1120;
            return (
              <g key={i} opacity={compara}>
                <rect x={fr.x - 150} y={580} width={300} height={560} rx={40} fill="rgba(255,255,255,.1)" stroke="#dfe7ee" strokeWidth={8} />
                {fr.capas.map((c, k) => {
                  const h = 520 * c.v;
                  base -= h;
                  return <rect key={k} x={fr.x - 140} y={base} width={280} height={h} rx={k === 0 ? 30 : 6} fill={c.c} opacity={0.9} />;
                })}
                {Array.from({ length: 8 }, (_, k) => <circle key={k} cx={fr.x - 100 + random(`bu${i}${k}`) * 200} cy={1100 - ((f * 3 + k * 47) % 400)} r={6} fill="#fff" opacity={0.3 * compara} />)}
                <text x={fr.x} y={550} textAnchor="middle" fontFamily={TITULO} fontSize={64} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">{fr.titulo}</text>
              </g>
            );
          })}
      </Lienzo>
      <Sello en={M.trampa - 0.05} hasta={M.comparan - 0.3} texto="¿CONTAMINACIÓN?" x={540} y={560} rot={-5} tam={88} color={ORO} />
      <Chip en={M.plantas - 0.1} x={290} y={1160} fondo="#2f8a4a" tam={40}>🌿 PLANTAS Y BACTERIAS</Chip>
      <Chip en={M.hueso25 - 0.05} x={790} y={1160} fondo={SANGRE} tam={48}>🩸 HEMO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Diferencia: React.FC = () => (
  <AbsoluteFill>
    <Foto src="imagenes/1-hueso.jpg" escala={[1.1, 1.2]} origen="50% 50%" filtro="brightness(.35) grayscale(.5)" />
    <Texto en={M.distinto26 - 0.3} hasta={M["2005"] - 0.3} top={520} tam={110}>
      ¿QUÉ TIENE
      <br />
      DE <Caja>DISTINTO?</Caja>
    </Texto>
    <Ficha en={M["2005"] - 0.1} x={100} y={330} ancho={880} rot={-2} tam={52} lineas={["2005 · TIRANOSAURIO", "Tubitos de sangre", "blanditos dentro del hueso"]} />
    <Ficha en={M.bolitas28 - 0.1} x={100} y={730} ancho={880} rot={1.5} tam={52} lineas={["OTROS HALLAZGOS", "Bolitas con forma", "de célula... eran piedritas"]} />
    <Sello en={M.pirita} texto="PIRITA: UN MINERAL" x={560} y={930} rot={-7} tam={70} color={SANGRE} />
    <Fundido />
  </AbsoluteFill>
);

const Tres: React.FC = () => {
  const at = useAt();
  const filas: [string, number, React.ReactNode][] = [
    ["FORMA DE GLÓBULO ROJO", M.uno, <Globulo x={0} y={0} r={46} color={SANGRE} aplanado={0.86} />],
    ["EN EL LUGAR JUSTO: LOS TUBITOS", M.dos, <g><circle r={52} fill="#3a2418" stroke={HUESO} strokeWidth={14} /><circle r={18} fill={SANGRE} /></g>],
    ["ADENTRO TIENEN HEMO", M.tres2, <g><circle r={50} fill="url(#brilloRojo)" /><text y={18} textAnchor="middle" fontFamily={TITULO} fontSize={48} fill="white">Fe</text></g>],
  ];
  const autores = at(M.autores - 0.2, 0.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #3a0710 0%, #060102 75%)" }}>
      <div style={{ position: "absolute", left: 0, top: 300, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 70, color: ORO, textShadow: contorno(4), opacity: at(M.tres - 0.2, 0.4) * (1 - autores) }}>3 PISTAS JUNTAS</div>
      <Lienzo>
        {filas.map(([t, en, icono], i) => {
          const p = at(en - 0.15, 0.4);
          const y = 470 + i * 220 - autores * 60;
          return (
            <g key={i} opacity={p} transform={`translate(${(1 - p) * -80}, 0)`}>
              <rect x={60} y={y - 85} width={960} height={170} rx={26} fill="rgba(14,20,30,.85)" stroke={i === 2 ? SANGRE : "rgba(255,255,255,.2)"} strokeWidth={4} />
              <g transform={`translate(150, ${y})`}>{icono}</g>
              <text x={230} y={y + 22} fontFamily={TITULO} fontSize={54} fill="white">{t}</text>
              <Marca tipo="si" x={940} y={y} tam={60} p={at(en + 0.2, 0.4)} />
            </g>
          );
        })}
      </Lienzo>
      <Chip en={M.autores - 0.1} x={540} y={1110} fondo={VERDE} color="#06210f" tam={44}>SEGÚN LOS QUE LO ESTUDIARON: PRIMERA VEZ</Chip>
      <Sello en={M.antiguos - 0.05} texto="LOS MÁS ANTIGUOS" x={540} y={1005} rot={-5} tam={84} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Dudas: React.FC = () => (
  <AbsoluteFill>
    <Foto src="imagenes/3-globulos.jpg" escala={[1.3, 1.4]} origen="50% 50%" filtro="grayscale(.9) brightness(.35)" />
    <Ficha en={M.schweitzer - 0.2} hasta={M.experta - 0.4} x={100} y={330} ancho={880} rot={-2} tam={50} lineas={["OTRA OPINIÓN", "Mary Schweitzer", "Experta en dinosaurios", "\"El hemo está en todo el hueso\""]} />
    <Chip en={M.forma31 - 0.1} hasta={M.experta - 0.4} x={540} y={850} fondo={SANGRE} tam={48}>EL TAMAÑO NO COINCIDE</Chip>
    <Ficha en={M.experta - 0.1} x={100} y={330} ancho={880} rot={1.5} tam={50} lineas={["OTRA OPINIÓN", "Maria McNamara", "Experta en fósiles", "\"Muy bien hecho... con cuidado\""]} />
    <Fundido />
  </AbsoluteFill>
);

const Aclaracion: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const gota = at(M.líquida - 0.3, 0.4);
  const adn = at(M.adn - 0.3, 0.4);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2a0a0e 0%, #050102 75%)" }}>
      <Lienzo>
        <g transform={`translate(300, 760) scale(${gota})`}>
          <path d="M 0 -170 C 60 -80 120 -10 120 60 C 120 130 66 180 0 180 C -66 180 -120 130 -120 60 C -120 -10 -60 -80 0 -170 Z" fill={SANGRE} stroke="#000" strokeWidth={8} />
        </g>
        <Marca tipo="no" x={300} y={760} tam={150} p={at(M.líquida + 0.1, 0.4)} />
        <g transform={`translate(780, 760) scale(${adn})`}>
          {Array.from({ length: 13 }, (_, i) => {
            const y = -180 + i * 30;
            const a = Math.sin(i * 0.6 + f / 10) * 80;
            return (
              <g key={i}>
                <line x1={-a} y1={y} x2={a} y2={y} stroke="#9fd3ff" strokeWidth={6} opacity={0.6} />
                <circle cx={-a} cy={y} r={12} fill="#3fa9f5" stroke="#000" strokeWidth={3} />
                <circle cx={a} cy={y} r={12} fill="#a77bff" stroke="#000" strokeWidth={3} />
              </g>
            );
          })}
        </g>
        <Marca tipo="no" x={780} y={760} tam={150} p={at(M.adn + 0.1, 0.4)} />
      </Lienzo>
      <Chip en={M.líquida} x={300} y={1000} fondo={SANGRE} tam={46}>NO ES SANGRE LÍQUIDA</Chip>
      <Chip en={M.adn} x={780} y={1000} tam={46}>NO HAY ADN</Chip>
      <Chip en={M.manual - 0.1} x={780} y={1100} fondo="#3a2a6a" tam={36}>ADN = MANUAL DE INSTRUCCIONES</Chip>
      <Sello en={M.películas - 0.05} texto="NO SE PUEDE REVIVIR" x={540} y={440} rot={-5} tam={84} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const brilla = at(M.química35 - 0.2, 0.8);
  const oscuro = interpolate(abs, [s(lt.finVoz), s(lt.finVoz + 0.6)], [0, 0.55], clamp);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-hueso.jpg" escala={[1.45, 1.0]} origen="32% 36%" />
      <Latido x={347} y={671} r={300} fuerza={0.3 + 0.7 * brilla} />
      <Texto en={M.piedra - 0.1} hasta={M.química35 - 0.3} top={330} tam={104}>
        ¿SOLO
        <br />
        <Caja>PIEDRA?</Caja>
      </Texto>
      <Chip en={M.museos - 0.1} hasta={lt.finVoz} x={540} y={330} fondo={ORO} color="#111" tam={54}>🏛 ¿CUÁNTOS HUESOS MÁS HAY ASÍ?</Chip>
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
  const negro = interpolate(f, [durationInFrames - 10, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 760, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>115 MILLONES DE AÑOS DESPUÉS</div>
        <div style={{ fontSize: 130, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿SANGRE
          <br />
          <Caja>O PIEDRA?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "BRASIL · HACE 115 MILLONES DE AÑOS", dino: "QUIÉN ERA", hallazgo: "LA PATA QUE SOBREVIVIÓ", entierro: "CÓMO SE CONSERVÓ", laboratorio: "2024 · EL LABORATORIO",
  canales: "QUÉ VIERON", quimica: "LA PRUEBA DE LA SANGRE", trampa: "DESCARTAR UNA TRAMPA", diferencia: "LO QUE YA SE HABÍA VISTO", tres: "LO QUE LO HACE DISTINTO",
  dudas: "LAS DUDAS", aclaracion: "LO QUE NO ES", final: "POR QUÉ IMPORTA",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const HALLADO: Pastilla = ["🔬 LO QUE ENCONTRÓ EL ESTUDIO", "#7de3ff", "#04212b"];
const DEBATE: Pastilla = ["⚖ TODAVÍA SE DISCUTE", ORO, "#111"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  dino: ["✓ COMPROBADO · MEDIDAS APROXIMADAS", VERDE, "#06210f"], hallazgo: OK, entierro: ["? LO QUE CREEN LOS CIENTÍFICOS", ORO, "#111"], laboratorio: OK,
  canales: HALLADO, quimica: HALLADO, trampa: HALLADO, diferencia: OK, tres: ["🔬 SEGÚN LOS QUE LO ESTUDIARON", "#7de3ff", "#04212b"], dudas: DEBATE, aclaracion: OK, final: DEBATE,
};
/** Escenas donde se ve una imagen hecha con IA. */
const RECREADA = new Set(["gancho", "dino", "hallazgo", "entierro", "canales", "trampa", "diferencia", "dudas", "final"]);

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
          CIENCIA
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
      {RECREADA.has(esc.id) && t < lt.finVoz + 0.3 && (
        <div style={{ position: "absolute", right: 30, top: 1220, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)", opacity: Math.min(1, q * 1.5) }}>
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
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.25 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, dino: Dino, hallazgo: Hallazgo, entierro: Entierro, laboratorio: Laboratorio, canales: Canales, quimica: Quimica, trampa: Trampa,
  diferencia: Diferencia, tres: Tres, dudas: Dudas, aclaracion: Aclaracion, final: Final,
};

export const Reel3: React.FC = () => {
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
      <Audio src={staticFile("audio/ambiente-3.wav")} volume={0.5} />
      {lt.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
