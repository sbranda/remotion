/** Dibujos en SVG del reel de Acoustic Kitty: el gato, las personas de los años 60 y los lugares. */
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { MAGENTA, ORO, lerp } from "./comun";

// ---------------------------------------------------------------- el gato (atigrado gris, ojos verdes, pecho y patas blancas)
export const GRIS = "#8d939a";
export const GRIS_OSC = "#4b5057";
export const GRIS_CLARO = "#c3c8cd";
export const BLANCO = "#f1f0ec";
export const VERDE_OJO = "#6fe07a";

/** Punto de la oreja (donde va el micrófono) relativo al origen del gato, sin escala, mirando a la derecha. */
export const OREJA_CAMINA: [number, number] = [192, -300];
export const OREJA_SENTADO: [number, number] = [50, -368];

/** Cabeza de perfil mirando a la derecha. */
const CabezaPerfil: React.FC<{ cx: number; cy: number; ojo?: "abierto" | "cerrado"; brillo?: number; parpadeo?: number }> = ({ cx, cy, ojo = "abierto", brillo = 0, parpadeo = 0 }) => (
  <g transform={`translate(${cx}, ${cy})`}>
    <path d="M -45 -30 L -30 -100 L 2 -48 Z" fill={GRIS_OSC} />
    <path d="M -8 -52 L 32 -102 L 50 -36 Z" fill={GRIS} />
    <path d="M 2 -56 L 30 -88 L 40 -44 Z" fill="#d79aa0" />
    <ellipse cx={0} cy={0} rx={64} ry={56} fill={GRIS} />
    <path d="M -30 -50 C -20 -30 -18 -20 -22 -6 M -6 -56 C 0 -36 2 -26 -2 -12 M 18 -52 C 20 -36 22 -28 18 -18" stroke={GRIS_OSC} strokeWidth={7} fill="none" strokeLinecap="round" />
    <ellipse cx={42} cy={22} rx={32} ry={24} fill={GRIS_CLARO} />
    <ellipse cx={30} cy={40} rx={26} ry={14} fill={BLANCO} />
    <path d="M 66 8 L 78 12 L 68 22 Z" fill="#c9777f" />
    <path d="M 60 30 L 120 20 M 60 34 L 122 38 M 58 38 L 112 54" stroke="#e9e9e4" strokeWidth={2.5} opacity={0.8} />
    {ojo === "abierto" && parpadeo < 0.5 ? (
      <g>
        <ellipse cx={30} cy={-10} rx={17} ry={13} fill={VERDE_OJO} />
        <ellipse cx={32} cy={-10} rx={4} ry={11} fill="#111" />
        <circle cx={36} cy={-15} r={3} fill="white" />
        {brillo > 0 && <circle cx={30} cy={-10} r={40} fill={VERDE_OJO} opacity={0.35 * brillo} filter="url(#blurSuave)" />}
      </g>
    ) : (
      <path d="M 14 -8 C 22 0 38 0 46 -8" stroke="#222" strokeWidth={5} fill="none" strokeLinecap="round" />
    )}
  </g>
);

/**
 * Gato de perfil mirando a la derecha. `pose`: camina, sentado o dormido. `fase` mueve las patas al caminar,
 * `cable` (0..1) dibuja el cable escondido que va de la cabeza a la cola, `cola` la levanta o baja.
 */
