// Reel de 90 s: TOC no es "ser ordenado". Estilo minimalista.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Ac, Aparece, Etiqueta, Linea, Lista, M, Pagina, ReelMinimal, SANS, Texto, Titulo, clamp, suave, useAcento } from "../salud/minimal";

const FPS = 30;
const ACENTO = "#e8432e";

// ─── Lápices perfectamente alineados (la imagen del mito) ──────────────────
const Lapices: React.FC<{ tacha: number }> = ({ tacha }) => {
  const acento = useAcento();
  const colores = ["#111", "#444", "#777", "#999", "#bbb", "#999", "#777", "#444", "#111"];
  return (
    <svg width={920} height={420} viewBox="0 0 920 420" style={{ overflow: "visible" }}>
      {colores.map((c, i) => (
        <g key={i} transform={`translate(${70 + i * 95} 30)`}>
          <rect x={0} y={40} width={44} height={300} fill={c} />
          <path d="M0 40 L22 0 L44 40 Z" fill="#e8d5b5" />
          <path d="M16 12 L22 0 L28 12 Z" fill={c} />
          <rect x={0} y={330} width={44} height={30} fill="#cfcfcf" />
          <rect x={0} y={355} width={44} height={20} rx={6} fill="#f2a7a0" />
        </g>
      ))}
      <line x1={20} y1={400} x2={20 + 880 * tacha} y2={10 + 390 * (1 - tacha)} stroke={acento} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// ─── El ciclo del TOC ───────────────────────────────────────────────────────
const PASOS = ["Obsesión", "Ansiedad", "Compulsión", "Alivio breve"];

const Ciclo: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  const R = 250;
  const cx = 460;
  const cy = 360;
  const vuelta = Math.max(0, frame - 40) / 150;
  const ang = -Math.PI / 2 + vuelta * Math.PI * 2;
  const activo = Math.floor(((vuelta % 1) + 1) % 1 * 4);
  return (
    <svg width={920} height={720} viewBox="0 0 920 720" style={{ overflow: "visible" }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={M.linea} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={M.tinta} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - interpolate(frame, [10, 50], [0, 1], { ...clamp, easing: suave })} transform={`rotate(-90 ${cx} ${cy})`} />
      {frame > 40 && <circle cx={cx + Math.cos(ang) * R} cy={cy + Math.sin(ang) * R} r={18} fill={acento} />}
      {PASOS.map((p, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        const x = cx + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R;
        const op = interpolate(frame, [20 + i * 10, 34 + i * 10], [0, 1], clamp);
        const on = frame > 40 && activo === i;
        const dx = 0;
        const dy = i === 0 ? -34 : 62;
        return (
          <g key={p} opacity={op}>
            <circle cx={x} cy={y} r={10} fill={on ? acento : M.tinta} />
            <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={on ? acento : M.tinta} stroke={M.fondo} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
              {p}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={30} centro>
      <Aparece desde={0}>
        <Texto size={52} peso={600} color={M.gris}>
          “Soy re TOC con el orden.”
        </Texto>
      </Aparece>
      <Lapices tacha={interpolate(frame, [70, 90], [0, 1], { ...clamp, easing: suave })} />
      <Aparece desde={92}>
        <Titulo size={110}>
          Esto <Ac>no</Ac> es TOC.
        </Titulo>
      </Aparece>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Etiqueta>Qué es</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={84}>Trastorno Obsesivo-Compulsivo</Titulo>
    </Aparece>
    <Linea desde={24} />
    <Aparece desde={40}>
      <Texto size={44}>
        <b>Obsesiones:</b> pensamientos que se meten solos, no los querés y te <Ac>angustian</Ac>.
      </Texto>
    </Aparece>
    <Aparece desde={120}>
      <Texto size={44}>
        <b>Compulsiones:</b> actos o rituales que hacés para <Ac>calmar</Ac> esa angustia.
      </Texto>
    </Aparece>
    <Aparece desde={220}>
      <Texto size={36} color={M.gris}>
        Lo tienen 2 de cada 100 personas. Puede ocupar horas por día.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. El ciclo ────────────────────────────────────────────────────────────
const CicloEscena: React.FC = () => (
  <Pagina gap={14}>
    <Aparece desde={0}>
      <Etiqueta>El ciclo</Etiqueta>
    </Aparece>
    <Ciclo />
    <Aparece desde={240}>
      <Texto size={42}>
        El alivio dura poco… y <Ac>refuerza</Ac> el ciclo.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 4. Las obsesiones reales ───────────────────────────────────────────────
const INTRUSIVOS = [
  { t: "¿Y si contagio a mi familia?", x: 0, y: 0 },
  { t: "¿Apagué la hornalla?", x: 330, y: 150 },
  { t: "¿Y si hago daño a alguien sin querer?", x: 40, y: 300 },
  { t: "Si no lo hago “bien”, va a pasar algo malo", x: 180, y: 470 },
];

const Obsesiones: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  return (
    <Pagina gap={24}>
      <Aparece desde={0}>
        <Etiqueta>Las obsesiones reales</Etiqueta>
      </Aparece>
      <Aparece desde={8}>
        <Titulo size={76}>No son gustos. Son miedos que no paran.</Titulo>
      </Aparece>
      <div style={{ position: "relative", width: 920, height: 600 }}>
        {INTRUSIVOS.map((x, i) => {
          const d = 50 + i * 55;
          const op = interpolate(frame, [d, d + 6], [0, 1], clamp);
          const sac = frame >= d && frame < d + 10 ? Math.sin((frame - d) * 2.5) * 10 : 0;
          return (
            <div key={x.t} style={{ position: "absolute", left: x.x + sac, top: x.y, opacity: op, maxWidth: 680, border: `2px solid ${i % 2 ? M.tinta : acento}`, background: "#fff", padding: "16px 22px", fontFamily: SANS, fontWeight: 600, fontSize: 38, color: M.tinta, lineHeight: 1.25 }}>
              {x.t}
            </div>
          );
        })}
      </div>
    </Pagina>
  );
};

// ─── 5. Las compulsiones ────────────────────────────────────────────────────
const Compulsiones: React.FC = () => (
  <Pagina gap={20}>
    <Aparece desde={0}>
      <Etiqueta>Las compulsiones</Etiqueta>
    </Aparece>
    <Lista
      items={[
        <>Lavarse las manos hasta lastimarse</>,
        <>Revisar la puerta o el gas 20 veces</>,
        <>Contar, repetir, tocar hasta que “se sienta bien”</>,
        <>
          Rituales <Ac>invisibles</Ac>: repasar, rezar o “neutralizar” un pensamiento
        </>,
      ]}
      desde={20}
      paso={50}
      size={42}
    />
  </Pagina>
);

// ─── 6. Orden vs. TOC ───────────────────────────────────────────────────────
const FILAS = [
  ["Te gusta", "Te angustia"],
  ["Lo disfrutás", "Lo sufrís"],
  ["Podés dejarlo", "No podés parar"],
  ["Minutos", "Horas por día"],
];

const OrdenVsToc: React.FC = () => {
  const acento = useAcento();
  return (
    <Pagina gap={18}>
      <Aparece desde={0}>
        <Etiqueta>La diferencia</Etiqueta>
      </Aparece>
      <div style={{ width: 920, display: "flex", fontFamily: SANS, fontWeight: 800, fontSize: 48 }}>
        <Aparece desde={10} style={{ flex: 1 }}>
          <div style={{ color: M.gris }}>Ser ordenado</div>
        </Aparece>
        <Aparece desde={20} style={{ flex: 1 }}>
          <div style={{ color: acento }}>TOC</div>
        </Aparece>
      </div>
      {FILAS.map(([a, b], i) => (
        <Aparece key={a} desde={50 + i * 45} style={{ width: 920 }}>
          <div style={{ display: "flex", borderTop: `2px solid ${M.linea}`, padding: "18px 0", fontFamily: SANS, fontSize: 42 }}>
            <div style={{ flex: 1, color: M.gris, fontWeight: 400 }}>{a}</div>
            <div style={{ flex: 1, color: M.tinta, fontWeight: 800 }}>{b}</div>
          </div>
        </Aparece>
      ))}
      <Aparece desde={250}>
        <Texto size={38} color={M.gris}>
          Y muchas personas con TOC ni siquiera son ordenadas.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 7. Por qué el mito daña ────────────────────────────────────────────────
const Dano: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Etiqueta>Por qué el mito daña</Etiqueta>
    </Aparece>
    <Aparece desde={10}>
      <Titulo size={82}>
        Si suena a chiste, nadie <Ac>pide ayuda</Ac>.
      </Titulo>
    </Aparece>
    <Linea desde={50} />
    <Aparece desde={70}>
      <Texto size={40}>Pueden pasar años antes de consultar, por vergüenza de pensamientos que no se animan a contar.</Texto>
    </Aparece>
  </Pagina>
);

// ─── 8. Tratamiento ─────────────────────────────────────────────────────────
const Tratamiento: React.FC = () => (
  <Pagina gap={24}>
    <Aparece desde={0}>
      <Etiqueta>Tiene tratamiento</Etiqueta>
    </Aparece>
    <Lista
      items={[
        <>
          Terapia cognitivo-conductual con <b>exposición y prevención de respuesta</b>
        </>,
        <>Medicación, cuando el profesional la indica</>,
        <>
          Tus pensamientos intrusivos <Ac>no te definen</Ac>
        </>,
      ]}
      desde={20}
      paso={60}
      size={42}
    />
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Titulo size={96}>
        TOC no es un adjetivo. <Ac>Es un trastorno.</Ac>
      </Titulo>
    </Aparece>
    <Linea desde={40} />
    <Aparece desde={55}>
      <Texto size={40} peso={600}>
        Guardalo · Compartilo
      </Texto>
    </Aparece>
    <Aparece desde={70}>
      <Texto size={28} color={M.gris}>
        Esto no reemplaza la consulta con un profesional de salud mental.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "queEs", seg: 11, Escena: QueEs },
  { id: "ciclo", seg: 14, Escena: CicloEscena },
  { id: "obsesiones", seg: 13, Escena: Obsesiones },
  { id: "compulsiones", seg: 11, Escena: Compulsiones },
  { id: "ordenVsToc", seg: 11, Escena: OrdenVsToc },
  { id: "dano", seg: 8, Escena: Dano },
  { id: "tratamiento", seg: 10, Escena: Tratamiento },
  { id: "cierre", seg: 6, Escena: Cierre },
];

export const DURACION_TOC = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Toc: React.FC = () => (
  <ReelMinimal
    paginas={PAGINAS}
    fps={FPS}
    acento={ACENTO}
    etiqueta="TOC"
    categoria="Salud"
    // Música original suave en tono menor: scripts/musica_reel.py --paginas 6,11,14,13,11,11,8,10,6 --bpm 76 --transponer 9 --estilo suave --menor
    musica={staticFile("audio/toc-musica.mp3")}
  />
);
