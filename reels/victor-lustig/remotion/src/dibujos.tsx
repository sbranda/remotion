/** Dibujos SVG del reel de Victor Lustig (París, 1925). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";

const uid = () => useId().replace(/:/g, "");

// ---------------------------------------------------------------- París
type Hora = "dia" | "tarde" | "noche";
const CIELOS: Record<Hora, [string, string]> = {
  dia: ["#7fb4dd", "#e6eef2"],
  tarde: ["#3a2a5e", "#f2a35e"],
  noche: ["#05070f", "#1c2340"],
};

/** Cielo y edificios de París con techos de pizarra; y0 es la línea de la calle. */
export const Paris: React.FC<{ y0?: number; hora?: Hora; edificios?: boolean }> = ({ y0 = 1400, hora = "dia", edificios = true }) => {
  const id = uid();
  const [a, b] = CIELOS[hora];
  const noche = hora === "noche";
  return (
    <g>
      <defs>
        <linearGradient id={`cielo${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#cielo${id})`} />
      {noche && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={random(`es${i}`) * 1080} cy={random(`et${i}`) * y0 * 0.6} r={1 + random(`eu${i}`) * 2.4} fill="#fff" opacity={0.3 + random(`ev${i}`) * 0.6} />)}
      {noche && <circle cx={860} cy={300} r={60} fill="#f4efd8" opacity={0.9} />}
      {hora === "tarde" && <circle cx={240} cy={y0 - 260} r={110} fill="#ffcf7a" opacity={0.85} />}
      {hora === "dia" &&
        [0, 1, 2].map((i) => (
          <g key={i} opacity={0.85} transform={`translate(${120 + i * 380}, ${260 + (i % 2) * 120})`}>
            <ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" />
            <ellipse cx={50} cy={-22} rx={70} ry={34} fill="#fff" />
          </g>
        ))}
      {edificios &&
        Array.from({ length: 12 }, (_, i) => {
          const x = -260 + i * 140;
          const h = 180 + random(`ed${i}`) * 170;
          const pared = noche ? "#1d2133" : hora === "tarde" ? "#b88a7a" : "#e0d3b8";
          const techo = noche ? "#10131f" : "#56657a";
          return (
            <g key={i}>
              <rect x={x} y={y0 - h} width={142} height={h} fill={pared} stroke={noche ? "#0a0c14" : "#b9a888"} strokeWidth={3} />
              <path d={`M ${x - 6} ${y0 - h} L ${x + 16} ${y0 - h - 46} L ${x + 126} ${y0 - h - 46} L ${x + 148} ${y0 - h} Z`} fill={techo} />
              <rect x={x + 30} y={y0 - h - 70} width={16} height={30} fill={techo} />
              {Array.from({ length: Math.floor(h / 70) }, (_, r) =>
                [0, 1, 2].map((c) => (
                  <rect key={`${r}${c}`} x={x + 18 + c * 42} y={y0 - h + 24 + r * 70} width={24} height={38} fill={noche ? (random(`lv${i}${r}${c}`) > 0.45 ? "#ffd27a" : "#2a3048") : "#5a6a80"} opacity={0.9} />
                )),
              )}
            </g>
          );
        })}
      <rect x={-600} y={y0} width={2280} height={1920 - y0 + 400} fill={noche ? "#141620" : "#8a8278"} />
      <rect x={-600} y={y0} width={2280} height={14} fill={noche ? "#0a0b10" : "#6e675e"} />
    </g>
  );
};

