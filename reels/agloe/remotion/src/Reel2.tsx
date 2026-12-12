/**
 * Versión 2 del reel de Agloe: las mismas escenas y la misma voz, pero con las 20 imágenes que Seba
 * generó con Gemini (public/imagenes, nombradas con el número de archivo original) y un gancho y un
 * cierre nuevos ("Este puntito, en un mapa, era una mentira" / "mirá bien los puntitos").
 * Línea de tiempo: src/linea-de-tiempo-2.json (python3 scripts/construir.py 2).
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo-2.json";
import {
  BarraPasos, Caja, Chip, Desfase, Ficha, Firma, Fundido, Grano, Lienzo, MAGENTA, MANO, MAQUINA, ORO, PAPEL_C, ROJO, Sello, TINTA, TITULO, Texto, VERDE,
  clamp, contorno, fuentesCss, lerp, s, useAbs, useAt, useEntrada, useFuentes,
} from "./Reel";

export const LT2 = lt;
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
      const k = (1 - d / 10) * 9;
      return { x: acc.x + (random(`tx${f}`) - 0.5) * k, y: acc.y + (random(`ty${f}`) - 0.5) * k };
    },
    { x: 0, y: 0 },
  );

/**
 * Imagen a pantalla completa con zoom lento (de escala[0] a escala[1] a lo largo de [desde, hasta] en segundos absolutos;
 * por defecto, toda la escena). Lo que va en `children` se mueve junto con la imagen (coordenadas 1080x1920).
 */