export const Gato: React.FC<{
  x: number; y: number; k?: number; pose?: "camina" | "sentado" | "dormido"; fase?: number; cable?: number; espejo?: boolean; brillo?: number;
  cola?: number; parpadeo?: number; silueta?: string; venda?: boolean; congelado?: boolean;
}> = ({ x, y, k = 1, pose = "camina", fase = 0, cable = 0, espejo, brillo = 0, cola = 0, parpadeo = 0, silueta, venda, congelado }) => {
  const c = silueta ?? GRIS;
  const co = silueta ?? GRIS_OSC;
  const b = silueta ?? BLANCO;
  if (pose === "dormido") {
    return (
      <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
        <ellipse cx={0} cy={6} rx={170} ry={18} fill="#000" opacity={0.25} />
        <ellipse cx={-10} cy={-66} rx={150} ry={68} fill={c} />
        {[-90, -50, -10, 30].map((sx) => <path key={sx} d={`M ${sx} -128 C ${sx + 14} -100 ${sx + 16} -70 ${sx + 6} -40`} stroke={co} strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <path d="M -150 -40 C -150 10 60 20 150 -10" stroke={c} strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d="M 120 -4 C 140 -10 150 -14 158 -12" stroke={co} strokeWidth={30} fill="none" strokeLinecap="round" />
        <ellipse cx={90} cy={-20} rx={30} ry={14} fill={b} />
        <g transform="translate(108, -78) rotate(18) scale(0.85)">
          <CabezaPerfil cx={0} cy={0} ojo="cerrado" />
        </g>
      </g>
    );
  }
  if (pose === "sentado") {
    return (
      <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
        <ellipse cx={0} cy={6} rx={130} ry={16} fill="#000" opacity={0.3} />
        <path d={`M -70 -16 C -160 ${-10 - cola * 60} -170 ${-40 - cola * 160} -120 ${-60 - cola * 220}`} stroke={c} strokeWidth={26} fill="none" strokeLinecap="round" />
        <ellipse cx={-10} cy={-120} rx={92} ry={122} fill={c} />
        {[-70, -40].map((sx) => <path key={sx} d={`M ${sx} -200 C ${sx - 10} -150 ${sx - 10} -100 ${sx} -60`} stroke={co} strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <ellipse cx={42} cy={-150} rx={36} ry={70} fill={b} />
        <rect x={20} y={-110} width={26} height={110} rx={12} fill={c} />
        <rect x={52} y={-110} width={26} height={110} rx={12} fill={c} />
        <ellipse cx={34} cy={-6} rx={18} ry={9} fill={b} />
        <ellipse cx={66} cy={-6} rx={18} ry={9} fill={b} />
        {!silueta && <CabezaPerfil cx={20} cy={-280} brillo={brillo} parpadeo={parpadeo} />}
        {silueta && <g><ellipse cx={20} cy={-280} rx={64} ry={56} fill={c} /><path d="M -25 -310 L -10 -380 L 22 -328 Z M 12 -332 L 52 -382 L 70 -316 Z" fill={c} /></g>}
        {venda && <rect x={-50} y={-250} width={34} height={46} rx={6} fill="#f3efe4" transform="rotate(-20 -33 -227)" />}
      </g>
    );
  }
  // camina
  const pata = (dx: number, ph: number, blanca: boolean) => {
    const sw = congelado ? 0 : Math.sin(fase + ph) * 16;
    const alza = congelado ? 0 : Math.max(0, Math.sin(fase + ph)) * 14;
    return (
      <g key={dx} transform={`rotate(${sw}, ${dx}, -130)`}>
        <rect x={dx - 13} y={-140} width={28} height={140 - alza} rx={13} fill={c} />
        <ellipse cx={dx + 4} cy={-6 - alza} rx={19} ry={9} fill={blanca ? b : c} />
      </g>
    );
  };
  const colaD = `M -140 -170 C ${-230} ${-190 + cola * 40} ${-260 + cola * 30} ${-310 + cola * 180} ${-210 + cola * 10} ${-400 + cola * 300}`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cx={0} cy={6} rx={170} ry={16} fill="#000" opacity={0.3} />
      {pata(-70, Math.PI, false)}
      {pata(70, 0, true)}
      <path d={colaD} stroke={c} strokeWidth={28} fill="none" strokeLinecap="round" />
      {!silueta && <path d={colaD} stroke={co} strokeWidth={28} fill="none" strokeDasharray="14 26" strokeDashoffset={-10} />}
      <ellipse cx={0} cy={-160} rx={160} ry={66} fill={c} />
      {!silueta && [-100, -60, -20, 20, 60].map((sx) => <path key={sx} d={`M ${sx} -222 C ${sx + 14} -190 ${sx + 16} -160 ${sx + 8} -128`} stroke={co} strokeWidth={11} fill="none" strokeLinecap="round" />)}
      <ellipse cx={128} cy={-150} rx={38} ry={52} fill={b} />
      {pata(-100, 0, false)}
      {pata(100, Math.PI, true)}
      {!silueta && <CabezaPerfil cx={165} cy={-240} brillo={brillo} parpadeo={parpadeo} />}
      {silueta && <g><ellipse cx={165} cy={-240} rx={64} ry={56} fill={c} /><path d="M 120 -270 L 135 -340 L 167 -288 Z M 157 -292 L 197 -342 L 215 -276 Z" fill={c} /></g>}
      {venda && <rect x={92} y={-262} width={30} height={44} rx={6} fill="#f3efe4" transform="rotate(-14 107 -240)" />}
      {cable > 0 && (
        <g>
          <path d={`M 110 -250 C 40 -226 -60 -224 -140 -190 ${colaD.replace("M -140 -170", "L -140 -170")}`} fill="none" stroke={MAGENTA} strokeWidth={26} strokeLinecap="round" opacity={0.45} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cable} filter="url(#blurSuave)" />
          <path d={`M 110 -250 C 40 -226 -60 -224 -140 -190 ${colaD.replace("M -140 -170", "L -140 -170")}`} fill="none" stroke="#ff8fb4" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cable} />
        </g>
      )}
    </g>
  );
};

/** Cara de gato de frente, grande, para el gancho y el cierre. `pupila` 0..1 dilata las pupilas. */
export const CaraGato: React.FC<{ cx: number; cy: number; k?: number; pupila?: number; parpadeo?: number; oreja?: number; brillo?: number }> = ({ cx, cy, k = 1, pupila = 0.3, parpadeo = 0, oreja = 0, brillo = 0 }) => {
  const ojo = (ox: number) => (
    <g>
      <ellipse cx={ox} cy={-30} rx={70} ry={60 * (1 - parpadeo)} fill={VERDE_OJO} />
      <ellipse cx={ox} cy={-30} rx={70} ry={60 * (1 - parpadeo)} fill="url(#brilloOro)" opacity={0.25} />
      <ellipse cx={ox} cy={-30} rx={lerp(10, 44, pupila)} ry={56 * (1 - parpadeo)} fill="#0c0c0c" />
      {parpadeo < 0.6 && <circle cx={ox + 22} cy={-56} r={12} fill="white" opacity={0.9} />}
      {brillo > 0 && <ellipse cx={ox} cy={-30} rx={110} ry={90} fill={VERDE_OJO} opacity={0.3 * brillo} filter="url(#blurFuerte)" />}
    </g>
  );
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${k})`}>
      <g transform={`rotate(${oreja * 12}, 250, -260)`}>
        <path d="M 120 -230 L 300 -470 L 360 -150 Z" fill={GRIS} />
        <path d="M 170 -230 L 290 -400 L 320 -190 Z" fill="#d79aa0" />
      </g>
      <path d="M -120 -230 L -300 -470 L -360 -150 Z" fill={GRIS} />
      <path d="M -170 -230 L -290 -400 L -320 -190 Z" fill="#d79aa0" />
      <ellipse cx={0} cy={0} rx={380} ry={330} fill={GRIS} />
      {/* la "M" de los atigrados en la frente */}
      <path d="M -110 -170 L -70 -270 L 0 -190 L 70 -270 L 110 -170" stroke={GRIS_OSC} strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {[-1, 1].map((sg) => (
        <g key={sg}>
          <path d={`M ${sg * 260} -120 C ${sg * 320} -100 ${sg * 350} -60 ${sg * 370} -20`} stroke={GRIS_OSC} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M ${sg * 250} -40 C ${sg * 310} -20 ${sg * 340} 20 ${sg * 360} 60`} stroke={GRIS_OSC} strokeWidth={16} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={0} cy={150} rx={190} ry={140} fill={GRIS_CLARO} />
      <ellipse cx={0} cy={230} rx={150} ry={80} fill={BLANCO} />
      {ojo(-140)}
      {ojo(140)}
      <path d="M -36 70 L 36 70 L 0 108 Z" fill="#d07a84" />
      <path d="M 0 108 L 0 140 M 0 140 C -20 170 -60 170 -76 150 M 0 140 C 20 170 60 170 76 150" stroke="#3b3b3b" strokeWidth={8} fill="none" strokeLinecap="round" />
      {[-1, 1].map((sg) => [0, 1, 2].map((i) => <path key={`${sg}${i}`} d={`M ${sg * 120} ${130 + i * 26} L ${sg * 420} ${90 + i * 50}`} stroke="#f4f4ef" strokeWidth={4} opacity={0.85} />))}
    </g>
  );
};

