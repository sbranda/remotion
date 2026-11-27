// Reel de 90 s: osteoporosis, "el ladrón silencioso" de hueso, estilo cómic.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, COMIC, Emoji, Globo, K, ListaStickers, Pagina, Pop, ReelComic, SANS, Sello, Sticker, TituloComic, clamp, useSacudida } from "../salud/comic";

const FPS = 30;
const HUESO = "#fff6e3";

// ─── El hueso por dentro: un panal que se agujerea ─────────────────────────
const AGUJEROS = Array.from({ length: 48 }).map((_, i) => ({
  x: 70 + (i % 8) * 95 + (Math.floor(i / 8) % 2) * 47,
  y: 60 + Math.floor(i / 8) * 62,
  base: 9 + ((i * 7) % 5),
  extra: 10 + ((i * 13) % 14),
}));

const Panal: React.FC<{ robo: number; ladron?: boolean; ancho?: number }> = ({ robo, ladron = false, ancho = 820 }) => {
  const frame = useCurrentFrame();
  const lx = 60 + ((frame * 4) % 720);
  return (
    <svg width={ancho} height={ancho * 0.5} viewBox="0 0 820 410" style={{ overflow: "visible" }}>
      <rect x={10} y={10} width={800} height={390} rx={60} fill={HUESO} stroke={K.negro} strokeWidth={8} />
      {AGUJEROS.map((a, i) => (
        <ellipse key={i} cx={a.x} cy={a.y} rx={a.base + a.extra * robo} ry={(a.base + a.extra * robo) * 0.8} fill="#e8c9a0" stroke="#b08a5a" strokeWidth={3} />
      ))}
      {ladron && (
        <g transform={`translate(${lx} ${330 + Math.sin(frame / 3) * 6})`}>
          <text fontSize={90} x={-45} y={0}>
            🦹
          </text>
          <text fontSize={44} x={30} y={-50}>
            🦴
          </text>
        </g>
      )}
    </svg>
  );
};

// ─── La balanza de la obra ──────────────────────────────────────────────────
const Balanza: React.FC<{ inclina: number }> = ({ inclina }) => {
  // inclina: -1 gana construir (izquierda baja), +1 gana demoler (derecha baja)
  const ang = inclina * 14;
  return (
    <svg width={820} height={360} viewBox="0 0 820 360" style={{ overflow: "visible", marginTop: 50 }}>
      <path d="M410 340 L360 340 L410 150 L460 340 Z" fill={K.amarillo} stroke={K.negro} strokeWidth={7} strokeLinejoin="round" />
      <g transform={`rotate(${ang} 410 150)`}>
        <rect x={90} y={138} width={640} height={24} rx={12} fill={K.blanco} stroke={K.negro} strokeWidth={6} />
        <g transform={`rotate(${-ang} 170 110)`}>
          <circle cx={170} cy={80} r={78} fill={K.lima} stroke={K.negro} strokeWidth={6} />
          <text x={170} y={110} textAnchor="middle" fontSize={84}>
            👷
          </text>
        </g>
        <g transform={`rotate(${-ang} 650 110)`}>
          <circle cx={650} cy={80} r={78} fill={K.rosa} stroke={K.negro} strokeWidth={6} />
          <text x={650} y={110} textAnchor="middle" fontSize={84}>
            🦹
          </text>
        </g>
      </g>
    </svg>
  );
};

// ─── La cuenta del banco de hueso a lo largo de la vida ────────────────────
const masa = (edad: number, pico: number) => {
  if (edad <= 30) return pico * Math.sin((edad / 30) * (Math.PI / 2));
  if (edad <= 40) return pico;
  return pico - 0.06 * Math.pow(edad - 40, 1.9);
};