const Foto: React.FC<{ src: string; escala?: [number, number]; origen?: string; desde?: number; hasta?: number; opacidad?: number; filtro?: string; children?: React.ReactNode }> = ({
  src, escala = [1.04, 1.14], origen = "50% 50%", desde, hasta, opacidad = 1, filtro, children,
}) => {
  const abs = useAbs();
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = desde !== undefined ? s(desde) : abs - f;
  const b = hasta !== undefined ? s(hasta) : abs - f + durationInFrames;
  const p = interpolate(abs, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  if (opacidad <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      <AbsoluteFill style={{ transformOrigin: origen, transform: `translate(${t.x}px, ${t.y}px) scale(${lerp(escala[0], escala[1], p) + golpe(abs)})` }}>
        <Img src={staticFile(`imagenes/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: filtro }} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Velo oscuro para que se lean las fichas y las letras. */
const Velo: React.FC<{ o: number }> = ({ o }) => (o > 0 ? <AbsoluteFill style={{ background: `rgba(8,6,4,${o})` }} /> : null);

/** Brillo magenta que late sobre un punto de la imagen. */
const Pulso: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 70 }) => {
  const f = useCurrentFrame();
  if (p <= 0) return null;
  const k = 1 + 0.18 * Math.sin(f / 5);
  return (
    <Lienzo>
      <circle cx={x} cy={y} r={r * 2.2 * k} fill="url(#brilloMagenta)" opacity={0.65 * p} />
      <circle cx={x} cy={y} r={r * k} fill="none" stroke={MAGENTA} strokeWidth={9} opacity={p} strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - p)} />
    </Lienzo>
  );
};

// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const real = at(M.apareció - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Foto src="358-gancho-mapa.jpg" escala={[1.0, 1.9]} desde={0} hasta={M.apareció} opacidad={1 - real}>
        <Pulso x={540} y={960} r={46} p={at(M.puntito1 - 0.1, 0.6)} />
      </Foto>
      <Foto src="373-final-maqueta.jpg" escala={[1.25, 1.08]} origen="50% 52%" desde={M.apareció} opacidad={real} />
      <Chip en={M.nunca - 0.05} hasta={M.dibujó - 0.2} x={540} y={1110} fondo={ROJO} tam={60}>¿UNA MENTIRA?</Chip>
      <Chip en={M.copiones - 0.05} hasta={M.apareció - 0.3} x={540} y={1110} fondo={ORO} color="#111" tam={58}>UNA TRAMPA PARA COPIONES</Chip>
      <Texto en={M.agloe - 0.05} top={420} tam={190}>AGLOE</Texto>
      <Chip en={M.agloe + 0.4} x={540} y={640} fondo={ORO} color="#111" tam={56}>NUEVA YORK · EE.UU.</Chip>
      <Sello en={M.real} texto="HISTORIA REAL" x={540} y={1150} rot={-6} tam={70} color="#ffffff" />
      {abs < s(0.4) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.4) }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. los mapas de ruta
const Mapas: React.FC = () => (
  <AbsoluteFill>
    <Foto src="359-mapas-auto.jpg" escala={[1.18, 1.0]} origen="40% 55%" />
    <Chip en={M.cien - 0.1} hasta={M.gps - 0.2} x={540} y={420} fondo={ORO} color="#111">HACE CASI 100 AÑOS</Chip>
    <Chip en={M.gps} hasta={M.volante - 0.2} x={540} y={420} tam={62}>SIN CELULAR · SIN GPS</Chip>
    <Chip en={M.regalaban} x={540} y={420} fondo={VERDE} color="#06210f" tam={60}>MAPAS GRATIS = MÁS VIAJES</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 3. los cartógrafos
const Cartografos: React.FC = () => {
  const at = useAt();
  const otto = at(M.otto - 0.2, 0.4) * (1 - at(M.ernest - 0.2, 0.4));
  const ernest = at(M.ernest - 0.2, 0.4) * (1 - at(M.cartógrafos - 0.3, 0.4));
  return (
    <AbsoluteFill>
      <Foto src="360-cartografos.jpg" escala={[1.0, 1.12]} origen="40% 40%" />
      <Foto src="355-otto.jpg" escala={[1.15, 1.25]} origen="40% 30%" desde={M.otto} hasta={M.ernest} opacidad={otto} />
      <Foto src="356-ernest.jpg" escala={[1.15, 1.25]} origen="40% 30%" desde={M.ernest} hasta={M.cartógrafos} opacidad={ernest} />
      <Ficha en={M.drafting - 0.2} hasta={M.otto - 0.2} x={150} y={430} ancho={780} rot={-2} tam={56} lineas={["EMPRESA DE MAPAS", "General Drafting Co.", "Nueva York"]} />
      <Chip en={M.otto - 0.05} hasta={M.ernest - 0.2} x={540} y={1100} fondo={ORO} color="#111" tam={60} rot={-2}>OTTO LINDBERG · EL JEFE</Chip>
      <Chip en={M.ernest - 0.05} hasta={M.cartógrafos - 0.3} x={540} y={1100} fondo={ORO} color="#111" tam={60} rot={2}>ERNEST ALPERS · SU AYUDANTE</Chip>
      <Chip en={M.cartógrafos - 0.05} x={540} y={430} fondo={MAGENTA} tam={56}>CARTÓGRAFO = DIBUJA MAPAS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. el problema
const Problema: React.FC = () => {
  const at = useAt();
  const copia = at(M.copiar - 0.3, 0.5);
  const duda = useEntrada(M.demostrás - 0.1, { damping: 9, stiffness: 200 });
  return (
    <AbsoluteFill>
      <Foto src="360-cartografos.jpg" escala={[1.35, 1.6]} origen="35% 75%" />
      <Foto src="361-calcar.jpg" escala={[1.05, 1.25]} origen="55% 45%" desde={M.copiar} opacidad={copia} />
      <Velo o={0.45 * duda} />
      {duda > 0 && <div style={{ position: "absolute", left: 0, top: 560, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 420, color: ORO, textShadow: contorno(10), transform: `scale(${duda})` }}>?</div>}
      <Chip en={M.hacer - 0.1} hasta={M.copiar - 0.3} x={540} y={420} fondo={ROJO} tam={60}>HACER UN MAPA: MESES</Chip>
      <Chip en={M.copiar - 0.1} x={540} y={420} fondo={VERDE} color="#06210f" tam={60}>COPIARLO: UN RATO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. la trampa
const Trampa: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Foto src="362-lupa.jpg" escala={[1.0, 1.15]} origen="45% 55%" />
      <Velo o={0.25} />
      <Texto en={M.trampa - 0.1} top={430} tam={170}>LA TRAMPA</Texto>
      <div style={{ position: "absolute", left: 0, top: 680, width: 1080, display: "flex", justifyContent: "center", gap: 30 }}>
        {[1, 2, 3, 4].map((i) => {
          const p = at(M.paso - 0.1 + i * 0.15, 0.3);
          return <div key={i} style={{ width: 130, height: 130, borderRadius: 65, background: MAGENTA, border: "6px solid #000", fontFamily: TITULO, fontSize: 84, color: "white", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>{i}</div>;
        })}
      </div>
      <Chip en={M.paso + 0.6} x={540} y={860} fondo={ORO} color="#111" tam={60}>4 PASOS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. paso 1
const Paso1: React.FC = () => (
  <AbsoluteFill>
    <Foto src="363-cruce-vacio.jpg" escala={[1.0, 1.2]} origen="50% 70%" />
    <BarraPasos n={1} />
    <Chip en={ESC.paso1.inicio + 0.5} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 1 · UN LUGAR VACÍO</Chip>
    <Chip en={M.cruce + 0.2} x={540} y={1110} tam={50}>CRUCE DE CAMINOS DE TIERRA</Chip>
    <Chip en={M.montañas} x={540} y={470} fondo={ORO} color="#111" tam={50}>MONTAÑAS CATSKILL · NUEVA YORK</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 7. paso 2
const LETRAS: { l: string; de: "otto" | "ernest"; ini: number; fin: number; marca: string }[] = [
  { l: "O", de: "otto", ini: 0, fin: 3, marca: "o" },
  { l: "G", de: "otto", ini: 1, fin: 1, marca: "g" },
  { l: "L", de: "otto", ini: 2, fin: 2, marca: "l" },
  { l: "E", de: "ernest", ini: 0, fin: 4, marca: "e" },
  { l: "A", de: "ernest", ini: 1, fin: 0, marca: "a" },
];
const Paso2: React.FC = () => {
  const at = useAt();
  const fichas = at(M.iniciales - 0.2, 0.5);
  const mezcla = at(M.mezclaron - 0.1, 1.2);
  const mapa = at(M.agloe18 - 0.1, 0.5);
  const nombre = at(M.agloe18 + 0.3, 0.9);
  return (
    <AbsoluteFill>
      <Foto src="364-puntito.jpg" escala={[1.0, 1.25]} origen="62% 78%">
        <Pulso x={670} y={1500} r={40} p={at(M.puntito - 0.1, 0.5) * (1 - fichas)} />
      </Foto>
      <Foto src="358-gancho-mapa.jpg" escala={[1.5, 1.7]} desde={M.agloe18} opacidad={mapa}>
        <div style={{ position: "absolute", left: 575, top: 865, fontFamily: MAQUINA, fontSize: 38, color: TINTA, opacity: nombre, textShadow: "0 0 6px rgba(239,227,194,.9)" }}>{"Agloe".slice(0, Math.ceil(5 * nombre))}</div>
      </Foto>
      <Velo o={0.6 * fichas * (1 - mapa)} />
      {fichas > 0 && mapa < 1 && (
        <div style={{ position: "absolute", left: 0, top: 760, width: 1080, display: "flex", justifyContent: "space-around", opacity: fichas * (1 - mezcla * 0.6), fontFamily: TITULO, fontSize: 50, color: "white", textShadow: contorno(3) }}>
          <div><span style={{ color: ORO }}>O</span>TTO <span style={{ color: ORO }}>G</span>. <span style={{ color: ORO }}>L</span>INDBERG</div>
          <div><span style={{ color: ORO }}>E</span>RNEST <span style={{ color: ORO }}>A</span>LPERS</div>
        </div>
      )}
      {LETRAS.map((x) => {
        const p = at(M[x.marca] - 0.1, 0.35);
        if (p <= 0) return null;
        const desde = x.de === "otto" ? 120 + x.ini * 130 : 700 + x.ini * 130;
        const hasta = 540 - 2 * 150 + x.fin * 150 - 60;
        const left = lerp(desde, hasta, mezcla);
        const top = lerp(880, 1060, mezcla) - Math.sin(mezcla * Math.PI) * 160 * (x.fin % 2 ? 1 : -0.6);
        return (
          <div key={x.l} style={{ position: "absolute", left, top, width: 120, height: 140, borderRadius: 16, background: mezcla > 0.99 ? MAGENTA : PAPEL_C, border: "6px solid #000", boxShadow: "0 12px 30px rgba(0,0,0,.6)", fontFamily: TITULO, fontSize: 104, color: mezcla > 0.99 ? "white" : TINTA, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - mezcla) * (x.ini % 2 ? 6 : -6)}deg)` }}>
            {x.l}
          </div>
        );
      })}
      <BarraPasos n={2} />
      <Chip en={ESC.paso2.inicio + 0.5} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 2 · UN PUEBLO FALSO</Chip>
      <Chip en={M.existía} hasta={M.iniciales - 0.2} x={540} y={470} tam={52}>NO EXISTE</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. paso 3