/** Mariposa que aletea. */
export const Mariposa: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => {
  const f = useCurrentFrame();
  const a = Math.abs(Math.sin(f / 3));
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <ellipse cx={-22 * a} cy={-10} rx={24 * a + 2} ry={30} fill={ORO} />
      <ellipse cx={22 * a} cy={-10} rx={24 * a + 2} ry={30} fill={ORO} />
      <ellipse cx={-16 * a} cy={22} rx={16 * a + 2} ry={18} fill="#ff9d3d" />
      <ellipse cx={16 * a} cy={22} rx={16 * a + 2} ry={18} fill="#ff9d3d" />
      <rect x={-3} y={-30} width={6} height={60} rx={3} fill="#2a1a10" />
    </g>
  );
};

// ---------------------------------------------------------------- personas de los años 60
export type Sombrero = "fedora" | "nada" | "gorro";
/**
 * Persona de pie mirando a la izquierda (espejo = mirando a la derecha). Origen en los pies.
 * `auriculares` y `barbijo` para agentes y veterinario; `brazo` cambia el gesto.
 */
export const Persona: React.FC<{
  x: number; y: number; k?: number; sombrero?: Sombrero; lentes?: boolean; saco?: string; corbata?: string; pelo?: string; inclina?: number;
  brazo?: "abajo" | "señala" | "pinza" | "oido" | "cabeza"; auriculares?: boolean; barbijo?: boolean; silueta?: string; espejo?: boolean; sentado?: boolean;
}> = ({ x, y, k = 1, sombrero = "fedora", lentes, saco = "#34373e", corbata = "#111", pelo = "#2a1d14", inclina = 0, brazo = "abajo", auriculares, barbijo, silueta, espejo, sentado }) => {
  const piel = silueta ?? "#e6c29c";
  const tela = silueta ?? saco;
  const oscuro = silueta ?? "#17181c";
  const blanco = silueta ?? "#f3efe6";
  return (
    <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={silueta ? 0 : 0.3} />
      {sentado ? (
        <g>
          <path d="M -34 -240 L -150 -240 L -150 0 L -120 0 L -120 -200 L -34 -200 Z" fill={oscuro} />
          <ellipse cx={-140} cy={-6} rx={30} ry={10} fill={silueta ?? "#0d0d0d"} />
        </g>
      ) : (
        <g>
          <rect x={-34} y={-240} width={30} height={240} fill={oscuro} />
          <rect x={6} y={-240} width={30} height={240} fill={oscuro} />
          <ellipse cx={-30} cy={-6} rx={30} ry={10} fill={silueta ?? "#0d0d0d"} />
          <ellipse cx={14} cy={-6} rx={28} ry={10} fill={silueta ?? "#0d0d0d"} />
        </g>
      )}
      <g transform={`rotate(${-inclina}, 0, -235)`}>
        <path d="M -56 -430 C -66 -380 -70 -300 -74 -215 L 74 -215 C 70 -300 66 -380 56 -430 Z" fill={tela} />
        <path d="M -18 -432 L 0 -380 L 18 -432 Z" fill={blanco} />
        <path d="M -6 -420 L 6 -420 L 4 -330 L 0 -322 L -4 -330 Z" fill={silueta ?? corbata} />
        {brazo === "abajo" && <path d="M -44 -415 C -64 -350 -70 -300 -66 -250 L -42 -250 C -40 -300 -30 -350 -22 -400 Z" fill={tela} />}
        {brazo === "abajo" && <circle cx={-54} cy={-242} r={15} fill={piel} />}
        {brazo === "señala" && (
          <g>
            <path d="M -40 -415 L -170 -420 L -168 -444 L -24 -440 Z" fill={tela} />
            <circle cx={-176} cy={-432} r={15} fill={piel} />
            <path d="M -186 -436 L -214 -438" stroke={piel} strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
        {brazo === "pinza" && (
          <g>
            <path d="M -40 -415 L -120 -330 L -100 -314 L -22 -396 Z" fill={tela} />
            <circle cx={-114} cy={-318} r={14} fill={piel} />
            <path d="M -120 -312 L -168 -262 M -112 -306 L -162 -258" stroke="#c9ced6" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {brazo === "oido" && (
          <g>
            <path d="M -40 -415 L -86 -455 L -74 -474 L -24 -438 Z" fill={tela} />
            <circle cx={-80} cy={-472} r={14} fill={piel} />
          </g>
        )}
        {brazo === "cabeza" && (
          <g>
            <path d="M -40 -415 L -70 -500 L -48 -508 L -24 -438 Z" fill={tela} />
            <circle cx={-58} cy={-512} r={14} fill={piel} />
          </g>
        )}
        <g>
          <rect x={-14} y={-450} width={28} height={24} fill={piel} />
          <circle cx={0} cy={-488} r={44} fill={piel} />
          <circle cx={-42} cy={-484} r={11} fill={piel} />
          {!silueta && <circle cx={-22} cy={-494} r={4.5} fill="#1a1410" />}
          {!silueta && <circle cx={12} cy={-486} r={9} fill="#d9ae86" />}
          {!silueta && !barbijo && <path d="M -40 -466 C -32 -462 -24 -464 -18 -468" stroke="#3a2a1e" strokeWidth={4} fill="none" />}
          {barbijo && <path d="M -46 -478 L 10 -478 L 14 -448 L -40 -446 Z" fill={silueta ?? "#cfe3e8"} />}
          {lentes && <rect x={-40} y={-506} width={30} height={22} rx={6} fill="none" stroke={silueta ?? "#111"} strokeWidth={5} />}
          {lentes && <line x1={-10} y1={-498} x2={16} y2={-500} stroke={silueta ?? "#111"} strokeWidth={4} />}
          {sombrero === "nada" && <path d="M -42 -506 C -32 -540 30 -545 44 -500 L 40 -478 C 30 -505 -10 -514 -42 -506 Z" fill={silueta ?? pelo} />}
          {sombrero === "fedora" && (
            <g fill={silueta ?? "#1c1d22"}>
              <ellipse cx={0} cy={-520} rx={70} ry={11} />
              <path d="M -40 -520 C -44 -560 -20 -575 0 -562 C 20 -575 44 -560 40 -520 Z" />
              <rect x={-41} y={-530} width={82} height={9} fill={silueta ?? "#5a5d66"} />
            </g>
          )}
          {sombrero === "gorro" && <path d="M -46 -500 C -50 -560 50 -560 46 -500 Z" fill={silueta ?? "#cfe3e8"} />}
          {auriculares && (
            <g>
              <path d="M -40 -500 C -40 -560 40 -560 40 -500" stroke={silueta ?? "#222"} strokeWidth={9} fill="none" />
              <rect x={-58} y={-506} width={22} height={36} rx={8} fill={silueta ?? "#222"} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- lugares
/** Calle de noche con edificios, ventanas encendidas, farol y vereda mojada. */
export const CalleNoche: React.FC<{ y0?: number; luces?: number }> = ({ y0 = 1240, luces = 1 }) => {
  const edificios = Array.from({ length: 7 }, (_, i) => ({ x: -40 + i * 170, w: 150 + random(`ew${i}`) * 40, h: 380 + random(`eh${i}`) * 420 }));
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#cieloNoche)" />
      <defs>
        <linearGradient id="cieloNoche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05070f" /><stop offset="0.6" stopColor="#14213a" /><stop offset="1" stopColor="#1d2b45" /></linearGradient>
      </defs>
      {edificios.map((e, i) => (
        <g key={i}>
          <rect x={e.x} y={y0 - e.h} width={e.w} height={e.h} fill="#0c1220" />
          {Array.from({ length: Math.floor(e.h / 70) }, (_, r) =>
            [0, 1, 2].map((c) => {
              const on = random(`v${i}${r}${c}`) > 0.62;
              return <rect key={`${r}${c}`} x={e.x + 22 + c * 42} y={y0 - e.h + 30 + r * 70} width={24} height={36} fill={on ? "#ffcf7a" : "#1a2236"} opacity={on ? 0.85 * luces : 1} />;
            }),
          )}
        </g>
      ))}
      <rect x={0} y={y0} width={1080} height={1920 - y0} fill="#10151f" />
      <rect x={0} y={y0} width={1080} height={14} fill="#3a4150" />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 150 - 20} y={y0 + 230} width={90} height={14} fill="#d8d2b0" opacity={0.35} />)}
      <g>
        <rect x={880} y={y0 - 620} width={14} height={620} fill="#1a1d24" />
        <path d={`M 887 ${y0 - 620} C 887 ${y0 - 680} 820 ${y0 - 690} 800 ${y0 - 650}`} stroke="#1a1d24" strokeWidth={12} fill="none" />
        <circle cx={800} cy={y0 - 640} r={200} fill="url(#farol)" opacity={luces} />
        <ellipse cx={800} cy={y0 + 60} rx={260} ry={60} fill="#ffd98a" opacity={0.18 * luces} />
      </g>
    </g>
  );
};

/** Guerra Fría: a la izquierda Washington (cúpula), a la derecha Moscú (torres con estrella), niebla al medio. */
export const DosMundos: React.FC<{ grieta?: number }> = ({ grieta = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={0} y={0} width={540} height={1920} fill="#1b3354" />
      <rect x={540} y={0} width={540} height={1920} fill="#4a1418" />
      <rect x={0} y={1200} width={1080} height={720} fill="#0a0d14" />
      {/* Capitolio */}
      <g transform="translate(270, 1200)" fill="#dfe8f2" opacity={0.9}>
        <rect x={-220} y={-120} width={440} height={120} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200 + i * 48} y={-110} width={16} height={100} fill="#9fb2c8" />)}
        <rect x={-120} y={-200} width={240} height={80} />
        <path d="M -110 -200 C -110 -360 110 -360 110 -200 Z" />
        <rect x={-14} y={-400} width={28} height={70} />
        <circle cx={0} cy={-410} r={14} />
      </g>
      {/* Kremlin */}
      <g transform="translate(810, 1200)" fill="#a8282c">
        <rect x={-260} y={-110} width={520} height={110} />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${-260 + i * 40} -110 l 10 -24 l 10 24 Z`} />)}
        <rect x={-40} y={-380} width={80} height={270} />
        <path d="M -50 -380 L 0 -520 L 50 -380 Z" fill="#6b1013" />
        <path d="M 0 -580 L 12 -548 L 46 -548 L 18 -528 L 28 -494 L 0 -514 L -28 -494 L -18 -528 L -46 -548 L -12 -548 Z" fill={ORO} />
        <rect x={-200} y={-260} width={60} height={150} />
        <path d="M -206 -260 L -170 -350 L -134 -260 Z" fill="#6b1013" />
        <rect x={150} y={-260} width={60} height={150} />
        <path d="M 144 -260 L 180 -350 L 216 -260 Z" fill="#6b1013" />
      </g>
      {/* niebla al medio */}
      <rect x={420} y={0} width={240} height={1920} fill="#9fc4e8" opacity={0.18 + 0.05 * Math.sin(f / 20)} filter="url(#blurFuerte)" />
      {grieta > 0 && <path d="M 540 300 L 520 520 L 560 700 L 515 900 L 555 1100 L 530 1300" stroke="#e8f2ff" strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - grieta} />}
    </g>
  );
};

/** Oficina oscura con escritorio, lámpara, grabador de cinta y fotos. */
export const Oficina: React.FC<{ cintas?: boolean }> = ({ cintas = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#0d1016" />
      <rect x={0} y={0} width={1080} height={1150} fill="#161b24" />
      <rect x={120} y={300} width={420} height={300} fill="#1f2632" stroke="#2c3442" strokeWidth={10} />
      <path d="M 120 450 L 540 450 M 330 300 L 330 600" stroke="#2c3442" strokeWidth={8} />
      <polygon points="420,640 660,640 900,1200 180,1200" fill="url(#lampara)" opacity={0.85} />
      <path d="M 500 560 L 580 560 L 620 640 L 460 640 Z" fill="#2f4a3a" />
      <rect x={536} y={440} width={8} height={120} fill="#222" />
      <rect x={0} y={1150} width={1080} height={70} fill="#3a2718" />
      <rect x={0} y={1220} width={1080} height={700} fill="#24180f" />
      {/* fotos */}
      {[[260, 1100, -8], [380, 1115, 6], [520, 1105, -3]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x}, ${y}) rotate(${r})`}>
          <rect x={-60} y={-44} width={120} height={88} fill="#e9e6df" />
          <rect x={-52} y={-36} width={104} height={60} fill="#5b5f66" />
          <path d="M -40 20 L -40 -10 L -10 -26 L 20 -10 L 20 20 Z M 26 20 L 26 0 L 44 -6 L 44 20 Z" fill="#33373d" />
        </g>
      ))}
      {/* grabador de cinta */}
      <g transform="translate(800, 1100)">
        <rect x={-150} y={-90} width={300} height={130} rx={10} fill="#3e3f44" />
        {[-70, 70].map((cx) => (
          <g key={cx} transform={`rotate(${cintas ? f * 6 : 0}, ${cx}, -30)`}>
            <circle cx={cx} cy={-30} r={50} fill="#1c1c1f" />
            <circle cx={cx} cy={-30} r={16} fill="#999" />
            {[0, 120, 240].map((a) => <rect key={a} x={cx - 4} y={-76} width={8} height={30} fill="#777" transform={`rotate(${a}, ${cx}, -30)`} />)}
          </g>
        ))}
      </g>
    </g>
  );
};

