/** Dibujos SVG del reel "La lluvia de carne de Kentucky" (1876). Todo en coordenadas de 1080x1920. */
import React from "react";
import { random } from "remotion";

export const CARNE = "#b8323b";
export const CARNE_CLARA = "#e0737a";
export const GRASA = "#f2d4c2";

// ---------------------------------------------------------------- paisaje
/** Campo de Kentucky de día: cielo, sol, lomas, casita de madera, cerca y pasto. */
export const Granja: React.FC<{ y0?: number; sol?: number; casa?: boolean; tarde?: number }> = ({ y0 = 1250, sol = 1, casa = true, tarde = 0 }) => (
  <g>
    <defs>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tarde ? "#f2a65a" : "#4fa3e0"} />
        <stop offset="1" stopColor={tarde ? "#ffd9a0" : "#bfe3f7"} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#cielo)" />
    {sol > 0 && (
      <g opacity={sol}>
        <circle cx={850} cy={330} r={190} fill="url(#brilloOro)" opacity={0.6} />
        <circle cx={850} cy={330} r={80} fill="#fff3b0" />
      </g>
    )}
    <path d={`M 0 ${y0 - 120} C 200 ${y0 - 220} 420 ${y0 - 160} 560 ${y0 - 120} C 720 ${y0 - 80} 880 ${y0 - 210} 1080 ${y0 - 150} L 1080 ${y0} L 0 ${y0} Z`} fill="#7fae5a" />
    <path d={`M 0 ${y0 - 40} C 300 ${y0 - 110} 700 ${y0 - 30} 1080 ${y0 - 70} L 1080 ${y0 + 20} L 0 ${y0 + 20} Z`} fill="#6a9a48" />
    {casa && <Casa x={260} y={y0 - 20} k={0.9} />}
    <rect x={0} y={y0} width={1080} height={1920 - y0} fill="#5d8f3c" />
    {Array.from({ length: 40 }, (_, i) => (
      <path key={i} d={`M ${random(`p${i}`) * 1080} ${y0 + 40 + random(`q${i}`) * (1880 - y0)} l -8 -26 m 8 26 l 8 -30 m -8 30 l 2 -22`} stroke="#4a7a2e" strokeWidth={5} strokeLinecap="round" fill="none" />
    ))}
  </g>
);

export const Casa: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-190} y={-260} width={380} height={260} fill="#a0724a" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={-190} y1={-240 + i * 36} x2={190} y2={-240 + i * 36} stroke="#7a5236" strokeWidth={4} />)}
    <path d="M -230 -250 L 0 -420 L 230 -250 Z" fill="#5b3a2a" />
    <rect x={110} y={-440} width={44} height={110} fill="#6d4a3a" />
    <rect x={-40} y={-140} width={80} height={140} fill="#4a2e1f" />
    <rect x={-150} y={-200} width={80} height={70} fill="#fdf0c4" stroke="#4a2e1f" strokeWidth={8} />
    <rect x={70} y={-200} width={80} height={70} fill="#fdf0c4" stroke="#4a2e1f" strokeWidth={8} />
  </g>
);

/** Cerca de madera. `colgados` pone pedazos de carne colgando de los listones. */
export const Cerca: React.FC<{ y: number; colgados?: number }> = ({ y, colgados = 0 }) => (
  <g>
    {Array.from({ length: 8 }, (_, i) => (
      <rect key={i} x={20 + i * 150} y={y - 170} width={26} height={190} fill="#8a6440" stroke="#5a3f28" strokeWidth={4} />
    ))}
    <rect x={0} y={y - 140} width={1080} height={22} fill="#9a7450" stroke="#5a3f28" strokeWidth={4} />
    <rect x={0} y={y - 70} width={1080} height={22} fill="#9a7450" stroke="#5a3f28" strokeWidth={4} />
    {Array.from({ length: Math.round(colgados * 7) }, (_, i) => (
      <Pedazo key={i} x={90 + i * 140 + random(`cx${i}`) * 40} y={y - 112 + random(`cy${i}`) * 60} k={0.7 + random(`ck${i}`) * 0.5} rot={random(`cr${i}`) * 90} semilla={i} />
    ))}
  </g>
);