/** Torre Eiffel con la base centrada en (x, y). Mide ~1000*k de alto. */
export const Torre: React.FC<{ x: number; y: number; k?: number; oxido?: number; luces?: number; color?: string; cartel?: number; f?: number }> = ({ x, y, k = 1, oxido = 0, luces = 0, color = "#7a5440", cartel = 0, f = 0 }) => {
  const id = uid();
  const borde =
    "M -300 0 Q -200 -50 -170 -280 L -95 -560 Q -40 -640 -18 -920 L -8 -960 L 0 -1010 L 8 -960 L 18 -920 Q 40 -640 95 -560 L 170 -280 Q 200 -50 300 0 Z";
  const arco = "M -232 2 Q -222 -200 0 -205 Q 222 -200 232 2 Z";
  const oscuro = "#3b281e";
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <defs>
        <clipPath id={`t${id}`}>
          <path d={`${borde} ${arco}`} clipRule="evenodd" />
        </clipPath>
      </defs>
      <path d={`${borde} ${arco}`} fill={color} fillRule="evenodd" />
      <g clipPath={`url(#t${id})`} stroke={oscuro} strokeWidth={4} opacity={0.85}>
        {Array.from({ length: 70 }, (_, i) => (
          <g key={i}>
            <line x1={-400 + i * 22} y1={0} x2={-400 + i * 22 + 600} y2={-1050} />
            <line x1={400 - i * 22} y1={0} x2={400 - i * 22 - 600} y2={-1050} />
          </g>
        ))}
        {Array.from({ length: 34 }, (_, i) => <line key={`h${i}`} x1={-320} y1={-i * 30} x2={320} y2={-i * 30} strokeWidth={2} />)}
      </g>
      <path d={`${borde}`} fill="none" stroke={oscuro} strokeWidth={6} />
      <path d={arco} fill="none" stroke={oscuro} strokeWidth={6} />
      <rect x={-200} y={-300} width={400} height={34} fill={oscuro} />
      <rect x={-190} y={-296} width={380} height={10} fill={color} />
      <rect x={-112} y={-575} width={224} height={24} fill={oscuro} />
      <rect x={-30} y={-935} width={60} height={30} fill={oscuro} />
      {oxido > 0 &&
        Array.from({ length: 22 }, (_, i) => {
          const yy = -40 - random(`ox${i}`) * 820;
          const ancho = yy > -280 ? 250 : yy > -560 ? 140 : 60;
          return <circle key={i} cx={(random(`oy${i}`) - 0.5) * ancho * 2} cy={yy} r={10 + random(`oz${i}`) * 22} fill="#d2691e" opacity={oxido * 0.75} />;
        })}
      {luces > 0 && (
        <g opacity={luces}>
          <path d={borde} fill="none" stroke="#ffd27a" strokeWidth={10} strokeDasharray="2 22" strokeLinecap="round" />
          <path d={arco} fill="none" stroke="#ffd27a" strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" />
          <circle cx={0} cy={-990} r={40} fill="url(#farol)" />
          <path d={`M 0 -990 L ${-900 * Math.cos(f / 25)} ${-990 - 120} L ${-900 * Math.cos(f / 25)} ${-990 + 40} Z`} fill="#fff6c8" opacity={0.18} />
        </g>
      )}
      {cartel > 0 && (
        <g transform={`translate(0, -400) rotate(${-4 + 4 * (1 - cartel)}) scale(${cartel})`}>
          <line x1={-120} y1={-150} x2={-90} y2={-60} stroke="#222" strokeWidth={4} />
          <line x1={120} y1={-150} x2={90} y2={-60} stroke="#222" strokeWidth={4} />
          <rect x={-200} y={-60} width={400} height={140} rx={10} fill="#f7f0dc" stroke="#c0392b" strokeWidth={10} />
          <text x={0} y={34} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={90} fill="#c0392b">À VENDRE</text>
        </g>
      )}
    </g>
  );
};