/** Edificio de embajada con columnas y escalinata. */
export const Embajada: React.FC<{ x?: number; y?: number; k?: number; tono?: string }> = ({ x = 540, y = 1150, k = 1, tono = "#bfb6a6" }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-480} y={-620} width={960} height={620} fill={tono} />
    <path d="M -520 -620 L 0 -800 L 520 -620 Z" fill={tono} />
    <path d="M -440 -640 L 0 -770 L 440 -640 Z" fill="#000" opacity={0.12} />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-420 + i * 116} y={-600} width={44} height={520} fill="#e3dccd" />)}
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-420 + i * 116 - 6} y={-610} width={56} height={20} fill="#d2c9b7" />)}
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-360 + i * 116} y={-520} width={50} height={150} fill="#2b2a2a" opacity={0.75} />)}
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-500 - i * 20} y={-80 + i * 20} width={1000 + i * 40} height={20} fill={i % 2 ? "#a79d8c" : "#b7ad9c"} />)}
  </g>
);

/** Árbol simple. */
export const Arbol: React.FC<{ x: number; y: number; k?: number; color?: string }> = ({ x, y, k = 1, color = "#1f3b26" }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-16} y={-260} width={32} height={260} fill="#2b1d12" />
    <circle cx={0} cy={-330} r={130} fill={color} />
    <circle cx={-90} cy={-270} r={90} fill={color} />
    <circle cx={90} cy={-270} r={90} fill={color} />
  </g>
);

