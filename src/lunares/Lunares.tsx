// Reel de 3 min: lunares y melanoma, la regla ABCDE, estilo neón.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave } from "../salud/pop";

const FPS = 30;
const PIEL = "#f0c9a6";
const MARRON = "#6b4226";

// ─── Lunares dibujados ──────────────────────────────────────────────────────
type Forma = "sano" | "asim" | "borde" | "color" | "grande";

/** Contorno irregular: radio que varía con el ángulo */
const contorno = (cx: number, cy: number, r: number, irregular: number, semilla = 0) => {
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rr = r * (1 + irregular * (0.18 * Math.sin(7 * a + semilla) + 0.12 * Math.sin(13 * a + 1 + semilla) + 0.1 * Math.cos(3 * a + semilla)));
    pts.push(`${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
};

const ASIM = "M100 42 C152 38 168 88 142 118 C122 150 72 166 56 130 C46 104 70 96 74 76 C78 56 86 46 100 42 Z";

const Lunar: React.FC<{ forma: Forma; size?: number; doblez?: number; crece?: number }> = ({ forma, size = 260, doblez = 0, crece = 0 }) => {
  const id = `l-${forma}-${size}`;
  let path = contorno(100, 100, 42, 0);
  if (forma === "asim") path = ASIM;
  if (forma === "borde") path = contorno(100, 100, 50, 1.4, 0.5);
  if (forma === "color") path = contorno(100, 100, 52, 0.5, 2);
  if (forma === "grande") path = contorno(100, 100, 80, 0.25, 1);
  if (crece > 0) path = contorno(100, 100, 40 + 26 * crece, 0.1 + 0.85 * crece, 3);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={id}>
          <path d={path} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={200} height={200} rx={34} fill={PIEL} />
      <path d={path} fill={MARRON} />
      {(forma === "color" || crece > 0.5) && (
        <g clipPath={`url(#${id})`}>
          <ellipse cx={80} cy={85} rx={30} ry={24} fill="#1d120b" opacity={forma === "color" ? 1 : crece} />
          <ellipse cx={125} cy={120} rx={24} ry={18} fill="#b8433b" opacity={forma === "color" ? 1 : crece} />
          <ellipse cx={110} cy={70} rx={18} ry={14} fill="#7a8aa6" opacity={forma === "color" ? 1 : crece} />
          <ellipse cx={70} cy={130} rx={20} ry={15} fill="#c9a27e" opacity={forma === "color" ? 1 : crece} />
        </g>
      )}
      {doblez > 0 && <line x1={100} y1={10} x2={100} y2={190} stroke={P.cian} strokeWidth={4} strokeDasharray="8 7" opacity={doblez} />}
    </svg>
  );
};

/** Página de una letra: el lunar "tranquilo" contra el "para revisar" */
const Letra: React.FC<{ letra: string; palabra: string; color: string; sano: Forma; raro: Forma; textoSano: string; textoRaro: string; extra?: React.ReactNode; doblez?: boolean }> = ({
  letra,
  palabra,
  color,
  sano,
  raro,
  textoSano,
  textoRaro,
  extra,
  doblez = false,
}) => {
  const frame = useCurrentFrame();
  const d = doblez ? interpolate(frame, [90, 110], [0, 1], clamp) : 0;
  const tarjeta = (forma: Forma, ok: boolean, texto: string, desde: number) => (
    <Golpe desde={desde}>
      <Vidrio color={ok ? P.verde : P.rojo} style={{ width: 455, padding: "20px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: SANS, fontSize: 34, fontWeight: 800, color: ok ? P.verde : P.rojo }}>{ok ? "✅ Tranquilo" : "⚠️ Para revisar"}</div>
        <Lunar forma={forma} size={250} doblez={d} />
        <Chico size={32}>{texto}</Chico>
      </Vidrio>
    </Golpe>
  );
  return (
    <Pagina gap={24}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <Golpe desde={0} giro={-10}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 200, lineHeight: 0.9, color, textShadow: `0 0 40px ${color}` }}>{letra}</div>
        </Golpe>
        <Golpe desde={12}>
          <Grande size={84}>{palabra}</Grande>
        </Golpe>
      </div>
      <div style={{ display: "flex", gap: 20 }}>
        {tarjeta(sano, true, textoSano, 35)}
        {tarjeta(raro, false, textoRaro, 70)}
      </div>
      {extra}
    </Pagina>
  );
};