/** Un pedazo de carne cruda irregular, con una veta de grasa. */
export const Pedazo: React.FC<{ x: number; y: number; k?: number; rot?: number; semilla?: number }> = ({ x, y, k = 1, rot = 0, semilla = 0 }) => {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    const r = 26 + random(`pz${semilla}-${i}`) * 14;
    return `${Math.cos(a) * r * 1.2},${Math.sin(a) * r}`;
  });
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
      <polygon points={pts.join(" ")} fill={CARNE} stroke="#6e1a22" strokeWidth={4} strokeLinejoin="round" />
      <path d="M -20 -6 C -8 -14 6 2 22 -6" stroke={GRASA} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={-8} cy={-12} rx={10} ry={5} fill={CARNE_CLARA} opacity={0.7} />
    </g>
  );
};

/** Lluvia de pedazos que caen desde `desde` (segundos relativos `t`). `densidad` 0..1. */
export const LluviaCarne: React.FC<{ t: number; densidad?: number; suelo?: number; k?: number; n?: number; semilla?: string }> = ({ t, densidad = 1, suelo = 1900, k = 1, n = 40, semilla = "ll" }) => {
  if (t <= 0) return null;
  const vis = Math.round(n * Math.min(1, densidad));
  return (
    <g>
      {Array.from({ length: vis }, (_, i) => {
        const v = 520 + random(`${semilla}v${i}`) * 380;
        const largo = suelo + 200;
        const y = -100 + ((t * v + random(`${semilla}y${i}`) * largo) % largo);
        const x = random(`${semilla}x${i}`) * 1080 + Math.sin(t * 2 + i) * 20;
        return <Pedazo key={i} x={x} y={y} k={k * (0.6 + random(`${semilla}k${i}`) * 0.6)} rot={t * 120 * (random(`${semilla}r${i}`) - 0.5) + i * 40} semilla={i} />;
      })}
    </g>
  );
};

/** Pedazos ya caídos en el pasto (aparecen de a poco con `p`). */
export const EnElPasto: React.FC<{ p: number; y0: number; y1: number; n?: number }> = ({ p, y0, y1, n = 30 }) => (
  <g>
    {Array.from({ length: Math.round(n * p) }, (_, i) => (
      <Pedazo key={i} x={random(`gx${i}`) * 1080} y={y0 + random(`gy${i}`) * (y1 - y0)} k={0.55 + random(`gk${i}`) * 0.45} rot={random(`gr${i}`) * 360} semilla={i + 50} />
    ))}
  </g>
);

