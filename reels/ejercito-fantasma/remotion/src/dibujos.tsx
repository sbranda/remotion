/** Dibujos SVG del reel del Ejército Fantasma (Francia y Alemania, 1944-1945). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";

const uid = () => useId().replace(/:/g, "");
export const OLIVA = "#55603a";
const OLIVA_OSC = "#3c4428";
const PIEL = "#e8c09a";

// ---------------------------------------------------------------- paisaje
export type Hora = "dia" | "tarde" | "noche";
const CIELOS: Record<Hora, [string, string]> = {
  dia: ["#8fbbe0", "#e8eee6"],
  tarde: ["#3d2b56", "#f0a15c"],
  noche: ["#04060d", "#18203a"],
};

/** Campo francés con lomas, setos y árboles; y0 es la línea del suelo. */
export const Campo: React.FC<{ y0?: number; hora?: Hora; barro?: boolean }> = ({ y0 = 1400, hora = "dia", barro }) => {
  const id = uid();
  const [a, b] = CIELOS[hora];
  const noche = hora === "noche";
  const verde = noche ? "#16201a" : hora === "tarde" ? "#5d6a34" : "#6f8a42";
  const verde2 = noche ? "#0f1712" : hora === "tarde" ? "#4a5629" : "#5a7535";
  return (
    <g>
      <defs>
        <linearGradient id={`cielo${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#cielo${id})`} />
      {noche && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-200 + random(`es${i}`) * 1480} cy={random(`et${i}`) * y0 * 0.7} r={1 + random(`eu${i}`) * 2.4} fill="#fff" opacity={0.3 + random(`ev${i}`) * 0.6} />)}
      {noche && <circle cx={820} cy={330} r={58} fill="#f4efd8" opacity={0.9} />}
      {hora === "tarde" && <circle cx={260} cy={y0 - 300} r={110} fill="#ffcf7a" opacity={0.85} />}
      {hora === "dia" &&
        [0, 1, 2].map((i) => (
          <g key={i} opacity={0.85} transform={`translate(${100 + i * 400}, ${280 + (i % 2) * 130})`}>
            <ellipse cx={0} cy={0} rx={120} ry={36} fill="#fff" />
            <ellipse cx={55} cy={-24} rx={74} ry={36} fill="#fff" />
          </g>
        ))}
      {/* lomas lejanas */}
      <path d={`M -600 ${y0 - 120} Q -200 ${y0 - 260} 200 ${y0 - 150} T 1000 ${y0 - 170} T 1700 ${y0 - 130} L 1700 ${y0 + 10} L -600 ${y0 + 10} Z`} fill={verde2} opacity={0.8} />
      {/* árboles en el horizonte */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = -380 + i * 120 + random(`ar${i}`) * 40;
        const r = 40 + random(`ar2${i}`) * 26;
        return (
          <g key={i}>
            <rect x={x - 6} y={y0 - 60} width={12} height={60} fill={noche ? "#0a0d0a" : "#4a3a26"} />
            <circle cx={x} cy={y0 - 70 - r * 0.6} r={r} fill={noche ? "#0b120d" : hora === "tarde" ? "#3e4a22" : "#40632c"} />
          </g>
        );
      })}
      <rect x={-600} y={y0} width={2280} height={1920 - y0 + 400} fill={barro ? (noche ? "#1b1712" : "#6b5a3e") : verde} />
      {!barro && Array.from({ length: 40 }, (_, i) => <rect key={i} x={-300 + random(`pa${i}`) * 1700} y={y0 + 20 + random(`pb${i}`) * (1920 - y0)} width={4} height={14} fill={verde2} />)}
    </g>
  );
};