// ─── Espalda con lunares ────────────────────────────────────────────────────
const LUNARES_ESPALDA = [
  [150, 170, 9], [250, 150, 7], [310, 230, 8], [120, 270, 7], [210, 300, 10], [280, 340, 7], [160, 380, 8], [330, 420, 7], [230, 430, 8], [100, 440, 7], [200, 210, 6],
];

const Espalda: React.FC<{ aparecen: number; distinto?: number; ancho?: number }> = ({ aparecen, distinto = 0, ancho = 420 }) => {
  const frame = useCurrentFrame();
  const late = 1 + 0.25 * Math.max(0, Math.sin(frame / 5)) * distinto;
  return (
    <svg width={ancho} height={ancho * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
      <circle cx={200} cy={45} r={42} fill="#3b2416" />
      <path d="M120 100 Q200 80 280 100 Q360 115 372 190 L345 500 L55 500 L28 190 Q40 115 120 100 Z" fill={PIEL} />
      <path d="M200 120 L200 480" stroke="#d6a982" strokeWidth={4} />
      {LUNARES_ESPALDA.map(([x, y, r], i) => {
        const op = Math.max(0, Math.min(1, aparecen * LUNARES_ESPALDA.length - i));
        return <circle key={i} cx={x} cy={y} r={r * op} fill={MARRON} />;
      })}
      {distinto > 0 && (
        <g transform={`translate(270 260) scale(${late})`} opacity={distinto}>
          <path d={contorno(0, 0, 17, 1.2, 1)} fill="#1d120b" />
          <circle cx={4} cy={3} r={6} fill="#b8433b" />
          <circle r={34} fill="none" stroke={P.rojo} strokeWidth={4} strokeDasharray="6 5" />
        </g>
      )}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20} centro>
      <Golpe desde={0}>
        <Grande size={96}>
          <Marcador desde={10} color={P.amarillo}>
            Mirá tu espalda hoy.
          </Marcador>
        </Grande>
      </Golpe>
      <Espalda aparecen={interpolate(frame, [20, 110], [0, 1], clamp)} distinto={interpolate(frame, [140, 160], [0, 1], clamp)} ancho={380} />
      <Golpe desde={160}>
        <Chico size={42}>¿Sabés cuántos lunares tenés… y si alguno cambió? 🤔</Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 2. Lunar vs. melanoma ──────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={26}>
    <Golpe desde={0}>
      <Grande size={80}>
        Lunar vs. <Marcador desde={12} color={P.rojo} texto="#fff">melanoma</Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={40}>
      <Vidrio color={P.verde} style={{ width: 940, padding: "18px 26px" }}>
        <Chico size={40}>
          🟤 Un <b style={{ color: P.verde }}>lunar</b> es un grupito de <b>melanocitos</b>, las células que dan color a la piel. Casi todos son inofensivos.
        </Chico>
      </Vidrio>
    </Golpe>
    <Golpe desde={170}>
      <Vidrio color={P.rojo} style={{ width: 940, padding: "18px 26px" }}>
        <Chico size={40}>
          ⚠️ El <b style={{ color: P.rojo }}>melanoma</b> es un cáncer de esas células. Puede nacer de un lunar o aparecer en piel sana.
        </Chico>
      </Vidrio>
    </Golpe>
    <Golpe desde={330} giro={-3}>
      <Grande size={60}>
        Detectado a tiempo, <span style={{ color: P.verde }}>se cura en la gran mayoría</span> 💚
      </Grande>
    </Golpe>
  </Pagina>
);

// ─── 3. El sol y los factores de riesgo ─────────────────────────────────────
const Riesgo: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={76}>
        ¿Qué lo <Marcador desde={12} color={P.amarillo}>favorece</Marcador>?
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="☀️" color={P.amarillo} flecha="!">
      Los rayos UV del sol
    </Fila>
    <Fila desde={90} emoji="🥵" color={P.rojo} flecha="!">
      Quemaduras de sol, sobre todo de chico
    </Fila>
    <Fila desde={150} emoji="🛏️" color={P.rojo} flecha="✗">
      Camas solares
    </Fila>
    <Fila desde={210} emoji="🧑‍🦰" color={P.cian} flecha="!">
      Piel clara, pecas, ojos y pelo claros
    </Fila>
    <Fila desde={270} emoji="🔢" color={P.cian} flecha="!">
      Muchos lunares (más de 50)
    </Fila>
    <Fila desde={330} emoji="👪" color={P.violeta} flecha="!">
      Familiares con melanoma
    </Fila>
  </Pagina>
);