/** Banco de plaza. */
export const Banco: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-170} y={-130} width={340} height={22} fill="#5a3b22" />
    <rect x={-170} y={-190} width={340} height={18} fill="#5a3b22" />
    <rect x={-160} y={-130} width={14} height={130} fill="#1b1b1b" />
    <rect x={146} y={-130} width={14} height={130} fill="#1b1b1b" />
  </g>
);

/** Camioneta oscura sin marcas, puerta lateral que se abre (`puerta` 0..1). */
export const Camioneta: React.FC<{ x: number; y: number; k?: number; puerta?: number }> = ({ x, y, k = 1, puerta = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={330} ry={22} fill="#000" opacity={0.4} />
    <path d="M -310 -60 L -310 -360 C -310 -380 -290 -390 -270 -390 L 180 -390 C 230 -390 260 -360 280 -300 L 320 -180 L 320 -60 Z" fill="#20252c" />
    <path d="M 190 -370 C 225 -370 245 -345 262 -300 L 280 -240 L 190 -240 Z" fill="#41566a" opacity={0.85} />
    <rect x={-260} y={-360} width={180} height={110} rx={6} fill="#33414f" opacity={0.7} />
    {/* hueco de la puerta */}
    <rect x={-50} y={-360} width={200} height={290} fill="#07090c" />
    <rect x={-50 + puerta * 190} y={-360} width={200} height={290} fill="#262c34" stroke="#14181d" strokeWidth={4} />
    <rect x={-30 + puerta * 190} y={-220} width={30} height={8} fill="#8b9099" />
    {[-200, 200].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-60} r={62} fill="#0c0c0c" />
        <circle cx={cx} cy={-60} r={26} fill="#777" />
      </g>
    ))}
  </g>
);