// ---------------------------------------------------------------- personas de 1876
/** La señora Crouch: vestido largo, delantal, cofia. `mira` 0..1 levanta la cabeza al cielo. */
export const Mujer: React.FC<{ x: number; y: number; k?: number; espejo?: boolean; mira?: number; revuelve?: number; susto?: number; paraguas?: number }> = ({ x, y, k = 1, espejo, mira = 0, revuelve = 0, susto = 0, paraguas = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
    <ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.25} />
    <path d="M -50 -400 C -70 -300 -110 -100 -120 0 L 120 0 C 110 -100 70 -300 50 -400 Z" fill="#4a5a8a" />
    <path d="M -40 -330 C -55 -220 -70 -100 -72 -10 L 72 -10 C 70 -100 55 -220 40 -330 Z" fill="#efe6d2" />
    <path d="M -52 -420 L 52 -420 L 46 -330 L -46 -330 Z" fill="#4a5a8a" />
    {/* brazo */}
    {paraguas > 0 ? (
      <g>
        <path d="M -40 -410 L -90 -470 L -74 -486 L -22 -430 Z" fill="#4a5a8a" />
        <circle cx={-84} cy={-482} r={14} fill="#e8c4a0" />
        <line x1={-84} y1={-470} x2={-84} y2={-700} stroke="#3a2a1e" strokeWidth={8} />
        <path d="M -330 -680 C -300 -860 130 -860 160 -680 C 110 -710 60 -710 10 -680 C -40 -710 -90 -710 -140 -680 C -190 -710 -250 -710 -330 -680 Z" fill="#c0283a" stroke="#6e1420" strokeWidth={6} opacity={paraguas} />
      </g>
    ) : susto > 0 ? (
      <g>
        <path d="M -40 -410 L -110 -500 L -94 -514 L -22 -430 Z" fill="#4a5a8a" />
        <circle cx={-104} cy={-512} r={14} fill="#e8c4a0" />
      </g>
    ) : (
      <g transform={`rotate(${Math.sin(revuelve) * 10}, -40, -400)`}>
        <path d="M -40 -410 L -120 -330 L -104 -314 L -22 -396 Z" fill="#4a5a8a" />
        <circle cx={-116} cy={-320} r={14} fill="#e8c4a0" />
        {revuelve !== 0 && <line x1={-116} y1={-320} x2={-190} y2={-200} stroke="#7a5236" strokeWidth={10} strokeLinecap="round" />}
      </g>
    )}
    <g transform={`rotate(${mira * 22}, 0, -440)`}>
      <rect x={-14} y={-450} width={28} height={30} fill="#e8c4a0" />
      <circle cx={0} cy={-485} r={42} fill="#e8c4a0" />
      <circle cx={-20} cy={-492} r={4.5} fill="#1a1410" />
      {susto > 0 ? <ellipse cx={-28} cy={-464} rx={7} ry={10 * susto + 2} fill="#5a2a1e" /> : <path d="M -38 -466 C -30 -462 -22 -464 -16 -468" stroke="#5a2a1e" strokeWidth={4} fill="none" />}
      <path d="M -50 -490 C -56 -560 60 -570 52 -486 C 40 -520 -20 -530 -50 -490 Z" fill="#f3efe6" />
      <path d="M -50 -490 C -60 -470 -58 -450 -50 -440" stroke="#f3efe6" strokeWidth={10} fill="none" />
      <path d="M 30 -520 C 60 -500 66 -470 50 -450" stroke="#6b4a32" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** Hombre del campo de 1876: sombrero de ala ancha, barba, tiradores. `boca` acerca la mano a la boca (0..1). */
export const Hombre: React.FC<{ x: number; y: number; k?: number; espejo?: boolean; camisa?: string; barba?: string; boca?: number; asco?: number; señala?: boolean }> = ({ x, y, k = 1, espejo, camisa = "#d9cfb8", barba = "#5a3a22", boca = 0, asco = 0, señala }) => {
  const piel = "#e3b98f";
  const ax = -40 + boca * 30, ay = -320 - boca * 150;
  return (
    <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={0.25} />
      <rect x={-34} y={-240} width={30} height={240} fill="#4a3a2c" />
      <rect x={6} y={-240} width={30} height={240} fill="#4a3a2c" />
      <ellipse cx={-30} cy={-6} rx={30} ry={10} fill="#2a1c12" />
      <ellipse cx={14} cy={-6} rx={28} ry={10} fill="#2a1c12" />
      <path d="M -56 -430 C -66 -380 -70 -300 -70 -225 L 70 -225 C 70 -300 66 -380 56 -430 Z" fill={camisa} />
      <line x1={-30} y1={-430} x2={-26} y2={-225} stroke="#3a2a1e" strokeWidth={8} />
      <line x1={30} y1={-430} x2={26} y2={-225} stroke="#3a2a1e" strokeWidth={8} />
      {señala ? (
        <g>
          <path d="M -40 -415 L -170 -470 L -162 -492 L -24 -440 Z" fill={camisa} />
          <circle cx={-176} cy={-480} r={15} fill={piel} />
        </g>
      ) : (
        <g>
          <path d={`M -44 -415 Q ${ax - 40} ${(ay - 415) / 2} ${ax} ${ay}`} stroke={camisa} strokeWidth={26} fill="none" strokeLinecap="round" />
          <circle cx={ax} cy={ay} r={15} fill={piel} />
          {boca > 0 && <Pedazo x={ax - 14} y={ay - 16} k={0.45} rot={30} semilla={7} />}
        </g>
      )}
      <rect x={-14} y={-450} width={28} height={24} fill={piel} />
      <circle cx={0} cy={-488} r={44} fill={piel} />
      <circle cx={-42} cy={-484} r={11} fill={piel} />
      {asco > 0 ? (
        <path d="M -30 -500 l 12 6 l -12 6" stroke="#1a1410" strokeWidth={4.5} fill="none" />
      ) : (
        <circle cx={-22} cy={-494} r={4.5} fill="#1a1410" />
      )}
      <path d="M -44 -470 C -46 -420 -10 -410 20 -440 C 24 -456 10 -462 0 -460 C -16 -452 -30 -460 -44 -470 Z" fill={barba} />
      {asco > 0 && <path d={`M -36 -458 q 8 ${-6 * asco} 16 0`} stroke="#6e1a22" strokeWidth={4} fill="none" />}
      <g fill="#3a2a1e">
        <ellipse cx={0} cy={-522} rx={84} ry={13} />
        <path d="M -42 -522 C -46 -566 -20 -578 0 -572 C 20 -578 46 -566 42 -522 Z" />
      </g>
    </g>
  );
};

/** Olla de hierro sobre un fuego (para hacer jabón). */
export const Olla: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-50 + i * 50} 0 C ${-70 + i * 50} ${-60 - Math.sin(f / 3 + i) * 20} ${-20 + i * 50} ${-80 - Math.cos(f / 4 + i) * 20} ${-30 + i * 50} ${-130 - Math.sin(f / 5 + i) * 15} C ${-10 + i * 50} -70 ${-20 + i * 50} -30 ${-50 + i * 50} 0 Z`} fill={i === 1 ? "#ffd04a" : "#ff7a2a"} filter="url(#blurLlama)" />
    ))}
    <line x1={-110} y1={10} x2={-80} y2={-200} stroke="#3a2a1e" strokeWidth={10} />
    <line x1={110} y1={10} x2={80} y2={-200} stroke="#3a2a1e" strokeWidth={10} />
    <path d="M -100 -170 C -110 -60 110 -60 100 -170 Z" fill="#1d1d20" />
    <ellipse cx={0} cy={-170} rx={100} ry={22} fill="#2c2c30" />
    <ellipse cx={0} cy={-168} rx={86} ry={16} fill="#d8cfa8" />
    {[0, 1].map((i) => (
      <circle key={i} cx={-30 + i * 50} cy={-210 - ((f * 1.5 + i * 30) % 60)} r={14 + ((f + i * 20) % 30) / 3} fill="#fff" opacity={0.25 * (1 - ((f * 1.5 + i * 30) % 60) / 60)} />
    ))}
  </g>
);

// ---------------------------------------------------------------- buitres
/**
 * Buitre americano (jote): cuerpo negro, cabeza pelada roja. `pose` "vuela" (alas abiertas, `aleteo` 0..1) o "parado".
 * `vomita` 0..1 dibuja el chorro que sale del pico.
 */
export const Buitre: React.FC<{ x: number; y: number; k?: number; pose?: "vuela" | "parado" | "come"; aleteo?: number; espejo?: boolean; vomita?: number; silueta?: boolean; panza?: number }> = ({ x, y, k = 1, pose = "vuela", aleteo = 0, espejo, vomita = 0, silueta, panza = 0 }) => {
  const negro = "#17141a";
  const pluma = silueta ? negro : "#3a3440";
  const cabeza = silueta ? negro : "#c8423a";
  if (pose === "vuela") {
    const a = Math.sin(aleteo * Math.PI * 2) * 40;
    return (
      <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
        <path d={`M -20 -10 C -120 ${-60 - a} -260 ${-50 - a} -330 ${-10 - a * 1.2} C -280 ${10 - a * 0.6} -250 ${20 - a * 0.4} -220 ${18 - a * 0.3} C -230 ${30} -180 30 -20 20 Z`} fill={negro} />
        <path d={`M 20 -10 C 120 ${-60 - a} 260 ${-50 - a} 330 ${-10 - a * 1.2} C 280 ${10 - a * 0.6} 250 ${20 - a * 0.4} 220 ${18 - a * 0.3} C 230 30 180 30 20 20 Z`} fill={negro} />
        {!silueta && <path d={`M -40 16 C -150 26 -240 ${22 - a * 0.3} -300 ${0 - a}`} stroke={pluma} strokeWidth={10} fill="none" />}
        {!silueta && <path d={`M 40 16 C 150 26 240 ${22 - a * 0.3} 300 ${0 - a}`} stroke={pluma} strokeWidth={10} fill="none" />}
        <ellipse cx={0} cy={6} rx={46} ry={34 + panza * 10} fill={negro} />
        <path d="M -24 30 L 0 70 L 24 30 Z" fill={negro} />
        <circle cx={0} cy={-36} r={20} fill={cabeza} />
        <path d="M -8 -24 L 0 -6 L 8 -24 Z" fill={silueta ? negro : "#efe2c8"} />
        {vomita > 0 && (
          <g>
            <path d={`M -10 -6 C -30 ${60 * vomita} 20 ${120 * vomita} -10 ${200 * vomita}`} stroke={CARNE} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.9} />
            {vomita > 0.5 && <Pedazo x={-16} y={220 * vomita} k={0.6} rot={40} semilla={3} />}
          </g>
        )}
      </g>
    );
  }
  const baja = pose === "come" ? 1 : 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cx={0} cy={4} rx={90} ry={12} fill="#000" opacity={0.25} />
      <path d="M -10 -10 L -16 0 M 14 -10 L 18 0" stroke={silueta ? negro : "#d8c8b0"} strokeWidth={8} />
      <path d={`M -90 -60 C -110 -170 40 ${-230 - panza * 20} 80 -140 C 100 -100 60 -30 -10 -20 C -50 -20 -80 -30 -90 -60 Z`} fill={negro} />
      <path d={`M -80 -80 C -60 -150 20 -190 60 -140`} stroke={pluma} strokeWidth={12} fill="none" />
      <path d="M -90 -60 L -150 -20 L -96 -40 Z" fill={negro} />
      <g transform={`rotate(${baja * 70}, 70, -150)`}>
        <path d="M 60 -160 C 80 -200 90 -220 100 -240" stroke={cabeza} strokeWidth={18} strokeLinecap="round" fill="none" />
        <circle cx={104} cy={-250} r={22} fill={cabeza} />
        <path d="M 120 -258 L 150 -246 L 122 -238 Z" fill={silueta ? negro : "#efe2c8"} />
        {!silueta && <circle cx={108} cy={-256} r={4} fill="#111" />}
        {!silueta && <path d="M 56 -150 C 70 -170 90 -170 96 -160" stroke="#2a2430" strokeWidth={16} fill="none" />}
      </g>
    </g>
  );
};

/** Animal muerto (una oveja tumbada) para el banquete de los buitres. `comido` 0..1. */
export const Oveja: React.FC<{ x: number; y: number; k?: number; comido?: number }> = ({ x, y, k = 1, comido = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={0} rx={200} ry={20} fill="#000" opacity={0.25} />
    {Array.from({ length: 9 }, (_, i) => (
      <circle key={i} cx={-140 + i * 32} cy={-50 - Math.sin((i / 8) * Math.PI) * 50} r={44} fill="#e9e2d2" />
    ))}
    <ellipse cx={0} cy={-50} rx={150} ry={50} fill="#e9e2d2" />
    {comido > 0 && <ellipse cx={20} cy={-60} rx={90 * comido} ry={36 * comido} fill={CARNE} stroke="#6e1a22" strokeWidth={5} />}
    {comido > 0.4 && [0, 1, 2].map((i) => <path key={i} d={`M ${-30 + i * 30} -70 C ${-20 + i * 30} -40 ${-30 + i * 30} -40 ${-20 + i * 30} -30`} stroke={GRASA} strokeWidth={8} fill="none" />)}
    <ellipse cx={-190} cy={-30} rx={50} ry={34} fill="#3a3430" />
    <path d="M -170 -60 L -150 -90 L -160 -50 Z" fill="#3a3430" />
    <path d="M -210 -40 l 10 10 m 0 -10 l -10 10" stroke="#e9e2d2" strokeWidth={4} />
    {[0, 1].map((i) => <rect key={i} x={60 + i * 50} y={-20} width={90} height={14} rx={7} fill="#3a3430" transform={`rotate(-10, ${60 + i * 50}, -20)`} />)}
  </g>
);

// ---------------------------------------------------------------- objetos
/** Diario de 1876 con titular. */
export const Diario: React.FC<{ x: number; y: number; k?: number; rot?: number; titulo: string; nombre?: string }> = ({ x, y, k = 1, rot = 0, titulo, nombre = "THE DAILY NEWS" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-260} y={-340} width={520} height={680} fill="#eee4cc" stroke="#8a7a5a" strokeWidth={4} />
    <text x={0} y={-270} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={46} fill="#222">{nombre}</text>
    <line x1={-230} y1={-245} x2={230} y2={-245} stroke="#222" strokeWidth={4} />
    <text x={0} y={-185} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={56} fill="#111">{titulo}</text>
    <line x1={-230} y1={-150} x2={230} y2={-150} stroke="#222" strokeWidth={2} />
    {Array.from({ length: 13 }, (_, i) => (
      <g key={i}>
        <rect x={-230} y={-120 + i * 34} width={210} height={12} fill="#9a9080" />
        <rect x={20} y={-120 + i * 34} width={210 - (i % 4) * 30} height={12} fill="#9a9080" />
      </g>
    ))}
  </g>
);

/** Vista por el microscopio: círculo con células de pulmón (alvéolos), músculo (fibras) o cartílago (células en lagunas). */
export const Microscopio: React.FC<{ cx: number; cy: number; r: number; tejido: "pulmon" | "musculo" | "cartilago"; f: number }> = ({ cx, cy, r, tejido, f }) => {
  const id = `vista-${tejido}`;
  return (
    <g>
      <defs>
        <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 30} fill="#0c0c0e" />
      <g clipPath={`url(#${id})`}>
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={tejido === "cartilago" ? "#d9d0ee" : "#f4d6dc"} />
        {tejido === "pulmon" &&
          Array.from({ length: 30 }, (_, i) => (
            <ellipse key={i} cx={cx - r + random(`al${i}`) * r * 2} cy={cy - r + random(`am${i}`) * r * 2} rx={40 + random(`an${i}`) * 40} ry={30 + random(`ao${i}`) * 30} fill="#fff6f4" stroke="#c4607a" strokeWidth={8} />
          ))}
        {tejido === "musculo" &&
          Array.from({ length: 14 }, (_, i) => (
            <g key={i}>
              <rect x={cx - r} y={cy - r + i * (r / 7)} width={r * 2} height={r / 7 - 8} fill="#d8707e" transform={`rotate(-12, ${cx}, ${cy})`} />
              {Array.from({ length: 16 }, (_, j) => <line key={j} x1={cx - r + j * (r / 8)} y1={cy - r + i * (r / 7)} x2={cx - r + j * (r / 8)} y2={cy - r + (i + 1) * (r / 7) - 8} stroke="#a84858" strokeWidth={4} transform={`rotate(-12, ${cx}, ${cy})`} />)}
            </g>
          ))}
        {tejido === "cartilago" &&
          Array.from({ length: 22 }, (_, i) => {
            const x = cx - r + random(`ca${i}`) * r * 2, y = cy - r + random(`cb${i}`) * r * 2;
            return (
              <g key={i}>
                <ellipse cx={x} cy={y} rx={34} ry={26} fill="#f6f2ff" stroke="#8a78b8" strokeWidth={4} />
                <circle cx={x} cy={y} r={10} fill="#5a3a8a" />
              </g>
            );
          })}
        <circle cx={cx + Math.sin(f / 20) * 10} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={60} opacity={0.35} filter="url(#blurSuave)" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a2a2e" strokeWidth={14} />
    </g>
  );
};

