// Reel de 3 min: menopausia, los síntomas que nadie te cuenta. Estilo revista / editorial.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Aparece, Bajada, Cita, Emoji, Pagina, R, ReelRevista, Regla, Rubrica, SANS, SERIF, Texto, Titular, clamp, suave } from "../salud/revista";

const FPS = 30;
const MALVA = "#8a4f7d";

// ─── Curva del estrógeno ────────────────────────────────────────────────────
const nivel = (edad: number) => {
  if (edad < 40) return 0.82;
  if (edad < 51) {
    const base = 0.82 - ((edad - 40) / 11) * 0.45;
    return base + 0.16 * Math.sin((edad - 40) * 2.4) * ((edad - 40) / 11 + 0.3);
  }
  if (edad < 54) return 0.37 - ((edad - 51) / 3) * 0.25;
  return 0.12;
};

const Curva: React.FC<{ p: number; zonas: number }> = ({ p, zonas }) => {
  const X = (e: number) => 60 + (e - 30) * 28;
  const Y = (v: number) => 360 - v * 320;
  const pts: string[] = [];
  for (let e = 30; e <= 60; e += 0.25) pts.push(`${pts.length ? "L" : "M"}${X(e).toFixed(1)} ${Y(nivel(e)).toFixed(1)}`);
  return (
    <svg width={920} height={460} viewBox="0 0 920 460" style={{ overflow: "visible", marginTop: 40 }}>
      <g opacity={zonas}>
        <rect x={X(42)} y={20} width={X(51) - X(42)} height={340} fill={MALVA} opacity={0.12} />
        <text x={(X(42) + X(51)) / 2} y={50} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={34} fill={MALVA}>
          perimenopausia
        </text>
        <line x1={X(51)} y1={20} x2={X(51)} y2={360} stroke={R.rojo} strokeWidth={3} strokeDasharray="8 8" />
        <text x={X(51) + 12} y={100} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={34} fill={R.rojo}>
          menopausia
        </text>
        <text x={X(56)} y={160} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={30} fill={R.gris}>
          posmenopausia
        </text>
      </g>
      <line x1={60} y1={360} x2={900} y2={360} stroke={R.tinta} strokeWidth={3} />
      {[30, 40, 50, 60].map((e) => (
        <text key={e} x={X(e)} y={400} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} fill={R.tinta}>
          {e}
        </text>
      ))}
      <text x={480} y={445} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={24} fill={R.gris}>
        edad (años)
      </text>
      <path d={pts.join(" ")} stroke={R.rojo} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <text x={60} y={-10} fontFamily={SANS} fontWeight={800} fontSize={26} letterSpacing={4} fill={R.rojo}>
        ESTRÓGENO
      </text>
    </svg>
  );
};

// ─── Mapa del estrógeno en el cuerpo ────────────────────────────────────────
const ZONAS = [
  { e: "🧠", t: "Cerebro", d: "temperatura, sueño, memoria y ánimo" },
  { e: "🦴", t: "Huesos", d: "frena la pérdida de hueso" },
  { e: "❤️", t: "Corazón y vasos", d: "protege las arterias" },
  { e: "✨", t: "Piel, mucosas y articulaciones", d: "hidratación y colágeno" },
];