// ---------------------------------------------------------------- vehículos
/** Tanque tipo Sherman de perfil. goma 0..1 muestra costuras y válvula; inflado 0..1 lo va levantando desde el suelo. */
export const Tanque: React.FC<{ x: number; y: number; k?: number; goma?: number; inflado?: number; f?: number; mira?: 1 | -1; color?: string; estrella?: boolean; oscuro?: number }> = ({
  x, y, k = 1, goma = 0, inflado = 1, f = 0, mira = 1, color = OLIVA, estrella = true, oscuro = 0,
}) => {
  const q = Math.max(0.04, inflado);
  const tambaleo = goma > 0 ? Math.sin(f / 9) * 1.5 * goma : 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k * mira}, ${k}) rotate(${tambaleo})`}>
      <ellipse cx={0} cy={6} rx={300} ry={22} fill="#000" opacity={0.3} />
      <g transform={`scale(${1 + (1 - q) * 0.15}, ${q})`}>
        {/* orugas */}
        <rect x={-280} y={-110} width={560} height={110} rx={55} fill="#2d3020" />
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-210 + i * 84} cy={-55} r={36} fill="#4a4f36" stroke="#1d1f14" strokeWidth={6} />)}
        {/* casco */}
        <path d="M -270 -110 L -240 -190 L 250 -190 L 290 -110 Z" fill={color} />
        <path d="M -160 -190 L -120 -260 L 150 -260 L 190 -190 Z" fill={color} />
        {/* torreta y cañón */}
        <path d="M -90 -260 Q -80 -340 20 -345 Q 110 -340 120 -260 Z" fill={color} />
        <rect x={100} y={-318} width={260} height={24} rx={8} fill={color} />
        <rect x={350} y={-322} width={22} height={32} rx={4} fill={OLIVA_OSC} />
        <circle cx={0} cy={-352} r={18} fill={OLIVA_OSC} />
        <path d="M -270 -110 L 290 -110" stroke="#000" strokeWidth={6} opacity={0.25} />
        {estrella && (
          <g transform="translate(-20, -150)">
            <circle r={34} fill="none" stroke="#f2efe6" strokeWidth={6} />
            <path d="M 0 -28 L 8 -9 L 27 -9 L 12 3 L 17 23 L 0 11 L -17 23 L -12 3 L -27 -9 L -8 -9 Z" fill="#f2efe6" />
          </g>
        )}
        {goma > 0 && (
          <g opacity={goma}>
            {/* costuras y brillo de goma */}
            <path d="M -240 -190 Q 0 -175 250 -190 M -120 -260 Q 0 -250 150 -260 M -80 -300 Q 20 -290 110 -300" stroke="#e9e3c8" strokeWidth={3} strokeDasharray="10 8" fill="none" opacity={0.7} />
            <ellipse cx={-60} cy={-230} rx={120} ry={14} fill="#fff" opacity={0.22} />
            <ellipse cx={10} cy={-320} rx={50} ry={9} fill="#fff" opacity={0.3} />
            <path d="M -200 -60 Q 0 -70 200 -60" stroke="#fff" strokeWidth={8} opacity={0.15} fill="none" />
            {/* válvula */}
            <rect x={230} y={-150} width={16} height={26} rx={4} fill="#c9b27a" stroke="#5a4a2a" strokeWidth={3} />
          </g>
        )}
        {oscuro > 0 && <path d="M -280 0 L -280 -110 L -240 -190 L -120 -260 L -90 -260 Q -80 -340 20 -345 Q 110 -340 120 -260 L 150 -260 L 190 -190 L 250 -190 L 290 -110 L 290 0 Z" fill="#000" opacity={oscuro} />}
      </g>
    </g>
  );
};

/** Camión militar de perfil con un número pintado en la puerta. */
export const Camion: React.FC<{ x: number; y: number; k?: number; numero?: string; pintado?: number; goma?: number; mira?: 1 | -1 }> = ({ x, y, k = 1, numero = "", pintado = 1, goma = 0, mira = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k * mira}, ${k})`}>
    <ellipse cx={0} cy={6} rx={280} ry={20} fill="#000" opacity={0.3} />
    <path d="M -270 -80 L -270 -300 Q -270 -320 -250 -320 L 90 -320 L 90 -80 Z" fill="#6b7046" />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-250 + i * 80} -320 Q ${-210 + i * 80} -350 ${-170 + i * 80} -320`} stroke="#4a4f30" strokeWidth={6} fill="none" />)}
    <path d="M 100 -80 L 100 -270 L 210 -270 L 270 -170 L 270 -80 Z" fill={OLIVA} />
    <path d="M 120 -250 L 200 -250 L 245 -175 L 120 -175 Z" fill="#a9c4d4" opacity={0.8} />
    <rect x={-280} y={-90} width={560} height={22} fill="#2d3020" />
    {[-190, -80, 190].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-40} r={44} fill="#1d1f14" />
        <circle cx={cx} cy={-40} r={18} fill="#6a6a5a" />
      </g>
    ))}
    {numero && (
      <text x={-90} y={-170} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={70} fill="#f2efe6" opacity={pintado} letterSpacing={4}>
        {numero}
      </text>
    )}
    {goma > 0 && <path d="M -270 -300 Q -90 -290 90 -300" stroke="#e9e3c8" strokeWidth={3} strokeDasharray="10 8" fill="none" opacity={0.6 * goma} />}
  </g>
);

/** Cañón de artillería. */
export const Canon: React.FC<{ x: number; y: number; k?: number; goma?: number }> = ({ x, y, k = 1, goma = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={200} ry={16} fill="#000" opacity={0.3} />
    <path d="M -180 0 L -40 -80 M 180 0 L 40 -80" stroke={OLIVA_OSC} strokeWidth={18} strokeLinecap="round" />
    <rect x={-20} y={-230} width={40} height={260} rx={14} fill={OLIVA} transform="rotate(50, 0, -60)" />
    <rect x={-70} y={-120} width={140} height={70} rx={12} fill={OLIVA} />
    {[-70, 70].map((cx) => <circle key={cx} cx={cx} cy={-40} r={44} fill="#1d1f14" stroke="#4a4f36" strokeWidth={8} />)}
    {goma > 0 && <ellipse cx={-10} cy={-100} rx={40} ry={8} fill="#fff" opacity={0.25 * goma} />}
  </g>
);

/** Topadora que deja huellas de oruga. */
export const Topadora: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={220} ry={18} fill="#000" opacity={0.3} />
    <rect x={-170} y={-90} width={300} height={90} rx={45} fill="#2d3020" />
    {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={-120 + i * 70} cy={-45} r={28} fill="#4a4f36" />)}
    <rect x={-150} y={-200} width={220} height={110} rx={10} fill="#c9a43a" />
    <rect x={-120} y={-300} width={130} height={100} rx={8} fill="#b8932f" />
    <rect x={-104} y={-284} width={98} height={60} fill="#a9c4d4" opacity={0.8} />
    <path d="M 140 -20 L 150 -170 L 210 -180 L 220 0 Z" fill="#8a8a7a" stroke="#4a4a40" strokeWidth={6} />
    <path d="M 70 -120 L 150 -100" stroke="#4a4a40" strokeWidth={14} />
  </g>
);

/** Huellas de oruga en el barro, de x0 a x1 (se dibujan hasta `p`). */
export const Huellas: React.FC<{ x0: number; x1: number; y: number; p: number }> = ({ x0, x1, y, p }) => {
  const largo = (x1 - x0) * Math.min(1, p);
  const n = Math.max(0, Math.floor(Math.abs(largo) / 34));
  return (
    <g>
      {[0, 70].map((dy) =>
        Array.from({ length: n }, (_, i) => <rect key={`${dy}${i}`} x={x0 + Math.sign(largo) * i * 34} y={y + dy} width={22} height={40} rx={3} fill="#3e3222" opacity={0.75} />),
      )}
    </g>
  );
};

/** Semioruga con parlantes gigantes; ondas 0..1 anima las ondas de sonido. */
export const Parlante: React.FC<{ x: number; y: number; k?: number; f: number; ondas?: number }> = ({ x, y, k = 1, f, ondas = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={280} ry={20} fill="#000" opacity={0.3} />
    <rect x={-260} y={-100} width={330} height={100} rx={50} fill="#2d3020" />
    {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={-210 + i * 76} cy={-50} r={32} fill="#4a4f36" />)}
    <circle cx={190} cy={-45} r={45} fill="#1d1f14" />
    <path d="M -260 -100 L -260 -230 L 90 -230 L 90 -100 Z" fill={OLIVA} />
    <path d="M 90 -100 L 90 -230 L 170 -230 L 250 -140 L 250 -100 Z" fill={OLIVA} />
    <rect x={110} y={-215} width={60} height={60} fill="#a9c4d4" opacity={0.7} />
    {/* parlantes */}
    <rect x={-170} y={-320} width={40} height={90} fill="#2a2a22" />
    {[-1, 1].map((lado) => (
      <g key={lado} transform={`translate(-150, -360) scale(${lado}, 1)`}>
        <path d="M 0 -30 L 160 -110 L 160 110 L 0 30 Z" fill="#3a3a30" stroke="#1d1d16" strokeWidth={6} />
        <ellipse cx={160} cy={0} rx={22} ry={110} fill="#1d1d16" />
      </g>
    ))}
    {ondas > 0 &&
      [-1, 1].map((lado) =>
        [0, 1, 2, 3].map((i) => {
          const fase = ((f / 18 + i / 4) % 1);
          const r = 60 + fase * 380;
          return (
            <path
              key={`${lado}${i}`}
              d={`M ${-150 + lado * (160 + r * 0.25)} ${-360 - r * 0.6} Q ${-150 + lado * (160 + r * 0.6)} -360 ${-150 + lado * (160 + r * 0.25)} ${-360 + r * 0.6}`}
              stroke="#fff6c8" strokeWidth={10} fill="none" opacity={ondas * (1 - fase) * 0.8} strokeLinecap="round"
            />
          );
        }),
      )}
  </g>
);

/** Avión espía visto de abajo, con sombra de cámara. */
export const Avion: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <ellipse cx={0} cy={0} rx={34} ry={170} fill="#5a5f66" />
    <path d="M -260 -20 L 260 -20 L 250 30 L -250 30 Z" fill="#6a7078" />
    <path d="M -90 130 L 90 130 L 80 160 L -80 160 Z" fill="#6a7078" />
    <rect x={-6} y={-196} width={12} height={30} fill="#333" />
    <rect x={-80} y={-202} width={160} height={8} rx={4} fill="#222" opacity={0.6} />
    {[-1, 1].map((l) => <circle key={l} cx={l * 140} cy={4} r={14} fill="#f2efe6" stroke="#1f4fa8" strokeWidth={6} />)}
  </g>
);

// ---------------------------------------------------------------- personas
export type GestoSoldado = "nada" | "levanta" | "saluda" | "señala" | "telegrafo" | "pinta" | "brinda" | "infla";
/** Soldado norteamericano con casco y uniforme verde oliva. */
export const Soldado: React.FC<{
  x: number; y: number; k?: number; gesto?: GestoSoldado; camina?: number; mira?: number; boca?: "sonrisa" | "seria" | "o" | "picara"; cejas?: "normal" | "feliz" | "sospecha";
  parche?: string; casco?: boolean; gorra?: boolean; auriculares?: boolean; piel?: string; uniforme?: string;
}> = ({ x, y, k = 1, gesto = "nada", camina, mira = 0, boca = "seria", cejas = "normal", parche, casco = true, gorra = false, auriculares = false, piel = PIEL, uniforme = OLIVA }) => {
  const pierna = camina !== undefined ? Math.sin(camina * Math.PI * 2) * 14 : 0;
  const brazos = (): [number, number, number, number, number, number, number, number] => {
    switch (gesto) {
      case "levanta": return [-110, -520, -70, -620, 110, -520, 70, -620];
      case "saluda": return [-78, -330, -76, -240, 110, -500, 40, -540];
      case "señala": return [-78, -330, -76, -240, 130, -440, 210, -470];
      case "telegrafo": return [-90, -330, -40, -280, 100, -320, 60, -270];
      case "pinta": return [-78, -330, -76, -240, 120, -380, 190, -420];
      case "brinda": return [-78, -330, -76, -240, 110, -400, 90, -470];
      case "infla": return [-100, -300, -30, -250, 100, -300, 30, -250];
      default: return [-78, -330, -76, -240, 78, -330, 76, -240];
    }
  };
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = brazos();
  const o = mira * 4;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.28} />
      <g transform={`rotate(${pierna}, -20, -240)`}>
        <rect x={-42} y={-250} width={36} height={220} fill={uniforme} />
        <rect x={-46} y={-40} width={44} height={40} rx={8} fill="#4a3220" />
      </g>
      <g transform={`rotate(${-pierna}, 20, -240)`}>
        <rect x={6} y={-250} width={36} height={220} fill={uniforme} />
        <rect x={2} y={-40} width={44} height={40} rx={8} fill="#4a3220" />
      </g>
      <path d="M -56 -440 C -74 -380 -72 -300 -60 -230 L 60 -230 C 72 -300 74 -380 56 -440 Z" fill={uniforme} />
      <rect x={-62} y={-262} width={124} height={18} fill="#4a3a26" />
      <rect x={-12} y={-264} width={24} height={22} fill="#b89a4a" />
      <path d="M -30 -440 L 0 -405 L 30 -440 Z" fill="#6a7448" />
      <rect x={-46} y={-400} width={30} height={24} rx={4} fill="#000" opacity={0.18} />
      <rect x={16} y={-400} width={30} height={24} rx={4} fill="#000" opacity={0.18} />
      {/* brazos */}
      <path d={`M -54 -425 Q ${ax} ${ay} ${ahx} ${ahy}`} stroke={uniforme} strokeWidth={28} fill="none" strokeLinecap="round" />
      <path d={`M 54 -425 Q ${bx} ${by} ${bhx} ${bhy}`} stroke={uniforme} strokeWidth={28} fill="none" strokeLinecap="round" />
      {parche && (
        <g transform="translate(-74, -390)">
          <path d="M -20 -22 L 20 -22 L 20 12 L 0 26 L -20 12 Z" fill={parche} stroke="#111" strokeWidth={3} />
          <circle cx={0} cy={0} r={7} fill="#f2efe6" />
        </g>
      )}
      {gesto === "pinta" && <path d={`M ${bhx} ${bhy} L ${bhx + 50} ${bhy - 50}`} stroke="#7a5a30" strokeWidth={10} strokeLinecap="round" />}
      {gesto === "pinta" && <rect x={bhx + 40} y={bhy - 66} width={22} height={24} rx={4} fill="#f2efe6" transform={`rotate(45, ${bhx + 50}, ${bhy - 54})`} />}
      {gesto === "brinda" && (
        <g transform={`translate(${bhx}, ${bhy - 30})`}>
          <path d="M -16 -30 L 16 -30 L 10 20 L -10 20 Z" fill="#f2efe6" opacity={0.7} />
          <path d="M -14 -14 L 14 -14 L 10 20 L -10 20 Z" fill="#c9862a" opacity={0.9} />
        </g>
      )}
      <circle cx={ahx} cy={ahy} r={15} fill={piel} />
      <circle cx={bhx} cy={bhy} r={15} fill={piel} />
      {/* cabeza */}
      <rect x={-15} y={-462} width={30} height={26} fill={piel} />
      <ellipse cx={-44} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={44} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={0} cy={-496} rx={42} ry={48} fill={piel} />
      <circle cx={-16 + o} cy={-500} r={6} fill="#1a1a1a" />
      <circle cx={16 + o} cy={-500} r={6} fill="#1a1a1a" />
      {cejas === "feliz" && <path d="M -28 -520 Q -16 -530 -4 -520 M 4 -520 Q 16 -530 28 -520" stroke="#3a2a1a" strokeWidth={5} fill="none" />}
      {cejas === "sospecha" && <path d="M -28 -518 L -4 -512 M 4 -512 L 28 -518" stroke="#3a2a1a" strokeWidth={6} fill="none" />}
      {cejas === "normal" && <path d="M -28 -516 L -6 -518 M 6 -518 L 28 -516" stroke="#3a2a1a" strokeWidth={5} fill="none" />}
      {boca === "sonrisa" && <path d="M -18 -470 Q 0 -452 18 -470" stroke="#7a2a2a" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {boca === "seria" && <path d="M -14 -466 L 14 -466" stroke="#7a2a2a" strokeWidth={5} strokeLinecap="round" />}
      {boca === "o" && <ellipse cx={0} cy={-466} rx={8} ry={11} fill="#5a1a1a" />}
      {boca === "picara" && <path d="M -16 -468 Q 4 -456 18 -474" stroke="#7a2a2a" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {casco && !gorra && (
        <g>
          <path d="M -58 -510 Q -56 -578 0 -582 Q 56 -578 58 -510 Z" fill={OLIVA_OSC} />
          <path d="M -66 -510 L 66 -510" stroke={OLIVA_OSC} strokeWidth={12} strokeLinecap="round" />
          <path d="M -30 -560 Q 0 -572 30 -560" stroke="#fff" strokeWidth={4} opacity={0.18} fill="none" />
        </g>
      )}
      {gorra && (
        <g>
          <path d="M -46 -522 Q -40 -560 0 -562 Q 40 -560 46 -522 Z" fill={uniforme} />
          <path d="M -48 -522 L 48 -522" stroke={OLIVA_OSC} strokeWidth={8} />
        </g>
      )}
      {auriculares && (
        <g>
          <path d="M -50 -500 Q -50 -570 0 -572 Q 50 -570 50 -500" stroke="#222" strokeWidth={8} fill="none" />
          <rect x={-62} y={-512} width={22} height={34} rx={8} fill="#222" />
          <rect x={40} y={-512} width={22} height={34} rx={8} fill="#222" />
        </g>
      )}
    </g>
  );
};

/** Francés en bicicleta, con boina. */
export const Ciclista: React.FC<{ x: number; y: number; k?: number; f: number; quieto?: boolean; ropa?: string; boca?: "o" | "seria"; mira?: 1 | -1 }> = ({ x, y, k = 1, f, quieto, ropa = "#5a6a8a", boca = "seria", mira = 1 }) => {
  const g = quieto ? 0 : f / 4;
  const pedal = (fase: number): [number, number] => [Math.cos(g + fase) * 34, Math.sin(g + fase) * 34];
  const [p1x, p1y] = pedal(0);
  const [p2x, p2y] = pedal(Math.PI);
  return (
    <g transform={`translate(${x}, ${y}) scale(${k * mira}, ${k})`}>
      <ellipse cx={0} cy={4} rx={160} ry={14} fill="#000" opacity={0.25} />
      {[-110, 110].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-80} r={78} fill="none" stroke="#1a1a1a" strokeWidth={8} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={cx} y1={-80} x2={cx + Math.cos(g + (i * Math.PI) / 4) * 76} y2={-80 + Math.sin(g + (i * Math.PI) / 4) * 76} stroke="#555" strokeWidth={2} />)}
        </g>
      ))}
      <path d="M -110 -80 L -20 -80 L 60 -190 L -60 -190 Z M -20 -80 L -70 -220 M 110 -80 L 70 -240 L 40 -250" stroke="#8b1a1a" strokeWidth={10} fill="none" strokeLinejoin="round" />
      <rect x={-100} y={-232} width={60} height={14} rx={7} fill="#222" />
      {/* piernas */}
      <path d={`M -70 -250 L ${-20 + p1x * 0.5} ${-160 + p1y * 0.5} L ${-20 + p1x} ${-80 + p1y}`} stroke="#3a3a3a" strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M -70 -250 L ${-20 + p2x * 0.5} ${-160 + p2y * 0.5} L ${-20 + p2x} ${-80 + p2y}`} stroke="#2a2a2a" strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* torso */}
      <path d="M -90 -250 L -40 -420 L 10 -410 L -30 -250 Z" fill={ropa} />
      <path d="M -10 -400 L 50 -260" stroke={ropa} strokeWidth={24} strokeLinecap="round" />
      <circle cx={50} cy={-252} r={13} fill={PIEL} />
      <circle cx={-14} cy={-462} r={42} fill={PIEL} />
      <circle cx={2} cy={-470} r={6} fill="#1a1a1a" />
      <path d="M -40 -446 Q -10 -436 20 -446" stroke="#3a2a1a" strokeWidth={6} fill="none" />
      {boca === "o" ? <ellipse cx={6} cy={-430} rx={7} ry={10} fill="#5a1a1a" /> : <path d="M -6 -430 L 14 -430" stroke="#7a2a2a" strokeWidth={4} />}
      <ellipse cx={-14} cy={-500} rx={50} ry={16} fill="#1a1a2a" />
      <rect x={-18} y={-522} width={6} height={10} fill="#1a1a2a" />
    </g>
  );
};

