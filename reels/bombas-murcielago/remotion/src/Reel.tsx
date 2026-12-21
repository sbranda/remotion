/**
 * Reel "Las bombas murciélago" (Project X-Ray, 1943): Estados Unidos quiso atacar Japón con murciélagos que llevaban bombitas
 * incendiarias, y en una prueba seis de ellos quemaron una base propia en Carlsbad, Nuevo México.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la
 * etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y
 * "@sebranda" abajo al centro. El plan se explica en 4 pasos.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import {
  Auto, Bandada, Base, Bombardero, Bombita, CamionBomberos, Carta, CasaJaponesa, Civil, Cuenta, Cueva, Desierto, Desvan, Fuego, Heladera, Humo, Murcielago,
  Porton, Soldado, Tubo,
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
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.22, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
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

/** Fondo oscuro con un círculo de luz (para primeros planos). */
const FondoFoco: React.FC<{ color?: string }> = ({ color = "#1b1d2a" }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={color} />
    <circle cx={540} cy={1100} r={700} fill="url(#lampara)" opacity={0.35} />
  </g>
);

/** Los seis murciélagos volando, cada uno con su bombita. p 0..1 los lleva desde (x0, y0) hasta su lugar. */
const Seis: React.FC<{ f: number; p?: number; x0?: number; y0?: number; k?: number; destinos?: [number, number][] }> = ({ f, p = 1, x0 = 540, y0 = 1500, k = 0.5, destinos = [[190, 900], [430, 820], [690, 850], [900, 940], [320, 1040], [760, 1070]] }) => (
  <g>
    {destinos.map(([x, y], i) => {
      const q = Math.min(1, Math.max(0, p * 1.5 - i * 0.1));
      return q <= 0 ? null : <Murcielago key={i} x={lerp(x0, x, q) + Math.sin(f / 17 + i * 2) * 22} y={lerp(y0, y, q) + Math.cos(f / 13 + i) * 16} k={k * (0.5 + 0.5 * q)} f={f + i * 5} bomba />;
    })}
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

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const cerca = t > M.bombita3 - 0.9 && t < M.pelicula - 0.5;
  return (
    <AbsoluteFill>
      {!cerca && (
        <Dibujo pasos={[[0, 1.3, 590, 1200], [M.seis2 - 0.3, 1.05, 540, 1200], [M.bombita3, 1.1, 540, 1200], [ESC.dentista.inicio, 1.18, 540, 1200]]}>
          <Desierto y0={1330} hora="tarde" f={f} />
          <Base y0={1400} f={f} fuego={{ barraca: 1, torre: 1, oficina: 1, hangar: 1 }} />
          {t > M.seis2 - 0.4 && <Seis f={f} p={at(M.seis2 - 0.4, 1.2)} y0={1300} k={0.6} />}
        </Dibujo>
      )}
      {cerca && (
        <Dibujo pasos={[[M.bombita3 - 0.9, 1.0, 540, 1000], [M.pelicula - 0.5, 1.3, 540, 1180]]}>
          <Desierto y0={1500} hora="tarde" f={f} />
          <Murcielago x={540} y={1040} k={2.2} f={f} bomba />
        </Dibujo>
      )}
      <Texto en={M.base1 - 0.5} hasta={M.seis2 - 0.6} top={400} tam={108}>
        ¡QUEMÓ SU
        <br />
        <Caja>PROPIA BASE!</Caja>
      </Texto>
      <Sello en={M.seis2} hasta={M.bombita3 - 1.0} texto="🦇 × 6" x={540} y={470} rot={-6} tam={130} color={ORO} />
      <Chip en={M.bombita3 - 0.1} hasta={M.pelicula - 0.6} x={540} y={420} fondo={SANGRE} tam={58}>💣 BOMBITA CON RELOJ</Chip>
      <Sello en={M.verdad4} texto="PASÓ DE VERDAD" x={540} y={470} rot={-5} tam={100} color={MAGENTA} />
      <Chip en={M.año4 - 0.1} x={540} y={580} fondo={ORO} color="#111" tam={58}>📅 1943</Chip>
    </AbsoluteFill>
  );
};