// ─── 4. La regla ────────────────────────────────────────────────────────────
const Regla: React.FC = () => {
  const frame = useCurrentFrame();
  const letras = [
    { l: "A", c: P.cian },
    { l: "B", c: P.amarillo },
    { l: "C", c: P.violeta },
    { l: "D", c: P.verde },
    { l: "E", c: P.rojo },
  ];
  return (
    <Pagina gap={40} centro>
      <Golpe desde={0}>
        <Grande size={76}>Aprendé la regla</Grande>
      </Golpe>
      <div style={{ display: "flex", gap: 20 }}>
        {letras.map((x, i) => {
          const op = interpolate(frame, [20 + i * 12, 30 + i * 12], [0, 1], clamp);
          return (
            <div key={x.l} style={{ opacity: op, transform: `scale(${0.5 + 0.5 * op})`, fontFamily: SANS, fontWeight: 800, fontSize: 170, color: x.c, textShadow: `0 0 34px ${x.c}` }}>
              {x.l}
            </div>
          );
        })}
      </div>
      <Golpe desde={100}>
        <Chico size={40}>5 letras para revisar tus lunares 👇</Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 5–9. Las letras ────────────────────────────────────────────────────────
const LetraA: React.FC = () => (
  <Letra
    letra="A"
    palabra="Asimetría"
    color={P.cian}
    sano="sano"
    raro="asim"
    doblez
    textoSano="Si lo doblás al medio, las dos mitades coinciden"
    textoRaro="Las mitades no se parecen"
  />
);

const LetraB: React.FC = () => <Letra letra="B" palabra="Bordes" color={P.amarillo} sano="sano" raro="borde" textoSano="Borde liso y parejo" textoRaro="Borde irregular, dentado o borroso" />;

const LetraC: React.FC = () => <Letra letra="C" palabra="Color" color={P.violeta} sano="sano" raro="color" textoSano="Un solo tono de marrón" textoRaro="Varios colores: negro, rojo, gris, azulado" />;

const LetraD: React.FC = () => (
  <Letra
    letra="D"
    palabra="Diámetro"
    color={P.verde}
    sano="sano"
    raro="grande"
    textoSano="Chico, menos de 6 mm"
    textoRaro="Más de 6 mm"
    extra={
      <Golpe desde={140}>
        <Vidrio color={P.verde} style={{ width: 940, padding: "14px 24px" }}>
          <Chico size={36}>✏️ 6 mm es el tamaño de la goma de un lápiz.</Chico>
        </Vidrio>
      </Golpe>
    }
  />
);

const LetraE: React.FC = () => {
  const frame = useCurrentFrame();
  const crece = interpolate(frame, [60, 330], [0, 1], { ...clamp, easing: suave });
  const meses = ["Enero", "Marzo", "Junio", "Septiembre"];
  const mes = meses[Math.min(3, Math.floor(crece * 3.99))];
  return (
    <Pagina gap={22}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <Golpe desde={0} giro={-10}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 200, lineHeight: 0.9, color: P.rojo, textShadow: `0 0 40px ${P.rojo}` }}>E</div>
        </Golpe>
        <Golpe desde={12}>
          <Grande size={84}>Evolución</Grande>
        </Golpe>
      </div>
      <Golpe desde={30}>
        <Chico size={40}>
          La <b style={{ color: P.rojo }}>más importante</b>: un lunar que <b>cambia</b>.
        </Chico>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Lunar forma="sano" crece={Math.max(0.001, crece)} size={330} />
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 800, color: P.rojo, textShadow: `0 0 20px ${P.rojo}`, width: 360 }}>📅 {mes}</div>
      </div>
      <Golpe desde={340}>
        <Chico size={36}>Que crece, cambia de forma o color, pica, sangra o hace costra.</Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 10. El patito feo ──────────────────────────────────────────────────────
