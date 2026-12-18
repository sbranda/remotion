// Reel de 90 s: ¿por qué se "duerme" la pierna? (parestesia por compresión). Estilo cómic, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, COMIC, Emoji, K, ListaStickers, Pagina, Pop, ReelComic, SANS, Sello, Sticker, TituloComic, clamp, useSacudida } from "../salud/comic";

const FPS = 30;
const PIEL = "#f0c9a6";
const AZUL_EN = "#1f3fbf";
const NERVIO = "#ffd23f";

// ─── Texto en inglés (debajo del español, en azul) ──────────────────────────
const En: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 30, color = AZUL_EN }) => (
  <div style={{ fontFamily: SANS, fontWeight: 700, fontStyle: "italic", fontSize: size, lineHeight: 1.15, color, textAlign: "center", textWrap: "balance" }}>{children}</div>
);

/** Sticker con el texto en español y, debajo, en inglés */
const Bi: React.FC<{ desde: number; es: React.ReactNode; en: React.ReactNode; color?: string; size?: number; giro?: number; ancho?: number }> = ({
  desde,
  es,
  en,
  color = K.blanco,
  size = 36,
  giro = 0,
  ancho = 920,
}) => (
  <Pop desde={desde} giro={giro}>
    <Sticker color={color} style={{ width: ancho, padding: "14px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.22, textWrap: "balance" }}>{es}</div>
      <En size={Math.max(28, Math.round(size * 0.74))}>{en}</En>
    </Sticker>
  </Pop>
);

/** Título de cómic con su subtítulo en inglés */
const Titulo: React.FC<{ desde?: number; es: React.ReactNode; en: React.ReactNode; size?: number }> = ({ desde = 0, es, en, size = 80 }) => (
  <Pop desde={desde}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <TituloComic size={size}>{es}</TituloComic>
      <div style={{ background: K.blanco, border: `4px solid ${K.negro}`, borderRadius: 14, padding: "2px 16px" }}>
        <En size={34}>{en}</En>
      </div>
    </div>
  </Pop>
);

// número pseudoaleatorio fijo (sin Math.random)
const azar = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// ─── Dibujo 1: la pierna con su "cable" (nervio) ────────────────────────────
// apretar 0→1: baja un peso sobre el muslo y las señales dejan de pasar
const PiernaCable: React.FC<{ apretar: number; ancho?: number }> = ({ apretar, ancho = 900 }) => {
  const frame = useCurrentFrame();
  const hundido = apretar * 42;
  const xP = 330; // centro de la compresión
  const yPeso = -150 + apretar * 150;
  // señales: van del pie (derecha) a la cadera (izquierda)
  const senales = Array.from({ length: 7 }).map((_, i) => {
    const x = 760 - ((frame * 7 + i * 110) % 770);
    // con la pierna apretada, lo que pasa del punto de compresión hacia el cerebro se apaga
    const pasa = x > xP + 50 ? 1 : 1 - apretar;
    return { x, o: x < 0 ? 0 : pasa };
  });
  const yN = (x: number) => 200 + (Math.abs(x - xP) < 90 ? hundido * 0.55 * Math.cos(((x - xP) / 90) * (Math.PI / 2)) : 0);
  const nervio = Array.from({ length: 40 })
    .map((_, i) => {
      const x = 30 + i * 18.5;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${yN(x).toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={ancho} height={ancho * 0.6} viewBox="0 -160 860 520" style={{ overflow: "visible" }}>
      {/* pierna de costado: muslo, rodilla, pierna y pie hacia arriba */}
      <path
        d={`M20 120 L${xP - 90} 120 Q${xP} ${120 + hundido} ${xP + 90} 120 L700 130 L720 40 Q725 10 760 12 L800 18 Q820 22 815 50 L800 300 Q790 320 760 320 L20 290 Z`}
        fill={PIEL}
        stroke={K.negro}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* nervio */}
      <path d={nervio + " L760 200 L770 60"} stroke={K.negro} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={nervio + " L760 200 L770 60"} stroke={NERVIO} strokeWidth={9 - apretar * 4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* señales */}
      {senales.map((s, i) =>
        s.o > 0.02 ? <circle key={i} cx={s.x} cy={yN(s.x)} r={13} fill={K.celeste} stroke={K.negro} strokeWidth={4} opacity={s.o} /> : null,
      )}
      {/* peso que aprieta */}
      {apretar > 0 && (
        <g transform={`translate(0 ${yPeso})`}>
          <rect x={xP - 95} y={-20} width={190} height={135} rx={18} fill="#8a8f99" stroke={K.negro} strokeWidth={7} />
          <text x={xP} y={62} textAnchor="middle" fontFamily={COMIC} fontSize={52} fill={K.blanco} stroke={K.negro} strokeWidth={3} paintOrder="stroke">
            PESO
          </text>
        </g>
      )}
      {apretar > 0.9 && (
        <g fontFamily={COMIC} fontSize={60} fill={K.rojo} stroke={K.negro} strokeWidth={3} paintOrder="stroke">
          <text x={xP - 70} y={300}>✕</text>
        </g>
      )}
      <g fontFamily={SANS} fontWeight={800} fontSize={30} fill={K.negro}>
        <text x={20} y={350}>← al cerebro / to the brain</text>
        <text x={640} y={-10}>pie</text>
      </g>
    </svg>
  );
};

// ─── Dibujos 2 y 3: zoom al nervio y su vasito de sangre ────────────────────
// apretar 0→1 cierra la pinza; flujo = distancia que recorrieron los glóbulos; chispas 0→1 al soltar
const ZoomNervio: React.FC<{ apretar: number; flujo: number; chispas?: number; ancho?: number }> = ({ apretar, flujo, chispas = 0, ancho = 900 }) => {
  const frame = useCurrentFrame();
  const xP = 430;
  const oxigeno = 1 - apretar * 0.8;
  const cierre = apretar * 46; // cuánto se angosta el vasito en la pinza
  // vasito (arriba) y nervio (abajo)
  const vaso = (lado: number) => `M20 ${150 + lado * 50} L${xP - 110} ${150 + lado * 50} Q${xP} ${150 + lado * (50 - cierre)} ${xP + 110} ${150 + lado * 50} L840 ${150 + lado * 50}`;
  const colorNervio = interpolate(oxigeno, [0.2, 1], [0, 1], clamp);
  const gris = `rgb(${Math.round(150 + 105 * colorNervio)}, ${Math.round(150 + 60 * colorNervio)}, ${Math.round(150 - 87 * colorNervio)})`;
  const globulos = Array.from({ length: 9 }).map((_, i) => {
    const x = 20 + ((flujo + i * 95) % 820);
    const despues = x > xP + 20;
    return { x, o: despues ? 1 - apretar * 0.95 : 1 };
  });
  const yPinza = 75 - apretar * 30;
  return (
    <svg width={ancho} height={ancho * 0.6} viewBox="0 -40 860 520" style={{ overflow: "visible" }}>
      {/* vasito de sangre */}
      <path d={vaso(-1) + ` L840 ${200} L20 ${200} Z`} fill="#ffd0d0" stroke="none" />
      <path d={vaso(1)} stroke="none" fill="none" />
      <path d={vaso(-1)} stroke={K.negro} strokeWidth={7} fill="none" />
      <path
        d={`M20 200 L${xP - 110} 200 Q${xP} ${200 - cierre * 0.2} ${xP + 110} 200 L840 200`}
        stroke={K.negro}
        strokeWidth={7}
        fill="none"
      />
      {globulos.map((g, i) => (
        <ellipse key={i} cx={g.x} cy={155 + (Math.abs(g.x - xP) < 60 ? apretar * 12 : 0)} rx={28 - (Math.abs(g.x - xP) < 60 ? apretar * 14 : 0)} ry={18} fill={K.rojo} stroke={K.negro} strokeWidth={4} opacity={g.o} />
      ))}
      {/* nervio: haz de fibras */}
      <rect x={20} y={240} width={820} height={130} rx={60} fill={gris} stroke={K.negro} strokeWidth={7} />
      {[270, 305, 340].map((y) => (
        <line key={y} x1={60} y1={y} x2={800} y2={y} stroke={K.negro} strokeWidth={3} opacity={0.35} />
      ))}
      {/* pinza que aprieta */}
      <g>
        <rect x={xP - 40} y={yPinza - 120} width={80} height={110 + 0} rx={12} fill="#8a8f99" stroke={K.negro} strokeWidth={6} />
        <rect x={xP - 40} y={400 - (75 - yPinza)} width={80} height={110} rx={12} fill="#8a8f99" stroke={K.negro} strokeWidth={6} />
      </g>
      {/* chispas del hormigueo */}
      {chispas > 0 &&
        Array.from({ length: 10 }).map((_, i) => {
          const ciclo = Math.floor((frame + i * 7) / 9);
          const x = 70 + azar(ciclo * 10 + i) * 720;
          const y = 255 + azar(ciclo * 20 + i) * 100;
          const s = 1 + azar(ciclo + i * 3) * 0.8;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s * chispas})`}>
              <path d="M0 -40 L12 -8 L40 -14 L14 8 L24 40 L0 16 L-24 40 L-14 8 L-40 -14 L-12 -8 Z" fill={K.amarillo} stroke={K.negro} strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })}
      {/* etiquetas */}
      <g fontFamily={SANS} fontWeight={800} fontSize={30} fill={K.negro}>
        <text x={20} y={50}>vasito de sangre</text>
        <text x={20} y={86} fill={AZUL_EN} fontStyle="italic">blood vessel</text>
        <text x={20} y={430}>nervio · nerve</text>
      </g>
      {/* medidor de oxígeno */}
      <g transform="translate(560 410)">
        <text x={0} y={20} fontFamily={SANS} fontWeight={800} fontSize={26} fill={K.negro}>O₂</text>
        <rect x={50} y={0} width={230} height={30} rx={15} fill={K.blanco} stroke={K.negro} strokeWidth={5} />
        <rect x={53} y={3} width={224 * oxigeno} height={24} rx={12} fill={oxigeno > 0.5 ? K.verde : K.rojo} />
      </g>
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const sac = useSacudida(70, 22, 30);
  const tiembla = frame > 70 ? Math.sin(frame * 1.7) * 6 : 0;
  return (
    <Pagina gap={26} centro>
      <Titulo es="Te parás… y tu pierna es de GELATINA" en="You stand up… and your leg is jelly" size={88} />
      <div style={{ transform: `translateX(${sac}px) rotate(${tiembla}deg)`, display: "flex", alignItems: "center", gap: 10 }}>
        <Pop desde={40}>
          <Emoji e="🦵" size={200} />
        </Pop>
        <Pop desde={70} giro={-6}>
          <Sticker color={K.amarillo} style={{ padding: "8px 30px", fontFamily: COMIC, fontSize: 110, letterSpacing: 3 }}>
            ¡BZZZ! ⚡
          </Sticker>
        </Pop>
      </div>
      <Pop desde={110}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.negro, textAlign: "center" }}>¿Qué pasó ahí adentro? 👇</div>
      </Pop>
    </Pagina>
  );
};

// ─── 2. La pierna no duerme ─────────────────────────────────────────────────
const NoDuerme: React.FC = () => (
  <Pagina gap={34} centro>
    <Bi desde={0} size={46} es={<>“Se me durmió la pierna” 😴</>} en="“My leg fell asleep”" giro={-1.5} />
    <Sello desde={50} texto="¡NO DUERME!" color={K.rojo} size={84} />
    <Bi
      desde={100}
      color={K.lima}
      size={40}
      es={<>Lo que pasa es que un <span style={{ background: NERVIO, padding: "0 8px" }}>nervio</span> deja de mandar mensajes.</>}
      en="A nerve stops sending messages."
      giro={1.5}
    />
  </Pagina>
);

// ─── 3. El cable ────────────────────────────────────────────────────────────
const Cable: React.FC = () => {
  const frame = useCurrentFrame();
  const apretar = interpolate(frame, [170, 200], [0, 1], clamp);
  return (
    <Pagina gap={24}>
      <Titulo es="Un cable de mensajes" en="A message cable" size={80} />
      <Bi desde={20} size={34} es="Los nervios llevan mensajes del pie al cerebro… y del cerebro a los músculos." en="Nerves carry messages from your foot to your brain, and back to your muscles." />
      <div style={{ marginTop: 40 }}>
        <PiernaCable apretar={apretar} />
      </div>
      <Bi
        desde={200}
        color={K.rosa}
        size={34}
        es="Piernas cruzadas, sentarte encima, el borde de una silla… lo aplastan y los mensajes no pasan."
        en="Crossed legs, sitting on it, a chair edge… squeeze it and messages get stuck."
        giro={-1}
      />
    </Pagina>
  );
};

// ─── 4. Sin sangre ──────────────────────────────────────────────────────────
const SinSangre: React.FC = () => {
  const frame = useCurrentFrame();
  const apretar = interpolate(frame, [130, 190], [0, 1], clamp);
  const flujo = interpolate(frame, [0, 130, 190, 420], [0, 520, 600, 640], clamp);
  return (
    <Pagina gap={22}>
      <Titulo es="El nervio también come" en="Nerves need food too" size={80} />
      <Bi desde={20} size={34} es="Tiene sus propios vasitos que le llevan sangre y oxígeno." en="It has its own tiny blood vessels bringing oxygen." />
      <ZoomNervio apretar={apretar} flujo={flujo} />
      <Bi
        desde={200}
        color={K.amarillo}
        size={36}
        es={<>Al apretar, le llega <u>menos sangre</u>: sin oxígeno, el nervio se “apaga” 🔌</>}
        en="Squeezed, it gets less blood: without oxygen, the nerve switches off."
        giro={1}
      />
    </Pagina>
  );
};

// ─── 5. Qué sentís ──────────────────────────────────────────────────────────
const QueSentis: React.FC = () => (
  <Pagina gap={26}>
    <Titulo es="Por eso sentís…" en="That's why you feel…" size={80} />
    <ListaStickers
      items={[
        { emoji: "😶", texto: "Adormecida: casi no la sentís · Numb" },
        { emoji: "🧱", texto: "Pesada: cuesta moverla · Heavy, hard to move" },
        { emoji: "⚡", texto: "Al soltar: hormigueo, como alfileres · Pins and needles" },
      ]}
      desde={25}
      paso={60}
      colores={[K.blanco, K.celeste, K.amarillo]}
      size={36}
    />
    <Pop desde={210}>
      <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 800, color: K.negro, textAlign: "center" }}>
        Los médicos lo llaman <span style={{ background: K.blanco, padding: "0 8px", border: `3px solid ${K.negro}` }}>parestesia</span>
        <En size={28}>Doctors call it paresthesia</En>
      </div>
    </Pop>
  </Pagina>
);

// ─── 6. Por qué hormiguea ───────────────────────────────────────────────────
const Hormigueo: React.FC = () => {
  const frame = useCurrentFrame();
  const apretar = interpolate(frame, [60, 90], [1, 0], clamp);
  const flujo = interpolate(frame, [0, 60, 120, 420], [0, 20, 200, 1300], clamp);
  const chispas = interpolate(frame, [90, 110, 330, 400], [0, 1, 1, 0.3], clamp);
  const sac = useSacudida(95, 16, 24);
  return (
    <Pagina gap={22}>
      <Titulo es="¿Y el hormigueo?" en="And the tingling?" size={84} />
      <div style={{ transform: `translateX(${sac}px)` }}>
        <ZoomNervio apretar={apretar} flujo={flujo} chispas={chispas} />
      </div>
      <Bi
        desde={110}
        color={K.celeste}
        size={34}
        es="Cuando soltás, vuelve la sangre y el nervio se reinicia: manda señales desordenadas que el cerebro lee como alfileres 📍"
        en="Blood rushes back and the nerve reboots, firing messy signals your brain reads as pins and needles."
        giro={-1}
      />
      <Pop desde={300} giro={2}>
        <Sticker color={K.lima} style={{ padding: "8px 24px", fontSize: 34, fontWeight: 800, textAlign: "center" }}>
          En unos minutos se pasa 😮‍💨
          <En size={28}>It fades in a few minutes</En>
        </Sticker>
      </Pop>
    </Pagina>
  );
};

// ─── 7. Qué hacer ───────────────────────────────────────────────────────────
const QueHacer: React.FC = () => (
  <Pagina gap={24}>
    <Titulo es="¿Qué hacer?" en="What to do" size={84} />
    <ListaStickers
      items={[
        { emoji: "🔄", texto: "Cambiá de posición y mové dedos y tobillo · Shift and wiggle" },
        { emoji: "⏳", texto: "Esperá antes de pararte: ¡podés doblarte el tobillo! · Wait before standing" },
        { emoji: "📵", texto: "Menos celu en el baño 😅 · Less phone on the toilet" },
      ]}
      desde={25}
      paso={55}
      colores={[K.blanco, K.amarillo, K.rosa]}
      size={34}
    />
  </Pagina>
);

// ─── 8. Señales de alarma ───────────────────────────────────────────────────
const Alarma: React.FC = () => (
  <Pagina gap={22}>
    <Titulo es="Consultá si…" en="See a doctor if…" size={80} />
    <Bi
      desde={20}
      size={32}
      es="Aparece sin apretar nada, se repite seguido, dura mucho o hay debilidad (diabetes, falta de vitamina B12, un nervio atrapado…)."
      en="It happens without pressure, keeps coming back, lasts long or comes with weakness."
      giro={-1}
    />
    <Bi
      desde={90}
      color={K.rojo}
      size={34}
      es={<>Hormigueo de golpe en un lado del cuerpo, con cara caída o habla rara: <b>107 / 911 YA</b> 🚑</>}
      en="Sudden one-sided numbness, drooping face or slurred speech: call emergency now."
      giro={1}
    />
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={24} centro>
    <Bi
      desde={0}
      size={42}
      color={K.amarillo}
      es="¿Dónde se te duerme más: en el baño, en el colectivo o con las piernas cruzadas? 👇"
      en="Where does yours fall asleep the most?"
      giro={-1.5}
    />
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={40} emoji="🔖" texto="GUARDALO" color={K.lima} />
      <Boton desde={55} emoji="📲" texto="COMPARTILO" color={K.celeste} />
    </div>
    <Pop desde={75}>
      <Sticker style={{ padding: "8px 22px", fontSize: 28, fontWeight: 700 }}>Esto no reemplaza la consulta con tu médico.</Sticker>
    </Pop>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, color: K.amarillo, Escena: Gancho },
  { id: "noDuerme", seg: 8, color: K.violeta, Escena: NoDuerme },
  { id: "cable", seg: 12, color: K.celeste, Escena: Cable },
  { id: "sinSangre", seg: 14, color: K.violeta, Escena: SinSangre },
  { id: "queSentis", seg: 10, color: K.rosa, Escena: QueSentis },
  { id: "hormigueo", seg: 14, color: K.violeta, Escena: Hormigueo },
  { id: "queHacer", seg: 10, color: K.lima, Escena: QueHacer },
  { id: "alarma", seg: 8, color: K.naranja, Escena: Alarma },
  { id: "cierre", seg: 8, color: K.celeste, Escena: Cierre },
];

export const DURACION_PIERNA = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const PiernaDormida: React.FC = () => (
  <ReelComic
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,8,12,14,10,14,10,8,8 --bpm 112 --transponer 4 --estilo energico
    musica={staticFile("audio/pierna-musica.mp3")}
  />
);
