// Reel de 3 min: menopausia, los síntomas que nadie te cuenta. Estilo acuarela.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { A, Aparece, Defs, Lavado, Mancha, Pagina, Pincel, ReelAcuarela, SANS, SERIF, Texto, Titulo, clamp, suave } from "../salud/acuarela";

const FPS = 30;
const MALVA = "#a8578c";

const Emoji: React.FC<{ e: string; size?: number }> = ({ e, size = 80 }) => <span style={{ fontSize: size, lineHeight: 1, fontFamily: "'Noto Color Emoji', sans-serif" }}>{e}</span>;

// ─── La heladera ────────────────────────────────────────────────────────────
const Heladera: React.FC = () => {
  const frame = useCurrentFrame();
  const abre = interpolate(frame, [15, 40], [0, 1], { ...clamp, easing: suave });
  const duda = interpolate(frame, [55, 70], [0, 1], clamp);
  const balanceo = Math.sin(frame / 8) * 4 * duda;
  return (
    <svg width={760} height={560} viewBox="0 0 760 560" style={{ overflow: "visible" }}>
      <Defs />
      <Mancha cx={380} cy={300} r={240} rx={320} color={A.celeste} opacidad={0.25} semilla={5} dur={25} />
      {/* interior iluminado */}
      <rect x={250} y={90} width={260} height={420} rx={22} fill="#fff8d9" stroke={A.tinta} strokeWidth={5} />
      <ellipse cx={380} cy={300} rx={140} ry={220} fill={A.amarillo} opacity={0.25 * abre} />
      {[200, 310, 420].map((y) => (
        <line key={y} x1={262} y1={y} x2={498} y2={y} stroke="#c9c2a8" strokeWidth={5} />
      ))}
      <text x={300} y={190} fontSize={56} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>🥛</text>
      <text x={390} y={300} fontSize={56} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>🧀</text>
      <text x={310} y={410} fontSize={56} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>🍎</text>
      {/* puerta que se abre */}
      <g transform={`translate(250 0) scale(${1 - 0.85 * abre} 1) translate(-250 0)`}>
        <rect x={250} y={90} width={260} height={420} rx={22} fill="#e9f0f6" stroke={A.tinta} strokeWidth={5} />
        <rect x={470} y={180} width={14} height={120} rx={7} fill={A.tinta} opacity={1 - abre} />
      </g>
      {/* globo de duda */}
      <g opacity={duda} transform={`rotate(${balanceo} 600 110)`}>
        <ellipse cx={600} cy={110} rx={90} ry={62} fill="#fff" stroke={A.tinta} strokeWidth={4} />
        <circle cx={545} cy={185} r={12} fill="#fff" stroke={A.tinta} strokeWidth={4} />
        <circle cx={525} cy={215} r={7} fill="#fff" stroke={A.tinta} strokeWidth={4} />
        <text x={600} y={132} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={MALVA}>
          ¿…?
        </text>
      </g>
    </svg>
  );
};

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
    <svg width={920} height={460} viewBox="0 0 920 460" style={{ overflow: "visible", marginTop: 20 }}>
      <Defs />
      <g opacity={zonas}>
        <Mancha cx={(X(42) + X(51)) / 2} cy={200} r={170} rx={150} color={MALVA} opacidad={0.22} semilla={3} dur={1} />
        <text x={(X(42) + X(51)) / 2} y={40} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={36} fill={MALVA}>
          perimenopausia
        </text>
        <line x1={X(51)} y1={60} x2={X(51)} y2={360} stroke={A.rojo} strokeWidth={3} strokeDasharray="8 8" />
        <text x={X(51) + 14} y={110} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={34} fill={A.rojo}>
          menopausia
        </text>
      </g>
      <line x1={60} y1={360} x2={900} y2={360} stroke={A.tinta} strokeWidth={3} />
      {[30, 40, 50, 60].map((e) => (
        <text key={e} x={X(e)} y={400} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} fill={A.tinta}>
          {e}
        </text>
      ))}
      <text x={480} y={445} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={24} fill={A.gris}>
        edad (años)
      </text>
      <path d={pts.join(" ")} stroke={A.rojo} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.85} />
      <text x={60} y={50} fontFamily={SANS} fontWeight={800} fontSize={26} letterSpacing={4} fill={A.rojo}>
        ESTRÓGENO
      </text>
    </svg>
  );
};

