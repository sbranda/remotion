// Reel de 90 s: por qué se contagian los bostezos. Estilo minimalista, etiqueta MENTE.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Ac, Aparece, Etiqueta, Linea, Lista, M, Pagina, ReelMinimal, SANS, Texto, Titulo, clamp, suave, useAcento } from "../salud/minimal";

const FPS = 30;
const ACENTO = "#e8702a";
const FRIO = "#2f7fd1";

/** Cuánto está bostezando (0 = cara normal, 1 = bostezo máximo). Un bostezo dura `dur` frames. */
const bostezo = (frame: number, desde: number, dur = 90) =>
  interpolate(frame, [desde, desde + dur * 0.35, desde + dur * 0.7, desde + dur], [0, 1, 1, 0], { ...clamp, easing: suave });

// ─── Cara que bosteza (SVG propio) ─────────────────────────────────────────
const Cara: React.FC<{ p: number; size?: number; color?: string }> = ({ p, size = 300, color = M.tinta }) => {
  const acento = useAcento();
  const ojoY = 92;
  const cierre = p; // los ojos se cierran mientras se abre la boca
  const bocaRy = 6 + p * 46;
  const bocaRx = 22 + p * 12;
  const cejas = -p * 10;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" style={{ overflow: "visible" }}>
      <ellipse cx={100} cy={110} rx={88} ry={100} fill={M.fondo} stroke={color} strokeWidth={6} />
      {/* cejas */}
      <path d={`M48 ${68 + cejas} Q64 ${60 + cejas} 80 ${68 + cejas}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M120 ${68 + cejas} Q136 ${60 + cejas} 152 ${68 + cejas}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* ojos: círculos que se vuelven rayita */}
      {[64, 136].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={ojoY} rx={11} ry={Math.max(1.5, 11 * (1 - cierre))} fill={color} />
          {cierre > 0.6 && <path d={`M${x - 14} ${ojoY} Q${x} ${ojoY + 8} ${x + 14} ${ojoY}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />}
        </g>
      ))}
      {/* lágrima del bostezo */}
      {p > 0.75 && <ellipse cx={156} cy={ojoY + 22} rx={5} ry={8} fill={FRIO} opacity={(p - 0.75) * 4} />}
      {/* boca */}
      {p < 0.08 ? (
        <path d="M78 150 Q100 162 122 150" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={100} cy={152 + p * 8} rx={bocaRx} ry={bocaRy} fill={color} />
          <ellipse cx={100} cy={152 + p * 8 + bocaRy * 0.55} rx={bocaRx * 0.6} ry={bocaRy * 0.3} fill={acento} />
        </g>
      )}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={40} centro>
      <Aparece desde={0}>
        <Titulo size={140}>
          ¿Bostezaste <Ac>leyendo esto?</Ac>
        </Titulo>
      </Aparece>
      <div style={{ display: "flex", alignItems: "center", gap: 40, width: 920 }}>
        <Cara p={bostezo(frame, 24, 130)} size={420} />
        <Aparece desde={70} style={{ flex: 1 }}>
          <Texto size={48} peso={600}>
            Tranqui: le pasa a <Ac>casi la mitad</Ac> de la gente.
          </Texto>
        </Aparece>
      </div>
    </Pagina>
  );
};

// ─── 2. Basta con muy poco ──────────────────────────────────────────────────
const VIAS = [
  { e: "👀", t: "Verlo" },
  { e: "👂", t: "Escucharlo" },
  { e: "📖", t: "Leerlo" },
  { e: "💭", t: "Pensarlo" },
];

const Poco: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Etiqueta>El contagio</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={94}>Para contagiarte alcanza con…</Titulo>
    </Aparece>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, width: 920 }}>
      {VIAS.map((v, i) => (
        <Aparece key={v.t} desde={40 + i * 25}>
          <div style={{ border: `2px solid ${M.linea}`, padding: "26px 28px", display: "flex", alignItems: "center", gap: 22 }}>
            <span style={{ fontSize: 80, lineHeight: 1, fontFamily: "'Noto Color Emoji', sans-serif" }}>{v.e}</span>
            <Texto size={50} peso={800}>
              {v.t}
            </Texto>
          </div>
        </Aparece>
      ))}
    </div>
    <Aparece desde={160}>
      <Texto size={40} color={M.gris}>
        Sí: hasta leer la palabra “bostezo” puede dispararlo.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. Qué es un bostezo ───────────────────────────────────────────────────
const FASES = [
  { t: "Inspirás hondo", d: 0.0 },
  { t: "Se abre la mandíbula", d: 0.33 },
  { t: "Exhalás", d: 0.72 },
];

