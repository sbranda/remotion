// Reel de 90 s: ojo seco y pantallas, la regla 20-20-20. Estilo cuaderno.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Emoji, Escribe, Fibron, K, MANUSCRITA, Nota, Pagina, Pop, ReelCuaderno, Texto, Tilde, clamp, suave } from "../salud/cuaderno";

const FPS = 30;

// ─── Ojo dibujado a mano: `cierre` 0 = abierto, 1 = cerrado; `rojo` 0..1 ─────
const Ojo: React.FC<{ cierre: number; rojo?: number; ancho?: number; mira?: number }> = ({ cierre, rojo = 0, ancho = 420, mira = 0 }) => {
  const c = Math.max(0, Math.min(1, cierre));
  // punto de control de la curva del párpado: arriba del ojo (abierto) → abajo (cerrado)
  const ctrl = -30 + c * 280;
  const curva = (x: number, cy: number, x0 = 0, ancho = 400) => {
    const t = (x - x0) / ancho;
    return 120 + 2 * t * (1 - t) * (cy - 120);
  };
  return (
    <svg width={ancho} height={ancho * 0.6} viewBox="0 0 400 240" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={`ojo-${ancho}`}>
          <path d="M20 120 Q200 -10 380 120 Q200 250 20 120 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#ojo-${ancho})`}>
        <rect x={0} y={0} width={400} height={240} fill="#fff" />
        {/* venitas rojas */}
        {[
          "M30 120 q40 -10 70 5 q20 10 40 -4",
          "M370 120 q-40 12 -70 -4 q-20 -8 -40 6",
          "M40 135 q30 10 60 0",
          "M360 105 q-30 -12 -60 0",
        ].map((d, i) => (
          <path key={i} d={d} stroke={K.rojo} strokeWidth={3} fill="none" opacity={rojo} strokeLinecap="round" />
        ))}
        <circle cx={200 + mira * 40} cy={120} r={62} fill="#5b8fc9" stroke={K.tinta} strokeWidth={5} />
        <circle cx={200 + mira * 40} cy={120} r={28} fill={K.tinta} />
        <circle cx={182 + mira * 40} cy={102} r={10} fill="#fff" />
        {/* párpado superior */}
        <path d={`M0 0 L400 0 L400 120 Q200 ${ctrl} 0 120 Z`} fill="#f6d7b8" stroke={K.tinta} strokeWidth={5} />
      </g>
      <path d="M20 120 Q200 -10 380 120 Q200 250 20 120 Z" fill="none" stroke={K.tinta} strokeWidth={7} strokeLinejoin="round" />
      {/* pestañas */}
      {[60, 110, 160, 200, 240, 290, 340].map((x, i) => {
        const y = Math.max(curva(x, ctrl), curva(x, -10, 20, 360));
        return <line key={i} x1={x} y1={y} x2={x + (x - 200) * 0.12} y2={y - 26 + c * 40} stroke={K.tinta} strokeWidth={5} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Parpadeo: devuelve 0..1 alrededor de cada instante de la lista */
const parpadeo = (frame: number, instantes: number[], dur = 8) => {
  let v = 0;
  for (const t of instantes) {
    const d = Math.abs(frame - t);
    if (d < dur / 2) v = Math.max(v, 1 - d / (dur / 2));
  }
  return v;
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={36} centro>
      <Escribe desde={0} size={80} dur={26}>
        Mientras mirás esto…
      </Escribe>
      <Pop desde={20}>
        <Ojo cierre={0} rojo={interpolate(frame, [60, 150], [0, 1], clamp)} ancho={520} />
      </Pop>
      <Escribe desde={45} size={96} color={K.rojo} dur={30}>
        ¿cuántas veces parpadeaste?
      </Escribe>
    </Pagina>
  );
};

// ─── 2. El parpadeo cae ─────────────────────────────────────────────────────
// "1 minuto en 8 segundos": hablando ~15 parpadeos, frente a la pantalla ~5.
const Contador: React.FC<{ total: number; titulo: string; emoji: string; color: string; desde: number }> = ({ total, titulo, emoji, color, desde }) => {
  const frame = useCurrentFrame();
  const largo = 240;
  const instantes = Array.from({ length: total }, (_, i) => desde + ((i + 0.5) * largo) / total);
  const cuenta = instantes.filter((t) => frame >= t).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 420 }}>
      <div style={{ fontFamily: MANUSCRITA, fontSize: 52, color: K.tinta }}>
        <Emoji e={emoji} size={52} /> {titulo}
      </div>
      <Ojo cierre={parpadeo(frame, instantes)} ancho={340} />
      <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 130, color, lineHeight: 1 }}>{cuenta}</div>
    </div>
  );
};