/** Frasco de vidrio con un pedacito de carne en alcohol y su etiqueta vieja. */
export const Frasco: React.FC<{ x: number; y: number; k?: number; brillo?: number; f: number }> = ({ x, y, k = 1, brillo = 0, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    {brillo > 0 && <circle cx={0} cy={-260} r={380} fill="url(#brilloOro)" opacity={0.35 * brillo} />}
    <ellipse cx={0} cy={10} rx={200} ry={26} fill="#000" opacity={0.3} />
    <rect x={-150} y={-560} width={300} height={60} rx={10} fill="#3a3430" />
    <rect x={-170} y={-500} width={340} height={500} rx={40} fill="#cfe6e0" opacity={0.35} stroke="#e8f4f0" strokeWidth={6} />
    <rect x={-160} y={-400} width={320} height={390} rx={34} fill="#e8d890" opacity={0.35} />
    <g transform={`translate(0, ${-220 + Math.sin(f / 25) * 8}) rotate(${Math.sin(f / 40) * 8})`}>
      <Pedazo x={0} y={0} k={1.6} semilla={11} />
    </g>
    <rect x={-130} y={-140} width={260} height={100} fill="#efe2c0" stroke="#8a7a5a" strokeWidth={4} transform="rotate(-3)" />
    <text x={0} y={-100} textAnchor="middle" fontFamily="'Reel Elite'" fontSize={30} fill="#3a2a1e" transform="rotate(-3)">OLYMPIA SPRINGS</text>
    <text x={0} y={-62} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={34} fill="#3a2a1e" transform="rotate(-3)">meat · 1876</text>
    <path d="M -130 -470 C -140 -380 -140 -200 -130 -60" stroke="#fff" strokeWidth={14} opacity={0.4} fill="none" strokeLinecap="round" />
  </g>
);

/** Estante de museo con frascos detrás. */
export const Museo: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#2a2420" />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#lampara)" opacity={0.5} />
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x={0} y={760 + r * 420} width={1080} height={26} fill="#5a4030" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={40 + i * 180 + r * 60} y={600 + r * 420} width={100} height={160} rx={14} fill="#b8d4cc" opacity={0.25} stroke="#d8ece6" strokeWidth={3} />
        ))}
      </g>
    ))}
    <rect x={0} y={1460} width={1080} height={460} fill="#4a3428" />
  </g>
);