// ─── Página genérica de un síntoma ──────────────────────────────────────────
const Sintoma: React.FC<{ emoji: string; color: string; titulo: string; bajada: string; porque: React.ReactNode; dato: React.ReactNode }> = ({ emoji, color, titulo, bajada, porque, dato }) => (
  <Pagina gap={24}>
    <div style={{ position: "relative", width: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={300} height={260} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Defs />
        <Mancha cx={150} cy={130} r={115} color={color} opacidad={0.4} semilla={4} />
      </svg>
      <Aparece desde={10}>
        <Emoji e={emoji} size={130} />
      </Aparece>
    </div>
    <Aparece desde={12}>
      <Titulo size={96}>{titulo}</Titulo>
    </Aparece>
    <Aparece desde={40}>
      <Texto size={42} color={A.gris}>
        <i style={{ fontFamily: SERIF, fontSize: 46 }}>{bajada}</i>
      </Texto>
    </Aparece>
    <Aparece desde={90}>
      <Lavado color={color}>
        <Texto size={40}>
          <b>Por qué pasa:</b> {porque}
        </Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={230}>
      <Texto size={40} peso={700} color={MALVA}>
        {dato}
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={18} centro>
    <Heladera />
    <Aparece desde={5}>
      <Titulo size={76}>Abrís la heladera…</Titulo>
    </Aparece>
    <Aparece desde={60}>
      <Titulo size={70} color={MALVA}>
        y no te acordás qué ibas a buscar. <Pincel color={MALVA}>Otra vez.</Pincel>
      </Titulo>
    </Aparece>
  </Pagina>
);

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Titulo size={92}>
        Puede ser la <Pincel color={MALVA}>menopausia</Pincel>
      </Titulo>
    </Aparece>
    <Aparece desde={30}>
      <Texto size={40} color={A.gris}>
        Lo que nadie te cuenta: no son solo los sofocos.
      </Texto>
    </Aparece>
    <Aparece desde={80}>
      <Lavado color={A.violeta}>
        <Texto size={42}>
          <b>Menopausia</b> es cuando pasaron <b>12 meses sin menstruar</b>. Suele llegar entre los 45 y los 55 años.
        </Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={200}>
      <Lavado color={A.rosa}>
        <Texto size={42}>
          Pero los síntomas empiezan antes, en la <b style={{ color: MALVA }}>perimenopausia</b>: puede durar de 4 a 10 años.
        </Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={320}>
      <Texto size={38} color={A.gris}>
        No es una enfermedad: es una etapa. Pero sus síntomas merecen atención.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. La montaña rusa del estrógeno ───────────────────────────────────────
const Estrogeno: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20}>
      <Aparece desde={0}>
        <Titulo size={84}>
          No baja de golpe: <Pincel color={A.rojo}>sube y baja</Pincel>
        </Titulo>
      </Aparece>
      <Curva p={interpolate(frame, [40, 260], [0, 1], { ...clamp, easing: suave })} zonas={interpolate(frame, [270, 300], [0, 1], clamp)} />
      <Aparece desde={320}>
        <Texto size={40}>Por eso la perimenopausia es la etapa más revuelta: las hormonas oscilan como una montaña rusa antes de quedar bajas.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 4. El estrógeno está en todo el cuerpo ────────────────────────────────
const ZONAS = [
  { e: "🧠", t: "Cerebro", d: "temperatura, sueño, memoria y ánimo", c: A.violeta },
  { e: "🦴", t: "Huesos", d: "frena la pérdida de hueso", c: A.amarillo },
  { e: "❤️", t: "Corazón y vasos", d: "protege las arterias", c: A.rojo },
  { e: "✨", t: "Piel y articulaciones", d: "hidratación y colágeno", c: A.celeste },
];

const Cuerpo: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Titulo size={80}>
        El estrógeno trabaja <Pincel color={A.amarillo}>en todo el cuerpo</Pincel>
      </Titulo>
    </Aparece>
    {ZONAS.map((z, i) => (
      <Aparece key={z.t} desde={50 + i * 55}>
        <Lavado color={z.c} style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Emoji e={z.e} size={70} />
          <div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 46, color: A.tinta }}>{z.t}</div>
            <Texto size={34} alinear="left">
              {z.d}
            </Texto>
          </div>
        </Lavado>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 5 a 8. Síntomas ────────────────────────────────────────────────────────
const Sofocos: React.FC = () => (
  <Sintoma
    emoji="🔥"
    color={A.coral}
    titulo="Sofocos"
    bajada="Un calor repentino en la cara y el pecho, sudor, y después frío."
    porque={<>el termostato del cerebro (el hipotálamo) se vuelve hipersensible y “cree” que tenés calor.</>}
    dato={<>Los tienen hasta 8 de cada 10 mujeres, y pueden durar varios años.</>}
  />
);

const Insomnio: React.FC = () => (
  <Sintoma
    emoji="🌙"
    color={A.azul}
    titulo="Insomnio"
    bajada="Te despertás a las 3 de la mañana… y no te volvés a dormir."
    porque={<>los sudores nocturnos interrumpen el sueño, y la baja de hormonas afecta los ritmos que lo regulan.</>}
    dato={<>Dormir mal empeora todo lo demás: el ánimo, la memoria y el cansancio.</>}
  />
);

const Niebla: React.FC = () => (
  <Sintoma
    emoji="🌫️"
    color={A.celeste}
    titulo="Niebla mental"
    bajada="Olvidar palabras, perder el hilo, abrir la heladera sin saber a qué."
    porque={<>el estrógeno ayuda a la memoria y a la atención; cuando oscila, el cerebro se tiene que reacomodar.</>}
    dato={
      <>
        Asusta, pero <u>no es demencia</u>: suele mejorar cuando termina la transición.
      </>
    }
  />
);

const Animo: React.FC = () => (
  <Sintoma
    emoji="🎢"
    color={A.violeta}
    titulo="Cambios de ánimo"
    bajada="Irritabilidad, ansiedad, tristeza o llanto sin un motivo claro."
    porque={<>el estrógeno influye en la serotonina y otros mensajeros del ánimo; además, el mal sueño suma.</>}
    dato={<>En la perimenopausia aumenta el riesgo de depresión. Si dura semanas, consultá.</>}
  />
);

// ─── 9. Lo que casi nadie dice ──────────────────────────────────────────────
const OTROS = ["Palpitaciones", "Dolor en las articulaciones", "Sequedad vaginal y dolor en las relaciones", "Menos deseo sexual", "Piel más seca y pelo más fino", "Más grasa en la panza", "Escapes de orina"];
const COLORES = [A.rojo, A.amarillo, A.rosa, A.violeta, A.celeste, A.coral, A.azul];

const Otros: React.FC = () => (
  <Pagina gap={16}>
    <Aparece desde={0}>
      <Titulo size={78}>
        Lo que casi nadie <Pincel color={A.rosa}>dice en voz alta</Pincel>
      </Titulo>
    </Aparece>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", width: 940 }}>
      {OTROS.map((o, i) => (
        <Aparece key={o} desde={50 + i * 35}>
          <Lavado color={COLORES[i]} ancho={undefined} style={{ width: "auto", padding: "14px 26px" }}>
            <Texto size={38} peso={600}>
              {o}
            </Texto>
          </Lavado>
        </Aparece>
      ))}
    </div>
  </Pagina>
);

// ─── 10. A largo plazo ──────────────────────────────────────────────────────
const LargoPlazo: React.FC = () => (
  <Pagina gap={28}>
    <Aparece desde={0}>
      <Titulo size={84}>
        Huesos y corazón, <Pincel color={A.azul}>en silencio</Pincel>
      </Titulo>
    </Aparece>
    <Aparece desde={60}>
      <Lavado color={A.amarillo}>
        <Texto size={42}>
          🦴 Sin estrógeno se pierde hueso más rápido: aumenta el riesgo de <b>osteoporosis</b>.
        </Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={160}>
      <Lavado color={A.rojo}>
        <Texto size={42}>
          ❤️ Suben el colesterol y la presión: aumenta el riesgo <b>cardiovascular</b>.
        </Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={260}>
      <Texto size={40} color={A.gris}>
        Por eso es un buen momento para un control completo.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 11. Qué ayuda ──────────────────────────────────────────────────────────
const AYUDA = [
  { t: "Consultar con ginecología", d: "contá todos los síntomas, no solo los sofocos" },
  { t: "Terapia hormonal", d: "lo más eficaz para los sofocos; se evalúa caso a caso" },
  { t: "Opciones sin hormonas", d: "para sofocos, ánimo y sueño" },
  { t: "Ejercicio de fuerza", d: "cuida huesos, músculos y ánimo" },
  { t: "Dormir y moverte", d: "menos alcohol y cafeína a la noche" },
  { t: "Terapia", d: "la cognitivo-conductual ayuda con el insomnio y los sofocos" },
  { t: "Hablarlo", d: "con tu pareja, tu familia o tu trabajo" },
];

const Ayuda: React.FC = () => (
  <Pagina gap={12}>
    <Aparece desde={0}>
      <Titulo size={84}>
        Qué <Pincel color={A.verde}>ayuda</Pincel>
      </Titulo>
    </Aparece>
    {AYUDA.map((a, i) => (
      <Aparece key={a.t} desde={20 + i * 65}>
        <div style={{ width: 920, borderBottom: `2px dashed ${A.verde}55`, paddingBottom: 8 }}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 42, color: A.tinta }}>{a.t}. </span>
          <span style={{ fontFamily: SANS, fontSize: 34, color: A.gris }}>{a.d}</span>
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
      <Titulo size={88}>
        <Pincel color={A.rojo}>Mitos</Pincel>
      </Titulo>
    </Aparece>
    {MITOS.map((x, i) => (
      <Aparece key={x.m} desde={20 + i * 100}>
        <Lavado color={[A.rosa, A.violeta, A.celeste][i]}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 42, color: A.gris, textDecoration: "line-through", textDecorationColor: A.rojo, textDecorationThickness: 4, textAlign: "center" }}>{x.m}</div>
          <Texto size={38}>{x.r}</Texto>
        </Lavado>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 13. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Aparece desde={0}>
      <Titulo size={80}>
        No es “cosa de la edad”. <Pincel color={MALVA}>Es una etapa que se puede atravesar mejor.</Pincel>
      </Titulo>
    </Aparece>
    <Aparece desde={60}>
      <Texto size={40} peso={700}>
        🔖 Guardalo · 📲 Mandáselo a alguien
      </Texto>
    </Aparece>
    <Aparece desde={85}>
      <Texto size={26} color={A.gris}>
        Si tenés síntomas antes de los 40, consultá. Esto no reemplaza la consulta con tu médico.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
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
  <ReelAcuarela
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    color={MALVA}
    // Música original suave: scripts/musica_reel.py --paginas 7,14,18,14,14,14,16,14,16,12,20,12,9 --bpm 82 --transponer 5 --estilo suave
    musica={staticFile("audio/menopausia-musica.mp3")}
  />
);