const Parpadeo: React.FC = () => (
  <Pagina gap={34} centro>
    <Escribe desde={0} size={80}>
      Frente a la pantalla <Fibron desde={22}>casi no parpadeás</Fibron>
    </Escribe>
    <Pop desde={30}>
      <Texto size={34} color="#6b6f86">
        Parpadeos en 1 minuto (acelerado)
      </Texto>
    </Pop>
    <div style={{ display: "flex", gap: 20 }}>
      <Contador total={15} titulo="Charlando" emoji="🗣️" color={K.verde} desde={40} />
      <Contador total={5} titulo="Pantalla" emoji="📱" color={K.rojo} desde={40} />
    </div>
    <Pop desde={270} giro={-2}>
      <Nota ancho={820}>
        <Texto size={38} color={K.tinta}>
          Se estima que bajamos a <b style={{ color: K.rojo }}>la mitad o menos</b>… y muchos parpadeos quedan <b>a medias</b>.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 3. La lágrima: 3 capas que se evaporan ─────────────────────────────────
const Lagrima: React.FC<{ seca: number; barrido: number }> = ({ seca, barrido }) => {
  const frame = useCurrentFrame();
  const agua = 150 * (1 - seca * 0.75);
  const yBase = 400;
  const capa = (y: number, h: number, color: string, txt: string, colorTxt = K.tinta) => (
    <g>
      <rect x={20} y={y} width={600} height={h} fill={color} stroke={K.tinta} strokeWidth={4} />
      <text x={640} y={y + h / 2 + 16} fontFamily={MANUSCRITA} fontSize={52} fill={colorTxt}>
        {txt}
      </text>
    </g>
  );
  const yMoco = yBase - 40;
  const yAgua = yMoco - agua;
  const yAceite = yAgua - 36;
  return (
    <svg width={880} height={480} viewBox="0 0 1000 545" style={{ overflow: "visible" }}>
      {/* superficie del ojo */}
      <rect x={20} y={yBase} width={600} height={90} fill="#fff" stroke={K.tinta} strokeWidth={5} />
      <text x={320} y={yBase + 60} textAnchor="middle" fontFamily={MANUSCRITA} fontSize={50} fill={K.lapiz}>
        superficie del ojo
      </text>
      {capa(yMoco, 40, K.rosa, "moco: la pega")}
      {capa(yAgua, agua, K.celeste, "agua: hidrata")}
      {capa(yAceite, 36, K.amarillo, "aceite: tapa")}
      {/* manchas secas */}
      {[110, 320, 520].map((x, i) => (
        <ellipse key={i} cx={x} cy={yAgua + agua / 2} rx={70 * seca} ry={Math.max(1, (agua / 2) * seca)} fill={K.papel} stroke={K.rojo} strokeWidth={seca > 0.1 ? 4 : 0} strokeDasharray="8 6" />
      ))}
      {/* vapor que se va */}
      {[90, 250, 410, 570].map((x, i) => {
        const t = ((frame + i * 17) % 45) / 45;
        return (
          <path
            key={i}
            d={`M${x} ${yAceite - 10 - t * 120} q16 -20 0 -40 q-16 -20 0 -40`}
            stroke="#8fb3d9"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            opacity={seca * (1 - t)}
          />
        );
      })}
      {/* párpado que barre y repone */}
      {barrido > 0 && barrido < 1 && <rect x={20 + barrido * 600 - 50} y={yAceite - 90} width={100} height={yBase - yAceite + 90} rx={30} fill="#f6d7b8" stroke={K.tinta} strokeWidth={5} />}
    </svg>
  );
};

const PorQueSeca: React.FC = () => {
  const frame = useCurrentFrame();
  const seca1 = interpolate(frame, [70, 190], [0, 1], { ...clamp, easing: suave });
  const barrido = interpolate(frame, [215, 245], [0, 1], clamp);
  const seca = frame < 230 ? seca1 : interpolate(frame, [230, 245], [seca1, 0], clamp);
  return (
    <Pagina gap={30} centro>
      <Escribe desde={0} size={84}>
        Tu lágrima tiene <Fibron desde={22}>3 capas</Fibron>
      </Escribe>
      <Lagrima seca={seca} barrido={barrido} />
      <div style={{ height: 120, display: "flex", alignItems: "center" }}>
        {frame < 205 ? (
          <Pop desde={90} giro={-2}>
            <Nota color={K.rosa} ancho={820}>
              <Texto size={38} color={K.tinta}>
                Sin parpadear, el agua <b style={{ color: K.rojo }}>se evapora</b> y aparecen zonas secas.
              </Texto>
            </Nota>
          </Pop>
        ) : (
          <Pop desde={210} giro={2}>
            <Nota color="#c8f7d0" ancho={820}>
              <Texto size={38} color={K.tinta}>
                Cada parpadeo <b style={{ color: K.verde }}>repone la película</b> y reparte el aceite.
              </Texto>
            </Nota>
          </Pop>
        )}
      </div>
    </Pagina>
  );
};

// ─── 4. Síntomas ────────────────────────────────────────────────────────────
const SINTOMAS = ["Ardor o arenilla", "Ojos rojos y cansados", "Visión borrosa que mejora al parpadear", "Lagrimeo (sí, ¡el ojo seco también llora!)", "Dolor de cabeza al final del día"];

const Sintomas: React.FC = () => (
  <Pagina gap={40} centro>
    <Escribe desde={0} size={96}>
      ¿Te <Fibron desde={22} color={K.rosa}>suena</Fibron>?
    </Escribe>
    {SINTOMAS.map((s, i) => (
      <Tilde key={s} desde={30 + i * 40} color={K.rojo} marca="✗">
        {s}
      </Tilde>
    ))}
    <Pop desde={240} giro={-2}>
      <Nota color={K.celeste} ancho={800}>
        <Texto size={36} color={K.tinta}>
          Se llama <b>fatiga visual digital</b> y muchas veces viene con <b>ojo seco</b>.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 5. La regla 20-20-20 ───────────────────────────────────────────────────
const Reloj: React.FC<{ p: number }> = ({ p }) => {
  const a = p * Math.PI * 2;
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <circle cx={70} cy={70} r={58} fill="#fff" stroke={K.tinta} strokeWidth={6} />
      <path d={`M70 70 L70 12 A58 58 0 ${p > 0.5 ? 1 : 0} 1 ${70 + 58 * Math.sin(a)} ${70 - 58 * Math.cos(a)} Z`} fill={K.amarillo} opacity={p > 0 ? 1 : 0} />
      <line x1={70} y1={70} x2={70 + 44 * Math.sin(a)} y2={70 - 44 * Math.cos(a)} stroke={K.rojo} strokeWidth={6} strokeLinecap="round" />
      <circle cx={70} cy={70} r={7} fill={K.tinta} />
    </svg>
  );
};

const Distancia: React.FC<{ p: number }> = ({ p }) => (
  <svg width={140} height={140} viewBox="0 0 140 140" style={{ overflow: "visible" }}>
    <text x={0} y={85} fontSize={44}>
      👁️
    </text>
    <line x1={50} y1={70} x2={50 + 60 * p} y2={70} stroke={K.tinta} strokeWidth={5} strokeDasharray="10 8" />
    <text x={100} y={88} fontSize={46} opacity={p}>
      🌳
    </text>
  </svg>
);

const FILA = (desde: number, dibujo: React.ReactNode, titulo: React.ReactNode, sub: string) => (
  <Pop desde={desde}>
    <div style={{ display: "flex", alignItems: "center", gap: 24, width: 840 }}>
      <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 120, color: K.rojo, width: 140, textAlign: "center", lineHeight: 1 }}>20</div>
      {dibujo}
      <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 64, color: K.tinta, lineHeight: 1 }}>{titulo}</div>
        <div style={{ fontFamily: "inherit" }}>
          <Texto size={34} color="#6b6f86">
            {sub}
          </Texto>
        </div>
      </div>
    </div>
  </Pop>
);