/** Espía de piloto y sombrero, escondido detrás de un diario. */
export const Espia: React.FC<{ x: number; y: number; k?: number; ojos?: number }> = ({ x, y, k = 1, ojos = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.28} />
    <rect x={-40} y={-250} width={34} height={250} fill="#2a2a30" />
    <rect x={6} y={-250} width={34} height={250} fill="#2a2a30" />
    <path d="M -70 -440 L 70 -440 L 90 -120 L -90 -120 Z" fill="#8a7550" />
    <ellipse cx={0} cy={-496} rx={42} ry={48} fill={PIEL} />
    <circle cx={-16 + ojos * 6} cy={-500} r={6} fill="#1a1a1a" />
    <circle cx={16 + ojos * 6} cy={-500} r={6} fill="#1a1a1a" />
    <path d="M -28 -518 L -4 -512 M 4 -512 L 28 -518" stroke="#3a2a1a" strokeWidth={6} />
    <ellipse cx={0} cy={-532} rx={80} ry={14} fill="#2a2a2a" />
    <path d="M -46 -532 Q -44 -590 0 -592 Q 44 -590 46 -532 Z" fill="#2a2a2a" />
    {/* diario */}
    <g transform="translate(0, -380) rotate(-4)">
      <rect x={-120} y={-80} width={240} height={170} fill="#efe8d4" stroke="#8a8270" strokeWidth={3} />
      <rect x={-100} y={-64} width={200} height={20} fill="#3a3a3a" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-100} y={-30 + i * 22} width={i % 2 ? 140 : 200} height={8} fill="#9a9284" />)}
    </g>
  </g>
);