// ─── Página genérica de un síntoma ──────────────────────────────────────────
const Sintoma: React.FC<{ n: string; emoji: string; titulo: string; bajada: string; porque: React.ReactNode; dato: React.ReactNode }> = ({ n, emoji, titulo, bajada, porque, dato }) => (
  <Pagina gap={26}>
    <Aparece desde={0}>
      <Rubrica>Síntoma {n}</Rubrica>
    </Aparece>
    <div style={{ display: "flex", alignItems: "center", gap: 26, width: 920 }}>
      <Aparece desde={6}>
        <div style={{ width: 170, height: 170, borderRadius: "50%", background: "#ead9e4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Emoji e={emoji} size={100} />
        </div>
      </Aparece>
      <Aparece desde={12}>
        <Titular size={96}>{titulo}</Titular>
      </Aparece>
    </div>
    <Aparece desde={40}>
      <Bajada>{bajada}</Bajada>
    </Aparece>
    <Regla desde={70} />
    <Aparece desde={90}>
      <Texto>
        <b>Por qué pasa:</b> {porque}
      </Texto>
    </Aparece>
    <Aparece desde={230}>
      <div style={{ borderLeft: `6px solid ${MALVA}`, paddingLeft: 24 }}>
        <Texto size={40} color={MALVA}>
          {dato}
        </Texto>
      </div>
    </Aparece>
  </Pagina>
);

// ─── 1. Portada ─────────────────────────────────────────────────────────────
const Portada: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Rubrica>Informe especial</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={124}>Menopausia: lo que nadie te cuenta</Titular>
    </Aparece>
    <Regla desde={40} />
    <Aparece desde={55}>
      <Bajada size={48} color={R.tinta}>
        No son solo los sofocos. También la <b style={{ fontStyle: "normal", color: MALVA }}>niebla mental</b>, el <b style={{ fontStyle: "normal", color: MALVA }}>insomnio</b> y los <b style={{ fontStyle: "normal", color: MALVA }}>cambios de ánimo</b>.
      </Bajada>
    </Aparece>
  </Pagina>
);

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Rubrica>Qué es</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={88}>El último período… y todo lo que viene antes</Titular>
    </Aparece>
    <Regla desde={40} />
    <Aparece desde={60}>
      <Texto>
        <b>Menopausia</b> es cuando pasaron <b>12 meses sin menstruar</b>. Suele llegar entre los 45 y los 55 años.
      </Texto>
    </Aparece>
    <Aparece desde={180}>
      <Texto>
        Pero los síntomas empiezan antes, en la <b style={{ color: MALVA }}>perimenopausia</b>: puede durar de 4 a 10 años.
      </Texto>
    </Aparece>
    <Aparece desde={300}>
      <Bajada>No es una enfermedad: es una etapa. Pero sus síntomas merecen atención.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── 3. La montaña rusa del estrógeno ───────────────────────────────────────
const Estrogeno: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={22}>
      <Aparece desde={0}>
        <Rubrica>La clave</Rubrica>
      </Aparece>
      <Aparece desde={8}>
        <Titular size={80}>No baja de golpe: sube y baja</Titular>
      </Aparece>
      <Curva p={interpolate(frame, [40, 260], [0, 1], { ...clamp, easing: suave })} zonas={interpolate(frame, [270, 300], [0, 1], clamp)} />
      <Aparece desde={320}>
        <Texto size={40}>Por eso la perimenopausia es la etapa más revuelta: las hormonas oscilan como una montaña rusa antes de quedar bajas.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 4. El estrógeno está en todo el cuerpo ────────────────────────────────
const Cuerpo: React.FC = () => (
  <Pagina gap={20}>
    <Aparece desde={0}>
      <Rubrica>Por qué son tantos síntomas</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={80}>El estrógeno trabaja en todo el cuerpo</Titular>
    </Aparece>
    {ZONAS.map((z, i) => (
      <Aparece key={z.t} desde={50 + i * 55} style={{ width: 920 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, borderTop: `1px solid ${R.linea}`, paddingTop: 14 }}>
          <Emoji e={z.e} size={70} />
          <div>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46 }}>{z.t}</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: R.gris }}>{z.d}</div>
          </div>
        </div>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 5 a 8. Síntomas ────────────────────────────────────────────────────────
const Sofocos: React.FC = () => (
  <Sintoma
    n="1"
    emoji="🔥"
    titulo="Sofocos"
    bajada="Un calor repentino en la cara y el pecho, sudor, y después frío."
    porque={<>el termostato del cerebro (el hipotálamo) se vuelve hipersensible y “cree” que tenés calor.</>}
    dato={<>Los tienen hasta 8 de cada 10 mujeres, y pueden durar varios años.</>}
  />
);

const Insomnio: React.FC = () => (
  <Sintoma
    n="2"
    emoji="🌙"
    titulo="Insomnio"
    bajada="Te despertás a las 3 de la mañana… y no te volvés a dormir."
    porque={<>los sudores nocturnos interrumpen el sueño, y la baja de hormonas afecta los ritmos que lo regulan.</>}
    dato={<>Dormir mal empeora todo lo demás: el ánimo, la memoria y el cansancio.</>}
  />
);

const Niebla: React.FC = () => (
  <Sintoma
    n="3"
    emoji="🌫️"
    titulo="Niebla mental"
    bajada="Olvidar palabras, perder el hilo, entrar a una habitación sin saber a qué."
    porque={<>el estrógeno ayuda a la memoria y a la atención; cuando oscila, el cerebro se tiene que reacomodar.</>}
    dato={
      <>
        Asusta, pero <b>no es demencia</b>: suele mejorar cuando termina la transición.
      </>
    }
  />
);

const Animo: React.FC = () => (
  <Sintoma
    n="4"
    emoji="🎢"
    titulo="Cambios de ánimo"
    bajada="Irritabilidad, ansiedad, tristeza o llanto sin un motivo claro."
    porque={<>el estrógeno influye en la serotonina y otros mensajeros del ánimo; además, el mal sueño suma.</>}
    dato={<>En la perimenopausia aumenta el riesgo de depresión. Si dura semanas, consultá.</>}
  />
);

// ─── 9. Lo que casi nadie dice ──────────────────────────────────────────────
const OTROS = [
  "Palpitaciones",
  "Dolor en las articulaciones",
  "Sequedad vaginal y dolor en las relaciones",
  "Menos deseo sexual",
  "Piel más seca y pelo más fino",
  "Más grasa en la panza",
  "Escapes de orina",
];

const Otros: React.FC = () => (
  <Pagina gap={14}>
    <Aparece desde={0}>
      <Rubrica>Y además</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={76}>Lo que casi nadie dice en voz alta</Titular>
    </Aparece>
    {OTROS.map((o, i) => (
      <Aparece key={o} desde={50 + i * 40} style={{ width: 920 }}>
        <div style={{ borderTop: `1px solid ${R.linea}`, paddingTop: 10, fontFamily: SERIF, fontSize: 44 }}>
          <span style={{ color: MALVA, fontWeight: 700 }}>— </span>
          {o}
        </div>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 10. A largo plazo ──────────────────────────────────────────────────────
const LargoPlazo: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Rubrica>Lo que no se siente</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={84}>Huesos y corazón, en silencio</Titular>
    </Aparece>
    <Regla desde={40} />
    <Aparece desde={60}>
      <Texto>
        🦴 Sin estrógeno se pierde hueso más rápido: aumenta el riesgo de <b>osteoporosis</b>.
      </Texto>
    </Aparece>
    <Aparece desde={160}>
      <Texto>
        ❤️ Suben el colesterol y la presión: aumenta el riesgo <b>cardiovascular</b>.
      </Texto>
    </Aparece>
    <Aparece desde={260}>
      <Bajada>Por eso es un buen momento para un control completo.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── 11. Qué ayuda ──────────────────────────────────────────────────────────
const AYUDA = [
  { t: "Consultar con ginecología", d: "contá todos los síntomas, no solo los sofocos" },
  { t: "Terapia hormonal", d: "es lo más eficaz para los sofocos; se evalúa caso a caso según tus riesgos" },
  { t: "Otras opciones sin hormonas", d: "hay medicamentos para sofocos, ánimo y sueño" },
  { t: "Ejercicio de fuerza", d: "cuida huesos, músculos y ánimo" },
  { t: "Dormir y moverte", d: "rutina de sueño, menos alcohol y cafeína a la noche" },
  { t: "Terapia", d: "la cognitivo-conductual ayuda con el insomnio y los sofocos" },
  { t: "Hablarlo", d: "con tu pareja, tu familia o tu trabajo" },
];

const Ayuda: React.FC = () => (
  <Pagina gap={12}>
    <Aparece desde={0}>
      <Rubrica color={R.verde}>Qué ayuda</Rubrica>
    </Aparece>
    {AYUDA.map((a, i) => (
      <Aparece key={a.t} desde={20 + i * 65} style={{ width: 920 }}>
        <div style={{ borderTop: `1px solid ${R.linea}`, paddingTop: 10 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42 }}>{a.t}. </span>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: R.gris }}>{a.d}</span>
        </div>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 12. Mitos ──────────────────────────────────────────────────────────────
const MITOS = [
  { m: "“Es solo calor, aguantate”", r: "Los síntomas afectan la vida y tienen tratamiento." },
  { m: "“La terapia hormonal siempre es peligrosa”", r: "Para muchas mujeres sanas, los beneficios superan los riesgos. Se decide con tu médica o médico." },
  { m: "“Te estás volviendo loca”", r: "Es tu cerebro adaptándose a un cambio hormonal real." },
];

const Mitos: React.FC = () => (
  <Pagina gap={22}>
    <Aparece desde={0}>
      <Rubrica>Mitos</Rubrica>
    </Aparece>
    {MITOS.map((x, i) => (
      <Aparece key={x.m} desde={20 + i * 100} style={{ width: 920 }}>
        <div style={{ borderTop: `1px solid ${R.linea}`, paddingTop: 12 }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: R.gris, textDecoration: "line-through", textDecorationColor: R.rojo, textDecorationThickness: 4 }}>{x.m}</div>
          <div style={{ fontFamily: SERIF, fontSize: 40, color: R.tinta, marginTop: 6 }}>{x.r}</div>
        </div>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 13. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Cita size={72}>No es “cosa de la edad”. Es una etapa que se puede atravesar mejor.</Cita>
    </Aparece>
    <Regla desde={50} />
    <Aparece desde={70}>
      <div style={{ display: "flex", gap: 24 }}>
        {["Guardalo", "Mandáselo a alguien"].map((b, i) => (
          <div key={b} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 2, textTransform: "uppercase", padding: "14px 26px", border: `3px solid ${R.tinta}`, background: i ? "transparent" : R.tinta, color: i ? R.tinta : R.papel }}>
            {b}
          </div>
        ))}
      </div>
    </Aparece>
    <Aparece desde={95}>
      <Bajada size={28}>Si tenés síntomas antes de los 40, consultá. Esto no reemplaza la consulta con tu médico.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "portada", seg: 7, Escena: Portada },
  { id: "queEs", seg: 14, Escena: QueEs },
  { id: "estrogeno", seg: 18, Escena: Estrogeno },
  { id: "cuerpo", seg: 14, Escena: Cuerpo },
  { id: "sofocos", seg: 14, Escena: Sofocos },
  { id: "insomnio", seg: 14, Escena: Insomnio },
  { id: "niebla", seg: 16, Escena: Niebla },
  { id: "animo", seg: 14, Escena: Animo },
  { id: "otros", seg: 16, Escena: Otros },
  { id: "largoPlazo", seg: 12, Escena: LargoPlazo },
  { id: "ayuda", seg: 20, Escena: Ayuda },
  { id: "mitos", seg: 12, Escena: Mitos },
  { id: "cierre", seg: 9, Escena: Cierre },
];

export const DURACION_MENOPAUSIA = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Menopausia: React.FC = () => (
  <ReelRevista
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    titulo="Menopausia"
    // Música original suave: scripts/musica_reel.py --paginas 7,14,18,14,14,14,16,14,16,12,20,12,9 --bpm 82 --transponer 5 --estilo suave
    musica={staticFile("audio/menopausia-musica.mp3")}
  />
);
