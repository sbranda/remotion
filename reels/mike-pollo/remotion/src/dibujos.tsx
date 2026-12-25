/** Dibujos SVG del reel de Mike, el pollo sin cabeza (Colorado, 1945). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";
import { MAGENTA, ORO, lerp } from "./comun";

const uid = () => useId().replace(/:/g, "");
const PIEL = "#e8b98f";
const TINTA = "#2a1d16";

// ---------------------------------------------------------------- Mike
/** Pollo Wyandotte de perfil, mirando a la derecha, con las patas en (x, y). Mide unos 340*k con cabeza y 280*k sin ella. */
export const Pollo: React.FC<{
  x: number; y: number; k?: number; f?: number; cabeza?: boolean; camina?: boolean; echado?: boolean; gordo?: number; mira?: 1 | -1; rot?: number; color?: string; ojo?: "normal" | "susto"; aletea?: number; estira?: number; tapon?: number;
}> = ({ x, y, k = 1, f = 0, cabeza = false, camina, echado, gordo = 0, mira = 1, rot = 0, color = "#f6efdf", ojo = "normal", aletea = 0, estira = 0, tapon = 0 }) => {
  const paso = camina ? Math.sin(f / 3.2) : 0;
  const bote = camina ? -Math.abs(Math.cos(f / 3.2)) * 10 : 0;
  const respira = 1 + 0.018 * Math.sin(f / 11);
  const baja = echado ? 74 : 0;
  const cuello = 1 + 0.35 * estira;
  const pata = (px: number, ang: number, fondo?: boolean) => (
    <g transform={`translate(${px}, -92) rotate(${ang})`} stroke={fondo ? "#c98420" : "#eda12e"} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M 0 0 L 4 84" /><path d="M 4 84 L 42 90 M 4 84 L 30 72 M 4 84 L -22 90" strokeWidth={10} />
    </g>
  );
  const borde = { stroke: TINTA, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k * mira}, ${k})`}>
      <ellipse cx={0} cy={4} rx={120} ry={14} fill="#000" opacity={0.25} />
      {!echado && pata(-26, -paso * 28, true)}
      {!echado && pata(22, paso * 28)}
      <g transform={`translate(0, ${bote + baja})`}>
        {/* cola */}
        <g {...borde}>
          <path d="M -90 -190 Q -190 -230 -196 -330 Q -120 -320 -70 -220 Z" fill="#4a4550" />
          <path d="M -96 -170 Q -220 -190 -248 -272 Q -150 -276 -76 -200 Z" fill="#5d5764" />
          <path d="M -100 -150 Q -210 -140 -252 -202 Q -160 -222 -80 -176 Z" fill={color} />
        </g>
        <g transform={`translate(0, -150) scale(${(1 + 0.2 * gordo) * respira}, ${1 + 0.24 * gordo}) translate(0, 150)`}>
          <path d="M -120 -180 Q -60 -196 10 -214 Q 60 -262 108 -236 Q 148 -160 104 -104 Q 50 -56 -30 -66 Q -112 -84 -120 -180 Z" fill={color} {...borde} />
          {[[60, -120], [92, -146], [40, -92], [84, -108], [6, -84], [100, -182], [66, -160]].map(([a, b], i) => <path key={i} d={`M ${a - 13} ${b - 6} Q ${a} ${b + 14} ${a + 13} ${b - 6}`} stroke="#a89a86" strokeWidth={5} fill="none" strokeLinecap="round" />)}
        </g>
        {/* cuello */}
        <g transform={`translate(76, -214) scale(1, ${cuello}) translate(-76, 214)`}>
          <path d="M 34 -196 Q 56 -250 72 -296 L 122 -290 Q 128 -236 134 -186 Q 84 -160 34 -196 Z" fill={color} {...borde} />
          <path d="M 64 -200 Q 74 -240 84 -272 M 90 -192 Q 96 -236 102 -268 M 114 -196 Q 114 -232 116 -262" stroke="#4a4550" strokeWidth={6} fill="none" strokeLinecap="round" />
          {!cabeza && (
            <g>
              <ellipse cx={97} cy={-294} rx={27} ry={12} fill="#e79a8e" stroke={TINTA} strokeWidth={5} transform="rotate(7, 97, -294)" />
              <ellipse cx={99} cy={-294} rx={9} ry={4.5} fill="#7a3630" />
              {tapon > 0 && <path d="M 74 -294 Q 82 -312 98 -308 Q 116 -312 122 -290 Q 98 -278 74 -294 Z" fill="#a03a2c" stroke={TINTA} strokeWidth={3} opacity={tapon} />}
            </g>
          )}
        </g>
        {cabeza && (
          <g transform="translate(100, -318)">
            <path d="M -34 -26 Q -46 -70 -20 -62 Q -14 -92 8 -68 Q 28 -88 34 -50 Q 46 -40 26 -22 Z" fill="#d7263d" {...borde} />
            <circle r={42} fill={color} {...borde} />
            <path d="M 32 -14 L 82 6 L 32 20 Z" fill="#eda12e" {...borde} />
            <path d="M 18 28 Q 14 72 34 72 Q 50 60 38 24 Z" fill="#d7263d" {...borde} />
            <circle cx={12} cy={-8} r={ojo === "susto" ? 15 : 10} fill="#fff" stroke={TINTA} strokeWidth={4} /><circle cx={15} cy={-8} r={5} fill="#111" />
          </g>
        )}
        {/* ala */}
        <g transform={`rotate(${-aletea * (40 + 26 * Math.sin(f / 1.8))}, 30, -180)`}>
          <path d="M 44 -186 Q -20 -206 -96 -150 Q -70 -100 -20 -104 Q 40 -112 44 -186 Z" fill={color} {...borde} />
          <path d="M -70 -146 Q -50 -118 -22 -118 M -40 -160 Q -14 -132 10 -132" stroke="#4a4550" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/** Cabeza de pollo en corte, gigante, mirando a la derecha. corte 0..1 pasa el hacha y separa la parte de adelante. */
export const CabezaPollo: React.FC<{ x: number; y: number; k?: number; corte?: number; brillo?: number; f?: number }> = ({ x, y, k = 1, corte = 0, brillo = 0, f = 0 }) => {
  const id = uid();
  const todo = (
    <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
      <path d="M -120 -150 Q -170 -290 -80 -262 Q -56 -350 20 -276 Q 90 -340 104 -230 Q 150 -190 90 -120 Z" fill="#d7263d" />
      <path d="M 74 86 Q 60 250 120 252 Q 176 220 128 70 Z" fill="#d7263d" />
      <path d="M 130 -60 L 300 14 L 130 78 Z" fill="#eda12e" /><path d="M 134 18 L 290 14" strokeWidth={6} />
      <path d="M -160 420 Q -210 180 -176 -20 Q -150 -176 0 -176 Q 160 -170 166 -10 Q 164 130 74 150 Q 40 280 70 420 Z" fill="#f6efdf" />
      <circle cx={72} cy={-34} r={46} fill="#fff" /><circle cx={84} cy={-34} r={20} fill="#111" />
    </g>
  );
  const lado = (izq: boolean) => (izq ? "M -700 -700 L 60 -700 L -20 160 L -10 700 L -700 700 Z" : "M 60 -700 L -20 160 L -10 700 L 700 700 L 700 -700 Z");
  const g = Math.max(0, Math.min(1, (corte - 0.4) / 0.6));
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <defs>
        <clipPath id={`i${id}`}><path d={lado(true)} /></clipPath>
        <clipPath id={`d${id}`}><path d={lado(false)} /></clipPath>
      </defs>
      <g clipPath={`url(#i${id})`}>{todo}</g>
      <g transform={`translate(${g * 190}, ${g * g * 60}) rotate(${g * 14})`} opacity={1 - 0.65 * g} clipPath={`url(#d${id})`}>{todo}</g>
      {brillo > 0 && <circle cx={-92} cy={0} r={190} fill="url(#brilloMagenta)" opacity={brillo * (0.7 + 0.2 * Math.sin(f / 7))} />}
      <g stroke="#7a2348" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <path d="M -140 40 Q -150 160 -110 400 L -76 400 Q -100 200 -92 60 Z" fill="#f3a9bd" />
        <ellipse cx={-76} cy={-50} rx={76} ry={52} fill="#ff8fb0" transform="rotate(-42, -76, -50)" />
        <path d="M -118 -20 Q -80 -40 -50 -96 M -90 6 Q -60 -20 -34 -62" fill="none" strokeWidth={6} />
        <circle cx={-136} cy={40} r={38} fill="#ff6f9c" /><path d="M -164 34 L -108 34 M -160 52 L -112 52" strokeWidth={5} />
      </g>
      {corte > 0 && corte < 1 && <path d="M 82 -420 L -26 200" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeDasharray={640} strokeDashoffset={640 * (1 - Math.min(1, corte / 0.4))} opacity={1 - g} />}
    </g>
  );
};

