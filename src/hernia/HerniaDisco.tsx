// Reel de 90 s: hernia de disco y dolor lumbar, el mito del reposo en cama. Estilo cómic.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, COMIC, Emoji, Globo, K, ListaStickers, Pagina, Pop, ReelComic, SANS, Sello, Sticker, TituloComic, clamp, useSacudida } from "../salud/comic";

const FPS = 30;
const HUESO = "#fff6e3";
const DULCE = "#c8833a";
const ANILLO = "#f3d9b1";

// ─── Columna de costado: vértebras, disco y nervio ─────────────────────────
const Disco: React.FC<{ hernia?: number; achica?: number; ancho?: number; etiquetas?: number }> = ({ hernia = 0, achica = 0, ancho = 760, etiquetas = 0 }) => {
  const frame = useCurrentFrame();
  const h = hernia * (1 - achica);
  const aprieta = h > 0.55;
  const pulso = aprieta ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
  const vertebra = (y: number) => (
    <g>
      <rect x={120} y={y} width={360} height={120} rx={30} fill={HUESO} stroke={K.negro} strokeWidth={7} />
      <path d={`M480 ${y + 30} L600 ${y + 10} L610 ${y + 50} L480 ${y + 90} Z`} fill={HUESO} stroke={K.negro} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <svg width={ancho} height={ancho * 0.62} viewBox="0 0 760 470" style={{ overflow: "visible", marginTop: 30 }}>
      {vertebra(10)}
      {/* disco: anillo fibroso y núcleo (el "dulce de leche") */}
      <rect x={130} y={140} width={340} height={70} rx={30} fill={ANILLO} stroke={K.negro} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={145 + i * 14} y={150 + i * 6} width={310 - i * 28} height={50 - i * 12} rx={20} fill="none" stroke="#c9a77a" strokeWidth={3} />
      ))}
      <ellipse cx={300 + 90 * h} cy={175} rx={70 + 30 * h} ry={20} fill={DULCE} stroke={K.negro} strokeWidth={4} />
      {/* parte que se sale hacia atrás (a la derecha) */}
      {h > 0 && <path d={`M440 160 Q${470 + 70 * h} 150 ${470 + 80 * h} 175 Q${470 + 70 * h} 200 440 190 Z`} fill={DULCE} stroke={K.negro} strokeWidth={4} />}
      {vertebra(220)}
      {/* nervio */}
      <path d="M560 0 Q545 175 600 260 Q640 330 620 470" stroke={aprieta ? K.rojo : K.amarillo} strokeWidth={22 + 6 * pulso} fill="none" strokeLinecap="round" style={{ filter: aprieta ? `drop-shadow(0 0 ${10 + 10 * pulso}px ${K.rojo})` : undefined }} />
      <path d="M560 0 Q545 175 600 260 Q640 330 620 470" stroke={K.negro} strokeWidth={4} fill="none" strokeDasharray="2 14" />
      {aprieta && (
        <text x={640} y={170} fontFamily={COMIC} fontSize={56} fill={K.rojo} stroke={K.negro} strokeWidth={2}>
          ¡AY!
        </text>
      )}
      {etiquetas > 0 && (
        <g fontFamily={SANS} fontWeight={800} fontSize={28} fill={K.negro} opacity={etiquetas}>
          <text x={10} y={75}>vértebra</text>
          <text x={10} y={182}>disco</text>
          <text x={580} y={440}>nervio</text>
        </g>
      )}
    </svg>
  );
};

// ─── Barra de recuperación ──────────────────────────────────────────────────
const Barra: React.FC<{ valor: number; color: string }> = ({ valor, color }) => (
  <div style={{ width: 400, height: 34, borderRadius: 17, border: `5px solid ${K.negro}`, background: K.blanco, overflow: "hidden" }}>
    <div style={{ width: `${valor * 100}%`, height: "100%", background: color }} />
  </div>
);

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const sac = useSacudida(75, 18, 16);
  return (
    <Pagina gap={30} centro>
      <Pop desde={0} giro={-5}>
        <Emoji e="🛏️" size={160} />
      </Pop>
      <Pop desde={10}>
        <TituloComic size={84}>Te duele la espalda y te dicen: “¡Reposo en cama!”</TituloComic>
      </Pop>
      <div style={{ transform: `translateX(${sac}px)` }}>
        <Sello desde={70} texto="¡MITO!" color={K.rojo} size={120} />
      </div>
    </Pagina>
  );
};