const QueEs: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  const t = interpolate(frame, [40, 220], [0, 1], clamp);
  const seg = Math.min(6, Math.floor(t * 6 + 0.001));
  return (
    <Pagina gap={26}>
      <Aparece desde={0}>
        <Etiqueta>Un bostezo</Etiqueta>
      </Aparece>
      <Aparece desde={8}>
        <Titulo size={100}>
          Dura unos <Ac>6 segundos</Ac>
        </Titulo>
      </Aparece>
      <div style={{ display: "flex", alignItems: "center", gap: 36, width: 920 }}>
        <Cara p={bostezo(frame, 40, 180)} size={300} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          {FASES.map((f) => {
            const on = frame >= 40 && t >= f.d;
            return (
              <div key={f.t} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: on ? M.tinta : M.linea }}>
                {on ? "● " : "○ "}
                {f.t}
              </div>
            );
          })}
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: acento }}>{seg} s</div>
        </div>
      </div>
      <Linea desde={230} />
      <Aparece desde={240}>
        <Texto size={42}>
          Y empezamos <b>antes de nacer</b>: en la panza se ven bostezos desde el primer trimestre.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 4. ¿Para qué sirve? ────────────────────────────────────────────────────
const Enfriar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = bostezo(frame, 30, 200);
  const temp = interpolate(frame, [60, 200], [0, 1], { ...clamp, easing: suave });
  const nivel = 180 - temp * 70;
  return (
    <svg width={920} height={330} viewBox="0 0 920 330" style={{ overflow: "visible" }}>
      <g transform="translate(120 0)">
        <Cara p={p} size={280} />
      </g>
      {/* flechas de aire fresco que entran a la boca */}
      {[0, 1, 2].map((i) => {
        const k = ((frame - 40 - i * 14) % 42) / 42;
        if (frame < 40 + i * 14 || p < 0.3) return null;
        const x = 20 + k * 220;
        return (
          <g key={i} opacity={1 - k}>
            <path d={`M${x} ${200 + i * 26} l40 0 m-12 -10 l12 10 l-12 10`} stroke={FRIO} strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {/* termómetro del cerebro */}
      <g transform="translate(560 30)">
        <rect x={40} y={0} width={44} height={230} rx={22} fill="none" stroke={M.tinta} strokeWidth={5} />
        <rect x={50} y={230 - nivel} width={24} height={nivel} rx={12} fill={temp > 0.5 ? FRIO : ACENTO} />
        <circle cx={62} cy={262} r={34} fill={temp > 0.5 ? FRIO : ACENTO} stroke={M.tinta} strokeWidth={5} />
        <text x={120} y={70} fontFamily={SANS} fontWeight={800} fontSize={40} fill={M.tinta}>
          cerebro
        </text>
        <text x={120} y={118} fontFamily={SANS} fontWeight={600} fontSize={36} fill={temp > 0.5 ? FRIO : ACENTO}>
          {temp > 0.5 ? "más fresco" : "caliente"}
        </text>
      </g>
    </svg>
  );
};

const ParaQue: React.FC = () => (
  <Pagina gap={26}>
    <Aparece desde={0}>
      <Etiqueta>¿Para qué sirve?</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={88}>
        Una idea fuerte: <Ac>enfriar el cerebro</Ac>
      </Titulo>
    </Aparece>
    <Aparece desde={20}>
      <Enfriar />
    </Aparece>
    <Aparece desde={210}>
      <Texto size={40}>
        Entra aire fresco y se mueve más sangre por la cabeza. Es una hipótesis con bastante apoyo, no algo cerrado.
      </Texto>
    </Aparece>
    <Aparece desde={250}>
      <Texto size={38} color={M.gris}>
        Mito: “es por falta de oxígeno”. Respirar aire con más oxígeno no cambia cuánto bostezamos.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 5. Por qué se contagia: la cadena ──────────────────────────────────────
const Cadena: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, width: 920 }}>
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <Cara p={bostezo(frame, 20 + i * 45, 80)} size={180} color={i === 0 ? acento : M.tinta} />
          {i < 3 && (
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: frame > 50 + i * 45 ? acento : M.linea }}>→</div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const PorQue: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Etiqueta>¿Por qué se contagia?</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={92}>
        Tu cerebro <Ac>copia</Ac> sin pedirte permiso
      </Titulo>
    </Aparece>
    <Aparece desde={14}>
      <Cadena />
    </Aparece>
    <Aparece desde={200}>
      <Texto size={42}>
        Al ver un bostezo se activan las zonas que preparan ese mismo movimiento. Cuanto más “cargadas” están, más difícil es frenarlo.
      </Texto>
    </Aparece>
    <Aparece desde={270}>
      <Texto size={36} color={M.gris}>
        Las famosas “neuronas espejo” son una explicación popular, pero todavía discutida.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 6. Más con los que querés ──────────────────────────────────────────────
const GRUPOS = [
  { t: "Familia", v: 1 },
  { t: "Amigos", v: 0.78 },
  { t: "Conocidos", v: 0.52 },
  { t: "Desconocidos", v: 0.36 },
];

const Cercanos: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  return (
    <Pagina gap={26}>
      <Aparece desde={0}>
        <Etiqueta>A quién se lo contagiás</Etiqueta>
      </Aparece>
      <Aparece desde={8}>
        <Titulo size={94}>
          Más con la gente que <Ac>querés</Ac>
        </Titulo>
      </Aparece>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 920 }}>
        {GRUPOS.map((g, i) => {
          const p = interpolate(frame, [40 + i * 18, 80 + i * 18], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={g.t}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, marginBottom: 6 }}>{g.t}</div>
              <div style={{ height: 40, width: 920 * g.v * p, background: i === 0 ? acento : M.tinta, opacity: 1 - i * 0.15 }} />
            </div>
          );
        })}
      </div>
      <Aparece desde={150}>
        <Texto size={34} color={M.gris}>
          Orden observado en un estudio de 2011 (Norscia y Palagi). Barras ilustrativas.
        </Texto>
      </Aparece>
      <Aparece desde={190}>
        <Texto size={42}>
          Por eso se lo asocia con la <b>empatía</b>… aunque no todos los estudios coinciden.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 7. Quién se contagia ───────────────────────────────────────────────────
