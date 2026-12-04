// Reel de 90 s: acúfenos (tinnitus), el pitido que no se va. Estilo neón.
// El audio arranca en silencio con un pitido suave, y la música entra a los 4 s.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave, useSacudida } from "../salud/pop";

const FPS = 30;

// ─── Onda: plana o con un pitido agudo ─────────────────────────────────────
const Onda: React.FC<{ pitido: number; color?: string; ancho?: number }> = ({ pitido, color = P.cian, ancho = 900 }) => {
  const frame = useCurrentFrame();
  const pts: string[] = [];
  for (let x = 0; x <= ancho; x += 3) {
    const env = Math.sin((x / ancho) * Math.PI);
    const y = 80 + pitido * 40 * env * Math.sin(x / 4 + frame * 1.3);
    pts.push(`${x ? "L" : "M"}${x} ${y.toFixed(1)}`);
  }
  return (
    <svg width={ancho} height={160} style={{ overflow: "visible" }}>
      <path d={pts.join(" ")} stroke={color} strokeWidth={5} fill="none" style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
    </svg>
  );
};

// ─── Células ciliadas: pastito que se mueve con el sonido ─────────────────
const Cilias: React.FC<{ ruido: number; dano: number }> = ({ ruido, dano }) => {
  const frame = useCurrentFrame();
  const N = 16;
  return (
    <svg width={900} height={360} viewBox="0 0 900 360" style={{ overflow: "visible" }}>
      <rect x={20} y={290} width={860} height={40} rx={20} fill="#2a3f6b" />
      {/* ondas de ruido que llegan */}
      {ruido > 0 &&
        [0, 1, 2].map((i) => {
          const t = ((frame + i * 10) % 30) / 30;
          return <path key={i} d={`M${-40 + t * 200} 40 q30 40 0 80 q-30 40 0 80`} stroke={P.rojo} strokeWidth={8} fill="none" opacity={ruido * (1 - t)} transform={`translate(${t * 300} 0)`} />;
        })}
      {Array.from({ length: N }).map((_, i) => {
        const x = 60 + i * 52;
        const rota = (i * 7) % 3 === 0 || i % 5 === 1; // las que se dañan
        const caida = rota ? dano : 0;
        const vaiven = Math.sin(frame / 6 + i) * (6 + 22 * ruido) * (1 - caida);
        const ang = vaiven + caida * (i % 2 ? 70 : -70);
        const color = caida > 0.5 ? "#4a5578" : P.verde;
        return (
          <g key={i} transform={`rotate(${ang} ${x} 290)`}>
            <line x1={x} y1={290} x2={x} y2={150} stroke={color} strokeWidth={10} strokeLinecap="round" style={{ filter: caida > 0.5 ? undefined : `drop-shadow(0 0 8px ${P.verde})` }} />
            <circle cx={x} cy={146} r={12} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

// ─── Perilla de volumen del cerebro ─────────────────────────────────────────
const Perilla: React.FC<{ valor: number; color?: string }> = ({ valor, color = P.amarillo }) => {
  const ang = -135 + 270 * valor;
  return (
    <svg width={260} height={260} viewBox="0 0 260 260">
      <circle cx={130} cy={130} r={100} fill="#1a2b52" stroke={color} strokeWidth={8} style={{ filter: `drop-shadow(0 0 16px ${color})` }} />
      {Array.from({ length: 11 }).map((_, i) => {
        const a = ((-135 + i * 27 - 90) * Math.PI) / 180;
        return <line key={i} x1={130 + Math.cos(a) * 112} y1={130 + Math.sin(a) * 112} x2={130 + Math.cos(a) * 124} y2={130 + Math.sin(a) * 124} stroke={i / 10 <= valor ? color : "#4a5578"} strokeWidth={6} strokeLinecap="round" />;
      })}
      <line x1={130} y1={130} x2={130 + Math.cos(((ang - 90) * Math.PI) / 180) * 80} y2={130 + Math.sin(((ang - 90) * Math.PI) / 180) * 80} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      <circle cx={130} cy={130} r={14} fill="#fff" />
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const late = 1 + 0.12 * Math.max(0, Math.sin(frame / 4));
  const giro = interpolate(frame, [120, 210], [0, 1440], clamp);
  return (
    <Pagina gap={30} centro>
      <Golpe desde={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Grande size={92}>Subí el volumen</Grande>
          <div style={{ transform: `scale(${frame < 60 ? late : 1})` }}>
            <Emoji e="🔊" size={110} />
          </div>
        </div>
      </Golpe>
      <Onda pitido={interpolate(frame, [15, 30, 110, 135], [0, 1, 1, 0.4], clamp)} />
      <Golpe desde={35} giro={-4}>
        <Grande size={86}>
          ¿<Marcador desde={45} color={P.cian}>Lo escuchás</Marcador>?
        </Grande>
      </Golpe>
      <Golpe desde={115}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ transform: `rotate(${giro}deg)` }}>
            <Emoji e="🕐" size={100} />
          </div>
          <Grande size={66}>
            Ahora imaginá oírlo <span style={{ color: P.amarillo, textShadow: `0 0 20px ${P.amarillo}` }}>las 24 horas</span>.
          </Grande>
        </div>
      </Golpe>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={28}>
    <Golpe desde={0}>
      <Grande size={86}>
        Se llama <Marcador desde={10} color={P.cian}>acúfeno</Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={20}>
      <Chico size={36} color={P.texto2}>
        (o tinnitus)
      </Chico>
    </Golpe>
    <Golpe desde={45}>
      <Chico size={44}>
        Oír un sonido que <b style={{ color: P.cian }}>no viene de afuera</b>: pitido, zumbido, chicharra, siseo o “agua hirviendo”.
      </Chico>
    </Golpe>
    <Golpe desde={160}>
      <Vidrio color={P.amarillo} style={{ width: 940, padding: "16px 24px" }}>
        <Chico size={40}>
          Lo tiene alrededor de <b style={{ color: P.amarillo }}>1 de cada 7 personas</b>. No es una enfermedad: es un síntoma.
        </Chico>
      </Vidrio>
    </Golpe>
  </Pagina>
);

// ─── 3. Por qué pasa ────────────────────────────────────────────────────────
const PorQue: React.FC = () => {
  const frame = useCurrentFrame();
  const fase2 = frame >= 260;
  const ruido = interpolate(frame, [90, 110, 190, 210], [0, 1, 1, 0], clamp);
  const dano = interpolate(frame, [120, 200], [0, 1], clamp);
  const volumen = interpolate(frame, [280, 360], [0.3, 1], { ...clamp, easing: suave });
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={76}>
          ¿De dónde sale el <Marcador desde={10} color={P.amarillo}>pitido</Marcador>?
        </Grande>
      </Golpe>
      {!fase2 ? (
        <>
          <Cilias ruido={ruido} dano={dano} />
          <Golpe desde={30}>
            <Chico size={38}>
              En el oído interno hay <b style={{ color: P.verde }}>células ciliadas</b> que se mueven con el sonido y le avisan al cerebro.
            </Chico>
          </Golpe>
          <Golpe desde={130}>
            <Chico size={38}>
              El <b style={{ color: P.rojo }}>ruido fuerte</b> y la edad las dañan… y dejan de mandar señal.
            </Chico>
          </Golpe>
        </>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <Emoji e="🧠" size={170} />
            <Perilla valor={volumen} />
          </div>
          <Onda pitido={volumen > 0.7 ? 1 : 0} color={P.amarillo} ancho={800} />
          <Golpe desde={270}>
            <Chico size={40}>
              El cerebro nota el silencio y <b style={{ color: P.amarillo }}>sube el volumen</b> para compensar… y “inventa” un sonido.
            </Chico>
          </Golpe>
        </>
      )}
    </Pagina>
  );
};

// ─── 4. Causas ──────────────────────────────────────────────────────────────
const Causas: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={76}>
        ¿Qué lo <Marcador desde={10} color={P.rojo} texto="#fff">provoca</Marcador>?
      </Grande>
    </Golpe>
    <Fila desde={20} emoji="🎧" color={P.rojo} flecha="!">
      Ruido fuerte: recitales, boliches, auriculares al máximo
    </Fila>
    <Fila desde={60} emoji="👴" color={P.amarillo} flecha="!">
      Pérdida de audición con la edad
    </Fila>
    <Fila desde={100} emoji="👂" color={P.cian} flecha="!">
      Tapón de cera u otitis
    </Fila>
    <Fila desde={140} emoji="😬" color={P.violeta} flecha="!">
      Tensión en mandíbula y cuello (bruxismo)
    </Fila>
    <Fila desde={180} emoji="💊" color={P.verde} flecha="!">
      Algunos medicamentos
    </Fila>
  </Pagina>
);

// ─── 5. El círculo del estrés ───────────────────────────────────────────────
const Estres: React.FC = () => {
  const frame = useCurrentFrame();
  const v = 0.35 + 0.6 * ((Math.sin(frame / 30) + 1) / 2) * interpolate(frame, [40, 80], [0, 1], clamp);
  return (
    <Pagina gap={24}>
      <Golpe desde={0}>
        <Grande size={78}>
          Cuanto más lo escuchás, <Marcador desde={12} color={P.violeta} texto="#fff">más fuerte suena</Marcador>
        </Grande>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Perilla valor={v} color={P.violeta} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {["😰 Ansiedad", "🎯 Atención", "😴 Mal sueño"].map((t, i) => (
            <Golpe key={t} desde={40 + i * 25}>
              <Vidrio color={P.violeta} style={{ padding: "10px 22px" }}>
                <Chico size={38}>{t}</Chico>
              </Vidrio>
            </Golpe>
          ))}
        </div>
      </div>
      <Golpe desde={130}>
        <Chico size={38}>El cerebro lo marca como “peligro” y lo pone en primer plano. Por eso molesta más de noche o con estrés.</Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 6. Cuándo consultar urgente ────────────────────────────────────────────
const Alarma: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={76}>
        🚨 Consultá <Marcador desde={10} color={P.rojo} texto="#fff">pronto</Marcador> si:
      </Grande>
    </Golpe>
    <Fila desde={25} emoji="🔇" color={P.rojo} flecha="!">
      Perdés audición de golpe: es una urgencia (mejor en las primeras horas)
    </Fila>
    <Fila desde={80} emoji="👂" color={P.rojo} flecha="!">
      Es en un solo oído
    </Fila>
    <Fila desde={125} emoji="💓" color={P.rojo} flecha="!">
      Late al ritmo de tu corazón
    </Fila>
    <Fila desde={170} emoji="😵‍💫" color={P.rojo} flecha="!">
      Viene con mareos o vértigo
    </Fila>
  </Pagina>
);

// ─── 7. Qué ayuda ───────────────────────────────────────────────────────────
const Ayuda: React.FC = () => (
  <Pagina gap={16}>
    <Golpe desde={0}>
      <Grande size={76}>
        Qué <Marcador desde={10} color={P.verde}>ayuda</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={20} emoji="🩺" color={P.verde} flecha="✓">
      Otorrino y audiometría
    </Fila>
    <Fila desde={65} emoji="🎧" color={P.verde} flecha="✓">
      Auriculares: regla 60/60 (60% del volumen, 60 min)
    </Fila>
    <Fila desde={110} emoji="🌧️" color={P.cian} flecha="✓">
      Sonido de fondo para dormir: ventilador, lluvia
    </Fila>
    <Fila desde={155} emoji="🦻" color={P.cian} flecha="✓">
      Audífonos, si hay pérdida auditiva
    </Fila>
    <Fila desde={200} emoji="🧠" color={P.violeta} flecha="✓">
      Terapia cognitivo-conductual y manejo del estrés
    </Fila>
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const opciones = [
    { e: "📢", t: "Pitido", c: P.cian },
    { e: "🐝", t: "Zumbido", c: P.amarillo },
    { e: "🦗", t: "Chicharra", c: P.verde },
  ];
  return (
    <Pagina gap={26} centro>
      <Golpe desde={0}>
        <Chico size={40} color={P.texto2}>
          Tu cerebro <b style={{ color: P.verde }}>puede aprender a ignorarlo</b> 🧠
        </Chico>
      </Golpe>
      <Golpe desde={35}>
        <Grande size={82}>¿El tuyo es…</Grande>
      </Golpe>
      <div style={{ display: "flex", gap: 18 }}>
        {opciones.map((o, i) => (
          <Golpe key={o.t} desde={55 + i * 15} giro={i % 2 ? 6 : -6}>
            <Vidrio color={o.c} style={{ width: 290, padding: "16px 10px", textAlign: "center", transform: `scale(${1 + 0.05 * Math.max(0, Math.sin((frame - i * 10) / 6))})` }}>
              <Emoji e={o.e} size={80} />
              <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 800, color: o.c, textShadow: `0 0 14px ${o.c}` }}>{o.t}</div>
            </Vidrio>
          </Golpe>
        ))}
      </div>
      <Golpe desde={110} giro={-3}>
        <Grande size={66}>
          <Marcador desde={118} color={P.amarillo}>Contame en los comentarios 👇</Marcador>
        </Grande>
      </Golpe>
      <div style={{ display: "flex", gap: 24 }}>
        <Boton desde={170} emoji="🔖" texto="Guardalo" color={P.verde} />
        <Boton desde={185} emoji="📲" texto="Compartilo" color={P.cian} />
      </div>
      <Golpe desde={200}>
        <Chico size={28} color={P.texto2}>
          Esto no reemplaza la consulta con tu médico.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "queEs", seg: 10, Escena: QueEs },
  { id: "porQue", seg: 16, Escena: PorQue },
  { id: "causas", seg: 12, Escena: Causas },
  { id: "estres", seg: 10, Escena: Estres },
  { id: "alarma", seg: 10, Escena: Alarma },
  { id: "ayuda", seg: 14, Escena: Ayuda },
  { id: "cierre", seg: 11, Escena: Cierre },
];

export const DURACION_ACUFENOS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Acufenos: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    // Música original: scripts/musica_reel.py --paginas 7,10,16,12,10,10,14,11 --bpm 96 --transponer 4 --estilo suave,
    // con silencio en los primeros 4 s y un pitido suave de 6 kHz (ver README)
    musica={staticFile("audio/acufenos-musica.mp3")}
  />
);