/** Pila de vigas de hierro (chatarra). */
export const Chatarra: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    {Array.from({ length: 16 }, (_, i) => {
      const w = 160 + random(`cw${i}`) * 160;
      return (
        <g key={i} transform={`translate(${(random(`cx${i}`) - 0.5) * 280}, ${-Math.floor(i / 4) * 34 - random(`cy${i}`) * 14}) rotate(${(random(`cr${i}`) - 0.5) * 40})`}>
          <rect x={-w / 2} y={-12} width={w} height={24} fill="#6e4a38" stroke="#3b281e" strokeWidth={4} />
          {Array.from({ length: Math.floor(w / 30) }, (_, j) => <line key={j} x1={-w / 2 + j * 30} y1={-12} x2={-w / 2 + j * 30 + 24} y2={12} stroke="#3b281e" strokeWidth={3} />)}
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- personas
export type Gesto = "nada" | "señala" | "ofrece" | "susurra" | "valija" | "papel" | "cara" | "sobre" | "saluda";
export type Sombrero = "fedora" | "bombin" | "kepi" | "ninguno";

/** Caballero de los años 20 visto de frente; (x, y) son los pies. Mide ~580*k. */
export const Caballero: React.FC<{
  x: number; y: number; k?: number; traje?: string; sombrero?: Sombrero; banda?: string; bigote?: boolean; panza?: number; gesto?: Gesto;
  cejas?: "normal" | "sospecha" | "feliz" | "triste"; rubor?: number; camina?: number; corbata?: string; puro?: boolean; mira?: number; boca?: "sonrisa" | "seria" | "o" | "picara"; billetes?: number; bastón?: boolean;
}> = ({ x, y, k = 1, traje = "#24262e", sombrero = "fedora", banda = "#111", bigote = false, panza = 0, gesto = "nada", cejas = "normal", rubor = 0, camina, corbata = "#8b1a1a", puro, mira = 0, boca = "seria", billetes = 0, bastón }) => {
  const piel = "#e8c09a";
  const pw = 60 + panza * 26;
  const pierna = camina !== undefined ? Math.sin(camina * Math.PI * 2) * 14 : 0;
  const brazo = (gesto: Gesto): [number, number, number, number] => {
    switch (gesto) {
      case "señala": return [120, -470, 200, -520];
      case "ofrece": return [110, -330, 175, -360];
      case "susurra": return [118, -360, 40, -478];
      case "papel": return [116, -320, 120, -390];
      case "sobre": return [112, -330, 178, -370];
      case "cara": return [112, -370, 28, -486];
      case "saluda": return [110, -500, 60, -560];
      default: return [pw + 16, -330, pw + 14, -240];
    }
  };
  const [ex, ey, hx, hy] = brazo(gesto);
  const ojo = mira * 4;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.28} />
      {/* piernas */}
      <g transform={`rotate(${pierna}, -20, -240)`}>
        <rect x={-42} y={-250} width={36} height={248} fill={traje} />
        <ellipse cx={-30} cy={-4} rx={32} ry={12} fill="#111" />
      </g>
      <g transform={`rotate(${-pierna}, 20, -240)`}>
        <rect x={6} y={-250} width={36} height={248} fill={traje} />
        <ellipse cx={30} cy={-4} rx={32} ry={12} fill="#111" />
      </g>
      {bastón && <line x1={-pw - 20} y1={-240} x2={-pw - 40} y2={0} stroke="#2a1a10" strokeWidth={9} strokeLinecap="round" />}
      {/* saco */}
      <path d={`M -58 -440 C ${-pw - 14} -380 ${-pw - 10} -300 ${-pw + 4} -220 L ${pw - 4} -220 C ${pw + 10} -300 ${pw + 14} -380 58 -440 Z`} fill={traje} />
      <path d="M -26 -440 L 0 -350 L 26 -440 Z" fill="#f2efe6" />
      <path d="M -8 -432 L 8 -432 L 12 -380 L 0 -360 L -12 -380 Z" fill={corbata} />
      <path d="M -26 -440 L -6 -340 L -40 -400 Z M 26 -440 L 6 -340 L 40 -400 Z" fill="#000" opacity={0.25} />
      <circle cx={0} cy={-300} r={5} fill="#000" opacity={0.4} />
      <circle cx={0} cy={-262} r={5} fill="#000" opacity={0.4} />
      {/* brazo izquierdo (siempre colgando) */}
      <path d={`M -56 -425 Q ${-pw - 22} -330 ${-pw - 18} -240`} stroke={traje} strokeWidth={30} fill="none" strokeLinecap="round" />
      <circle cx={-pw - 18} cy={-236} r={16} fill={piel} />
      {/* brazo derecho */}
      <path d={`M 56 -425 Q ${ex} ${ey} ${hx} ${hy}`} stroke={traje} strokeWidth={30} fill="none" strokeLinecap="round" />
      {gesto === "papel" && (
        <g transform={`translate(${hx + 10}, ${hy - 50}) rotate(-8)`}>
          <rect x={-50} y={-60} width={110} height={140} fill="#f7f0dc" stroke="#8a7a5a" strokeWidth={3} />
          <circle cx={30} cy={50} r={16} fill="#b0202a" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-36} y={-44 + i * 20} width={80} height={6} fill="#9a9080" />)}
        </g>
      )}
      {gesto === "sobre" && (
        <g transform={`translate(${hx + 30}, ${hy})`}>
          <rect x={-46} y={-30} width={92} height={60} fill="#e8dcc0" stroke="#8a7a5a" strokeWidth={3} />
          <path d="M -46 -30 L 0 6 L 46 -30" fill="none" stroke="#8a7a5a" strokeWidth={3} />
          {billetes > 0 && <rect x={-36} y={-44} width={60} height={20} fill="#6aa86a" stroke="#2e5a2e" strokeWidth={2} />}
        </g>
      )}
      {gesto === "valija" && <Valija x={hx} y={hy + 70} k={0.6} />}
      <circle cx={hx} cy={hy} r={16} fill={piel} />
      {/* cabeza */}
      <rect x={-15} y={-462} width={30} height={26} fill={piel} />
      <ellipse cx={-46} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={46} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={0} cy={-496} rx={44} ry={50} fill={piel} />
      {rubor > 0 && (
        <g opacity={rubor}>
          <ellipse cx={-24} cy={-478} rx={14} ry={8} fill="#e05a5a" opacity={0.7} />
          <ellipse cx={24} cy={-478} rx={14} ry={8} fill="#e05a5a" opacity={0.7} />
        </g>
      )}
      <circle cx={-16 + ojo} cy={-500} r={5} fill="#1a1410" />
      <circle cx={16 + ojo} cy={-500} r={5} fill="#1a1410" />
      {cejas === "sospecha" ? (
        <g stroke="#2a1a10" strokeWidth={5} strokeLinecap="round">
          <line x1={-28} y1={-520} x2={-6} y2={-512} />
          <line x1={6} y1={-526} x2={28} y2={-520} />
        </g>
      ) : cejas === "triste" ? (
        <g stroke="#2a1a10" strokeWidth={5} strokeLinecap="round">
          <line x1={-28} y1={-512} x2={-6} y2={-520} />
          <line x1={6} y1={-520} x2={28} y2={-512} />
        </g>
      ) : (
        <g stroke="#2a1a10" strokeWidth={5} strokeLinecap="round">
          <line x1={-28} y1={cejas === "feliz" ? -522 : -516} x2={-6} y2={cejas === "feliz" ? -524 : -516} />
          <line x1={6} y1={cejas === "feliz" ? -524 : -516} x2={28} y2={cejas === "feliz" ? -522 : -516} />
        </g>
      )}
      <path d="M 0 -496 L -5 -478 L 4 -478" stroke="#b08060" strokeWidth={3} fill="none" />
      {bigote && <path d="M -22 -466 C -12 -474 -4 -472 0 -468 C 4 -472 12 -474 22 -466 C 12 -464 4 -464 0 -466 C -4 -464 -12 -464 -22 -466 Z" fill="#2a1a10" />}
      {boca === "sonrisa" && <path d="M -14 -459 Q 0 -446 14 -459" stroke="#6e2a22" strokeWidth={4} fill="none" strokeLinecap="round" />}
      {boca === "picara" && <path d="M -14 -458 Q 4 -450 16 -462" stroke="#6e2a22" strokeWidth={4} fill="none" strokeLinecap="round" />}
      {boca === "seria" && <line x1={-10} y1={-456} x2={10} y2={-456} stroke="#6e2a22" strokeWidth={4} strokeLinecap="round" />}
      {boca === "o" && <ellipse cx={0} cy={-454} rx={7} ry={9} fill="#6e2a22" />}
      {puro && (
        <g>
          <rect x={10} y={-462} width={46} height={11} rx={4} fill="#6b4226" />
          <circle cx={57} cy={-456} r={5} fill="#ff6a2a" />
        </g>
      )}
      {/* pelo y sombrero */}
      <path d="M -44 -510 C -44 -548 44 -548 44 -510 C 30 -530 -30 -530 -44 -510 Z" fill="#2a1a10" />
      {sombrero === "fedora" && (
        <g>
          <ellipse cx={0} cy={-530} rx={76} ry={14} fill="#1a1a1e" />
          <path d="M -44 -530 C -48 -574 -20 -590 0 -578 C 20 -590 48 -574 44 -530 Z" fill="#1a1a1e" />
          <rect x={-44} y={-546} width={88} height={14} fill={banda} />
        </g>
      )}
      {sombrero === "bombin" && (
        <g fill="#3a2a1e">
          <path d="M -66 -528 Q 0 -540 66 -528 Q 0 -516 -66 -528 Z" />
          <path d="M -44 -530 C -46 -592 46 -592 44 -530 Z" />
          <rect x={-44} y={-542} width={88} height={10} fill="#1a120c" />
        </g>
      )}
      {sombrero === "kepi" && (
        <g>
          <path d="M -40 -526 L -34 -590 L 34 -590 L 40 -526 Z" fill="#1f2c5a" />
          <rect x={-40} y={-548} width={80} height={20} fill="#b0202a" />
          <ellipse cx={0} cy={-590} rx={34} ry={7} fill="#2a3a70" />
          <path d="M -46 -526 Q 0 -506 46 -526 L 40 -520 Q 0 -512 -40 -520 Z" fill="#111" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- objetos
export const Diario: React.FC<{ x: number; y: number; k?: number; rot?: number; titulo: string; subtitulo?: string; nombre?: string }> = ({ x, y, k = 1, rot = 0, titulo, subtitulo, nombre = "LE PETIT PARISIEN" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-280} y={-360} width={560} height={720} fill="#eee4cc" stroke="#8a7a5a" strokeWidth={4} />
    <text x={0} y={-285} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={46} fill="#222">{nombre}</text>
    <line x1={-250} y1={-260} x2={250} y2={-260} stroke="#222" strokeWidth={4} />
    <text x={0} y={-190} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={58} fill="#111">{titulo}</text>
    {subtitulo && <text x={0} y={-130} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={44} fill="#8b1a1a">{subtitulo}</text>}
    <line x1={-250} y1={-105} x2={250} y2={-105} stroke="#222" strokeWidth={2} />
    <g transform="translate(-110, 60) scale(0.24)">
      <Torre x={0} y={420} k={0.75} oxido={1} color="#555" />
    </g>
    {Array.from({ length: 13 }, (_, i) => (
      <rect key={i} x={20} y={-80 + i * 32} width={230 - (i % 4) * 30} height={12} fill="#9a9080" />
    ))}
    {Array.from({ length: 4 }, (_, i) => (
      <rect key={`b${i}`} x={-250} y={240 + i * 30} width={230} height={12} fill="#9a9080" />
    ))}
  </g>
);

/** Documento oficial falso con sello y firma. firma 0..1 dibuja la firma; sello 0..1 estampa el sello. */
export const Documento: React.FC<{ x: number; y: number; k?: number; rot?: number; firma?: number; sello?: number }> = ({ x, y, k = 1, rot = 0, firma = 0, sello = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-300} y={-400} width={600} height={800} fill="#f7f0dc" stroke="#8a7a5a" strokeWidth={4} />
    <rect x={-280} y={-380} width={560} height={760} fill="none" stroke="#c9b88a" strokeWidth={3} />
    <text x={0} y={-310} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={38} fill="#1f2c5a">RÉPUBLIQUE FRANÇAISE</text>
    <text x={0} y={-262} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={24} fill="#333">MINISTÈRE DES POSTES ET TÉLÉGRAPHES</text>
    <line x1={-240} y1={-236} x2={240} y2={-236} stroke="#1f2c5a" strokeWidth={3} />
    <text x={0} y={-180} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={50} fill="#111">TOUR EIFFEL</text>
    <text x={0} y={-130} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={28} fill="#8b1a1a">CONFIDENTIEL</text>
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={-240} y={-90 + i * 34} width={480 - (i % 3) * 60} height={10} fill="#a89c84" />
    ))}
    <path
      d="M -220 270 C -190 220 -170 300 -140 250 C -120 220 -110 290 -80 260 C -60 240 -40 280 -10 250 C 10 230 30 270 60 255"
      fill="none" stroke="#1f2c5a" strokeWidth={6} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - firma)}
    />
    <line x1={-240} y1={290} x2={80} y2={290} stroke="#555" strokeWidth={2} />
    {sello > 0 && (
      <g transform={`translate(170, 250) scale(${1.6 - 0.6 * Math.min(1, sello)}) rotate(-12)`} opacity={Math.min(1, sello * 2)}>
        <circle r={86} fill="none" stroke="#b0202a" strokeWidth={10} />
        <circle r={66} fill="none" stroke="#b0202a" strokeWidth={4} />
        <text x={0} y={22} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={64} fill="#b0202a">RF</text>
      </g>
    )}
  </g>
);