const Quien: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Etiqueta>Datos curiosos</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={96}>No a todos les pasa igual</Titulo>
    </Aparece>
    <Lista
      desde={40}
      paso={55}
      size={42}
      items={[
        <>
          Los bebés <b>no</b> se contagian: aparece alrededor de los <Ac>4 o 5 años</Ac>.
        </>,
        <>Con la edad, la gente tiende a contagiarse menos.</>,
        <>Chimpancés y bonobos también se lo contagian entre ellos.</>,
        <>
          Y tu <Ac>perro</Ac> puede bostezar después de verte bostezar a vos. 🐶
        </>,
      ]}
    />
  </Pagina>
);

// ─── 8. Cómo frenarlo ───────────────────────────────────────────────────────
const Frenar: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Etiqueta>En una reunión</Etiqueta>
    </Aparece>
    <Aparece desde={8}>
      <Titulo size={96}>
        ¿Querés <Ac>frenarlo</Ac>?
      </Titulo>
    </Aparece>
    <Lista
      desde={40}
      paso={50}
      size={44}
      items={[
        <>
          Respirá <b>por la nariz</b>.
        </>,
        <>
          Algo <b>frío</b> en la frente (un vaso, una botellita).
        </>,
        <>No mires a quien está bostezando 😅</>,
      ]}
    />
    <Linea desde={210} />
    <Aparece desde={220}>
      <Texto size={36} color={M.gris}>
        Si bostezás muchísimo sin sueño ni cansancio, durante días, consultalo con tu médico.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  return (
    <Pagina gap={30} centro>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Cara p={bostezo(frame, 10, 100)} size={200} />
        <Aparece desde={0} style={{ flex: 1 }}>
          <Titulo size={84}>
            Confesá: <Ac>¿cuántas veces</Ac> bostezaste?
          </Titulo>
        </Aparece>
      </div>
      <Aparece desde={60}>
        <Texto size={42}>Dejalo en los comentarios 👇</Texto>
      </Aparece>
      <Linea desde={90} />
      <Aparece desde={110}>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", width: 920 }}>
          {["Guardalo", "Mandáselo a alguien y fijate si bosteza"].map((b, i) => (
            <div key={b} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 1, padding: "16px 24px", border: `3px solid ${i ? M.tinta : acento}`, background: i ? "transparent" : acento, color: i ? M.tinta : "#fff" }}>
              {b}
            </div>
          ))}
        </div>
      </Aparece>
      <Aparece desde={150}>
        <Texto size={30} color={M.gris}>
          Información general. No reemplaza la consulta con tu médico.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "poco", seg: 8, Escena: Poco },
  { id: "queEs", seg: 10, Escena: QueEs },
  { id: "paraQue", seg: 11, Escena: ParaQue },
  { id: "porQue", seg: 12, Escena: PorQue },
  { id: "cercanos", seg: 11, Escena: Cercanos },
  { id: "quien", seg: 10, Escena: Quien },
  { id: "frenar", seg: 10, Escena: Frenar },
  { id: "cierre", seg: 11, Escena: Cierre },
];

export const DURACION_BOSTEZOS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Bostezos: React.FC = () => (
  <ReelMinimal
    paginas={PAGINAS}
    fps={FPS}
    acento={ACENTO}
    etiqueta="Bostezos"
    categoria="Mente"
    // Música original suave: scripts/musica_reel.py --paginas 7,8,10,11,12,11,10,10,11 --bpm 88 --transponer 5 --estilo suave
    musica={staticFile("audio/bostezos-musica.mp3")}
  />
);
