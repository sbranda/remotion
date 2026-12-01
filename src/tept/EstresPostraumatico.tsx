// Reel de 90 s: estrés postraumático, por qué el cerebro queda "en alerta". Estilo acuarela.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { A, Aparece, Defs, Lavado, Mancha, Pagina, Pincel, ReelAcuarela, SANS, SERIF, Texto, Titulo, clamp } from "../salud/acuarela";

const FPS = 30;

// ─── El cerebro en acuarela ─────────────────────────────────────────────────
const Cerebro: React.FC<{ alarma: number; archivo: number; freno: number; etiquetas?: number }> = ({ alarma, archivo, freno, etiquetas = 1 }) => {
  const frame = useCurrentFrame();
  const late = alarma > 0.5 ? 1 + 0.12 * Math.sin(frame / 4) : 1;
  const etiqueta = (x: number, y: number, x2: number, y2: number, texto: string, sub: string, color: string, anchor: "start" | "end") => (
    <g opacity={etiquetas}>
      <line x1={x} y1={y} x2={x2} y2={y2} stroke={A.tinta} strokeWidth={2} />
      <text x={x2} y={y2 - 8} textAnchor={anchor} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={40} fill={color}>
        {texto}
      </text>
      <text x={x2} y={y2 + 30} textAnchor={anchor} fontFamily={SANS} fontWeight={500} fontSize={28} fill={A.gris}>
        {sub}
      </text>
    </g>
  );
  return (
    <svg width={920} height={600} viewBox="0 0 920 600" style={{ overflow: "visible" }}>
      <Defs />
      {/* cerebro: lavado rosa */}
      <Mancha cx={460} cy={300} r={210} rx={290} color={A.rosa} opacidad={0.32} semilla={3} dur={30} />
      {/* freno: corteza prefrontal (adelante) */}
      <Mancha cx={260} cy={240} r={90 * freno + 20} color={A.verde} opacidad={0.5} semilla={1} desde={20} />
      {/* archivo: hipocampo */}
      <Mancha cx={520} cy={350} r={70} rx={110} color={A.azul} opacidad={0.15 + 0.45 * archivo} semilla={5} desde={30} />
      {/* alarma: amígdala */}
      <g transform={`translate(430 360) scale(${late}) translate(-430 -360)`}>
        <Mancha cx={430} cy={360} r={30 + 60 * alarma} color={A.rojo} opacidad={0.4 + 0.3 * alarma} semilla={2} desde={40} />
      </g>
      {etiqueta(250, 220, 90, 90, "El freno", "corteza prefrontal", A.verde, "start")}
      {etiqueta(560, 340, 800, 140, "El archivo", "hipocampo", A.azul, "end")}
      {etiqueta(430, 380, 300, 560, "La alarma", "amígdala", A.rojo, "start")}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const GOLPE = 40;
  const t = frame - GOLPE;
  const sac = t >= 0 && t < 14 ? Math.sin(t * 2.6) * 16 * (1 - t / 14) : 0;
  const late = frame > 70 ? 1 + 0.1 * Math.max(0, Math.sin(frame / 3)) : 1;
  return (
    <Pagina gap={26} centro>
      <div style={{ transform: `translateX(${sac}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <svg width={600} height={320} viewBox="0 0 600 320" style={{ overflow: "visible" }}>
          <Defs />
          {frame >= GOLPE && <Mancha cx={300} cy={170} r={130} rx={260} color={A.rojo} opacidad={0.35} semilla={2} desde={GOLPE} dur={14} />}
          <text x={300} y={frame < GOLPE ? 150 + (frame / GOLPE) ** 2 * 60 : 210} textAnchor="middle" fontSize={130} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>
            {frame < GOLPE ? "🥛" : "💥"}
          </text>
          {frame > 70 && (
            <text x={500} y={130} textAnchor="middle" fontSize={80 * late} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>
              ❤️
            </text>
          )}
        </svg>
        <Aparece desde={0}>
          <Titulo size={78}>Se cae un vaso en la cocina…</Titulo>
        </Aparece>
        <Aparece desde={60}>
          <Titulo size={72} color={A.rojo}>
            y tu corazón se dispara como si estuvieras otra vez <Pincel color={A.rojo}>ahí</Pincel>.
          </Titulo>
        </Aparece>
      </div>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Titulo size={84}>
        Estrés <Pincel color={A.violeta}>postraumático</Pincel>
      </Titulo>
    </Aparece>
    <Aparece desde={20}>
      <Texto size={34} color={A.gris}>
        (TEPT)
      </Texto>
    </Aparece>
    <Aparece desde={50}>
      <Lavado color={A.violeta}>
        <Texto size={42}>Puede aparecer después de vivir o presenciar algo muy amenazante: un accidente, violencia, un abuso, un desastre o una pérdida repentina.</Texto>
      </Lavado>
    </Aparece>
    <Aparece desde={200}>
      <Texto size={42}>
        No a todos les pasa, y <b>no es debilidad</b>: es el cerebro intentando protegerte.
      </Texto>
    </Aparece>
    <Aparece desde={250}>
      <Texto size={30} color={A.gris}>
        Si este tema te moviliza, podés pausar cuando quieras 💛
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. La alarma ───────────────────────────────────────────────────────────
const Alarma: React.FC = () => {
  const frame = useCurrentFrame();
  const trauma = frame > 230;
  const alarma = trauma ? interpolate(frame, [230, 270], [0.3, 1], clamp) : 0.3;
  const archivo = trauma ? interpolate(frame, [230, 270], [1, 0.15], clamp) : 1;
  const freno = trauma ? interpolate(frame, [230, 270], [1, 0.45], clamp) : 1;
  return (
    <Pagina gap={14}>
      <Aparece desde={0}>
        <Titulo size={74}>
          Tres partes del cerebro… {trauma ? <Pincel color={A.rojo}>después del trauma</Pincel> : <Pincel color={A.verde}>en equilibrio</Pincel>}
        </Titulo>
      </Aparece>
      <Cerebro alarma={alarma} archivo={archivo} freno={freno} etiquetas={interpolate(frame, [60, 80], [0, 1], clamp)} />
      {!trauma ? (
        <Aparece desde={100}>
          <Texto size={38}>La alarma detecta peligro, el archivo guarda “qué, dónde y cuándo”, y el freno decide si de verdad hay que asustarse.</Texto>
        </Aparece>
      ) : (
        <Aparece desde={240}>
          <Texto size={38}>
            La <b style={{ color: A.rojo }}>alarma</b> queda hipersensible, el <b style={{ color: A.azul }}>archivo</b> guarda mal el recuerdo y el <b style={{ color: A.verde }}>freno</b> pierde fuerza.
          </Texto>
        </Aparece>
      )}
    </Pagina>
  );
};

// ─── 4. Un recuerdo sin fecha ───────────────────────────────────────────────
const SinFecha: React.FC = () => {
  const frame = useCurrentFrame();
  const disparadores = [
    { e: "🔊", t: "un ruido fuerte" },
    { e: "👃", t: "un olor" },
    { e: "🎵", t: "una canción" },
    { e: "🚗", t: "una frenada" },
  ];
  const destello = frame > 200 && frame < 240 ? 0.5 + 0.5 * Math.sin(frame) : 0;
  return (
    <Pagina gap={26}>
      <Aparece desde={0}>
        <Titulo size={80}>
          Un recuerdo <Pincel color={A.azul}>sin fecha</Pincel>
        </Titulo>
      </Aparece>
      <Aparece desde={25}>
        <Texto size={40}>Como el archivo no le puso “eso ya pasó”, el recuerdo queda vivo…</Texto>
      </Aparece>
      <div style={{ display: "flex", gap: 18 }}>
        {disparadores.map((d, i) => (
          <Aparece key={d.t} desde={80 + i * 25}>
            <Lavado color={[A.coral, A.amarillo, A.violeta, A.celeste][i]} ancho={210} style={{ textAlign: "center", padding: "20px 10px" }}>
              <div style={{ fontSize: 76, lineHeight: 1, fontFamily: "'Noto Color Emoji', sans-serif" }}>{d.e}</div>
              <Texto size={30}>{d.t}</Texto>
            </Lavado>
          </Aparece>
        ))}
      </div>
      <Aparece desde={200}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: -30, background: A.rojo, opacity: 0.25 * destello, filter: "blur(30px)", borderRadius: "50%" }} />
          <Texto size={44} peso={700}>
            …y un detalle lo trae de golpe, como si estuviera <span style={{ color: A.rojo }}>pasando ahora</span>.
          </Texto>
        </div>
      </Aparece>
    </Pagina>
  );
};

// ─── 5. Síntomas ────────────────────────────────────────────────────────────
const GRUPOS = [
  { t: "Revivir", d: "recuerdos que invaden, pesadillas", c: A.rojo },
  { t: "Evitar", d: "lugares, personas o charlas que lo recuerdan", c: A.amarillo },
  { t: "En alerta", d: "sobresaltos, insomnio, irritabilidad", c: A.coral },
  { t: "Cambios en el ánimo", d: "culpa, desconexión, “el mundo es peligroso”", c: A.violeta },
];

const Sintomas: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Titulo size={80}>Cómo se manifiesta</Titulo>
    </Aparece>
    {GRUPOS.map((g, i) => (
      <Aparece key={g.t} desde={30 + i * 60}>
        <Lavado color={g.c}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: A.tinta }}>{g.t}</div>
          <Texto size={36} alinear="left">
            {g.d}
          </Texto>
        </Lavado>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 6. Cuándo consultar ────────────────────────────────────────────────────
const Consultar: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Titulo size={80}>
        Es esperable sentirse mal después de algo así.
      </Titulo>
    </Aparece>
    <Aparece desde={60}>
      <Lavado color={A.azul}>
        <Texto size={44}>
          Si dura <b>más de un mes</b> y afecta tu vida, el trabajo o tus vínculos, consultá.
        </Texto>
      </Lavado>
    </Aparece>
  </Pagina>
);

// ─── 7. Tratamiento ─────────────────────────────────────────────────────────
const Tratamiento: React.FC = () => (
  <Pagina gap={20}>
    <Aparece desde={0}>
      <Titulo size={80}>
        Se puede <Pincel color={A.verde}>sanar</Pincel>
      </Titulo>
    </Aparece>
    {[
      { t: "Psicoterapias centradas en el trauma", d: "como la terapia cognitivo-conductual o EMDR", c: A.verde },
      { t: "Medicación", d: "en algunos casos, indicada por un profesional", c: A.celeste },
      { t: "Tu red", d: "personas de confianza, rutinas, dormir y moverte", c: A.amarillo },
    ].map((x, i) => (
      <Aparece key={x.t} desde={30 + i * 70}>
        <Lavado color={x.c}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 44, color: A.tinta }}>{x.t}</div>
          <Texto size={36} alinear="left">
            {x.d}
          </Texto>
        </Lavado>
      </Aparece>
    ))}
    <Aparece desde={260}>
      <Texto size={38}>El cerebro puede volver a calibrar su alarma.</Texto>
    </Aparece>
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26} centro>
    <Aparece desde={0}>
      <Titulo size={78}>
        No estás roto: <Pincel color={A.violeta}>tu cerebro intentó protegerte</Pincel>.
      </Titulo>
    </Aparece>
    <Aparece desde={60}>
      <Texto size={32} color={A.gris}>
        Si estás en crisis: 135 (CABA y GBA) o (011) 5275-1135 · Emergencias: 107 / 911
      </Texto>
    </Aparece>
    <Aparece desde={90}>
      <Texto size={26} color={A.gris}>
        Esto no reemplaza la consulta con un profesional de salud mental.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "queEs", seg: 11, Escena: QueEs },
  { id: "alarma", seg: 16, Escena: Alarma },
  { id: "sinFecha", seg: 12, Escena: SinFecha },
  { id: "sintomas", seg: 14, Escena: Sintomas },
  { id: "consultar", seg: 8, Escena: Consultar },
  { id: "tratamiento", seg: 14, Escena: Tratamiento },
  { id: "cierre", seg: 8, Escena: Cierre },
];

export const DURACION_TEPT = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const EstresPostraumatico: React.FC = () => (
  <ReelAcuarela
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud mental"
    color={A.violeta}
    // Música original suave en tono menor: scripts/musica_reel.py --paginas 7,11,16,12,14,8,14,8 --bpm 68 --transponer 4 --estilo suave --menor
    musica={staticFile("audio/tept-musica.mp3")}
  />
);