/** Cabeza humana de perfil con el cerebro arriba. */
export const CabezaHumana: React.FC<{ x: number; y: number; k?: number; f?: number }> = ({ x, y, k = 1, f = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -130 420 L -130 210 Q -220 90 -200 -60 Q -170 -240 20 -240 Q 190 -230 200 -70 L 196 -30 L 246 60 L 200 80 L 204 130 L 188 146 L 194 176 Q 180 230 90 222 L 80 420 Z" fill={PIEL} />
    <circle cx={0} cy={-90} r={210} fill="url(#brilloMagenta)" stroke="none" opacity={0.55 + 0.2 * Math.sin(f / 7)} />
    <g stroke="#7a2348" strokeWidth={7}>
      <path d="M -60 20 Q -50 130 -46 200 L -10 200 Q -14 100 0 10 Z" fill="#f3a9bd" />
      <path d="M -160 -60 Q -160 -200 0 -206 Q 150 -204 160 -90 Q 160 -20 70 -16 Q -20 -10 -60 10 Q -150 10 -160 -60 Z" fill="#ff8fb0" />
      <path d="M -120 -90 Q -80 -150 -50 -90 Q -30 -40 10 -90 Q 30 -170 70 -120 Q 100 -80 130 -110 M -90 -30 Q -50 -60 -20 -30 M -60 -170 Q -20 -130 10 -170" fill="none" strokeWidth={6} />
      <circle cx={-96} cy={24} r={38} fill="#ff6f9c" />
    </g>
    <circle cx={150} cy={10} r={13} fill="#111" stroke="none" /><path d="M 122 -20 Q 150 -36 178 -22 M 150 150 Q 176 158 192 148" fill="none" />
  </g>
);

// ---------------------------------------------------------------- objetos
/** Hacha con el filo hacia la izquierda; el pivote (0, 0) es la punta del mango. */
export const Hacha: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d="M -13 0 Q -20 -150 -11 -340 L 13 -340 Q 10 -150 15 0 Z" fill="#a8703c" />
    <path d="M 28 -330 L 28 -266 L -30 -262 Q -70 -240 -112 -216 Q -134 -290 -112 -376 Q -70 -350 -30 -334 Z" fill="#aab4bd" />
    <path d="M -112 -376 Q -134 -290 -112 -216 Q -98 -226 -92 -230 Q -108 -290 -92 -364 Z" fill="#eef3f6" />
  </g>
);