const Paso3: React.FC = () => (
  <AbsoluteFill>
    <Foto src="365-oficina-calendario.jpg" escala={[1.3, 1.05]} origen="30% 30%" />
    <BarraPasos n={3} />
    <Chip en={ESC.paso3.inicio + 0.5} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 3 · ESPERAR</Chip>
    <Chip en={M.nadie} x={540} y={1110} fondo={ORO} color="#111" tam={54}>AGLOE NO ESTÁ EN OTROS MAPAS</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 9. paso 4
const Paso4: React.FC = () => {
  const at = useAt();
  const tarea = at(M.palabra - 0.3, 0.5);
  const copio = at(M.copió - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <Foto src="366-dos-mapas.jpg" escala={[1.0, 1.3]} origen="38% 62%" hasta={M.palabra} />
      <Velo o={0.7 * tarea} />
      {tarea > 0 && (
        <Lienzo>
          <g opacity={tarea}>
            {([["TU TAREA", 290, -3], ["TU COMPAÑERO", 790, 3]] as [string, number, number][]).map(([t, x, r], i) => (
              <g key={i} transform={`translate(${x}, 860) rotate(${r})`}>
                <rect x={-220} y={-300} width={440} height={600} rx={10} fill="#fdfdf7" stroke="#000" strokeWidth={6} />
                {Array.from({ length: 11 }, (_, k) => <line key={k} x1={-200} y1={-200 + k * 46} x2={200} y2={-200 + k * 46} stroke="#9ec5e6" strokeWidth={3} />)}
                <line x1={-150} y1={-300} x2={-150} y2={300} stroke="#e07a7a" strokeWidth={3} />
                <rect x={-220} y={-370} width={440} height={64} rx={10} fill="rgba(10,12,18,.88)" />
                <text x={0} y={-322} textAnchor="middle" fontFamily={TITULO} fontSize={42} fill="white" letterSpacing={2}>{t}</text>
                <text x={-130} y={-120} fontFamily={MANO} fontSize={52} fill="#223">El sol es una</text>
                <text x={-130} y={-28} fontFamily={MANO} fontSize={52} fill="#223">estrella muy</text>
                <rect x={-138} y={14} width={230} height={70} rx={10} fill={i === 1 ? `rgba(224,36,94,${0.25 + 0.5 * copio})` : "rgba(255,200,87,.35)"} />
                <text x={-130} y={64} fontFamily={MANO} fontSize={58} fill="#223">grumplosa.</text>
              </g>
            ))}
          </g>
        </Lienzo>
      )}
      <BarraPasos n={4} />
      <Chip en={ESC.paso4.inicio + 0.5} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 4 · LA PRUEBA</Chip>
      <Sello en={M.copiado} hasta={M.palabra - 0.3} texto="¡COPIA!" x={540} y={1120} rot={-8} tam={100} />
      <Chip en={M.palabra + 0.3} hasta={M.copió - 0.1} x={540} y={1150} fondo={ORO} color="#111" tam={50}>"GRUMPLOSA" NO EXISTE</Chip>
      <Sello en={M.copió} hasta={M.trampa23 - 0.2} texto="¡TE COPIÓ!" x={790} y={1150} rot={-8} tam={80} />
      <Chip en={M.trampa23 - 0.05} x={540} y={1130} fondo={MAGENTA} tam={60}>TRAMPA DE COPIA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. la sorpresa
const Sorpresa: React.FC = () => (
  <AbsoluteFill>
    <Foto src="367-sorpresa.jpg" escala={[1.0, 1.25]} origen="48% 35%" />
    <Chip en={M.rand - 0.05} x={540} y={350} fondo="#2f7d4f" tam={56}>OTRA EMPRESA: RAND McNALLY</Chip>
    <Chip en={M.mismo} x={540} y={470} fondo={ORO} color="#111" tam={54}>MISMO LUGAR · MISMO NOMBRE</Chip>
    <Sello en={M.agarramos} texto="¡NOS COPIARON!" x={540} y={1130} rot={-6} tam={84} />
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 11. la respuesta
const Respuesta: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Foto src="368-registro.jpg" escala={[1.0, 1.3]} origen="55% 62%" />
      <Velo o={0.35 * at(M.copiado29 - 0.2, 0.4)} />
      <Chip en={M.increíble - 0.1} hasta={M.papeles - 0.3} x={540} y={400} fondo="#2f7d4f" tam={56}>RAND McNALLY RESPONDE:</Chip>
      <Texto en={M.copiado29 - 0.1} hasta={M.existía29 - 0.1} top={540} tam={110}>"NO COPIAMOS<br />NADA"</Texto>
      <Sello en={M.existía29} hasta={M.papeles - 0.2} texto="¡EXISTE!" x={540} y={640} rot={-10} tam={130} color={VERDE} />
      <Ficha en={M.papeles - 0.2} x={90} y={390} ancho={720} rot={-3} tam={50} lineas={["REGISTROS DEL CONDADO", "Delaware, Nueva York", "Lugar: AGLOE", "Estado: existe"]} />
      <Sello en={M.papeles + 1.2} texto="✓" x={830} y={720} rot={-10} tam={90} color={VERDE} />
      <Chip en={M.municipio - 0.1} x={540} y={1130} fondo={ORO} color="#111" tam={54}>CONDADO = COMO UN MUNICIPIO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12. el almacén
const Almacen: React.FC = () => {
  const at = useAt();
  const sale = at(M.abrió - 0.3, 0.5);
  const cartel = at(M.almacén33 - 0.4, 0.7);
  const brillo = at(M.existir - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Foto src="357-comerciante.jpg" escala={[1.0, 1.15]} origen="50% 30%" hasta={M.abrió} opacidad={1 - sale} />
      <Foto src="369-almacen.jpg" escala={[1.12, 1.22]} origen="50% 0%" desde={M.abrió} opacidad={sale}>
        {/* cartel del almacén (en la imagen está vacío) */}
        <div style={{ position: "absolute", left: 420, top: 262, width: 470, height: 120, transform: "rotate(-1.5deg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: cartel, fontFamily: TITULO, color: "#f1e6d0", textShadow: "0 2px 0 rgba(0,0,0,.6)", lineHeight: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 5 }}>GENERAL STORE</div>
          <div style={{ fontSize: 66, letterSpacing: 8 }}>AGLOE</div>
        </div>
      </Foto>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(255,200,87,.35), rgba(0,0,0,0) 60%)", opacity: brillo, mixBlendMode: "screen" }} />
      <Chip en={M.vio - 0.1} hasta={M.abrió - 0.3} x={540} y={1110} fondo={ORO} color="#111" tam={54}>EL MAPA DECÍA: AGLOE</Chip>
      <Chip en={M.almacén33 + 0.2} x={540} y={1110} fondo={ORO} color="#111" tam={60}>ALMACÉN AGLOE</Chip>
      <Texto en={M.decía - 0.1} top={560} tam={92}>EL MAPA LO DIJO…<br />Y PASÓ</Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. las dudas
const Dudas: React.FC = () => (
  <AbsoluteFill>
    <Foto src="370-vecinos.jpg" escala={[1.0, 1.2]} origen="55% 45%" />
    <Chip en={M.vecinos - 0.1} x={540} y={440} fondo={ORO} color="#111" tam={54}>LOS VECINOS MÁS VIEJOS:</Chip>
    <Chip en={M.nunca36 - 0.05} x={540} y={550} fondo={ROJO} tam={58}>"ESE ALMACÉN NUNCA EXISTIÓ"</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 14. la casa de pesca
const Lodge: React.FC = () => (
  <AbsoluteFill>
    <Foto src="371-casa-pesca.jpg" escala={[1.2, 1.02]} origen="40% 50%" />
    <Ficha en={M.comprobado} hasta={M.mapa38 - 0.4} x={110} y={380} ancho={860} rot={-2} tam={50} lineas={["DIARIO · 1 DE MAYO DE 1930", "Se anota la empresa", "AGLOE LODGE FARMS", "Compra una casa de pesca"]} />
    <Chip en={M.lodge} hasta={M.mapa38 - 0.4} x={540} y={830} fondo={ORO} color="#111" tam={52}>LODGE = CASA DE CAMPO</Chip>
    <Chip en={M.realidad - 0.1} x={540} y={430} fondo={MAGENTA} tam={56}>DEL MAPA A LA REALIDAD</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 15. hoy
const Hoy: React.FC = () => (
  <AbsoluteFill>
    <Foto src="372-granero.jpg" escala={[1.0, 1.18]} origen="50% 60%" />
    <Chip en={M.desapareció - 0.1} hasta={M.noventa - 0.3} x={540} y={420} fondo={ROJO} tam={54}>EL ALMACÉN Y LA CASA: YA NO ESTÁN</Chip>
    <Chip en={M.noventa - 0.1} x={540} y={420} tam={56}>EN LOS MAPAS HASTA LOS AÑOS 90</Chip>
    <Ficha en={M["2014"] - 0.2} x={120} y={540} ancho={840} rot={-2} tam={50} lineas={["LISTA OFICIAL DE LUGARES · 2014", "Agloe (Not Official)", "= Agloe, no oficial"]} />
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 16. cierre
const Final: React.FC = () => {
  const at = useAt();
  const libro = useEntrada(M.novela - 0.1, { damping: 12, stiffness: 160 });
  const mapa = at(M.mapa42 - 0.3, 0.6);
  const real = at(M.real43 - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Foto src="374-portada.jpg" escala={[1.0, 1.05]} opacidad={1 - mapa} filtro="brightness(.55) blur(4px)" />
      {libro > 0 && mapa < 1 && (
        <Lienzo>
          <g transform={`translate(540, 800) scale(${libro}) rotate(-4)`} opacity={1 - mapa}>
            <rect x={-230} y={-330} width={460} height={660} rx={10} fill="#1f4e79" stroke="#000" strokeWidth={8} />
            <rect x={-230} y={-330} width={40} height={660} fill="#163a5a" />
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-150 + i * 70} 140 l 40 -90 l 40 90 z`} fill="#fff" opacity={0.85} />)}
            <text x={20} y={-160} textAnchor="middle" fontFamily={TITULO} fontSize={84} fill="#fff">CIUDADES</text>
            <text x={20} y={-70} textAnchor="middle" fontFamily={TITULO} fontSize={84} fill={ORO}>DE PAPEL</text>
            <text x={20} y={260} textAnchor="middle" fontFamily={MAQUINA} fontSize={34} fill="#fff">JOHN GREEN</text>
          </g>
        </Lienzo>
      )}
      {/* el cierre vuelve al puntito del principio */}
      <Foto src="358-gancho-mapa.jpg" escala={[1.9, 1.3]} desde={M.mapa42} hasta={M.puntito43} opacidad={mapa * (1 - real)}>
        <Pulso x={540} y={960} r={46} p={at(M.agloe42, 0.5)} />
      </Foto>
      <Foto src="373-final-maqueta.jpg" escala={[1.3, 1.08]} origen="50% 52%" desde={M.real43} opacidad={real} />
      <Chip en={M.novela + 0.6} hasta={M.mapa42 - 0.3} x={540} y={1180} fondo={ORO} color="#111" tam={50}>NOVELA 2008 · PELÍCULA 2015</Chip>
      <Chip en={M.puntito43 - 0.05} hasta={M.real43 - 0.2} x={540} y={430} fondo={ROJO} tam={58}>¿UNA TRAMPA?</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- subtítulos y marco (igual que la versión 1, con esta línea de tiempo)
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
      <AbsoluteFill style={{ background: "rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", left: 40, top: 380, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 66, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>AGLOE · NUEVA YORK</div>
        <div style={{ fontSize: 130, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿TRAMPA
          <br />
          <Caja>O PUEBLO?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

const CAPITULOS: Record<string, string> = {
  gancho: "EL PUEBLO QUE NO EXISTÍA", mapas: "LOS MAPAS DE RUTA", cartografos: "LOS QUE DIBUJABAN MAPAS", problema: "EL PROBLEMA", trampa: "LA TRAMPA",
  paso1: "PASO 1", paso2: "PASO 2", paso3: "PASO 3", paso4: "PASO 4", sorpresa: "LA SORPRESA", respuesta: "LA RESPUESTA",
  almacen: "EL ALMACÉN", dudas: "LA PARTE DUDOSA", lodge: "LO QUE SE SABE", hoy: "HOY", final: "AGLOE",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  mapas: OK, cartografos: OK, trampa: OK, paso1: OK, paso2: OK, paso3: OK, paso4: OK, sorpresa: OK,
  respuesta: ["✓ COMPROBADO · LO QUE DIJO RAND McNALLY", VERDE, "#06210f"], almacen: ["? LA VERSIÓN MÁS CONTADA", ORO, "#111"],
  dudas: ["⚖ DUDOSO", ROJO, "#fff"], lodge: ["✓ COMPROBADO · DIARIO DE 1930", VERDE, "#06210f"], hoy: OK, final: OK,
};
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...lt.escenas].reverse().find((e) => t >= e.inicio) ?? lt.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const conVoz = t < lt.finVoz + 0.3;
  const cert = conVoz ? CERTEZA[esc.id] : undefined;
  return (
    <div style={{ position: "absolute", left: 0, top: 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ fontFamily: TITULO, fontSize: 72, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
        HISTORIA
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
  );
};

/** Aviso chico de que las imágenes son recreaciones hechas con IA. */
const Recreada: React.FC = () => (
  <div style={{ position: "absolute", left: 30, top: 1830, fontFamily: TITULO, fontSize: 28, letterSpacing: 2, color: "rgba(255,255,255,.85)", background: "rgba(0,0,0,.45)", borderRadius: 999, padding: "4px 16px 1px" }}>
    🎨 IMÁGENES RECREADAS CON IA
  </div>
);

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = [0, ...lt.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, mapas: Mapas, cartografos: Cartografos, problema: Problema, trampa: Trampa, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4,
  sorpresa: Sorpresa, respuesta: Respuesta, almacen: Almacen, dudas: Dudas, lodge: Lodge, hoy: Hoy, final: Final,
};

export const Reel2: React.FC = () => {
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
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, background: "linear-gradient(180deg, rgba(0,0,0,.6), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 800, background: "linear-gradient(0deg, rgba(0,0,0,.72), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      <Sequence name="outro" from={s(lt.finVoz + 0.3)}>
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      {conVoz && <Recreada />}
      <Audio src={staticFile("audio/ambiente-2.wav")} volume={0.55} />
      {lt.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Portada de la versión con imágenes. */
export const Portada2: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Img src={staticFile("imagenes/373-final-maqueta.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.12)", transformOrigin: "50% 60%" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 950, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 210, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.22 }}>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>EL PUEBLO FALSO</div>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>QUE SE VOLVIÓ</div>
        <div style={{ fontSize: 150, marginTop: 10 }}><Caja>REAL</Caja></div>
        <div style={{ fontSize: 64, color: ORO, textShadow: contorno(4), marginTop: 26 }}>AGLOE · NUEVA YORK</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