export const Billete: React.FC<{ x: number; y: number; k?: number; rot?: number; color?: string }> = ({ x, y, k = 1, rot = 0, color = "#7fb07a" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-80} y={-38} width={160} height={76} rx={6} fill={color} stroke="#2e5a2e" strokeWidth={3} />
    <rect x={-68} y={-28} width={136} height={56} rx={4} fill="none" stroke="#2e5a2e" strokeWidth={2} />
    <circle cx={0} cy={0} r={20} fill="none" stroke="#2e5a2e" strokeWidth={3} />
    <text x={0} y={9} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={26} fill="#2e5a2e">$</text>
  </g>
);

/** Valija de cuero. abierta 0..1 muestra los billetes. */
export const Valija: React.FC<{ x: number; y: number; k?: number; abierta?: number }> = ({ x, y, k = 1, abierta = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <path d="M -50 -130 L -50 -160 Q -50 -176 -34 -176 L 34 -176 Q 50 -176 50 -160 L 50 -130" fill="none" stroke="#3b2414" strokeWidth={14} />
    {abierta > 0 && (
      <g>
        <path d={`M -200 -130 L 200 -130 L ${200} ${-130 - 220 * abierta} L -200 ${-130 - 220 * abierta} Z`} fill="#5a3a22" stroke="#3b2414" strokeWidth={6} />
        {Array.from({ length: 9 }, (_, i) => <Billete key={i} x={-120 + (i % 3) * 120} y={-150 - Math.floor(i / 3) * 18} k={0.9} rot={(i % 2 ? 4 : -4)} />)}
      </g>
    )}
    <rect x={-200} y={-130} width={400} height={260} rx={22} fill="#7a4a2a" stroke="#3b2414" strokeWidth={8} />
    <rect x={-200} y={-30} width={400} height={16} fill="#5a3418" />
    <rect x={-120} y={-130} width={20} height={260} fill="#5a3418" />
    <rect x={100} y={-130} width={20} height={260} fill="#5a3418" />
    <rect x={-20} y={-40} width={40} height={30} rx={4} fill="#d9b35a" />
  </g>
);

/** Tren a vapor de perfil, mirando a la derecha. f para las ruedas y el humo. */
export const Tren: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    {Array.from({ length: 6 }, (_, i) => {
      const q = ((f / 40 + i / 6) % 1);
      return <circle key={i} cx={300 - q * 520} cy={-330 - q * 260} r={40 + q * 90} fill="#d8d4cc" opacity={0.75 * (1 - q)} />;
    })}
    {[-760, -420].map((cx) => (
      <g key={cx}>
        <rect x={cx} y={-260} width={320} height={200} rx={12} fill="#2b4a3a" stroke="#152820" strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={cx + 22 + i * 74} y={-230} width={54} height={60} fill="#ffd98a" stroke="#152820" strokeWidth={4} />)}
        <rect x={cx - 10} y={-276} width={340} height={22} rx={8} fill="#1a2a22" />
      </g>
    ))}
    <rect x={-80} y={-240} width={300} height={170} rx={20} fill="#1e1e24" />
    <rect x={-80} y={-330} width={130} height={260} fill="#2a2a30" />
    <rect x={-60} y={-310} width={70} height={60} fill="#ffd98a" />
    <rect x={150} y={-340} width={44} height={110} fill="#1e1e24" />
    <rect x={138} y={-352} width={68} height={22} fill="#111" />
    <path d="M 220 -80 L 290 -40 L 220 -40 Z" fill="#b0202a" />
    {[-700, -560, -360, -220, -40, 80, 180].map((cx, i) => (
      <g key={i} transform={`translate(${cx}, -40) rotate(${f * 12})`}>
        <circle r={i > 3 ? 48 : 38} fill="#111" stroke="#555" strokeWidth={6} />
        <line x1={-36} y1={0} x2={36} y2={0} stroke="#777" strokeWidth={6} />
        <line x1={0} y1={-36} x2={0} y2={36} stroke="#777" strokeWidth={6} />
      </g>
    ))}
    <rect x={-900} y={8} width={1300} height={10} fill="#3a3530" />
  </g>
);