/** Jeringa de vidrio antigua, horizontal, con la punta a la izquierda. */
export const Jeringa: React.FC<{ x: number; y: number; k?: number; rot?: number; f?: number }> = ({ x, y, k = 1, rot = 0, f = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d="M -250 -5 L -150 -9 L -150 9 L -250 5 Z" fill="#cfd8de" />
    <rect x={-160} y={-22} width={30} height={44} rx={6} fill="#b89a4a" />
    <rect x={120} y={-9} width={130} height={18} fill="#b89a4a" /><circle cx={272} cy={0} r={28} fill="none" stroke="#b89a4a" strokeWidth={13} />
    <rect x={-132} y={-42} width={260} height={84} rx={12} fill="#d9f0f7" opacity={0.95} />
    <rect x={40} y={-36} width={26} height={72} fill="#5a5f66" />
    <path d="M -90 -40 l 0 26 M -56 -40 l 0 18 M -22 -40 l 0 26 M 12 -40 l 0 18" strokeWidth={5} />
    <rect x={112} y={-60} width={24} height={120} rx={8} fill="#b89a4a" />
    <path d="M -110 -26 L 90 -26" stroke="#fff" strokeWidth={9} opacity={0.5 + 0.4 * Math.sin(f / 9)} strokeLinecap="round" />
  </g>
);

/** Gotero que cuelga con la punta hacia abajo en (x, y) y va soltando gotas hasta `caida` px. */
export const Gotero: React.FC<{ x: number; y: number; k?: number; f: number; caida?: number }> = ({ x, y, k = 1, f, caida = 90 }) => {
  const q = (f % 13) / 13;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={5} strokeLinejoin="round">
      <path d="M -7 0 L -18 -60 L -18 -180 L 18 -180 L 18 -60 L 7 0 Z" fill="#e4f4f9" />
      <path d="M -6 -8 L -15 -60 L -15 -130 L 15 -130 L 15 -60 L 6 -8 Z" fill="#fffdf5" stroke="none" />
      <path d="M -24 -180 L 24 -180 Q 40 -240 22 -280 Q 0 -300 -22 -280 Q -40 -240 -24 -180 Z" fill="#c8452f" />
      <path d={`M 0 ${6 + (q * caida) / k} q -12 20 0 26 q 12 -6 0 -26 Z`} fill="#fff" strokeWidth={3} opacity={q > 0.92 ? 0 : 1} />
    </g>
  );
};

/** Caja de manzanas. abre 0..1 levanta la tapa; lo que va adentro se dibuja como hijo, entre el fondo y el frente. */
export const Cajon: React.FC<{ x: number; y: number; k?: number; abre?: number; children?: React.ReactNode }> = ({ x, y, k = 1, abre = 1, children }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <ellipse cy={6} rx={250} ry={18} fill="#000" stroke="none" opacity={0.3} />
    <path d="M -210 -200 L 210 -200 L 210 -40 L -210 -40 Z" fill="#5a3a20" />
    <g stroke="none" strokeWidth={0}>{children}</g>
    {[0, 1, 2].map((i) => <rect key={i} x={-226} y={-196 + i * 66} width={452} height={60} rx={4} fill={i % 2 ? "#c08a4e" : "#cd9a5c"} />)}
    <rect x={-232} y={-206} width={34} height={206} fill="#a8733c" /><rect x={198} y={-206} width={34} height={206} fill="#a8733c" />
    <g transform="translate(0, -98)">
      <rect x={-130} y={-44} width={260} height={88} rx={8} fill="#f3ead2" strokeWidth={4} />
      <text textAnchor="middle" y={20} fontFamily="'Reel Anton'" fontSize={52} letterSpacing={2} fill="#a02a24" stroke="none">MANZANAS</text>
    </g>
    <g transform={`translate(226, -206) rotate(${abre * 108})`}><rect x={-456} y={-26} width={460} height={26} rx={5} fill="#b87f45" /></g>
  </g>
);

export const Tronco: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d="M -110 -130 L -124 0 Q 0 34 124 0 L 110 -130 Z" fill="#7a5233" />
    <path d="M -70 -90 L -76 -10 M -20 -84 L -20 10 M 40 -86 L 44 4 M 84 -94 L 92 -14" strokeWidth={5} opacity={0.5} fill="none" />
    <ellipse cy={-130} rx={110} ry={30} fill="#d9ac74" /><ellipse cy={-130} rx={70} ry={18} fill="none" strokeWidth={4} opacity={0.6} /><ellipse cy={-130} rx={32} ry={8} fill="none" strokeWidth={4} opacity={0.6} />
  </g>
);

/** Pluma que cae en zigzag. */
export const Pluma: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M 0 60 Q -46 0 0 -74 Q 46 0 0 60 Z" fill="#f6efdf" stroke={TINTA} strokeWidth={4} /><path d="M 0 90 L 0 -50 M 0 20 L -20 0 M 0 -4 L 18 -24" stroke="#8a7d6a" strokeWidth={4} fill="none" />
  </g>
);

export const Botella: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d="M -50 0 L -50 -170 Q -50 -210 -20 -226 L -20 -262 L 20 -262 L 20 -226 Q 50 -210 50 -170 L 50 0 Z" fill="#bfe6f5" />
    <rect x={-24} y={-286} width={48} height={28} rx={5} fill="#2f7fc1" /><rect x={-50} y={-150} width={100} height={76} fill="#2f7fc1" />
    <text textAnchor="middle" y={-98} fontFamily="'Reel Anton'" fontSize={36} fill="#fff" stroke="none">AGUA</text>
  </g>
);