/** Avioneta (Cessna) vista de costado. */
export const Avioneta: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <path d="M -220 0 C -220 -40 120 -50 200 -20 C 230 -10 230 20 200 26 C 100 40 -200 30 -220 0 Z" fill="#f4f4f0" stroke="#555" strokeWidth={4} />
    <path d="M -220 -4 L -280 -90 L -240 -90 L -170 -10 Z" fill="#c0283a" />
    <rect x={-80} y={-60} width={220} height={18} rx={8} fill="#e0e0dc" stroke="#555" strokeWidth={3} />
    <path d="M 60 -40 L 150 -36 L 140 -6 L 60 -10 Z" fill="#8ec8f0" />
    <path d="M -200 6 L 200 6" stroke="#c0283a" strokeWidth={8} />
    <rect x={222} y={-30 + Math.sin(f) * 30} width={8} height={60 - Math.abs(Math.sin(f)) * 40} fill="#333" opacity={0.7} />
    <circle cx={60} cy={40} r={16} fill="#333" />
    <line x1={60} y1={26} x2={40} y2={6} stroke="#555" strokeWidth={5} />
  </g>
);

/** Paquetito de carne seca envuelto (jerky). */
export const Jerky: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-40} y={-22} width={80} height={44} rx={6} fill="#f2c94c" stroke="#8a6a1a" strokeWidth={4} />
    <path d="M -28 -6 C -10 -14 10 6 28 -4 M -28 8 C -10 0 10 18 28 8" stroke="#7a3a1a" strokeWidth={6} fill="none" />
  </g>
);

/** Banderines de festival. */
export const Banderines: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M 0 ${y} Q 540 ${y + 120} 1080 ${y}`} stroke="#333" strokeWidth={4} fill="none" />
    {Array.from({ length: 12 }, (_, i) => {
      const x = 45 + i * 90;
      const q = x / 1080;
      const yy = y + 4 * 120 * q * (1 - q) * 1;
      return <path key={i} d={`M ${x - 30} ${yy} L ${x + 30} ${yy} L ${x} ${yy + 60} Z`} fill={["#c0283a", "#f2c94c", "#2f8fd1", "#2fd17a"][i % 4]} />;
    })}
  </g>
);