/** Elefante simple de perfil. */
export const Elefante: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-60} y={-70} width={28} height={70} fill="#8a8a90" />
    <rect x={30} y={-70} width={28} height={70} fill="#8a8a90" />
    <ellipse cx={0} cy={-110} rx={90} ry={66} fill="#9a9aa0" />
    <circle cx={86} cy={-140} r={44} fill="#9a9aa0" />
    <ellipse cx={70} cy={-138} rx={26} ry={36} fill="#8a8a90" />
    <path d="M 120 -130 Q 140 -80 120 -40" stroke="#9a9aa0" strokeWidth={18} fill="none" strokeLinecap="round" />
    <circle cx={100} cy={-152} r={5} fill="#111" />
  </g>
);

/** Mesa de radio con telégrafo y auriculares. */
export const Radio: React.FC<{ x: number; y: number; k?: number; luz?: boolean }> = ({ x, y, k = 1, luz }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-360} y={-20} width={720} height={40} fill="#5a3e26" />
    <rect x={-330} y={20} width={30} height={260} fill="#4a321e" />
    <rect x={300} y={20} width={30} height={260} fill="#4a321e" />
    <rect x={-300} y={-260} width={340} height={240} rx={10} fill="#4a4f36" stroke="#2a2d1e" strokeWidth={6} />
    {[0, 1, 2].map((i) => <circle key={i} cx={-240 + i * 90} cy={-80} r={26} fill="#222" stroke="#999" strokeWidth={4} />)}
    <rect x={-270} y={-230} width={280} height={80} fill="#d9d2b0" />
    <path d="M -260 -190 Q -230 -220 -200 -190 T -140 -190 T -80 -190 T -20 -190" stroke="#8b1a1a" strokeWidth={4} fill="none" />
    <circle cx={10} cy={-30} r={10} fill={luz ? "#ff4040" : "#552020"} />
    {/* llave del telégrafo */}
    <rect x={120} y={-40} width={170} height={20} rx={6} fill="#3a2a1a" />
    <rect x={150} y={-64} width={110} height={12} rx={5} fill="#c9a43a" />
    <circle cx={262} cy={-66} r={18} fill="#111" />
  </g>
);