export const Gato: React.FC<{ x: number; y: number; k?: number; f?: number }> = ({ x, y, k = 1, f = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M 70 -20 Q 150 -20 140 -100 Q ${130 + Math.sin(f / 9) * 16} -150 160 -170`} stroke={TINTA} strokeWidth={36} fill="none" /><path d={`M 70 -20 Q 150 -20 140 -100 Q ${130 + Math.sin(f / 9) * 16} -150 160 -170`} stroke="#e09040" strokeWidth={24} fill="none" />
    <path d="M -80 0 Q -100 -170 0 -190 Q 100 -170 84 0 Z" fill="#e09040" /><path d="M -30 0 L -30 -60 M 30 0 L 30 -60" fill="none" />
    <path d="M -76 -200 L -72 -300 L -28 -262 L 28 -262 L 72 -300 L 76 -200 Q 60 -146 0 -146 Q -60 -146 -76 -200 Z" fill="#e8a052" />
    <circle cx={-28} cy={-214} r={7} fill="#111" stroke="none" /><circle cx={28} cy={-214} r={7} fill="#111" stroke="none" />
    <path d="M -8 -192 L 8 -192 L 0 -184 Z" fill="#d06a6a" strokeWidth={3} /><path d="M -14 -174 Q 0 -166 0 -184 Q 0 -166 14 -174 M -50 -190 L -100 -198 M -50 -180 L -98 -176 M 50 -190 L 100 -198 M 50 -180 L 98 -176" fill="none" strokeWidth={4} />
  </g>
);

/** Balanza de platos; inc en grados (positivo baja la derecha). */
export const Balanza: React.FC<{ y: number; inc: number; izq: React.ReactNode; der: React.ReactNode }> = ({ y, inc, izq, der }) => (
  <g>
    <path d={`M 540 ${y} L 500 ${y + 560} L 580 ${y + 560} Z`} fill="#8a7a50" stroke={TINTA} strokeWidth={6} />
    <g transform={`rotate(${inc}, 540, ${y})`}><rect x={210} y={y - 12} width={660} height={24} rx={10} fill={ORO} stroke={TINTA} strokeWidth={5} /></g>
    {[-1, 1].map((l) => {
      const a = (inc * Math.PI) / 180;
      return (
        <g key={l} transform={`translate(${540 + l * Math.cos(a) * 310}, ${y + l * Math.sin(a) * 310})`}>
          <path d="M 0 0 L -170 400 M 0 0 L 170 400" stroke="#d8d0b0" strokeWidth={5} />
          <path d="M -190 400 L 190 400 Q 130 450 0 450 Q -130 450 -190 400 Z" fill="#b89a4a" stroke={TINTA} strokeWidth={6} />
          <g transform="translate(0, 398)">{l < 0 ? izq : der}</g>
        </g>
      );
    })}
    <circle cx={540} cy={y} r={24} fill="#6a5a30" stroke={TINTA} strokeWidth={5} />
  </g>
);

export const Moneda: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k * Math.max(0.12, Math.abs(Math.cos(f / 9)))}, ${k})`}>
    <circle r={70} fill="#d9dee2" stroke={TINTA} strokeWidth={7} /><circle r={54} fill="none" stroke="#9aa4ab" strokeWidth={5} /><text textAnchor="middle" y={24} fontFamily="'Reel Anton'" fontSize={62} fill="#3a4046">25¢</text>
  </g>
);

/** Tapa de revista inventada, con Mike en la foto. */
export const Revista: React.FC<{ x: number; y: number; k?: number; rot?: number; titulo: string; color: string; bajada: string }> = ({ x, y, k = 1, rot = 0, titulo, color, bajada }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-190} y={-260} width={380} height={520} fill="#000" opacity={0.35} transform="translate(12, 16)" />
    <rect x={-190} y={-260} width={380} height={520} fill="#e9e5da" stroke={TINTA} strokeWidth={5} />
    <rect x={-170} y={-160} width={340} height={330} fill="#8f8b84" />
    <Pollo x={-6} y={150} k={0.88} color="#efece6" />
    <rect x={-190} y={-260} width={380} height={92} fill={color} /><text textAnchor="middle" y={-190} fontFamily="'Reel Anton'" fontSize={70} letterSpacing={4} fill="#fff">{titulo}</text>
    <text textAnchor="middle" y={226} fontFamily="'Reel Anton'" fontSize={42} fill="#111">{bajada}</text>
  </g>
);

export const Foto: React.FC<{ x: number; y: number; k?: number; rot?: number; pie: string; children: React.ReactNode }> = ({ x, y, k = 1, rot = 0, pie, children }) => {
  const id = uid();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
      <defs><clipPath id={`f${id}`}><rect x={-200} y={-230} width={400} height={380} /></clipPath></defs>
      <rect x={-220} y={-250} width={440} height={510} fill="#000" opacity={0.35} transform="translate(12, 16)" />
      <rect x={-220} y={-250} width={440} height={510} fill="#f4f0e6" stroke="#c9c2b0" strokeWidth={4} />
      <rect x={-200} y={-230} width={400} height={380} fill="#a39d92" />
      <g clipPath={`url(#f${id})`}><rect x={-200} y={90} width={400} height={80} fill="#77726a" />{children}</g>
      <text textAnchor="middle" y={218} fontFamily="'Reel Caveat'" fontSize={58} fill="#2a2a3a">{pie}</text>
    </g>
  );
};