// ─── 2. La columna ──────────────────────────────────────────────────────────
const Columna: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={24}>
      <Pop desde={0}>
        <TituloComic size={78}>Tu columna: huesos y “alfajores”</TituloComic>
      </Pop>
      <Pop desde={20}>
        <Disco ancho={720} etiquetas={interpolate(frame, [50, 70], [0, 1], clamp)} />
      </Pop>
      <Pop desde={110} giro={-1.5}>
        <Globo size={38} ancho={880}>
          Entre vértebra y vértebra hay un disco: tapas firmes y un relleno blando, como el dulce de leche de un alfajor 😄. Amortigua cada movimiento.
        </Globo>
      </Pop>
    </Pagina>
  );
};

// ─── 3. La hernia ───────────────────────────────────────────────────────────
const Hernia: React.FC = () => {
  const frame = useCurrentFrame();
  const h = interpolate(frame, [60, 160], [0, 1], clamp);
  return (
    <Pagina gap={20}>
      <Pop desde={0}>
        <TituloComic size={80}>¿Qué es una hernia de disco?</TituloComic>
      </Pop>
      <Disco hernia={h} ancho={700} />
      <Pop desde={70} giro={-1.5}>
        <Sticker style={{ width: 920, padding: "14px 24px", fontSize: 36, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          Por una fisura, el relleno se sale y puede <span style={{ background: K.rosa, padding: "0 8px" }}>apretar un nervio</span>.
        </Sticker>
      </Pop>
      <Pop desde={210} giro={1.5}>
        <Sticker color={K.amarillo} style={{ width: 920, padding: "14px 24px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          ⚡ Ciática: dolor que baja por la pierna, hormigueo o adormecimiento.
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 4. Las buenas noticias ─────────────────────────────────────────────────
const Buenas: React.FC = () => {
  const frame = useCurrentFrame();
  const achica = interpolate(frame, [190, 300], [0, 1], clamp);
  const semana = Math.min(12, Math.max(1, Math.round(interpolate(frame, [190, 300], [1, 12], clamp))));
  return (
    <Pagina gap={20}>
      <Pop desde={0}>
        <TituloComic size={80}>Las buenas noticias 🎉</TituloComic>
      </Pop>
      <Pop desde={25} giro={-1.5}>
        <Sticker color={K.lima} style={{ width: 920, padding: "14px 24px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          8 de cada 10 personas tendrán dolor lumbar alguna vez, y la gran mayoría <u>mejora en semanas</u>.
        </Sticker>
      </Pop>
      <Pop desde={110} giro={1.5}>
        <Sticker color={K.celeste} style={{ width: 920, padding: "14px 24px", fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.25 }}>
          Y muchas hernias <b>se achican solas</b>: el cuerpo reabsorbe el relleno.
        </Sticker>
      </Pop>
      {frame > 170 && (
        <Pop desde={170}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Disco hernia={1} achica={achica} ancho={560} />
            <Sticker color={K.amarillo} style={{ padding: "8px 18px", fontFamily: COMIC, fontSize: 46, letterSpacing: 2 }}>
              SEMANA {semana}
            </Sticker>
          </div>
        </Pop>
      )}
    </Pagina>
  );
};

// ─── 5. El mito del reposo ──────────────────────────────────────────────────
const Reposo: React.FC = () => {
  const frame = useCurrentFrame();
  const dia = Math.min(14, Math.max(0, Math.floor(interpolate(frame, [70, 330], [0, 14], clamp))));
  const cama = (dia / 14) * 0.45;
  const mueve = (dia / 14) * 0.95;
  const col = (emoji: string, titulo: string, color: string, valor: number, barra: string, items: string[], desde: number, giro: number) => (
    <Pop desde={desde} giro={giro}>
      <Sticker color={color} style={{ width: 455, padding: "16px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Emoji e={emoji} size={90} />
        <div style={{ fontFamily: COMIC, fontSize: 46, letterSpacing: 2 }}>{titulo}</div>
        <Barra valor={valor} color={barra} />
        {items.map((t) => (
          <div key={t} style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.2, textAlign: "center" }}>
            {t}
          </div>
        ))}
      </Sticker>
    </Pop>
  );
  return (
    <Pagina gap={20}>
      <Pop desde={0}>
        <TituloComic size={74}>¿Cama o movimiento?</TituloComic>
      </Pop>
      <Pop desde={20}>
        <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 800, color: K.negro }}>Recuperación — día {dia}</div>
      </Pop>
      <div style={{ display: "flex", gap: 18 }}>
        {col("🛏️", "REPOSO", K.rosa, cama, K.rojo, ["Músculos más débiles", "Más rigidez", "Tarda más en mejorar"], 40, -2)}
        {col("🚶", "MOVIMIENTO", K.lima, mueve, K.verde, ["Músculos activos", "Menos rigidez", "Volvés antes a tu vida"], 55, 2)}
      </div>
      <Pop desde={340} giro={-1}>
        <Globo size={36} ancho={880} color={K.amarillo}>
          Moverte dentro de lo que el dolor permite ayuda más que la cama. Como mucho, 1 o 2 días de descanso.
        </Globo>
      </Pop>
    </Pagina>
  );
};

// ─── 6. Qué ayuda ───────────────────────────────────────────────────────────
const Ayuda: React.FC = () => (
  <Pagina gap={26}>
    <Pop desde={0}>
      <TituloComic size={84}>¿Qué SÍ ayuda?</TituloComic>
    </Pop>
    <ListaStickers
      items={[
        { emoji: "🚶", texto: "Seguir activo: caminatas cortas" },
        { emoji: "♨️", texto: "Calor local" },
        { emoji: "🧘", texto: "Ejercicios guiados y kinesiología" },
        { emoji: "💊", texto: "Analgésicos, si tu médico los indica" },
        { emoji: "🙅", texto: "Evitar cargar peso los primeros días" },
      ]}
      desde={25}
      paso={50}
      colores={[K.lima, K.amarillo, K.celeste, K.blanco, K.rosa]}
      size={34}
    />
  </Pagina>
);

// ─── 7. Señales de alarma ───────────────────────────────────────────────────
const Alarma: React.FC = () => (
  <Pagina gap={24}>
    <Pop desde={0}>
      <TituloComic size={80} color={K.amarillo}>
        🚨 A la guardia si…
      </TituloComic>
    </Pop>
    <ListaStickers
      items={[
        { emoji: "🦵", texto: "Perdés fuerza en una pierna" },
        { emoji: "🚽", texto: "No podés controlar la orina o la caca" },
        { emoji: "🫥", texto: "Se adormece la zona genital o entre las piernas" },
        { emoji: "🌡️", texto: "Hay fiebre, o fue después de un golpe fuerte" },
      ]}
      desde={25}
      paso={55}
      colores={[K.rosa, K.rosa, K.rosa, K.rosa]}
      size={34}
    />
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Pop desde={0}>
      <TituloComic size={84}>Tu espalda se cura MOVIÉNDOSE 💪</TituloComic>
    </Pop>
    <Pop desde={30}>
      <Sticker style={{ padding: "10px 24px", fontSize: 32, fontWeight: 800, textAlign: "center" }}>Si el dolor no mejora en unas semanas, consultá.</Sticker>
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
  { id: "columna", seg: 11, color: K.celeste, Escena: Columna },
  { id: "hernia", seg: 13, color: K.violeta, Escena: Hernia },
  { id: "buenas", seg: 12, color: K.lima, Escena: Buenas },
  { id: "reposo", seg: 14, color: K.amarillo, Escena: Reposo },
  { id: "ayuda", seg: 12, color: K.celeste, Escena: Ayuda },
  { id: "alarma", seg: 12, color: K.violeta, Escena: Alarma },
  { id: "cierre", seg: 10, color: K.lima, Escena: Cierre },
];

export const DURACION_HERNIA = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const HerniaDisco: React.FC = () => (
  <ReelComic
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,11,13,12,14,12,12,10 --bpm 108 --transponer 0 --estilo energico
    musica={staticFile("audio/hernia-musica.mp3")}
  />
);