const Regla: React.FC = () => {
  const frame = useCurrentFrame();
  const p1 = interpolate(frame, [50, 110], [0, 1], clamp);
  const p2 = interpolate(frame, [140, 180], [0, 1], clamp);
  const seg = Math.max(0, 20 - Math.floor(interpolate(frame, [230, 330], [0, 20], clamp)));
  return (
    <Pagina gap={50} centro>
      <Escribe desde={0} size={92}>
        La regla <Fibron desde={22}>20-20-20</Fibron>
      </Escribe>
      {FILA(35, <Reloj p={p1} />, "minutos", "Cada 20 minutos de pantalla…")}
      {FILA(125, <Distancia p={p2} />, "pies (≈ 6 m)", "…mirá algo a unos 6 metros…")}
      {FILA(
        215,
        <div style={{ width: 140, height: 140, borderRadius: 70, border: `6px solid ${K.tinta}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 70, color: K.verde }}>{seg}</div>,
        "segundos",
        "…durante 20 segundos."
      )}
      <Pop desde={340} giro={-2}>
        <Nota color="#c8f7d0" ancho={820}>
          <Texto size={34} color={K.tinta}>
            Un estudio de 2022 vio que con estas pausas <b>bajan las molestias</b> de ojos cansados y secos.
          </Texto>
        </Nota>
      </Pop>
    </Pagina>
  );
};

// ─── 6. Probalo ahora ───────────────────────────────────────────────────────
const Probalo: React.FC = () => {
  const frame = useCurrentFrame();
  const instantes = [140, 165, 190, 215, 240];
  const hechos = instantes.filter((t) => frame >= t).length;
  return (
    <Pagina gap={40} centro>
      <Escribe desde={0} size={100} color={K.rojo}>
        Probalo ahora 👀
      </Escribe>
      <Pop desde={25}>
        <Texto size={44}>
          Mirá por la ventana o a la otra punta de la casa…
        </Texto>
      </Pop>
      <Pop desde={70}>
        <Ojo cierre={parpadeo(frame, instantes, 14)} ancho={520} mira={interpolate(frame, [40, 70], [0, 1], clamp)} />
      </Pop>
      <Pop desde={110}>
        <Texto size={44}>
          …y parpadeá <b>lento y completo</b>: {hechos}/5
        </Texto>
      </Pop>
    </Pagina>
  );
};

// ─── 7. Más trucos ──────────────────────────────────────────────────────────
const TRUCOS = [
  "Pantalla a un brazo de distancia y un poco más abajo que tus ojos",
  "Que el aire o el ventilador no te dé en la cara",
  "Poné una alarma cada 20 minutos",
  "Tomá agua y evitá el humo",
  "Lágrimas artificiales sin conservantes: consultá en la farmacia o al oftalmólogo",
];

const Trucos: React.FC = () => (
  <Pagina gap={34} centro>
    <Escribe desde={0} size={92}>
      Más <Fibron desde={22} color="#c8f7d0">trucos</Fibron>
    </Escribe>
    {TRUCOS.map((t, i) => (
      <Tilde key={t} desde={30 + i * 60} color={K.verde}>
        {t}
      </Tilde>
    ))}
    <Pop desde={320}>
      <Texto size={32} color="#6b6f86">
        ¿Usás lentes de contacto? Sacalos a tiempo y respetá su limpieza.
      </Texto>
    </Pop>
  </Pagina>
);

// ─── 8. Señales de alarma ───────────────────────────────────────────────────
const ALARMAS = ["Dolor fuerte en el ojo", "Vas perdiendo visión", "Ojo muy rojo o con secreción", "Mucha molestia con la luz", "Después de un golpe o algo que entró"];

const Alarma: React.FC = () => (
  <Pagina gap={36} centro>
    <Escribe desde={0} size={86} color={K.rojo}>
      Consultá <Fibron desde={22} color={K.rosa}>pronto</Fibron> si…
    </Escribe>
    {ALARMAS.map((a, i) => (
      <Tilde key={a} desde={25 + i * 25} color={K.rojo} marca="⚠">
        {a}
      </Tilde>
    ))}
    <Pop desde={160}>
      <Texto size={40} color={K.tinta}>
        Y si la sequedad no mejora, al <b>oftalmólogo</b>.
      </Texto>
    </Pop>
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26} centro>
    <Escribe desde={0} size={120} color={K.rojo}>
      <span style={{ padding: "0 24px" }}>20 · 20 · 20</span>
    </Escribe>
    <Escribe desde={25} size={72}>
      Guardalo y mandáselo a quien vive frente a la compu 💻
    </Escribe>
    <Pop desde={70}>
      <Texto size={40}>¿Cuántas horas de pantalla hacés por día? 👇</Texto>
    </Pop>
    <Pop desde={95}>
      <Texto size={26} color="#8a8fa6" peso={500}>
        Esto no reemplaza la consulta con tu médico.
      </Texto>
    </Pop>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "parpadeo", seg: 11, Escena: Parpadeo },
  { id: "lagrima", seg: 12, Escena: PorQueSeca },
  { id: "sintomas", seg: 10, Escena: Sintomas },
  { id: "regla", seg: 15, Escena: Regla },
  { id: "probalo", seg: 9, Escena: Probalo },
  { id: "trucos", seg: 13, Escena: Trucos },
  { id: "alarma", seg: 7, Escena: Alarma },
  { id: "cierre", seg: 7, Escena: Cierre },
];

export const DURACION_OJO_SECO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const OjoSeco: React.FC = () => (
  <ReelCuaderno
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,11,12,10,15,9,13,7,7 --bpm 100 --transponer 5 --estilo suave
    musica={staticFile("audio/ojo-seco-musica.mp3")}
  />
);