// ---------------------------------------------------------------- lugares
/** Granja de Colorado: mesetas, granero rojo y cerca. */
export const Granja: React.FC<{ y0?: number; hora?: "dia" | "alba" | "noche"; f?: number; granero?: boolean; sol?: number }> = ({ y0 = 1330, hora = "dia", f = 0, granero = true, sol = 1 }) => {
  const id = uid();
  const [a, b] = { dia: ["#58b0e0", "#d8f0f4"], alba: ["#f2894e", "#ffe6a8"], noche: ["#060a1c", "#1f2a50"] }[hora];
  const [m1, m2, pasto, rojo, blanco] = { dia: ["#c58a6a", "#a86a4e", "#7fae4e", "#b8352c", "#f7f2e6"], alba: ["#b06a5a", "#8a4e48", "#93a84a", "#b03a2c", "#fff0d8"], noche: ["#1e2342", "#171b34", "#1d3030", "#4a1f2a", "#7d86a8"] }[hora];
  return (
    <g>
      <defs><linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 420} fill={`url(#g${id})`} />
      {hora === "noche" ? (
        <g>
          {Array.from({ length: 80 }, (_, i) => <circle key={i} cx={-200 + random(`ex${i}`) * 1480} cy={250 + random(`ey${i}`) * (y0 - 420)} r={1 + random(`er${i}`) * 2.6} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f / 12 + i)} />)}
          <circle cx={830} cy={880} r={150} fill="url(#farol)" opacity={0.5} /><circle cx={830} cy={880} r={66} fill="#f4efd8" /><circle cx={806} cy={866} r={12} fill="#d8d0b0" /><circle cx={850} cy={900} r={9} fill="#d8d0b0" />
        </g>
      ) : (
        <g transform={`translate(${hora === "alba" ? 540 : 240}, ${hora === "alba" ? lerp(y0 + 60, y0 - 190, sol) : 830})`}>
          <circle r={300} fill="url(#faro)" /><circle r={hora === "alba" ? 120 : 66} fill="#fff0a8" />
          {hora === "alba" && Array.from({ length: 14 }, (_, i) => <rect key={i} x={-7} y={-215} width={14} height={62} rx={7} fill="#fff0a8" transform={`rotate(${(i * 360) / 14 + f * 0.4})`} />)}
        </g>
      )}
      <path d={`M -600 ${y0} L -600 ${y0 - 150} L -60 ${y0 - 150} L 0 ${y0 - 210} L 300 ${y0 - 205} L 350 ${y0 - 120} L 620 ${y0 - 100} L 700 ${y0 - 190} L 1000 ${y0 - 180} L 1060 ${y0 - 80} L 1700 ${y0 - 90} L 1700 ${y0} Z`} fill={m1} />
      <path d={`M -600 ${y0} L -600 ${y0 - 70} L 160 ${y0 - 46} L 220 ${y0 - 116} L 460 ${y0 - 112} L 520 ${y0 - 40} L 1700 ${y0 - 60} L 1700 ${y0} Z`} fill={m2} />
      <rect x={-600} y={y0 - 4} width={2280} height={2400 - y0} fill={pasto} />
      {granero && (
        <g transform={`translate(850, ${y0 + 20})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
          <path d="M -170 0 L -170 -190 L -120 -280 L 0 -340 L 120 -280 L 170 -190 L 170 0 Z" fill={rojo} />
          <path d="M -190 -184 L -130 -288 L 0 -354 L 130 -288 L 190 -184" fill="none" stroke={blanco} strokeWidth={16} />
          <rect x={-72} y={-150} width={144} height={150} fill={blanco} /><path d="M -66 -144 L 66 -6 M 66 -144 L -66 -6" stroke={rojo} strokeWidth={13} /><rect x={-34} y={-262} width={68} height={62} fill={hora === "noche" ? "#ffd98a" : "#4a2018"} />
        </g>
      )}
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-240 + i * 130} y={y0 - 30} width={18} height={92} rx={4} fill={blanco} />)}
      {[0, 36].map((d) => <rect key={d} x={-600} y={y0 - 12 + d} width={2280} height={13} fill={blanco} />)}
      {Array.from({ length: 40 }, (_, i) => {
        const px = -300 + random(`px${i}`) * 1700, py = y0 + 80 + random(`py${i}`) * 560;
        return <path key={i} d={`M ${px} ${py} l -7 -20 M ${px} ${py} l 2 -26 M ${px} ${py} l 10 -18`} stroke="#000" strokeWidth={5} opacity={0.16} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Carpa de feria con cartel de Mike. apagada: de noche y sin gente. */
export const Carpa: React.FC<{ y0?: number; f?: number; apagada?: boolean; children?: React.ReactNode }> = ({ y0 = 1380, f = 0, apagada, children }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={apagada ? "#0b0f22" : "#5a2a68"} />
    {!apagada && <circle cx={540} cy={1050} r={760} fill="url(#lampara)" opacity={0.5} />}
    <rect x={-600} y={y0} width={2280} height={1200} fill={apagada ? "#141828" : "#a8763e"} />
    <g opacity={apagada ? 0.45 : 1}>
      {Array.from({ length: 10 }, (_, i) => {
        const w = 104, l = 20 + i * w;
        return <path key={i} d={`M 540 720 L ${l + 60 * (i / 9)} 950 L ${l} ${y0} L ${l + w} ${y0} L ${l + w - 60 * (1 - (i + 1) / 10)} 950 Z`} fill={i % 2 ? "#f7ecd4" : "#d2333a"} />;
      })}
      <path d="M 20 960 Q 72 1010 124 960 Q 176 1010 228 960 Q 280 1010 332 960 Q 384 1010 436 960 Q 488 1010 540 960 Q 592 1010 644 960 Q 696 1010 748 960 Q 800 1010 852 960 Q 904 1010 956 960 Q 1008 1010 1060 960 L 1060 930 L 20 930 Z" fill={ORO} stroke={TINTA} strokeWidth={5} />
      <path d={`M 540 1060 L 400 ${y0} L 680 ${y0} Z`} fill="#2a1220" />
      <path d="M 540 720 L 540 650" stroke={TINTA} strokeWidth={8} /><path d={`M 540 652 Q 590 ${660 + Math.sin(f / 6) * 8} 630 674 L 540 696 Z`} fill={MAGENTA} />
      {!apagada && Array.from({ length: 17 }, (_, i) => <circle key={i} cx={36 + i * 63} cy={924} r={9} fill={(i + Math.floor(f / 8)) % 2 ? "#fff6c0" : "#e89a30"} />)}
    </g>
    {children}
  </g>
);

export const Cartel: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-190} y={-250} width={380} height={500} rx={10} fill="#f7e6b8" stroke={TINTA} strokeWidth={8} /><rect x={-172} y={-232} width={344} height={464} rx={6} fill="none" stroke="#b8352c" strokeWidth={6} />
    <text textAnchor="middle" y={-142} fontFamily="'Reel Anton'" fontSize={98} letterSpacing={6} fill="#b8352c">MIKE</text>
    <Pollo x={-4} y={112} k={0.66} />
    <text textAnchor="middle" y={168} fontFamily="'Reel Anton'" fontSize={40} fill="#2a1d16">EL POLLO</text><text textAnchor="middle" y={214} fontFamily="'Reel Anton'" fontSize={40} fill="#2a1d16">SIN CABEZA</text>
  </g>
);

/** Motel de ruta de noche. */
export const Motel: React.FC<{ y0?: number; f: number }> = ({ y0 = 1400, f }) => {
  const on = f % 46 < 40 || f % 5 < 2;
  return (
    <g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#0c1030" /><rect x={-600} y={1000} width={2280} height={500} fill="#4a2a58" opacity={0.35} />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-200 + random(`mx${i}`) * 1480} cy={350 + random(`my${i}`) * 720} r={1 + random(`mr${i}`) * 2.4} fill="#fff" opacity={0.6} />)}
      <rect x={-600} y={y0} width={2280} height={1200} fill="#241c2c" /><rect x={-600} y={y0 + 40} width={2280} height={130} fill="#15121c" />
      <path d={`M -600 ${y0 + 105} L 1700 ${y0 + 105}`} stroke="#e8c860" strokeWidth={7} strokeDasharray="60 50" />
      <g stroke={TINTA} strokeWidth={6}>
        <rect x={300} y={y0 - 210} width={900} height={210} fill="#b8836a" /><path d={`M 270 ${y0 - 206} L 300 ${y0 - 262} L 1240 ${y0 - 262} L 1240 ${y0 - 206} Z`} fill="#6a3040" />
        {[350, 640, 930].map((px, i) => <g key={px}><rect x={px} y={y0 - 160} width={76} height={160} fill="#3f5a7a" /><rect x={px + 100} y={y0 - 150} width={116} height={86} fill={i === 1 ? "#ffd98a" : "#2a2a48"} /></g>)}
      </g>
      <g transform={`translate(160, ${y0})`}>
        <rect x={-12} y={-420} width={24} height={420} fill="#5a5060" />
        {on && <circle cy={-450} r={260} fill="url(#brilloMagenta)" opacity={0.55} />}
        <rect x={-130} y={-540} width={260} height={170} rx={20} fill="#1a1030" stroke={on ? "#ff6aa0" : "#5a3a50"} strokeWidth={9} />
        <text textAnchor="middle" y={-456} fontFamily="'Reel Anton'" fontSize={78} letterSpacing={5} fill={on ? "#ffd0e4" : "#5a3a50"}>MOTEL</text><text textAnchor="middle" y={-398} fontFamily="'Reel Anton'" fontSize={38} letterSpacing={3} fill="#7de3ff">ARIZONA</text>
      </g>
    </g>
  );
};

/** Habitación de motel a oscuras, con cama y ventana. */
export const Habitacion: React.FC<{ y0?: number; luz?: number }> = ({ y0 = 1440, luz = 0 }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#2a2a4c" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-600 + i * 145} y={-400} width={62} height={2200} fill="#fff" opacity={0.03} />)}
    <rect x={-600} y={y0} width={2280} height={1200} fill="#3e2a2c" />
    <g stroke="#6a5a4a" strokeWidth={14}><rect x={90} y={830} width={270} height={260} fill="#0c1030" /><path d="M 225 830 L 225 1090 M 90 960 L 360 960" strokeWidth={9} /></g><circle cx={290} cy={890} r={28} fill="#f4efd8" />
    <g stroke={TINTA} strokeWidth={6}>
      <rect x={950} y={1130} width={40} height={320} fill="#6a4028" /><rect x={500} y={1330} width={470} height={96} rx={16} fill="#efe6da" /><rect x={500} y={1370} width={330} height={74} rx={14} fill="#8a3a4a" />
      <rect x={830} y={1276} width={124} height={66} rx={24} fill="#fff" />
    </g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#070a1c" opacity={0.42 * (1 - luz)} />
    {luz > 0 && <circle cx={620} cy={1050} r={720} fill="url(#farol)" opacity={0.35 * luz} />}
  </g>
);

export const Valija: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d="M -150 -100 L -180 -260 L 130 -260 L 150 -100 Z" fill="#6a4428" /><path d="M -130 -118 L -154 -242 L 112 -242 L 130 -118 Z" fill="#d8c09a" />
    <rect x={-150} y={-104} width={300} height={104} rx={12} fill="#8a5a34" /><path d="M -100 -104 l 0 104 M 100 -104 l 0 104" /><rect x={-34} y={-84} width={68} height={22} rx={8} fill={ORO} />
    <path d="M -110 -104 Q -90 -160 -40 -128 Q 0 -170 50 -124 Q 90 -140 110 -104 Z" fill="#7a9ac0" />
  </g>
);

export const Camioneta: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 2.5) * 3}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <ellipse cy={6} rx={330} ry={18} fill="#000" stroke="none" opacity={0.3} />
    <g strokeWidth={6}><Pollo x={-130} y={-164} k={0.95} f={f} aletea={0.35} /></g>
    <path d="M -300 -50 L -300 -170 L 40 -170 L 40 -50 Z" fill="#b8733a" /><path d="M 40 -50 L 40 -290 Q 46 -306 70 -306 L 150 -306 Q 176 -300 200 -190 Q 300 -186 310 -150 L 314 -50 Z" fill="#2f7f8a" />
    <path d="M 66 -280 L 146 -280 Q 160 -270 176 -194 L 66 -194 Z" fill="#d6eef4" />
    <circle cx={304} cy={-128} r={18} fill="#fff3b8" /><rect x={300} y={-74} width={34} height={22} fill="#cfd4d8" />
    <rect x={-290} y={-152} width={320} height={86} fill="#f7e6b8" strokeWidth={4} /><text x={-130} y={-90} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={56} letterSpacing={2} fill="#b8352c" stroke="none">MIKE EN GIRA</text>
    {[-190, 200].map((cx) => <g key={cx} transform={`translate(${cx}, -46) rotate(${f * 13})`}><circle r={52} fill="#1a1a1a" /><circle r={24} fill="#e6dcc4" /><path d="M -22 0 L 22 0 M 0 -22 L 0 22" strokeWidth={5} /></g>)}
  </g>
);

export const Banderines: React.FC<{ y: number; f?: number }> = ({ y, f = 0 }) => (
  <g>
    <path d={`M -40 ${y} Q 540 ${y + 130} 1120 ${y}`} stroke="#fff" strokeWidth={5} fill="none" />
    {Array.from({ length: 13 }, (_, i) => {
      const u = (i + 0.5) / 13, px = -40 + u * 1160, py = y + 4 * 65 * u * (1 - u);
      return <path key={i} d="M -32 0 L 32 0 L 0 66 Z" transform={`translate(${px}, ${py}) rotate(${Math.sin(f / 8 + i) * 8})`} fill={[MAGENTA, ORO, "#2fa8c8", "#6fbf4a"][i % 4]} />;
    })}
  </g>
);

// ---------------------------------------------------------------- personas
export type Gesto = "nada" | "levanta" | "señala" | "hacha" | "cabeza" | "sostiene" | "corre" | "saluda";
/** Persona de frente, pies en (x, y), unos 560*k de alto. */
export const Persona: React.FC<{
  x: number; y: number; k?: number; gesto?: Gesto; mira?: number; boca?: "sonrisa" | "seria" | "o" | "enojada" | "triste"; cejas?: "normal" | "feliz" | "enojo" | "pena"; f?: number;
  ropa?: "jardinero" | "traje" | "pijama" | "remera" | "vestido"; color?: string; pelo?: string; sombrero?: "paja" | "bombin" | "pollo"; bigote?: boolean; cerrados?: boolean; espejo?: boolean; children?: React.ReactNode;
}> = ({ x, y, k = 1, gesto = "nada", mira = 0, boca = "seria", cejas = "normal", f = 0, ropa = "remera", color = "#4a7ab0", pelo = "#5a3a22", sombrero, bigote, cerrados, espejo, children }) => {
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = {
    nada: [-84, -340, -80, -250, 84, -340, 80, -250], levanta: [-120, -500, -90, -610, 120, -500, 90, -610], señala: [-84, -340, -80, -250, 130, -420, 210, -450], hacha: [-84, -340, -80, -250, 130, -440, 120, -540],
    cabeza: [-130, -430, -56, -510, 130, -430, 56, -510], sostiene: [-100, -330, -34, -310, 100, -330, 34, -310], corre: [-110, -350, -50, -390, 110, -350, 100, -270], saluda: [-84, -340, -80, -250, 120, -470, 130, -570],
  }[gesto];
  const pant = { jardinero: "#3f5f94", traje: color, pijama: color, remera: "#3a4458", vestido: "#c89a70" }[ropa];
  const torso = ropa === "jardinero" ? color : color;
  const pierna = gesto === "corre" ? Math.sin(f / 2.6) * 26 : 0;
  const o = mira * 5;
  const L = { stroke: TINTA, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const brazo = (d: string) => <g fill="none" strokeLinecap="round"><path d={d} stroke={TINTA} strokeWidth={40} /><path d={d} stroke={torso} strokeWidth={31} /></g>;
  return (
    <g transform={`translate(${x}, ${y - Math.abs(pierna) * 0.5}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cy={4} rx={86} ry={14} fill="#000" opacity={0.28} />
      {[-1, 1].map((l) => (
        <g key={l} transform={`rotate(${l * pierna}, ${l * 24}, -240)`} {...L}><rect x={l * 25 - 21} y={-250} width={42} height={222} fill={pant} /><path d={`M ${l * 25 - 24} 0 L ${l * 25 - 24} -30 L ${l * 25 + 24} -30 L ${l * 25 + 24} 0 Z`} fill="#3a2a20" /></g>
      ))}
      <path d={ropa === "vestido" ? "M -54 -440 Q -64 -330 -110 -130 L 110 -130 Q 64 -330 54 -440 Z" : "M -58 -440 Q -76 -340 -62 -226 L 62 -226 Q 76 -340 58 -440 Z"} fill={torso} {...L} />
      {ropa === "jardinero" && <g {...L}><path d="M -40 -360 L 40 -360 L 62 -280 L 62 -226 L -62 -226 L -62 -280 Z" fill={pant} /><path d="M -36 -358 L -44 -438 M 36 -358 L 44 -438" stroke={pant} strokeWidth={15} /><rect x={-20} y={-334} width={40} height={34} fill="#35507e" strokeWidth={4} /></g>}
      {ropa === "traje" && <g><path d="M -26 -440 L 0 -340 L 26 -440 Z" fill="#fff" /><path d="M -8 -430 L 8 -430 L 11 -360 L 0 -344 L -11 -360 Z" fill={MAGENTA} /></g>}
      {ropa === "pijama" && Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-44 + i * 22} -430 L ${-48 + i * 24} -232`} stroke="#fff" strokeWidth={5} opacity={0.6} />)}
      {brazo(`M -54 -420 Q ${ax} ${ay} ${ahx} ${ahy}`)}
      {brazo(`M 54 -420 Q ${bx} ${by} ${bhx} ${bhy}`)}
      <rect x={-16} y={-464} width={32} height={30} fill={PIEL} />
      <circle cx={-48} cy={-496} r={12} fill={PIEL} {...L} /><circle cx={48} cy={-496} r={12} fill={PIEL} {...L} />
      <ellipse cy={-502} rx={49} ry={55} fill={PIEL} {...L} />
      {ropa === "vestido" && <path d="M -48 -470 Q -76 -570 0 -574 Q 76 -570 48 -470 Q 56 -530 0 -536 Q -56 -530 -48 -470 Z" fill={pelo} {...L} />}
      {ropa !== "vestido" && <path d="M -50 -506 Q -58 -566 0 -568 Q 58 -566 50 -506 Q 38 -540 0 -538 Q -38 -540 -50 -506 Z" fill={pelo} {...L} />}
      {cerrados ? <path d="M -28 -502 q 9 8 18 0 M 10 -502 q 9 8 18 0" {...L} fill="none" /> : [-18, 18].map((cx) => <g key={cx}><circle cx={cx} cy={-502} r={boca === "o" ? 13 : 10} fill="#fff" /><circle cx={cx + o} cy={-502} r={6} fill="#1a1a1a" /></g>)}
      <path d={{ feliz: "M -30 -522 Q -18 -532 -6 -522 M 6 -522 Q 18 -532 30 -522", enojo: "M -32 -528 L -6 -518 M 6 -518 L 32 -528", pena: "M -32 -518 L -8 -528 M 8 -528 L 32 -518", normal: "M -30 -522 L -8 -523 M 8 -523 L 30 -522" }[cejas]} stroke="#3a2a1a" strokeWidth={6} fill="none" strokeLinecap="round" />
      {boca === "o" ? <ellipse cy={-466} rx={10} ry={13} fill="#5a1a1a" /> : <path d={{ sonrisa: "M -20 -472 Q 0 -450 20 -472", seria: "M -14 -466 L 14 -466", enojada: "M -18 -460 Q 0 -476 18 -460", triste: "M -16 -460 Q 0 -474 16 -460" }[boca]} stroke="#7a2a2a" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {bigote && <path d="M -26 -478 Q -12 -492 0 -482 Q 12 -492 26 -478 Q 10 -474 0 -478 Q -10 -474 -26 -478 Z" fill={pelo} />}
      {sombrero === "paja" && <g {...L}><path d="M -46 -536 Q -44 -596 0 -596 Q 44 -596 46 -536 Z" fill="#e2bd6a" /><path d="M -46 -546 L 46 -546" stroke="#8a4a2a" strokeWidth={13} /><ellipse cy={-534} rx={92} ry={15} fill="#efcf80" /></g>}
      {sombrero === "bombin" && <g {...L}><path d="M -46 -536 Q -52 -606 0 -608 Q 52 -606 46 -536 Z" fill="#2a2430" /><path d="M -68 -536 Q 0 -520 68 -536" strokeWidth={14} fill="none" stroke="#2a2430" /></g>}
      {sombrero === "pollo" && <g {...L}><path d="M -40 -548 Q -56 -610 -18 -600 Q -10 -636 10 -604 Q 44 -620 40 -548 Z" fill="#d7263d" /></g>}
      <circle cx={ahx} cy={ahy} r={18} fill={PIEL} {...L} />
      {gesto === "hacha" && <Hacha x={bhx + 4} y={bhy + 60} k={0.62} rot={-12} />}
      <circle cx={bhx} cy={bhy} r={18} fill={PIEL} {...L} />
      {children}
    </g>
  );
};

/** Globo de diálogo con texto, en coordenadas del lienzo. */
export const Globo: React.FC<{ x: number; y: number; p: number; texto: string[]; desdeX: number; desdeY: number; ancho?: number; tam?: number }> = ({ x, y, p, texto, desdeX, desdeY, ancho = 400, tam = 62 }) => {
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      <path d={`M ${x - 40} ${y + 100} L ${desdeX} ${desdeY} L ${x + 40} ${y + 100} Z`} fill="#fff" stroke="#111" strokeWidth={6} />
      <g transform={`translate(${x}, ${y}) scale(${0.6 + 0.4 * Math.min(1, p)})`}>
        <ellipse cx={0} cy={0} rx={ancho} ry={150} fill="#fff" stroke="#111" strokeWidth={6} />
        {texto.map((l, i) => (
          <text key={i} x={0} y={20 + i * tam * 1.1 - (texto.length - 1) * tam * 0.55} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={tam} fill="#111">{l}</text>
        ))}
      </g>
      <path d={`M ${x - 36} ${y + 96} L ${x + 36} ${y + 96}`} stroke="#fff" strokeWidth={10} />
    </g>
  );
};