const Dentista: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.cueva - 0.7 ? "dentista" : t < M.noticia - 0.9 ? "cueva" : t < M.carta - 0.9 ? "auto" : "carta";
  return (
    <AbsoluteFill>
      {etapa === "dentista" && (
        <Dibujo zoom={[1, 1.08]} oy={1100}>
          <FondoFoco color="#1d3a44" />
          <Civil x={420} y={1660} k={1.0} uniforme="#e9eef0" gesto="saluda" boca="sonrisa" cejas="feliz" />
          <g transform={`translate(800, 1180) rotate(${Math.sin(f / 16) * 5})`}>
            <path d="M -110 -90 Q -120 -170 -50 -164 Q 0 -140 50 -164 Q 120 -170 110 -90 Q 104 -20 78 90 Q 60 130 40 70 Q 20 0 0 0 Q -20 0 -40 70 Q -60 130 -78 90 Q -104 -20 -110 -90 Z" fill="#fff" stroke="#b8c8d0" strokeWidth={8} />
            <ellipse cx={-56} cy={-110} rx={16} ry={32} fill="#dff2fa" />
          </g>
        </Dibujo>
      )}
      {etapa === "cueva" && (
        <Dibujo pasos={[[M.cueva - 0.7, 1.0, 540, 1150], [M.noticia, 1.16, 540, 1150]]}>
          <Cueva f={f} />
        </Dibujo>
      )}
      {etapa === "auto" && (
        <Dibujo pasos={[[M.noticia - 0.9, 1.0, 540, 1200], [M.idea8 - 0.6, 1.05, 540, 1200], [M.bombas8, 1.15, 500, 1150], [M.carta, 1.18, 500, 1150]]}>
          <Desierto y0={1380} hora="tarde" f={f} />
          <rect x={-600} y={1470} width={2280} height={120} fill="#4a4038" />
          <path d="M -600 1530 L 1700 1530" stroke="#f2e2a0" strokeWidth={8} strokeDasharray="60 50" strokeDashoffset={t < M.idea8 - 0.6 ? f * 9 : 0} />
          <Auto x={620} y={1520} k={1.15} color="#6a2f35" />
          <Civil x={250} y={1660} k={0.82} uniforme="#5a5f78" gesto={t > M.idea8 - 0.3 ? "señala" : "nada"} boca={t > M.idea8 - 0.3 ? "sonrisa" : "o"} cejas={t > M.idea8 - 0.3 ? "feliz" : "normal"} mira={1} />
          {t > M.bombas8 - 0.8 && <g opacity={at(M.bombas8 - 0.8, 0.4)}><circle cx={680} cy={1040} r={190} fill="#fff" opacity={0.92} /><circle cx={480} cy={1150} r={26} fill="#fff" opacity={0.92} /><circle cx={420} cy={1190} r={14} fill="#fff" opacity={0.92} /><Murcielago x={680} y={1010} k={0.82} f={f} bomba /></g>}
        </Dibujo>
      )}
      {etapa === "carta" && (
        <Dibujo pasos={[[M.carta - 0.9, 1.0, 540, 1080], [M.nota - 0.3, 1.0, 540, 1080], [M.loco, 1.12, 540, 1200], [ESC.plan.inicio, 1.16, 540, 1200]]}>
          <FondoFoco color="#2a2018" />
          <Carta x={540} y={1110} nota={at(M.nota - 0.3, 0.5)} loco={at(M.loco - 0.3, 0.5)} />
        </Dibujo>
      )}
      <Chip en={M.dentista - 0.1} hasta={M.cueva - 0.9} x={540} y={430} fondo={ORO} color="#111" tam={60}>🦷 UN DENTISTA</Chip>
      <Chip en={M.llamaba - 0.1} hasta={M.cueva - 0.9} x={540} y={550} tam={52}>LYTLE ADAMS</Chip>
      <Chip en={M.cueva - 0.3} hasta={M.noticia - 1.0} x={540} y={430} tam={50}>🦇 CUEVAS DE CARLSBAD · NUEVO MÉXICO</Chip>
      <Chip en={M.noticia - 0.1} hasta={M.idea8 - 0.4} x={540} y={430} tam={54}>📻 7 DE DICIEMBRE DE 1941</Chip>
      <Chip en={M.pearl - 0.1} hasta={M.idea8 - 0.4} x={540} y={545} fondo={SANGRE} tam={54}>ATAQUE A PEARL HARBOR</Chip>
      <Sello en={M.idea8} hasta={M.carta - 1.0} texto="💡 ¡IDEA!" x={540} y={490} rot={-6} tam={110} color={ORO} />
      <Chip en={M.roosevelt - 0.1} hasta={M.nota - 0.2} x={540} y={430} tam={52}>✉️ AL PRESIDENTE · ENERO DE 1942</Chip>
      <Chip en={M.nota} x={540} y={430} fondo={ORO} color="#111" tam={50}>📝 LA NOTA ES REAL</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Plan: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.sol11 - 0.7 ? "noche" : t < M.japon12 - 0.6 ? "techo" : "casas";
  return (
    <AbsoluteFill>
      {etapa === "noche" && (
        <Dibujo zoom={[1, 1.1]} oy={1100}>
          <Desierto y0={1420} hora="noche" />
          <circle cx={780} cy={900} r={100} fill="#f4efd8" />
          <Bandada n={70} f={f} x0={-100} y0={720} an={1300} al={620} dx={3} k={0.24} color="#6a5248" />
          <Murcielago x={400} y={1120} k={1.1} f={f} />
        </Dibujo>
      )}
      {etapa === "techo" && (
        <Dibujo pasos={[[M.sol11 - 0.7, 1.0, 540, 1100], [M.japon12, 1.15, 540, 1050]]}>
          <Desvan />
          {[210, 400, 590, 780].map((x, i) => <Murcielago key={x} x={x} y={970} k={1.15} modo="duerme" ojos={0} f={f + i * 11} />)}
          <Zzz x={840} y={1040} f={f} />
        </Dibujo>
      )}
      {etapa === "casas" && (
        <Dibujo pasos={[[M.japon12 - 0.6, 1.0, 540, 1150], [ESC.paso1.inicio, 1.1, 540, 1150]]}>
          <Campo />
          <CasaJaponesa x={230} y={1240} k={0.8} /><CasaJaponesa x={820} y={1230} k={0.75} />
          <CasaJaponesa x={540} y={1450} k={1.35} />
        </Dibujo>
      )}
      <Chip en={M.millones - 0.1} hasta={M.sol11 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={56}>🦇 HAY MILLONES</Chip>
      <Chip en={M.noche11 - 0.2} hasta={M.sol11 - 0.8} x={540} y={550} tam={56}>🌙 VUELAN DE NOCHE</Chip>
      <Chip en={M.sol11 - 0.1} hasta={M.japon12 - 0.7} x={540} y={430} tam={56}>☀️ SALE EL SOL…</Chip>
      <Chip en={M.techos11 - 0.2} hasta={M.japon12 - 0.7} x={540} y={550} tam={56}>🏠 ¡AL TECHO!</Chip>
      <Chip en={M.madera - 0.1} hasta={M.cuatro13 - 0.4} x={540} y={430} fondo={SANGRE} tam={56}>🪵 MADERA Y PAPEL 📜</Chip>
      <Texto en={M.cuatro13 - 0.1} top={410} tam={110}>
        <Caja>4 PASOS</Caja>
      </Texto>
      {t < 0 && at(0)}
      <Fundido />
    </AbsoluteFill>
  );
};

/** Fondo sereno para el pueblo japonés. */
const Campo: React.FC<{ noche?: boolean }> = ({ noche }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={noche ? "#141a30" : "#f2c9a4"} />
    {!noche && <circle cx={820} cy={840} r={90} fill="#fff1d0" />}
    <path d="M -600 1200 L 120 1160 L 420 800 Q 470 780 520 800 L 860 1160 L 1700 1200 L 1700 1300 L -600 1300 Z" fill={noche ? "#232b4a" : "#a88fa8"} />
    <path d="M 335 902 L 420 800 Q 470 780 520 800 L 616 902 L 560 880 L 510 920 L 460 880 L 400 920 Z" fill={noche ? "#6a739a" : "#fff"} />
    <rect x={-600} y={1200} width={2280} height={1200} fill={noche ? "#1c2430" : "#8a9a62"} />
  </g>
);

const NOMBRES = ["🧊 FRÍO", "💣 BOMBITA", "✈️ AVIÓN", "🏠 TECHO"];
/** Barra de los 4 pasos. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`paso${n}`].inicio, 0.4);
  return (
    <div style={{ position: "absolute", left: 40, top: 330, width: 1000, display: "flex", gap: 12, opacity: e }}>
      {NOMBRES.map((nom, i) => {
        const k = i + 1;
        return (
          <div key={k} style={{ flex: 1, textAlign: "center", whiteSpace: "nowrap", fontFamily: TITULO, fontSize: 36, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
            {k}. {nom}
          </div>
        );
      })}
    </div>
  );
};

const Paso1: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso1.inicio, 1.0, 540, 1150], [M.hibernar - 0.4, 1.0, 540, 1150], [M.pausa15, 1.25, 540, 1100], [ESC.paso2.inicio, 1.28, 540, 1100]]}>
        <FondoFoco color="#1c3340" />
        <Heladera x={500} y={1440} f={f} abre={at(M.heladera - 0.6, 0.7)} ojos={1 - at(M.dormidos14 - 0.4, 0.6)} />
        {t > M.dormidos14 && <Zzz x={600} y={1040} f={f} k={1.2} />}
      </Dibujo>
      <BarraPasos n={1} />
      <Chip en={M.frio - 0.1} hasta={M.hibernar - 0.4} x={540} y={450} fondo="#bfe3f2" color="#123" tam={56}>🧊 A LA HELADERA</Chip>
      <Chip en={M.hibernar - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={54}>😴 HIBERNAR = CUERPO EN PAUSA ⏸</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso2: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const balanza = t > M.pesaba - 0.6;
  const inc = at(M.pesaba - 0.1, 0.7) * 9;
  return (
    <AbsoluteFill>
      {!balanza && (
        <Dibujo pasos={[[ESC.paso2.inicio, 1.0, 540, 1100], [M.capsula, 1.0, 540, 1100], [M.reloj16, 1.35, 540, 1200], [M.pesaba, 1.35, 540, 1200]]}>
          <FondoFoco color="#2c2434" />
          <rect x={300} y={790} width={480} height={26} rx={10} fill="#7a5640" />
          <Murcielago x={540} y={812} k={2.5} modo="duerme" ojos={0} f={f} />
          <g transform={`translate(${lerp(1150, 645, at(M.bombita16 - 0.2, 1.2))}, ${lerp(1000, 957, at(M.bombita16 - 0.2, 1.2))})`}><Bombita k={2.6} f={f} /></g>
          <Zzz x={350} y={1080} f={f} />
        </Dibujo>
      )}
      {balanza && (
        <Dibujo pasos={[[M.pesaba - 0.6, 1.0, 540, 1150], [ESC.paso3.inicio, 1.08, 540, 1150]]}>
          <FondoFoco color="#2c2434" />
          <path d="M 540 960 L 480 1450 L 600 1450 Z" fill="#8a7a50" />
          <g transform={`rotate(${inc}, 540, 960)`}>
            <rect x={180} y={948} width={720} height={22} rx={10} fill={ORO} />
          </g>
          {[[-1, 190], [1, 890]].map(([l, x]) => {
            const y = 960 + l * Math.sin((inc * Math.PI) / 180) * 350;
            return (
              <g key={x} transform={`translate(${x}, ${y})`}>
                <path d="M 0 0 L -120 240 L 120 240 Z" stroke="#d8d0b0" strokeWidth={5} fill="none" />
                <path d="M -140 240 L 140 240 Q 100 300 0 300 Q -100 300 -140 240 Z" fill="#b89a4a" />
                {l < 0 ? <Murcielago x={0} y={80} k={0.95} modo="duerme" ojos={0} f={f} /> : <g transform="translate(0, 30)"><Bombita k={2.3} f={f} /></g>}
              </g>
            );
          })}
          <circle cx={540} cy={960} r={26} fill="#6a5a30" />
        </Dibujo>
      )}
      <BarraPasos n={2} />
      <Chip en={M.capsula - 0.1} hasta={M.reloj16 - 0.2} x={540} y={450} fondo={SANGRE} tam={54}>🔥 COMBUSTIBLE</Chip>
      <Chip en={M.reloj16 - 0.1} hasta={M.pesaba - 0.6} x={540} y={450} fondo={ORO} color="#111" tam={54}>⏱ RELOJ = CUÁNDO SE PRENDE</Chip>
      <Chip en={M.pesaba - 0.1} x={540} y={450} tam={48}>🦇 ≈ 11 GRAMOS  {"<"}  💣 ≈ 17 GRAMOS</Chip>
      <Chip en={M.papa - 0.3} x={540} y={555} fondo={MAGENTA} tam={50}>💪 COMO VOLAR CON TU PAPÁ A UPA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso3: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const cae = at(M.tubo - 0.2, 3.2);
  const abierto = t > M.paracaidas - 0.7;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1, 1.06]} oy={1100}>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#29406e" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600} y={900 + i * 70} width={2280} height={1500} fill="#f0a878" opacity={0.055} />)}
        {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={((i * 260 - f * 2.4) % 1800 + 1800) % 1800 - 360} cy={780 + (i % 4) * 210} rx={150} ry={30} fill="#fff" opacity={0.25} />)}
        {!abierto && <Tubo x={lerp(480, 440, cae)} y={lerp(960, 1330, cae)} k={0.6 + 0.35 * cae} rot={lerp(70, 8, cae)} />}
        {!abierto && <Bombardero x={lerp(60, 700, at(ESC.paso3.inicio, 4.5))} y={920} k={1.0} f={f} />}
        {abierto && (
          <g>
            <Tubo x={540} y={lerp(1130, 1230, at(M.paracaidas - 0.7, 4))} k={0.95} paracaidas={at(M.paracaidas - 0.3, 0.6)} abre={at(M.despertaban - 0.6, 0.8)} />
            {t > M.despertaban - 0.2 &&
              Array.from({ length: 26 }, (_, i) => {
                const q = interpolate(t, [M.despertaban + i * 0.09, M.despertaban + i * 0.09 + 2.4], [0, 1], clamp);
                const ang = i * 2.4;
                return q <= 0 || q >= 1 ? null : <Murcielago key={i} x={540 + Math.cos(ang) * q * 760} y={1230 + Math.sin(ang) * q * 560} k={0.2 + q * 0.4} f={f + i * 3} bomba />;
              })}
          </g>
        )}
      </Dibujo>
      <BarraPasos n={3} />
      <Chip en={M.mil18 - 0.1} hasta={M.paracaidas - 0.6} x={540} y={450} fondo={ORO} color="#111" tam={54}>🦇 1.040 EN CADA TUBO</Chip>
      <Chip en={M.paracaidas - 0.1} hasta={M.despertaban - 0.3} x={540} y={450} tam={54}>🪂 PARACAÍDAS</Chip>
      <Chip en={M.despertaban - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={54}>⏰ ¡A DESPERTARSE!</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso4: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const pueblo = t > M.miles - 0.9;
  const serio = at(M.gracioso - 0.6, 0.8);
  return (
    <AbsoluteFill>
      {!pueblo && (
        <Dibujo pasos={[[ESC.paso4.inicio, 1.0, 540, 1100], [M.miles, 1.2, 540, 1100]]}>
          <Desvan />
          <Murcielago x={540} y={970} k={1.6} modo="duerme" ojos={1 - at(M.techo20 + 0.3, 0.5)} f={f} bomba />
          <Zzz x={630} y={1120} f={f} />
        </Dibujo>
      )}
      {pueblo && (
        <Dibujo pasos={[[M.miles - 0.9, 1.15, 540, 1200], [M.gracioso - 0.4, 1.0, 540, 1200], [ESC.prueba.inicio, 1.2, 540, 1300]]}>
          <Campo noche />
          {[[80, 1210, 0.42], [270, 1200, 0.4], [460, 1210, 0.42], [660, 1200, 0.4], [860, 1210, 0.42], [1040, 1200, 0.4], [170, 1310, 0.6], [470, 1320, 0.62], [780, 1310, 0.6], [1030, 1320, 0.6], [270, 1480, 0.95], [800, 1490, 0.95]].map(([x, y, k], i) => (
            <CasaJaponesa key={i} x={x} y={y} k={k} f={f + i * 7} fuego={at(M.miles - 0.4 + (i * 7 % 12) * 0.12, 0.5) * (1 - serio)} />
          ))}
          <rect x={-600} y={-400} width={2280} height={2720} fill="#0a0d1c" opacity={serio * 0.35} />
        </Dibujo>
      )}
      {serio < 0.5 && <BarraPasos n={4} />}
      <Chip en={M.techo20 - 0.2} hasta={M.miles - 1.0} x={540} y={450} fondo={ORO} color="#111" tam={54}>🏠 TECHO OSCURO = A DORMIR</Chip>
      <Chip en={M.miles - 0.1} hasta={M.gracioso - 0.6} x={540} y={450} fondo={SANGRE} tam={54}>🔥 +3.600 INCENDIOS POR AVIÓN</Chip>
      <Chip en={M.miles + 0.4} hasta={M.gracioso - 0.6} x={540} y={560} tam={38}>(ERA LO QUE CALCULABAN)</Chip>
      <Texto en={M.familias - 0.4} top={430} tam={96}>
        AHÍ VIVÍAN
        <br />
        <Caja>FAMILIAS</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Prueba: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.filmar - 0.7 ? "base" : t < M.quince25 - 1.2 ? "filma" : "sol";
  const despierta = at(M.desperto - 0.1, 0.35);
  const vuela = at(M.volando27 - 1.0, 1.8);
  return (
    <AbsoluteFill>
      {etapa === "base" && (
        <Dibujo pasos={[[ESC.prueba.inicio, 1.0, 540, 1200], [M.filmar, 1.12, 540, 1250]]}>
          <Desierto y0={1330} f={f} solY={840} />
          <Base y0={1400} f={f} carteles />
        </Dibujo>
      )}
      {etapa === "filma" && (
        <Dibujo pasos={[[M.filmar - 0.7, 1.0, 540, 1200], [M.quince25 - 1.2, 1.1, 560, 1250]]}>
          <Desierto y0={1330} f={f} solY={840} />
          <Soldado x={170} y={1620} k={0.85} gesto="señala" gorra mira={1} />
          <g transform="translate(330, 1190)">
            <path d="M 0 60 L -50 420 M 0 60 L 50 420 M 0 60 L 0 420" stroke="#3a3028" strokeWidth={12} />
            <rect x={-70} y={-30} width={130} height={90} rx={8} fill="#26262a" /><path d="M 60 0 L 110 -20 L 110 50 L 60 30 Z" fill="#3a3a40" />
            {[-36, 30].map((cx) => <g key={cx} transform={`translate(${cx}, -66) rotate(${f * 4})`}><circle r={38} fill="#3a3a40" /><circle cx={0} cy={-18} r={8} fill="#111" /><circle cx={16} cy={10} r={8} fill="#111" /><circle cx={-16} cy={10} r={8} fill="#111" /></g>)}
            {Math.floor(f / 12) % 2 === 0 && <circle cx={-50} cy={-14} r={9} fill="#ff3048" />}
          </g>
          <Civil x={930} y={1620} k={0.85} uniforme="#e9eef0" pelo="#3a2a20" mira={-1} boca="sonrisa" />
          <Mesa />
          <SeisDormidos f={f} bomba={t > M.pusieron - 0.2} />
        </Dibujo>
      )}
      {etapa === "sol" && (
        <Dibujo pasos={[[M.quince25 - 1.2, 1.0, 540, 1200], [M.calor - 0.5, 1.0, 540, 1200], [M.desperto, 1.2, 600, 1250], [M.volando27 - 0.6, 1.0, 540, 1150], [ESC.incendio.inicio, 1.0, 540, 1150]]}>
          <Desierto y0={1330} f={f} calor={at(M.calor - 0.4, 2.5)} solX={540} solY={830} />
          <Mesa />
          {vuela <= 0 && <SeisDormidos f={f} bomba ojos={despierta} />}
          {vuela > 0 && <Seis f={f} p={vuela} x0={600} y0={1330} k={0.62} />}
          {t < M.calor - 0.6 && <Cuenta x={540} y={960} r={130} p={at(M.quince25, 2) * 0.12} texto="15:00" />}
        </Dibujo>
      )}
      <Chip en={M.desierto - 0.1} hasta={M.filmar - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={54}>🌵 CARLSBAD, NUEVO MÉXICO · 1943</Chip>
      <Chip en={M.filmar - 0.1} hasta={M.quince25 - 1.2} x={540} y={430} tam={54}>🎥 PRUEBA PARA LA CÁMARA</Chip>
      <Chip en={M.seis24 - 0.1} hasta={M.quince25 - 1.2} x={540} y={545} fondo={ORO} color="#111" tam={54}>🦇 × 6 DORMIDOS</Chip>
      <Chip en={M.quince25 - 0.1} hasta={M.calor - 0.6} x={540} y={430} fondo={SANGRE} tam={56}>⏱ 15 MINUTOS</Chip>
      <Chip en={M.calor - 0.1} hasta={M.desperto - 0.2} x={540} y={430} fondo={ORO} color="#111" tam={56}>🌡 MUCHO CALOR</Chip>
      <Sello en={M.desperto} hasta={M.volando27 - 0.5} texto="👀 ¡UPS!" x={540} y={490} rot={-7} tam={130} color={ORO} />
      <Texto en={M.volando27 - 0.2} top={410} tam={104}>
        <Caja>¡SE ESCAPARON!</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Mesa: React.FC = () => (
  <g>
    <rect x={450} y={1420} width={330} height={20} rx={6} fill="#6a4a30" /><rect x={470} y={1440} width={16} height={170} fill="#55391f" /><rect x={744} y={1440} width={16} height={170} fill="#55391f" />
  </g>
);
/** Seis murciélagos acostados en la mesa, panza arriba. */
const SeisDormidos: React.FC<{ f: number; bomba?: boolean; ojos?: number }> = ({ f, bomba, ojos = 0 }) => (
  <g>
    <rect x={444} y={1240} width={342} height={12} rx={6} fill="#8a959a" /><rect x={444} y={1240} width={12} height={184} fill="#8a959a" /><rect x={774} y={1240} width={12} height={184} fill="#8a959a" />
    {Array.from({ length: 6 }, (_, i) => <Murcielago key={i} x={486 + i * 52} y={1250} k={0.56} modo="duerme" ojos={ojos} f={f + i * 8} bomba={bomba} rot={ojos > 0 ? Math.sin(f / 2 + i) * 5 : 0} />)}
    {ojos < 0.5 && <Zzz x={700} y={1220} f={f} k={0.8} />}
  </g>
);

const Incendio: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const desvan = t > M.base29 + 0.9 && t < M.quince30 + 1.0;
  const baja = at(M.busca - 0.2, 1.4);
  const entra = at(M.base29 - 0.5, 1.3);
  const destinos: [number, number][] = [[160, 1210], [100, 1240], [395, 1250], [590, 1030], [800, 1220], [920, 1200]];
  const previo: [number, number][] = [[190, 900], [430, 820], [690, 850], [900, 940], [320, 1000], [760, 1000]];
  return (
    <AbsoluteFill>
      {!desvan && (
        <Dibujo pasos={[[ESC.incendio.inicio, 1.0, 540, 1200], [M.base29 + 0.8, 1.08, 540, 1200], [M.quince30, 1.4, 200, 1250], [M.dormitorio + 0.4, 1.3, 200, 1250], [M.torre, 1.3, 560, 1150], [M.oficinas - 0.1, 1.05, 540, 1200], [ESC.porton.inicio, 1.0, 540, 1200]]}>
          <Desierto y0={1330} hora={t > M.quince30 ? "tarde" : "dia"} calor={0.6} f={f} solY={840} solX={700} />
          <Base y0={1400} f={f} carteles fuego={{ barraca: at(M.dormitorio - 0.3, 0.8), torre: at(M.torre - 0.2, 0.7), oficina: at(M.oficinas - 0.2, 0.7), hangar: at(M.hangares - 0.2, 0.7) }} />
          {entra < 1 && t < M.quince30 &&
            previo.map(([x, y], i) => (
              <Murcielago key={i} x={lerp(x, destinos[i][0], entra) + Math.sin(f / 17 + i * 2) * 22 * (1 - entra)} y={lerp(y - 40 * baja, destinos[i][1], entra)} k={0.55 * (1 - 0.75 * entra)} f={f + i * 5} bomba />
            ))}
          {t > M.cerca - 0.3 && t < M.quince30 && [[160, 1170], [395, 1200], [590, 980], [870, 1170]].map(([x, y], i) => (
            <path key={i} d="M -30 -60 L 30 -60 L 30 -20 L 54 -20 L 0 36 L -54 -20 L -30 -20 Z" transform={`translate(${x}, ${y - 40 + Math.sin(f / 5) * 10}) scale(0.8)`} fill={ORO} stroke="#000" strokeWidth={6} opacity={at(M.cerca - 0.3, 0.3)} />
          ))}
        </Dibujo>
      )}
      {desvan && (
        <Dibujo pasos={[[M.base29 + 0.9, 1.0, 540, 1100], [M.quince30 + 1.0, 1.25, 540, 900]]}>
          <Desvan />
          {[230, 540, 850].map((x, i) => <Murcielago key={x} x={x} y={970} k={1.2} modo="duerme" ojos={0} f={f + i * 9} bomba />)}
          <Cuenta x={540} y={800} r={80} p={at(M.base29 + 0.9, M.quince30 - M.base29)} texto={`${Math.max(0, Math.round(15 * (1 - at(M.base29 + 0.9, M.quince30 - M.base29))))}`} />
        </Dibujo>
      )}
      <Texto en={M.pensa - 0.1} hasta={M.busca - 0.3} top={410} tam={110}>
        <Caja>PENSÁ… 🤔</Caja>
      </Texto>
      <Chip en={M.busca - 0.1} hasta={M.cerca - 0.4} x={540} y={430} tam={56}>☀️ SOL = BUSCAR TECHO</Chip>
      <Sello en={M.base29} hasta={M.base29 + 0.9} texto="¡LA BASE!" x={540} y={490} rot={-6} tam={130} color={SANGRE} />
      <Chip en={M.dormitorio - 0.1} hasta={M.torre - 0.3} x={540} y={430} fondo={SANGRE} tam={56}>🔥 EL DORMITORIO</Chip>
      <Chip en={M.torre - 0.1} x={540} y={430} fondo={SANGRE} tam={56}>🔥 LA TORRE</Chip>
      <Chip en={M.oficinas - 0.1} x={540} y={545} fondo={SANGRE} tam={56}>🔥 LAS OFICINAS</Chip>
      <Chip en={M.hangares - 0.1} x={540} y={660} fondo={SANGRE} tam={56}>🔥 LOS HANGARES</Chip>
      <Chip en={M.garajes - 0.2} x={540} y={775} tam={44}>HANGAR = GARAJE DE AVIONES</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const PortonEscena: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.jefe - 0.6 ? "secreto" : t < M.ceniza - 1.6 ? "porton" : t < M.auto - 1.6 ? "ceniza" : "auto";
  const todo = { barraca: 1, torre: 1, oficina: 1, hangar: 1 };
  return (
    <AbsoluteFill>
      {etapa === "secreto" && (
        <Dibujo pasos={[[ESC.porton.inicio, 1.0, 540, 1200], [M.jefe, 1.1, 540, 1250]]}>
          <Desierto y0={1330} hora="tarde" f={f} />
          <Base y0={1370} f={f} fuego={todo} />
          <Soldado x={330} y={1720} k={0.75} mira={1} boca="o" />
          <Civil x={720} y={1720} k={0.75} uniforme="#e9eef0" pelo="#3a2a20" mira={-1} boca="o" gesto="levanta" />
        </Dibujo>
      )}
      {etapa === "porton" && (
        <Dibujo pasos={[[M.jefe - 0.6, 1.0, 540, 1200], [M.guardias - 0.3, 1.0, 540, 1200], [M.abrieron, 1.18, 540, 1300], [M.ceniza, 1.2, 540, 1300]]}>
          <Desierto y0={1250} hora="tarde" f={f} />
          <g transform="translate(270, 640) scale(0.5)"><Base y0={1230} f={f} fuego={todo} /></g>
          <Porton y={1400} />
          <Soldado x={380} y={1500} k={0.72} mira={-1} boca="seria" cejas="sospecha" />
          <Soldado x={700} y={1500} k={0.72} mira={-1} boca="seria" cejas="sospecha" />
          {[0, 1, 2].map((i) => <CamionBomberos key={i} x={lerp(-900 - i * 420, 640 - i * 350, at(M.jefe - 0.4 + i * 0.25, 1.8))} y={1455 + i * 14} k={0.66} f={f + i * 4} />)}
          {t > M.abrieron - 0.2 && <Marca tipo="no" x={540} y={1170} tam={150} p={at(M.abrieron - 0.2, 0.3)} />}
        </Dibujo>
      )}
      {etapa === "ceniza" && (
        <Dibujo pasos={[[M.ceniza - 1.6, 1.15, 540, 1300], [M.auto - 1.6, 1.0, 540, 1250]]}>
          <Desierto y0={1330} hora="tarde" f={f} />
          <Base y0={1420} f={f} ceniza={1} fuego={{ barraca: 0.35, torre: 0.3, oficina: 0.25, hangar: 0.4 }} />
        </Dibujo>
      )}
      {etapa === "auto" && (
        <Dibujo pasos={[[M.auto - 1.6, 1.0, 540, 1250], [ESC.despues.inicio, 1.15, 540, 1300]]}>
          <Desierto y0={1330} hora="tarde" f={f} />
          <Humo x={480} y={1330} p={at(M.auto - 0.4, 0.8)} f={f} k={1.1} />
          <Auto x={500} y={1500} k={1.4} bandera />
          <Fuego x={400} y={1300} k={1.0} p={at(M.auto - 0.4, 0.6)} f={f} /><Fuego x={560} y={1290} k={1.3} p={at(M.auto - 0.2, 0.6)} f={f} semilla={3} />
          <Soldado x={940} y={1640} k={0.75} gorra mira={-1} boca="o" />
        </Dibujo>
      )}
      <Chip en={M.bomberos32 - 0.1} hasta={M.jefe - 0.7} x={540} y={430} fondo={SANGRE} tam={56}>🚒 SIN BOMBEROS</Chip>
      <Chip en={M.secreto - 0.2} hasta={M.jefe - 0.7} x={540} y={545} fondo={ORO} color="#111" tam={56}>🤫 ERA SECRETO</Chip>
      <Chip en={M.tres33 - 0.1} hasta={M.guardias - 0.2} x={540} y={430} tam={56}>🚒🚒🚒 LLEGA EL JEFE</Chip>
      <Texto en={M.abrieron - 0.5} hasta={M.ceniza - 1.5} top={410} tam={104}>
        <Caja>¡NO PASA NADIE!</Caja>
      </Texto>
      <Chip en={M.ceniza - 0.2} hasta={M.auto - 1.6} x={540} y={430} tam={60}>💨 CENIZA</Chip>
      <Chip en={M.general - 0.3} x={540} y={430} tam={50}>⭐ ¿EL AUTO DE UN GENERAL?</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Despues: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.cancelaron - 2.6 ? "pueblo" : "archivo";
  return (
    <AbsoluteFill>
      {etapa === "pueblo" && (
        <Dibujo pasos={[[ESC.despues.inicio, 1.0, 540, 1200], [M.pueblo, 1.05, 540, 1200], [M.cancelaron - 2.6, 1.15, 540, 1250]]}>
          <Desierto y0={1330} f={f} solY={840} />
          {[[200, 1400, 0.8], [540, 1390, 0.8], [880, 1400, 0.8]].map(([x, y, k], i) => <g key={i} opacity={at(M.pueblo - 0.6 + i * 0.12, 0.3)}><CasaJaponesa x={x} y={y} k={k} luz={false} f={f} fuego={at(M.funcionaba - 0.3 + i * 0.15, 0.5)} /></g>)}
          <g opacity={at(M.pueblo, 0.4)} transform="translate(540, 1475)">
            <rect x={-8} y={0} width={16} height={130} fill="#55391f" /><rect x={-230} y={-62} width={460} height={76} rx={8} fill="#e9dcb4" stroke="#55391f" strokeWidth={6} />
            <text textAnchor="middle" y={-6} fontFamily="'Reel Anton'" fontSize={46} fill="#55391f">PUEBLO DE MENTIRA</text>
          </g>
        </Dibujo>
      )}
      {etapa === "archivo" && (
        <Dibujo pasos={[[M.cancelaron - 2.6, 1.0, 540, 1100], [ESC.final.inicio, 1.12, 540, 1100]]}>
          <FondoFoco color="#2a2018" />
          <g transform="translate(540, 1120) rotate(-3)">
            <path d="M -330 -380 L -140 -380 L -110 -336 L 330 -336 L 330 340 L -330 340 Z" fill="#c9a86a" stroke="#7a6030" strokeWidth={6} />
            <rect x={-280} y={-286} width={560} height={580} fill="#efe6cc" />
            <text y={-214} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={52} fill="#2a2118">PROJECT X-RAY</text>
            <Murcielago x={0} y={-90} k={0.95} f={0} bomba />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={-230} y={90 + i * 46} width={i === 3 ? 260 : 460} height={14} fill="#9a9080" />)}
          </g>
        </Dibujo>
      )}
      <Sello en={M.no36} hasta={M.pueblo - 0.8} texto="¡NO!" x={540} y={490} rot={-7} tam={150} color={SANGRE} />
      <Chip en={M.pueblo - 0.1} hasta={M.cancelaron - 2.7} x={540} y={430} tam={52}>🏚 DUGWAY, UTAH · DICIEMBRE DE 1943</Chip>
      <Chip en={M.funcionaba - 0.1} hasta={M.cancelaron - 2.7} x={540} y={545} fondo={SANGRE} tam={54}>🔥 Y FUNCIONABA</Chip>
      <Sello en={M.cancelaron} texto="CANCELADO" x={540} y={1090} rot={-12} tam={140} color={SANGRE} />
      <Chip en={M.cancelaron - 0.2} hasta={M.dos38 - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={56}>📅 1944</Chip>
      <Chip en={M.dos38 - 0.1} hasta={M.nunca - 0.4} x={540} y={430} tam={56}>💸 US$ 2 MILLONES</Chip>
      <Chip en={M.nunca - 0.1} x={540} y={430} fondo={VERDE} color="#06210f" tam={56}>✓ NUNCA SE USÓ</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const siesta = t > M.culpa - 1.9;
  const guino = at(M.despiertes + 0.5, 0.2);
  return (
    <AbsoluteFill>
      {!siesta && (
        <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1200], [M.ellos, 1.12, 540, 1200], [M.culpa, 1.14, 540, 1200]]}>
          <Desierto y0={1330} hora="tarde" f={f} />
          <Base y0={1400} f={f} fuego={{ barraca: at(M.quemaron - 0.3, 0.5), torre: at(M.quemaron - 0.1, 0.5), oficina: at(M.quemaron, 0.5), hangar: at(M.quemaron + 0.1, 0.5) }} />
          {t < M.escondieron + 1 && <Seis f={f} p={1 - at(M.escondieron - 0.3, 1.2)} x0={590} y0={1200} k={0.55} />}
        </Dibujo>
      )}
      {siesta && (
        <Dibujo pasos={[[M.culpa - 1.9, 1.0, 540, 1050], [M.techo43, 1.1, 540, 1050], [M.despiertes, 1.35, 540, 1080], [M.despiertes + 3, 1.4, 540, 1080]]}>
          <Desvan rendija={1} />
          <Murcielago x={540} y={970} k={1.9} modo="duerme" ojos={guino} f={f} feliz />
          {[190, 890].map((x, i) => <Murcielago key={x} x={x} y={970} k={1.1} modo="duerme" ojos={0} f={f + i * 20} feliz />)}
          {guino < 0.5 && <Zzz x={660} y={1150} f={f} k={1.2} />}
        </Dibujo>
      )}
      <Chip en={M.perfecto - 0.1} hasta={M.ellos - 0.6} x={540} y={430} fondo={VERDE} color="#06210f" tam={56}>✓ PLAN PERFECTO</Chip>
      <Chip en={M.escondieron - 0.1} hasta={M.ellos - 0.6} x={540} y={545} tam={54}>✓ TECHOS</Chip>
      <Chip en={M.quemaron - 0.1} hasta={M.ellos - 0.6} x={540} y={655} tam={54}>✓ FUEGO</Chip>
      <Texto en={M.ellos - 0.3} hasta={M.culpa - 2.0} top={410} tam={116}>
        ¡ERA LA
        <br />
        <Caja>DE ELLOS!</Caja>
      </Texto>
      <Chip en={M.culpa - 0.2} hasta={M.techo43 - 0.4} x={540} y={430} fondo={VERDE} color="#06210f" tam={56}>🦇 INOCENTES</Chip>
      <Texto en={M.despiertes - 0.4} hasta={lt.finVoz + 0.3} top={410} tam={108}>
        <Caja>NO LO DESPIERTES</Caja>
      </Texto>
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
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>SÉ SINCERO…</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿IDEA GENIAL
          <br />
          <Caja>O LOCURA TOTAL?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Genius idea or total madness?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const COMO = "EL PLAN EN 4 PASOS";
const CAPITULOS: Record<string, string> = {
  gancho: "NUEVO MÉXICO · 1943", dentista: "LA IDEA DE UN DENTISTA", plan: "¿POR QUÉ MURCIÉLAGOS?", paso1: COMO, paso2: COMO, paso3: COMO, paso4: COMO,
  prueba: "EL DÍA DE LA PRUEBA", incendio: "15 MINUTOS DESPUÉS", porton: "UN SECRETO EN LLAMAS", despues: "¿Y DESPUÉS?", final: "LA BOMBA MURCIÉLAGO",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
const DUDOSO: Pastilla = ["? DUDOSO", ORO, "#2b1d04"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  dentista: OK, plan: OK, paso1: OK, paso2: OK, paso3: OK, paso4: OK, prueba: OK, incendio: OK, porton: CONTADA, despues: OK, final: OK,
};
/** El auto del general solo aparece en algunas fuentes. */
const certeza = (id: string, t: number) => (id === "porton" && t > M.auto - 1.6 ? DUDOSO : CERTEZA[id]);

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
        <div style={{ position: "absolute", right: 30, top: 1220, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)" }}>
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
  const o = [0, ...lt.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, dentista: Dentista, plan: Plan, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4, prueba: Prueba, incendio: Incendio, porton: PortonEscena,
  despues: Despues, final: Final,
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
        <Desierto y0={1480} hora="tarde" />
        <Base y0={1560} f={20} fuego={{ barraca: 1, torre: 1, oficina: 1, hangar: 1 }} />
        <Murcielago x={540} y={1050} k={2.3} f={1} bomba />
        <Murcielago x={170} y={1290} k={0.6} f={8} bomba rot={-10} />
        <Murcielago x={920} y={1270} k={0.6} f={5} bomba rot={10} />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>LAS BOMBAS</div>
        <div style={{ fontSize: 160, marginTop: 10 }}><Caja>MURCIÉLAGO</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>QUEMARON SU PROPIA BASE</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>NUEVO MÉXICO · 1943</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>The WWII bat bombs</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
