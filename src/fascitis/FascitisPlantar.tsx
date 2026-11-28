// Reel de 90 s: fascitis plantar, el dolor de talón al levantarte. Estilo cómic.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, COMIC, Emoji, Globo, K, ListaStickers, Pagina, Pop, ReelComic, SANS, Sello, Sticker, TituloComic, clamp, useSacudida } from "../salud/comic";

const FPS = 30;
const PIEL = "#f0c9a6";

// ─── Pie de costado con la fascia plantar ──────────────────────────────────
const Pie: React.FC<{ punta?: number; acorta?: number; dolor?: number; ancho?: number; etiquetas?: number }> = ({ punta = 0, acorta = 0, dolor = 0, ancho = 640, etiquetas = 0 }) => {
  const frame = useCurrentFrame();
  const pulso = dolor > 0 ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
  const curva = 285 - 40 * acorta;
  const colorFascia = dolor > 0.4 ? K.rojo : "#ff8fb0";
  return (
    <svg width={ancho} height={ancho * 0.62} viewBox="0 0 640 400" style={{ overflow: "visible" }}>
      {/* pierna */}
      <rect x={90} y={0} width={100} height={190} rx={30} fill={PIEL} stroke={K.negro} strokeWidth={6} />
      <g transform={`rotate(${punta * 18} 140 175)`}>
        {/* pie */}
        <path d="M88 170 L192 170 Q235 205 330 232 Q470 262 590 286 Q625 296 612 322 L560 338 Q400 338 300 332 Q220 338 170 338 Q86 338 78 280 Z" fill={PIEL} stroke={K.negro} strokeWidth={6} strokeLinejoin="round" />
        {/* dedos */}
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={585 - i * 4} cy={300 + i * 12} rx={30} ry={13} fill={PIEL} stroke={K.negro} strokeWidth={3} />
        ))}
        {/* fascia: la "cuerda del arco" */}
        <path d={`M135 320 Q330 ${curva} 555 322`} stroke={K.negro} strokeWidth={22 + 6 * acorta} fill="none" strokeLinecap="round" />
        <path d={`M135 320 Q330 ${curva} 555 322`} stroke={colorFascia} strokeWidth={14 + 6 * acorta} fill="none" strokeLinecap="round" />
        {/* punto de dolor en el talón */}
        {dolor > 0 && (
          <g>
            <circle cx={140} cy={322} r={30 + 18 * pulso} fill={K.rojo} opacity={0.35 * dolor} />
            <circle cx={140} cy={322} r={16} fill={K.rojo} stroke={K.negro} strokeWidth={4} opacity={dolor} />
          </g>
        )}
      </g>
      {etiquetas > 0 && (
        <g opacity={etiquetas} fontFamily={SANS} fontWeight={800} fontSize={30} fill={K.negro}>
          <text x={260} y={390}>fascia plantar</text>
          <line x1={330} y1={362} x2={330} y2={305} stroke={K.negro} strokeWidth={4} />
          <text x={0} y={390}>talón</text>
        </g>
      )}
    </svg>
  );
};