const Banco: React.FC<{ p: number; bajo: number }> = ({ p, bajo }) => {
  const X = (e: number) => 70 + e * 9.5;
  const Y = (m: number) => 330 - m * 2.9;
  const camino = (pico: number) =>
    Array.from({ length: 81 })
      .map((_, e) => `${e ? "L" : "M"}${X(e).toFixed(1)} ${Y(masa(e, pico)).toFixed(1)}`)
      .join(" ");
  const umbral = 52;
  return (
    <svg width={860} height={420} viewBox="0 0 860 420" style={{ overflow: "visible" }}>
      {/* zona de fractura */}
      <rect x={70} y={Y(umbral)} width={760} height={330 - Y(umbral)} fill={K.rojo} opacity={0.18} />
      <line x1={70} y1={Y(umbral)} x2={830} y2={Y(umbral)} stroke={K.rojo} strokeWidth={5} strokeDasharray="14 10" />
      <text x={X(45)} y={Y(umbral) + 42} textAnchor="middle" fontFamily={COMIC} fontSize={34} fill={K.rojo}>
        ZONA DE FRACTURAS
      </text>
      {/* ejes */}
      <line x1={70} y1={330} x2={840} y2={330} stroke={K.negro} strokeWidth={5} />
      <line x1={70} y1={330} x2={70} y2={20} stroke={K.negro} strokeWidth={5} />
      {[0, 20, 30, 50, 70].map((e) => (
        <text key={e} x={X(e)} y={372} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={28} fill={K.negro}>
          {e}
        </text>
      ))}
      <text x={455} y={410} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill={K.negro}>
        edad (años)
      </text>
      {/* etapa de ahorro */}
      <rect x={X(0)} y={20} width={X(30) - X(0)} height={310} fill={K.lima} opacity={0.18} />
      <text x={X(15)} y={50} textAnchor="middle" fontFamily={COMIC} fontSize={34} fill={K.negro}>
        AHORRÁS 💰
      </text>
      {/* curvas */}
      <path d={camino(100)} stroke={K.negro} strokeWidth={14} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
      <path d={camino(100)} stroke={K.verde} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
      <g opacity={bajo}>
        <path d={camino(78)} stroke={K.negro} strokeWidth={14} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bajo} strokeLinecap="round" />
        <path d={camino(78)} stroke={K.rosa} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bajo} strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const sac = useSacudida(70, 16, 16);
  return (
    <Pagina gap={30} centro>
      <div style={{ transform: `translateX(${Math.sin(frame / 6) * 40}px)` }}>
        <Pop desde={0}>
          <Emoji e="🦹" size={170} />
        </Pop>
      </div>
      <Pop desde={10}>
        <TituloComic size={88}>Hay un ladrón que te roba hueso…</TituloComic>
      </Pop>
      <div style={{ transform: `translateX(${sac}px)` }}>
        <Pop desde={65} giro={-3}>
          <Sticker color={K.amarillo} style={{ padding: "10px 30px", fontFamily: COMIC, fontSize: 70, letterSpacing: 2 }}>
            …¡Y NO HACE RUIDO! 🤫
          </Sticker>
        </Pop>
      </div>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => {
  const frame = useCurrentFrame();
  const robo = interpolate(frame, [110, 300], [0, 1], clamp);
  return (
    <Pagina gap={22}>
      <Pop desde={0}>
        <TituloComic size={80}>OSTEOPOROSIS</TituloComic>
      </Pop>
      <Pop desde={15}>
        <Sticker style={{ padding: "8px 24px", fontSize: 34, fontWeight: 800 }}>“osteo” = hueso · “poro” = agujero</Sticker>
      </Pop>
      <Pop desde={30}>
        <Sticker color={robo > 0.5 ? K.rosa : K.lima} style={{ padding: "6px 24px", fontFamily: COMIC, fontSize: 52, letterSpacing: 2 }}>
          {robo > 0.5 ? "CON OSTEOPOROSIS" : "HUESO SANO"}
        </Sticker>
      </Pop>
      <Panal robo={robo} ladron={frame > 100 && frame < 320} />
      <Pop desde={300} giro={-1.5}>
        <Globo size={36} ancho={880}>
          Por dentro el hueso es un panal. Si se agujerea, se vuelve frágil… y se rompe con un golpe menor.
        </Globo>
      </Pop>
    </Pagina>
  );
};

// ─── 3. Silencioso ──────────────────────────────────────────────────────────
const Silencioso: React.FC = () => (
  <Pagina gap={28}>
    <Pop desde={0}>
      <TituloComic size={80}>¿Por qué “silencioso”?</TituloComic>
    </Pop>
    <Pop desde={25} giro={-1.5}>
      <Sticker style={{ width: 920, padding: "18px 26px", fontSize: 40, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
        No duele. No se ve. Muchas veces el primer aviso es… <span style={{ background: K.rosa, padding: "0 8px" }}>una fractura</span> 💥
      </Sticker>
    </Pop>
    <div style={{ display: "flex", gap: 18 }}>
      {[
        { e: "🦵", t: "Cadera" },
        { e: "✋", t: "Muñeca" },
        { e: "🧍", t: "Columna: perdés altura y te encorvás" },
      ].map((x, i) => (
        <Pop key={x.t} desde={110 + i * 35} giro={i % 2 ? 3 : -3}>
          <Sticker color={[K.amarillo, K.celeste, K.lima][i]} style={{ width: 290, height: 250, padding: 14, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Emoji e={x.e} size={80} />
            <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15 }}>{x.t}</div>
          </Sticker>
        </Pop>
      ))}
    </div>
  </Pagina>
);

// ─── 4. Una obra que nunca termina ──────────────────────────────────────────
const Obra: React.FC = () => {
  const frame = useCurrentFrame();
  const etapas = [
    { hasta: 120, edad: "15 años", inclina: -1, txt: "Construís más de lo que se rompe" },
    { hasta: 240, edad: "35 años", inclina: 0, txt: "Empate" },
    { hasta: 999, edad: "60 años", inclina: 1, txt: "Se rompe más de lo que se construye" },
  ];
  const e = etapas.find((x) => frame < x.hasta) ?? etapas[2];
  const prev = etapas.indexOf(e) > 0 ? etapas[etapas.indexOf(e) - 1] : e;
  const desde = etapas.indexOf(e) > 0 ? prev.hasta : 0;
  const inclina = interpolate(frame, [desde, desde + 20], [prev === e ? e.inclina : prev.inclina, e.inclina], clamp);
  return (
    <Pagina gap={20}>
      <Pop desde={0}>
        <TituloComic size={74}>Tu hueso es una obra en construcción 🚧</TituloComic>
      </Pop>
      <div style={{ display: "flex", gap: 18 }}>
        <Pop desde={20} giro={-2}>
          <Sticker color={K.lima} style={{ width: 440, padding: "10px 14px", fontSize: 30, fontWeight: 800, textAlign: "center" }}>
            👷 Constructores (osteoblastos)
          </Sticker>
        </Pop>
        <Pop desde={35} giro={2}>
          <Sticker color={K.rosa} style={{ width: 440, padding: "10px 14px", fontSize: 30, fontWeight: 800, textAlign: "center" }}>
            🦹 Demoledores (osteoclastos)
          </Sticker>
        </Pop>
      </div>
      <Balanza inclina={inclina} />
      <Pop desde={50}>
        <Sticker color={K.amarillo} style={{ padding: "10px 30px", textAlign: "center" }}>
          <div style={{ fontFamily: COMIC, fontSize: 56, letterSpacing: 2 }}>{e.edad}</div>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{e.txt}</div>
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 5. El banco de hueso ───────────────────────────────────────────────────
const BancoEscena: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [30, 170], [0, 1], clamp);
  const bajo = interpolate(frame, [230, 330], [0, 1], clamp);
  return (
    <Pagina gap={18}>
      <Pop desde={0}>
        <TituloComic size={70}>¿Por qué empieza a cuidarse a los 20?</TituloComic>
      </Pop>
      <Banco p={p} bajo={bajo} />
      <Pop desde={120} giro={-1.5}>
        <Sticker color={K.lima} style={{ width: 920, padding: "12px 22px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.2 }}>
          💰 Hasta los 30 “ahorrás” hueso. Ahí llegás a tu <u>pico</u>… y después solo retirás.
        </Sticker>
      </Pop>
      <Pop desde={340} giro={1.5}>
        <Sticker color={K.rosa} style={{ width: 920, padding: "12px 22px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.2 }}>
          Con menos ahorro, entrás <b>mucho antes</b> a la zona de fracturas.
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 6. Quiénes tienen más riesgo ──────────────────────────────────────────
const Riesgo: React.FC = () => (
  <Pagina gap={26}>
    <Pop desde={0}>
      <TituloComic size={78}>Más riesgo si…</TituloComic>
    </Pop>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", width: 960 }}>
      {[
        "👩 Mujer después de la menopausia",
        "👵 Más de 65 años",
        "🚬 Fumás",
        "🍷 Mucho alcohol",
        "🛋️ Poca actividad",
        "🥛 Poco calcio o vitamina D",
        "💊 Corticoides por mucho tiempo",
        "👪 Familiares con fractura de cadera",
      ].map((t, i) => (
        <Pop key={t} desde={20 + i * 14} giro={i % 2 ? 2 : -2}>
          <Sticker color={[K.rosa, K.amarillo, K.celeste, K.lima][i % 4]} style={{ padding: "12px 22px", fontSize: 34, fontWeight: 800 }}>
            {t}
          </Sticker>
        </Pop>
      ))}
    </div>
    <Pop desde={170}>
      <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 800, color: K.negro, textAlign: "center" }}>En la menopausia baja el estrógeno, que protegía el hueso.</div>
    </Pop>
  </Pagina>
);

// ─── 7. Qué hacer ───────────────────────────────────────────────────────────
const QueHacer: React.FC = () => (
  <Pagina gap={24}>
    <Pop desde={0}>
      <TituloComic size={78}>¡Frená al ladrón!</TituloComic>
    </Pop>
    <ListaStickers
      items={[
        { emoji: "🏃", texto: "Ejercicio con impacto y fuerza: saltar, caminar rápido, pesas" },
        { emoji: "🧀", texto: "Calcio: lácteos, verduras verdes, legumbres" },
        { emoji: "☀️", texto: "Vitamina D: un poco de sol (con cuidado)" },
        { emoji: "🚭", texto: "No fumar y moderar el alcohol" },
        { emoji: "🩻", texto: "Densitometría: preguntá cuándo te toca" },
      ]}
      desde={25}
      paso={55}
      colores={[K.lima, K.blanco, K.amarillo, K.celeste, K.rosa]}
      size={32}
    />
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Pop desde={0}>
      <TituloComic size={80}>El hueso de tu vejez se construye HOY 💪</TituloComic>
    </Pop>
    <Sello desde={40} texto="¡NUNCA ES TARDE!" color={K.verde} size={60} />
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={70} emoji="🔖" texto="GUARDALO" color={K.lima} />
      <Boton desde={85} emoji="📲" texto="COMPARTILO" color={K.celeste} />
    </div>
    <Pop desde={105}>
      <Sticker style={{ padding: "8px 22px", fontSize: 28, fontWeight: 700 }}>Esto no reemplaza la consulta con tu médico.</Sticker>
    </Pop>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, color: K.violeta, Escena: Gancho },
  { id: "queEs", seg: 12, color: K.celeste, Escena: QueEs },
  { id: "silencioso", seg: 10, color: K.amarillo, Escena: Silencioso },
  { id: "obra", seg: 12, color: K.celeste, Escena: Obra },
  { id: "banco", seg: 16, color: K.amarillo, Escena: BancoEscena },
  { id: "riesgo", seg: 10, color: K.violeta, Escena: Riesgo },
  { id: "queHacer", seg: 14, color: K.lima, Escena: QueHacer },
  { id: "cierre", seg: 10, color: K.violeta, Escena: Cierre },
];

export const DURACION_OSTEOPOROSIS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Osteoporosis: React.FC = () => (
  <ReelComic
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,12,10,12,16,10,14,10 --bpm 112 --transponer 4 --estilo energico --menor
    musica={staticFile("audio/osteoporosis-musica.mp3")}
  />
);