/** Interior de un bar de pueblo francés. */
export const Bar: React.FC = () => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#3a2418" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-300 + i * 170} y={-400} width={10} height={1880} fill="#2a180e" />)}
    <rect x={-600} y={1480} width={2280} height={900} fill="#5a3a22" />
    {/* estantes con botellas */}
    {[900, 1080].map((yy) => (
      <g key={yy}>
        <rect x={60} y={yy} width={960} height={16} fill="#2a180e" />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <rect x={90 + i * 86} y={yy - 110} width={30} height={110} rx={8} fill={["#2e5a2e", "#6a1a1a", "#8a6a2a"][i % 3]} />
            <rect x={98 + i * 86} y={yy - 140} width={14} height={36} fill={["#2e5a2e", "#6a1a1a", "#8a6a2a"][i % 3]} />
          </g>
        ))}
      </g>
    ))}
    <circle cx={540} cy={40} r={300} fill="url(#lampara)" opacity={0.5} />
  </g>
);

/** Mesa redonda de bar. */
export const MesaBar: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={0} rx={200} ry={40} fill="#7a5232" stroke="#3a2418" strokeWidth={6} />
    <rect x={-14} y={0} width={28} height={200} fill="#3a2418" />
    <rect x={-30} y={-70} width={24} height={70} rx={6} fill="#2e5a2e" />
    <path d="M 40 -40 L 70 -40 L 66 0 L 44 0 Z" fill="#c9862a" opacity={0.85} />
  </g>
);