// ─── Medidor de dolor ───────────────────────────────────────────────────────
const Dolorimetro: React.FC<{ valor: number }> = ({ valor }) => {
  const caras = ["😊", "🙂", "😐", "😕", "😣", "😖", "😫"];
  const cara = caras[Math.min(caras.length - 1, Math.max(0, Math.round((valor / 10) * (caras.length - 1))))];
  const color = valor > 6 ? K.rojo : valor > 3 ? K.naranja : K.verde;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Emoji e={cara} size={80} />
      <div style={{ width: 460, height: 44, borderRadius: 22, border: `6px solid ${K.negro}`, background: K.blanco, overflow: "hidden" }}>
        <div style={{ width: `${valor * 10}%`, height: "100%", background: color }} />
      </div>
      <div style={{ fontFamily: COMIC, fontSize: 60, width: 90 }}>{Math.round(valor)}</div>
    </div>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const sac = useSacudida(60, 18, 16);
  return (
    <Pagina gap={30} centro>
      <Pop desde={0}>
        <TituloComic size={86}>¿El primer paso de la mañana es como pisar un vidrio?</TituloComic>
      </Pop>
      <div style={{ transform: `translateX(${sac}px)` }}>
        <Pop desde={55} giro={-5}>
          <Sticker color={K.amarillo} style={{ padding: "10px 34px", fontFamily: COMIC, fontSize: 110, letterSpacing: 3 }}>
            ¡AY! 🦶
          </Sticker>
        </Pop>
      </div>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={22}>
      <Pop desde={0}>
        <TituloComic size={80}>FASCITIS PLANTAR</TituloComic>
      </Pop>
      <Pie etiquetas={interpolate(frame, [40, 60], [0, 1], clamp)} dolor={interpolate(frame, [180, 210], [0, 1], clamp)} ancho={660} />
      <Pop desde={70} giro={-1.5}>
        <Sticker style={{ width: 920, padding: "14px 24px", fontSize: 36, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          La fascia es una banda que va del talón a los dedos y sostiene el arco, como la <span style={{ background: K.celeste, padding: "0 8px" }}>cuerda de un arco</span> 🏹
        </Sticker>
      </Pop>
      <Pop desde={190} giro={1.5}>
        <Sticker color={K.rosa} style={{ width: 920, padding: "14px 24px", fontSize: 36, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          Por sobrecarga, se irrita donde se agarra al talón.
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 3. ¿Por qué a la mañana? ───────────────────────────────────────────────
const Manana: React.FC = () => {
  const frame = useCurrentFrame();
  const noche = frame < 150;
  const punta = noche ? interpolate(frame, [20, 60], [0, 1], clamp) : interpolate(frame, [150, 156], [1, 0], clamp);
  const acorta = noche ? interpolate(frame, [40, 120], [0, 1], clamp) : interpolate(frame, [156, 260], [1, 0.1], clamp);
  const pasos = Math.max(0, Math.floor(interpolate(frame, [200, 380], [0, 20], clamp)));
  const dolor = noche ? 1 : Math.max(2, 9 - pasos * 0.35);
  const sac = useSacudida(152, 24, 18);
  return (
    <Pagina gap={18}>
      <Pop desde={0}>
        <TituloComic size={76}>¿Por qué duele más a la mañana?</TituloComic>
      </Pop>
      <Pop desde={10}>
        <Sticker color={noche ? K.violeta : K.amarillo} style={{ padding: "6px 26px", fontFamily: COMIC, fontSize: 52, letterSpacing: 2 }}>
          {noche ? "🌙 DE NOCHE" : `⏰ 7:00 — PASO ${Math.max(1, pasos)}`}
        </Sticker>
      </Pop>
      <div style={{ transform: `translateX(${sac}px)`, position: "relative", marginBottom: 60 }}>
        <Pie punta={punta} acorta={acorta} dolor={noche ? 0.2 : Math.min(1, dolor / 9)} ancho={600} />
        {!noche && frame < 200 && (
          <div style={{ position: "absolute", right: 0, top: 10, fontFamily: COMIC, fontSize: 90, color: K.rojo, WebkitTextStroke: `3px ${K.negro}`, paintOrder: "stroke fill" }}>¡AY!</div>
        )}
      </div>
      {!noche && <Dolorimetro valor={dolor} />}
      <Pop desde={noche ? 60 : 160} giro={-1.5}>
        <Sticker style={{ width: 920, padding: "14px 22px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          {noche ? (
            <>Dormís con el pie en punta: la fascia se queda <span style={{ background: K.celeste, padding: "0 8px" }}>acortada</span> toda la noche.</>
          ) : (
            <>El primer paso la estira de golpe. Después de caminar un rato, <span style={{ background: K.lima, padding: "0 8px" }}>afloja</span>… y vuelve tras estar sentado.</>
          )}
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 4. Causas ──────────────────────────────────────────────────────────────
const Causas: React.FC = () => (
  <Pagina gap={26}>
    <Pop desde={0}>
      <TituloComic size={80}>¿Qué la provoca?</TituloComic>
    </Pop>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", width: 960 }}>
      {[
        "🧍 Muchas horas de pie",
        "🏃 Correr más de golpe",
        "⚖️ Kilos de más",
        "🩴 Ojotas o calzado chato y gastado",
        "🦶 Pie plano o arco muy alto",
        "🦵 Gemelos tirantes",
        "🎂 Entre los 40 y 60 años",
      ].map((t, i) => (
        <Pop key={t} desde={20 + i * 18} giro={i % 2 ? 2 : -2}>
          <Sticker color={[K.rosa, K.amarillo, K.celeste, K.lima][i % 4]} style={{ padding: "12px 22px", fontSize: 36, fontWeight: 800 }}>
            {t}
          </Sticker>
        </Pop>
      ))}
    </div>
  </Pagina>
);

// ─── 5. ¿Es el espolón? ─────────────────────────────────────────────────────
const Espolon: React.FC = () => (
  <Pagina gap={30} centro>
    <Pop desde={0} giro={-1.5}>
      <Globo size={48} ancho={880}>
        “Me sacaron una placa: tengo un espolón, ¡es eso!”
      </Globo>
    </Pop>
    <Sello desde={60} texto="¡NO TAN RÁPIDO!" color={K.rojo} size={70} />
    <Pop desde={110}>
      <Sticker style={{ width: 920, padding: "16px 26px", fontSize: 36, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
        Mucha gente tiene espolón <u>sin ningún dolor</u>. El que duele suele ser la fascia, no el “pico” de hueso.
      </Sticker>
    </Pop>
  </Pagina>
);

// ─── 6. Ejercicios ──────────────────────────────────────────────────────────
const Ejercicios: React.FC = () => {
  const frame = useCurrentFrame();
  const rueda = Math.sin(frame / 10) * 60;
  const inclina = 8 + 8 * Math.sin(frame / 18);
  const tira = 6 * Math.sin(frame / 14);
  const tarjeta = (desde: number, color: string, anim: React.ReactNode, titulo: string, texto: string, giro: number) => (
    <Pop desde={desde} giro={giro}>
      <Sticker color={color} style={{ width: 920, padding: "14px 22px", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 200, height: 130, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", flexShrink: 0 }}>{anim}</div>
        <div>
          <div style={{ fontFamily: COMIC, fontSize: 42, letterSpacing: 2 }}>{titulo}</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.2 }}>{texto}</div>
        </div>
      </Sticker>
    </Pop>
  );
  return (
    <Pagina gap={20}>
      <Pop desde={0}>
        <TituloComic size={78}>3 ejercicios que ayudan</TituloComic>
      </Pop>
      {tarjeta(
        30,
        K.celeste,
        <>
          <div style={{ position: "absolute", top: 0 }}>
            <Emoji e="🦶" size={80} />
          </div>
          <div style={{ position: "absolute", bottom: 0, transform: `translateX(${rueda}px) rotate(90deg)` }}>
            <Emoji e="🧊" size={50} />
          </div>
        </>,
        "BOTELLA FRÍA",
        "Rodá una botella congelada bajo la planta, 2 minutos",
        -1.5,
      )}
      {tarjeta(
        150,
        K.lima,
        <div style={{ transform: `rotate(${inclina}deg)`, transformOrigin: "bottom center" }}>
          <Emoji e="🧍" size={110} />
        </div>,
        "GEMELOS",
        "Manos en la pared, una pierna atrás con el talón apoyado, 30 segundos",
        1.5,
      )}
      {tarjeta(
        270,
        K.amarillo,
        <div style={{ transform: `translateX(${tira}px)` }}>
          <Emoji e="🧣" size={90} />
        </div>,
        "TOALLA",
        "Antes de levantarte, tirá de los dedos hacia vos con una toalla",
        -1.5,
      )}
    </Pagina>
  );
};

// ─── 7. Qué más ayuda ───────────────────────────────────────────────────────
const MasAyuda: React.FC = () => (
  <Pagina gap={24}>
    <Pop desde={0}>
      <TituloComic size={80}>Y además…</TituloComic>
    </Pop>
    <ListaStickers
      items={[
        { emoji: "👟", texto: "Calzado con buen soporte y amortiguación" },
        { emoji: "🧦", texto: "Plantillas o taloneras" },
        { emoji: "🚫", texto: "No andar descalzo en piso duro" },
        { emoji: "🧊", texto: "Hielo 15 minutos después de estar de pie" },
      ]}
      desde={20}
      paso={40}
      colores={[K.lima, K.blanco, K.rosa, K.celeste]}
      size={34}
    />
    <Pop desde={200}>
      <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 800, color: K.negro, textAlign: "center" }}>La mayoría mejora con estas medidas, aunque puede llevar meses. 💪</div>
    </Pop>
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26} centro>
    <Pop desde={0}>
      <TituloComic size={80}>Tu talón te está pidiendo un cambio 🦶</TituloComic>
    </Pop>
    <Pop desde={25}>
      <Sticker style={{ width: 900, padding: "12px 24px", fontSize: 32, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
        Consultá si no mejora en unas semanas, si hay hinchazón u hormigueo, o si duele también en reposo.
      </Sticker>
    </Pop>
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={55} emoji="🔖" texto="GUARDALO" color={K.lima} />
      <Boton desde={70} emoji="📲" texto="COMPARTILO" color={K.celeste} />
    </div>
    <Pop desde={90}>
      <Sticker style={{ padding: "8px 22px", fontSize: 28, fontWeight: 700 }}>Esto no reemplaza la consulta con tu médico.</Sticker>
    </Pop>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, color: K.amarillo, Escena: Gancho },
  { id: "queEs", seg: 12, color: K.celeste, Escena: QueEs },
  { id: "manana", seg: 14, color: K.violeta, Escena: Manana },
  { id: "causas", seg: 12, color: K.celeste, Escena: Causas },
  { id: "espolon", seg: 10, color: K.amarillo, Escena: Espolon },
  { id: "ejercicios", seg: 16, color: K.violeta, Escena: Ejercicios },
  { id: "masAyuda", seg: 10, color: K.lima, Escena: MasAyuda },
  { id: "cierre", seg: 10, color: K.amarillo, Escena: Cierre },
];

export const DURACION_FASCITIS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const FascitisPlantar: React.FC = () => (
  <ReelComic
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,12,14,12,10,16,10,10 --bpm 110 --transponer 2 --estilo energico
    musica={staticFile("audio/fascitis-musica.mp3")}
  />
);