const PatitoFeo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={78}>
          Y el <Marcador desde={12} color={P.amarillo}>patito feo</Marcador> 🦆
        </Grande>
      </Golpe>
      <Espalda aparecen={1} distinto={interpolate(frame, [60, 80], [0, 1], clamp)} ancho={380} />
      <Golpe desde={90}>
        <Chico size={40}>
          Tus lunares suelen parecerse entre sí. <b style={{ color: P.amarillo }}>El que es distinto a todos</b> merece una consulta.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 11. Cómo revisarte ─────────────────────────────────────────────────────
const Revisar: React.FC = () => (
  <Pagina gap={16}>
    <Golpe desde={0}>
      <Grande size={76}>
        Cómo <Marcador desde={12} color={P.cian}>revisarte</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="📅" color={P.cian} numero={1} flecha="✓">
      Una vez por mes, con buena luz
    </Fila>
    <Fila desde={100} emoji="🪞" color={P.cian} numero={2} flecha="✓">
      Espejo grande y uno de mano para la espalda
    </Fila>
    <Fila desde={170} emoji="🦶" color={P.cian} numero={3} flecha="✓">
      Sin olvidar: plantas de los pies, entre los dedos, uñas y cuero cabelludo
    </Fila>
    <Fila desde={250} emoji="🤝" color={P.violeta} numero={4} flecha="✓">
      Pedile a alguien que mire tu espalda
    </Fila>
    <Fila desde={320} emoji="📸" color={P.violeta} numero={5} flecha="✓">
      Sacales fotos para comparar con el tiempo
    </Fila>
  </Pagina>
);

// ─── 12. Prevención ─────────────────────────────────────────────────────────
const Prevenir: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={76}>
        Y <Marcador desde={12} color={P.verde}>cuidate del sol</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="🧴" color={P.verde} flecha="✓">
      Protector FPS 30 o más, y renovalo cada 2 horas
    </Fila>
    <Fila desde={100} emoji="🕙" color={P.verde} flecha="✓">
      Evitá el sol de 10 a 16 h
    </Fila>
    <Fila desde={170} emoji="👒" color={P.verde} flecha="✓">
      Sombrero, anteojos y remera
    </Fila>
    <Fila desde={240} emoji="🚫" color={P.rojo} flecha="✗">
      Nada de camas solares
    </Fila>
    <Golpe desde={320}>
      <Chico size={36} color={P.texto2}>
        👩‍⚕️ Si tenés factores de riesgo: control con dermatología una vez al año.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 13. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Golpe desde={0}>
      <Grande size={84}>
        <Marcador desde={10} color={P.amarillo}>
          Mirá tu espalda hoy.
        </Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={40}>
      <Chico size={40}>Si un lunar cumple alguna letra, consultá con dermatología.</Chico>
    </Golpe>
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={80} emoji="🔖" texto="Guardalo" color={P.verde} />
      <Boton desde={95} emoji="📲" texto="Compartilo" color={P.cian} />
    </div>
    <Golpe desde={115}>
      <Chico size={28} color={P.texto2}>
        Esto no reemplaza la consulta con tu médico.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 8, Escena: Gancho },
  { id: "queEs", seg: 16, Escena: QueEs },
  { id: "riesgo", seg: 16, Escena: Riesgo },
  { id: "regla", seg: 6, Escena: Regla },
  { id: "a", seg: 14, Escena: LetraA },
  { id: "b", seg: 14, Escena: LetraB },
  { id: "c", seg: 14, Escena: LetraC },
  { id: "d", seg: 14, Escena: LetraD },
  { id: "e", seg: 16, Escena: LetraE },
  { id: "patito", seg: 16, Escena: PatitoFeo },
  { id: "revisar", seg: 20, Escena: Revisar },
  { id: "prevenir", seg: 16, Escena: Prevenir },
  { id: "cierre", seg: 10, Escena: Cierre },
];

export const DURACION_LUNARES = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Lunares: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 8,16,16,6,14,14,14,14,16,16,20,16,10 --bpm 100 --transponer 5 --estilo energico
    musica={staticFile("audio/lunares-musica.mp3")}
  />
);