/** Carpeta con sello SECRET. */
export const Carpeta: React.FC<{ x: number; y: number; k?: number; sello?: number; rot?: number }> = ({ x, y, k = 1, sello = 0, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M -300 -380 L -120 -380 L -90 -340 L 300 -340 L 300 380 L -300 380 Z" fill="#c9a86a" stroke="#7a6030" strokeWidth={6} />
    <rect x={-260} y={-290} width={520} height={620} fill="#efe6cc" />
    <text x={0} y={-200} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={44} fill="#2a2118">23rd HQ SPECIAL TROOPS</text>
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-220} y={-150 + i * 46} width={i % 3 === 2 ? 300 : 440} height={14} fill="#9a9080" />)}
    {sello > 0 && (
      <g transform={`rotate(-14) scale(${2 - Math.min(1, sello)})`} opacity={Math.min(1, sello * 2)}>
        <rect x={-250} y={-70} width={500} height={140} fill="none" stroke="#c41e2e" strokeWidth={12} rx={10} />
        <text x={0} y={42} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={118} fill="#c41e2e" letterSpacing={10}>SECRET</text>
      </g>
    )}
  </g>
);

/** Medalla de oro con cinta. */
export const Medalla: React.FC<{ x: number; y: number; k?: number; brillo?: number }> = ({ x, y, k = 1, brillo = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <path d="M -110 -420 L -30 -120 L 30 -120 L 110 -420 Z" fill="#1f4fa8" />
    <path d="M -50 -420 L -10 -120 L 10 -120 L 50 -420 Z" fill="#c41e2e" />
    <circle cx={0} cy={60} r={230} fill="url(#brilloOro)" opacity={brillo} />
    <circle cx={0} cy={60} r={170} fill="#d8a93a" stroke="#8a6418" strokeWidth={10} />
    <circle cx={0} cy={60} r={130} fill="none" stroke="#f6d77a" strokeWidth={6} />
    <text x={0} y={30} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={52} fill="#6a4a10">GHOST</text>
    <text x={0} y={92} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={52} fill="#6a4a10">ARMY</text>
    <text x={0} y={140} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={30} fill="#6a4a10">1944 · 1945</text>
    <ellipse cx={-60} cy={-20} rx={50} ry={20} fill="#fff" opacity={0.3} transform="rotate(-30, -60, -20)" />
  </g>
);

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