/** Transatlántico con tres chimeneas. */
export const Barco: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 14) * 6}) rotate(${Math.sin(f / 20) * 1.2}) scale(${k})`}>
    {[-180, 0, 180].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 40} y={-330} width={80} height={170} fill="#c0392b" />
        <rect x={cx - 40} y={-330} width={80} height={40} fill="#111" />
        <circle cx={cx - 60 - ((f / 2 + i * 20) % 60)} cy={-370 - ((f / 2 + i * 20) % 60)} r={30 + ((f / 2 + i * 20) % 60) / 2} fill="#bbb" opacity={0.5} />
      </g>
    ))}
    <rect x={-360} y={-170} width={720} height={70} fill="#f2efe6" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-330 + i * 50} cy={-135} r={9} fill="#3a4a60" />)}
    <path d="M -480 -100 L 480 -100 L 400 40 L -420 40 Z" fill="#1a1a22" />
    <path d="M -470 -40 L 470 -40" stroke="#b0202a" strokeWidth={10} />
  </g>
);

export const Mar: React.FC<{ y0: number; f: number; noche?: boolean }> = ({ y0, f, noche }) => (
  <g>
    <rect x={-600} y={y0} width={2280} height={1920 - y0 + 400} fill={noche ? "#0b1424" : "#2d5d8a"} />
    {Array.from({ length: 10 }, (_, r) => (
      <path
        key={r}
        d={Array.from({ length: 30 }, (_, i) => `${i ? "L" : "M"} ${-600 + i * 80} ${y0 + 30 + r * 60 + Math.sin(i + f / 10 + r) * 8}`).join(" ")}
        fill="none" stroke={noche ? "#2a4060" : "#8ab8dd"} strokeWidth={4} opacity={0.6}
      />
    ))}
  </g>
);

/** Caja de madera con manivela que "fabrica billetes". sale 0..1 hace salir un billete. */
export const CajaMagica: React.FC<{ x: number; y: number; k?: number; sale?: number; f: number }> = ({ x, y, k = 1, sale = 0, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-240} y={-260} width={480} height={260} rx={14} fill="#7a2e1c" stroke="#3b1408" strokeWidth={8} />
    <rect x={-210} y={-230} width={420} height={200} rx={8} fill="none" stroke="#b0603a" strokeWidth={4} />
    <rect x={-150} y={-272} width={300} height={18} rx={4} fill="#111" />
    {sale > 0 && <Billete x={0} y={-272 - 40 * sale} k={1.4} />}
    <g transform={`translate(240, -130) rotate(${f * 8})`}>
      <line x1={0} y1={0} x2={70} y2={0} stroke="#888" strokeWidth={12} strokeLinecap="round" />
      <circle cx={70} cy={0} r={14} fill="#333" />
    </g>
    <circle cx={240} cy={-130} r={16} fill="#888" />
    {[-160, 160].map((cx) => <circle key={cx} cx={cx} cy={-30} r={10} fill="#d9b35a" />)}
    <text x={0} y={-110} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={34} fill="#f2d49a">MONEY BOX</text>
  </g>
);

/** Pared de cárcel con ventana enrejada y cuerda de sábanas. baja 0..1 mueve al que se escapa. */
export const Escape: React.FC<{ baja: number }> = ({ baja }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#5a5a62" />
    {Array.from({ length: 40 }, (_, r) =>
      Array.from({ length: 14 }, (_, c) => <rect key={`${r}-${c}`} x={-300 + c * 120 + (r % 2) * 60} y={-200 + r * 60} width={116} height={56} fill="#6a6a74" stroke="#4a4a52" strokeWidth={4} />),
    )}
    <rect x={380} y={420} width={320} height={300} fill="#151820" stroke="#2a2a30" strokeWidth={14} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={410 + i * 80} y={420} width={14} height={300} fill="#333" />)}
    <path d={`M 560 720 C 590 900 520 1100 560 1600`} stroke="#f2efe6" strokeWidth={34} fill="none" />
    {[860, 1060, 1260, 1460].map((yy) => <circle key={yy} cx={560 + Math.sin(yy) * 8} cy={yy} r={26} fill="#e6e0d0" />)}
    <g transform={`translate(${560}, ${interpolarLin(baja, 900, 1350)})`}>
      <Caballero x={-10} y={300} k={0.55} traje="#2e3a48" sombrero="ninguno" bigote gesto="señala" boca="o" />
    </g>
  </g>
);
const interpolarLin = (p: number, a: number, b: number) => a + (b - a) * Math.max(0, Math.min(1, p));

/** Isla de Alcatraz de noche con el faro. */
export const Alcatraz: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={1700} fill="#0d1424" />
    <Mar y0={1260} f={f} noche />
    <path d="M 60 1270 C 140 1120 260 1080 380 1060 L 760 1050 C 880 1070 980 1140 1040 1270 Z" fill="#1a1e26" />
    <rect x={300} y={930} width={460} height={130} fill="#c8c4b8" />
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 12 }, (_, c) => <rect key={`${r}${c}`} x={318 + c * 37} y={946 + r * 28} width={20} height={14} fill={random(`al${r}${c}`) > 0.7 ? "#ffd27a" : "#2a2e38"} />),
    )}
    <rect x={800} y={830} width={36} height={220} fill="#e6e2d8" />
    <rect x={790} y={810} width={56} height={30} fill="#333" />
    <circle cx={818} cy={824} r={14} fill="#fff6c8" />
    <path d={`M 818 824 L ${818 + 900 * Math.cos(f / 18)} 760 L ${818 + 900 * Math.cos(f / 18)} 900 Z`} fill="#fff6c8" opacity={0.15} />
    <rect x={-600} y={1100} width={2280} height={200} fill="#8a9aaa" opacity={0.12} filter="url(#blurHumo)" />
  </g>
);

/** Salón de hotel de lujo: empapelado, ventanas con cortinas y araña. La mesa se dibuja aparte para que tape las piernas. */
export const Salon: React.FC = () => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#5a1e24" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-600 + i * 80} y={-400} width={30} height={2720} fill="#6a2a30" />)}
    {[110, 790].map((wx) => (
      <g key={wx}>
        <rect x={wx - 120} y={420} width={240} height={560} fill="#9ab4c8" stroke="#d9b35a" strokeWidth={14} />
        <line x1={wx} y1={420} x2={wx} y2={980} stroke="#d9b35a" strokeWidth={8} />
        <line x1={wx - 120} y1={700} x2={wx + 120} y2={700} stroke="#d9b35a" strokeWidth={8} />
        <path d={`M ${wx - 160} 380 L ${wx - 60} 380 C ${wx - 90} 600 ${wx - 80} 800 ${wx - 140} 1000 L ${wx - 170} 1000 Z`} fill="#8b1a1a" />
        <path d={`M ${wx + 160} 380 L ${wx + 60} 380 C ${wx + 90} 600 ${wx + 80} 800 ${wx + 140} 1000 L ${wx + 170} 1000 Z`} fill="#8b1a1a" />
        <rect x={wx - 180} y={360} width={360} height={30} rx={8} fill="#d9b35a" />
      </g>
    ))}
    <g transform="translate(450, 300)">
      <line x1={0} y1={-400} x2={0} y2={0} stroke="#d9b35a" strokeWidth={6} />
      <circle cx={0} cy={60} r={160} fill="url(#lampara)" opacity={0.7} />
      <path d="M -150 30 Q 0 110 150 30" fill="none" stroke="#d9b35a" strokeWidth={10} />
      {[-150, -75, 0, 75, 150].map((cx, i) => (
        <g key={i}>
          <rect x={cx - 6} y={i % 4 === 0 ? 0 : 30} width={12} height={34} fill="#f2efe6" />
          <circle cx={cx} cy={i % 4 === 0 ? -8 : 22} r={10} fill="#ffd98a" />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-120 + i * 22} cy={80 + Math.sin(i / 1.8) * 16} r={6} fill="#fff" opacity={0.8} />)}
    </g>
    <rect x={-600} y={1250} width={2280} height={1200} fill="#3a1418" />
  </g>
);

export const Mesa: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-40} y={y} width={1160} height={60} fill="#f2efe6" />
    <path d={`M -40 ${y + 60} L 1120 ${y + 60} L 1120 ${y + 200} L -40 ${y + 200} Z`} fill="#e6e0d0" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-40 + i * 100} ${y + 200} q 50 30 100 0`} fill="#e6e0d0" />)}
    <rect x={380} y={y - 30} width={120} height={40} fill="#2a1a10" />
    <rect x={600} y={y - 16} width={90} height={20} fill="#f7f0dc" transform={`rotate(-6, 645, ${y - 6})`} />
  </g>
);

/** Globo de pensamiento con texto, en coordenadas del lienzo. */
export const Globo: React.FC<{ x: number; y: number; p: number; texto: string[]; desdeX: number; desdeY: number }> = ({ x, y, p, texto, desdeX, desdeY }) => {
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      {[0.25, 0.5, 0.75].map((q, i) => <circle key={i} cx={desdeX + (x - desdeX) * q} cy={desdeY + (y + 120 - desdeY) * q} r={10 + i * 8} fill="#fff" stroke="#111" strokeWidth={4} />)}
      <g transform={`translate(${x}, ${y}) scale(${0.6 + 0.4 * Math.min(1, p)})`}>
        <ellipse cx={0} cy={0} rx={380} ry={150} fill="#fff" stroke="#111" strokeWidth={6} />
        {texto.map((l, i) => (
          <text key={i} x={0} y={-24 + i * 64 - (texto.length - 1) * 20} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={58} fill="#111">{l}</text>
        ))}
      </g>
    </g>
  );
};