/** Taxi amarillo de frente con faros encendidos (`faros` 0..1). */
export const TaxiFrente: React.FC<{ x: number; y: number; k?: number; faros?: number }> = ({ x, y, k = 1, faros = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={10} rx={430} ry={40} fill="#000" opacity={0.5} />
    <path d="M -380 -60 L -380 -230 C -380 -260 -350 -280 -300 -290 L -240 -440 C -230 -470 -200 -480 -170 -480 L 170 -480 C 200 -480 230 -470 240 -440 L 300 -290 C 350 -280 380 -260 380 -230 L 380 -60 Z" fill="#f2c21b" />
    <path d="M -220 -300 L -170 -440 L 170 -440 L 220 -300 Z" fill="#26323f" />
    <rect x={-70} y={-520} width={140} height={44} rx={8} fill="#fff4c4" />
    <rect x={-200} y={-200} width={400} height={80} rx={10} fill="#bfc4c9" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-186 + i * 44} y={-190} width={14} height={60} fill="#7c828a" />)}
    {[-290, 290].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-170} r={52} fill="#fffbe6" />
        <circle cx={cx} cy={-170} r={260 * faros} fill="url(#faro)" opacity={faros} />
      </g>
    ))}
    <rect x={-390} y={-70} width={780} height={34} rx={10} fill="#9da3a9" />
    {[-300, 300].map((cx) => <rect key={cx} x={cx - 50} y={-40} width={100} height={60} rx={14} fill="#0c0c0c" />)}
  </g>
);

/** Sillón de cuero, biblioteca y micrófono de entrevista. */
export const Estudio: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#1c130d" />
    {Array.from({ length: 5 }, (_, r) => (
      <g key={r}>
        <rect x={0} y={260 + r * 190} width={1080} height={16} fill="#3a2414" />
        {Array.from({ length: 22 }, (_, i) => {
          const w = 30 + random(`lw${r}${i}`) * 22;
          const h = 120 + random(`lh${r}${i}`) * 40;
          const xs = i * 50;
          return <rect key={i} x={xs} y={260 + r * 190 - h} width={w} height={h} fill={["#5a2a1e", "#2e3b2a", "#2a3348", "#6b5320", "#40261a"][Math.floor(random(`lc${r}${i}`) * 5)]} />;
        })}
      </g>
    ))}
    <rect x={0} y={1180} width={1080} height={740} fill="#120c08" />
    <circle cx={540} cy={700} r={520} fill="url(#farol)" opacity={0.35} />
  </g>
);

/** Ventana con sol de la tarde y un alféizar. */
export const VentanaSol: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#5a3a24" />
    <rect x={140} y={300} width={800} height={760} fill="#ffd98a" />
    <circle cx={720} cy={520} r={130} fill="#fff3c0" />
    <circle cx={720} cy={520} r={320} fill="url(#farol)" />
    <path d="M 140 860 C 300 820 420 880 560 850 C 700 820 820 870 940 840 L 940 1060 L 140 1060 Z" fill="#7aa05a" opacity={0.8} />
    <path d="M 540 300 L 540 1060 M 140 680 L 940 680" stroke="#f3ead8" strokeWidth={22} />
    <rect x={120} y={280} width={840} height={800} fill="none" stroke="#f3ead8" strokeWidth={36} />
    <rect x={60} y={1080} width={960} height={60} fill="#f3ead8" />
    <rect x={60} y={1140} width={960} height={780} fill="#4a2f1c" />
    <polygon points="140,1080 940,1080 1080,1920 0,1920" fill="#ffd98a" opacity={0.18} />
    <g transform="translate(880, 1080)">
      <path d="M -50 0 L -40 -90 L 40 -90 L 50 0 Z" fill="#b5532f" />
      <path d="M 0 -90 C -40 -180 -90 -200 -100 -250 M 0 -90 C 20 -190 60 -220 90 -260 M 0 -90 C 0 -200 -10 -240 10 -300" stroke="#3e7a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** Escritorio con un documento viejo, lupa y foto de un gato. */
export const Escritorio: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#2a1a10" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 ${i * 170 + 40} C 300 ${i * 170 + 20} 700 ${i * 170 + 70} 1080 ${i * 170 + 40}`} stroke="#22150c" strokeWidth={6} fill="none" />)}
    <circle cx={540} cy={700} r={700} fill="url(#farol)" opacity={0.3} />
    <g transform="translate(830, 1180) rotate(10)">
      <rect x={-110} y={-90} width={220} height={180} fill="#ece7dc" />
      <rect x={-96} y={-76} width={192} height={130} fill="#6a6d72" />
      <g transform="translate(0, 50) scale(0.32)"><Gato x={0} y={0} pose="sentado" /></g>
    </g>
    <g transform="translate(200, 1240) rotate(-20)">
      <circle cx={0} cy={0} r={80} fill="#bcd4e6" opacity={0.35} stroke="#8a6a3a" strokeWidth={14} />
      <rect x={60} y={-14} width={140} height={28} rx={12} fill="#3a2414" transform="rotate(30)" />
    </g>
  </g>
);
