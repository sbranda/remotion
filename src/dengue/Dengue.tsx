// Reel de 3 min: dengue, estilo cuaderno.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Emoji, Escribe, Fibron, K, MANUSCRITA, Nota, Pagina, Pop, ReelCuaderno, SANS, Texto, Tilde, clamp } from "../salud/cuaderno";

const FPS = 30;
const SEROTIPOS = ["#e04848", "#2f9e5b", "#3a7bd5", "#9b59b6"];

// ─── Mosquito Aedes aegypti, dibujado en tinta ─────────────────────────────
const Mosquito: React.FC<{ size?: number; etiquetas?: number }> = ({ size = 420, etiquetas = 0 }) => {
  const frame = useCurrentFrame();
  const aleteo = Math.sin(frame * 1.6) * 14;
  const pata = (x: number, ang: number, i: number) => {
    const largo = 170;
    const x2 = x + Math.cos(ang) * largo;
    const y2 = 210 + Math.sin(ang) * largo;
    return (
      <g key={i}>
        <line x1={x} y1={210} x2={x2} y2={y2} stroke={K.tinta} strokeWidth={6} strokeLinecap="round" />
        {[0.35, 0.6, 0.85].map((f) => (
          <circle key={f} cx={x + (x2 - x) * f} cy={210 + (y2 - 210) * f} r={5} fill="#fff" stroke={K.tinta} strokeWidth={2} />
        ))}
      </g>
    );
  };
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 600 450" style={{ overflow: "visible" }}>
      {/* alas */}
      <ellipse cx={300} cy={140} rx={150} ry={48} fill="rgba(140,190,240,0.35)" stroke={K.tinta} strokeWidth={4} transform={`rotate(${-20 + aleteo} 300 190)`} />
      <ellipse cx={300} cy={140} rx={150} ry={48} fill="rgba(140,190,240,0.25)" stroke={K.tinta} strokeWidth={4} transform={`rotate(${20 - aleteo} 300 190) translate(0 10)`} />
      {/* patas con anillos blancos */}
      {[pata(250, 2.4, 0), pata(290, 1.9, 1), pata(330, 1.3, 2), pata(350, 0.7, 3), pata(270, 2.9, 4), pata(340, 0.2, 5)]}
      {/* abdomen con rayas */}
      <ellipse cx={420} cy={215} rx={130} ry={38} fill="#2b2b2b" stroke={K.tinta} strokeWidth={4} />
      {[340, 380, 420, 460, 500].map((x) => (
        <line key={x} x1={x} y1={182} x2={x} y2={248} stroke="#fff" strokeWidth={7} />
      ))}
      {/* tórax con la "lira" blanca */}
      <ellipse cx={270} cy={205} rx={60} ry={50} fill="#2b2b2b" stroke={K.tinta} strokeWidth={4} />
      <path d="M250 180 q20 30 0 50 M290 180 q-20 30 0 50" stroke="#fff" strokeWidth={5} fill="none" />
      {/* cabeza y trompa */}
      <circle cx={195} cy={210} r={30} fill="#2b2b2b" stroke={K.tinta} strokeWidth={4} />
      <circle cx={185} cy={203} r={8} fill={K.rojo} />
      <line x1={168} y1={222} x2={70} y2={262} stroke={K.tinta} strokeWidth={6} strokeLinecap="round" />
      {etiquetas > 0 && (
        <g fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={K.rojo} opacity={etiquetas}>
          <text x={430} y={320}>rayas blancas</text>
          <line x1={470} y1={290} x2={440} y2={250} stroke={K.rojo} strokeWidth={4} />
          <text x={0} y={330}>pica con esta trompa</text>
          <line x1={110} y1={300} x2={100} y2={262} stroke={K.rojo} strokeWidth={4} />
        </g>
      )}
    </svg>
  );
};

/** Mosquito chiquito para animaciones (emoji) */
const MosquitoChico: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 70 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
    <Emoji e="🦟" size={size} />
  </div>
);

// ─── Ciclo de contagio ──────────────────────────────────────────────────────
const Ciclo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame;
  // tramo 1: de la persona enferma al centro (40–120); tramo 2: espera (120–260); tramo 3: hacia la persona sana (260–360)
  const p1 = interpolate(t, [40, 120], [0, 1], clamp);
  const p3 = interpolate(t, [260, 360], [0, 1], clamp);
  const A = [150, 140];
  const M = [435, 330];
  const B = [720, 140];
  let x: number, y: number;
  if (t < 260) {
    x = A[0] + (M[0] - A[0]) * p1;
    y = A[1] + (M[1] - A[1]) * p1 - Math.sin(p1 * Math.PI) * 80 + Math.sin(t / 4) * 6;
  } else {
    x = M[0] + (B[0] - M[0]) * p3;
    y = M[1] + (B[1] - M[1]) * p3 - Math.sin(p3 * Math.PI) * 80 + Math.sin(t / 4) * 6;
  }
  const contagiada = t > 370;
  const dias = Math.min(12, Math.max(0, Math.floor(interpolate(t, [130, 250], [0, 12], clamp))));
  return (
    <div style={{ position: "relative", width: 870, height: 470 }}>
      <svg width={870} height={470} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${A[0]} ${A[1]} Q${(A[0] + M[0]) / 2} ${A[1] + 40} ${M[0]} ${M[1]} Q${(M[0] + B[0]) / 2} ${B[1] + 40} ${B[0]} ${B[1]}`} stroke={K.lapiz} strokeWidth={4} strokeDasharray="12 12" fill="none" />
      </svg>
      <div style={{ position: "absolute", left: A[0] - 90, top: A[1] - 110, width: 180, textAlign: "center" }}>
        <Emoji e="🤒" size={110} />
        <div style={{ fontFamily: MANUSCRITA, fontSize: 40, color: K.tinta, fontWeight: 700 }}>con dengue</div>
      </div>
      <div style={{ position: "absolute", left: B[0] - 90, top: B[1] - 110, width: 180, textAlign: "center" }}>
        <Emoji e={contagiada ? "🤒" : "🙂"} size={110} />
        <div style={{ fontFamily: MANUSCRITA, fontSize: 40, color: contagiada ? K.rojo : K.tinta, fontWeight: 700 }}>{contagiada ? "¡contagiada!" : "sana"}</div>
      </div>
      {t > 120 && (
        <div style={{ position: "absolute", left: M[0] - 170, top: M[1] + 40, width: 340, textAlign: "center", fontFamily: MANUSCRITA, fontSize: 42, color: K.rojo, fontWeight: 700 }}>
          el virus se multiplica: día {dias}
        </div>
      )}
      <MosquitoChico x={x} y={y} size={80} />
    </div>
  );
};

// ─── Curva de la fiebre ─────────────────────────────────────────────────────
const CurvaFiebre: React.FC<{ p: number; zona: number }> = ({ p, zona }) => {
  const pts = [
    [0, 37],
    [1, 39.6],
    [2, 39.9],
    [3, 39.4],
    [4, 37.6],
    [5, 37],
    [6, 36.9],
    [7, 36.8],
  ];
  const X = (d: number) => 70 + d * 105;
  const Y = (tc: number) => 330 - (tc - 36.5) * 80;
  const d = pts.map(([dd, tc], i) => `${i ? "L" : "M"}${X(dd)} ${Y(tc)}`).join(" ");
  return (
    <svg width={870} height={420} viewBox="0 0 870 420" style={{ overflow: "visible" }}>
      <rect x={X(3)} y={20} width={X(6.5) - X(3)} height={320} fill={K.rosa} opacity={0.75 * zona} />
      <line x1={70} y1={340} x2={850} y2={340} stroke={K.lapiz} strokeWidth={4} />
      <line x1={70} y1={340} x2={70} y2={20} stroke={K.lapiz} strokeWidth={4} />
      <path d={d} stroke={K.rojo} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {[1, 2, 3, 4, 5, 6, 7].map((dd) => (
        <text key={dd} x={X(dd)} y={385} textAnchor="middle" fontFamily={MANUSCRITA} fontSize={38} fill={K.tinta}>
          día {dd}
        </text>
      ))}
      <text x={30} y={180} transform="rotate(-90 30 180)" textAnchor="middle" fontFamily={MANUSCRITA} fontSize={36} fill={K.lapiz}>
        fiebre
      </text>
      {zona > 0.5 && (
        <text x={(X(3) + X(6.5)) / 2} y={60} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={44} fill={K.rojo}>
          ¡zona de riesgo!
        </text>
      )}
    </svg>
  );
};

// ─── Segundo dengue: anticuerpos que no frenan al nuevo virus ──────────────
const Virus: React.FC<{ x: number; y: number; color: string; r?: number }> = ({ x, y, color, r = 34 }) => (
  <g>
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <line key={i} x1={x + Math.cos(a) * r} y1={y + Math.sin(a) * r} x2={x + Math.cos(a) * (r + 12)} y2={y + Math.sin(a) * (r + 12)} stroke={color} strokeWidth={5} strokeLinecap="round" />;
    })}
    <circle cx={x} cy={y} r={r} fill={color} stroke={K.tinta} strokeWidth={4} />
  </g>
);

const Anticuerpo: React.FC<{ x: number; y: number; rot?: number; color: string }> = ({ x, y, rot = 0, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 30 L0 0 M0 0 L-16 -22 M0 0 L16 -22" stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" />
  </g>
);

const CaballoTroya: React.FC = () => {
  const frame = useCurrentFrame();
  const llega = interpolate(frame, [40, 130], [0, 1], clamp);
  const pega = interpolate(frame, [140, 200], [0, 1], clamp);
  const entra = interpolate(frame, [260, 360], [0, 1], clamp);
  const copias = Math.floor(interpolate(frame, [380, 520], [0, 9], clamp));
  const vx = 120 + llega * 260 + entra * 300;
  const vy = 230;
  return (
    <svg width={870} height={440} viewBox="0 0 870 440" style={{ overflow: "visible" }}>
      {/* célula */}
      <circle cx={680} cy={230} r={170} fill="#ffe9c9" stroke={K.tinta} strokeWidth={5} />
      <circle cx={720} cy={200} r={50} fill="#f6c58a" stroke={K.tinta} strokeWidth={4} />
      <text x={680} y={430} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={K.tinta}>
        tu célula
      </text>
      {/* copias del virus dentro de la célula */}
      {Array.from({ length: copias }).map((_, i) => (
        <Virus key={i} x={600 + (i % 3) * 70} y={140 + Math.floor(i / 3) * 75} color={SEROTIPOS[1]} r={20} />
      ))}
      {/* virus nuevo (tipo 2) con anticuerpos del tipo 1 pegados */}
      {entra < 1 && (
        <g>
          <Virus x={vx} y={vy} color={SEROTIPOS[1]} />
          {pega > 0 &&
            [0, 1, 2].map((i) => {
              const a = -Math.PI / 2 + (i - 1) * 0.9;
              const d = 46 + 120 * (1 - pega);
              return <Anticuerpo key={i} x={vx + Math.cos(a) * d} y={vy + Math.sin(a) * d} rot={(a * 180) / Math.PI - 90 + 180} color={SEROTIPOS[0]} />;
            })}
        </g>
      )}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={30} centro>
    <Pop desde={0} giro={-4}>
      <Emoji e="🤒" size={140} />
    </Pop>
    <Escribe desde={8} size={84} dur={30}>
      Fiebre alta, te duele todo… “¿será una gripe fuerte?”
    </Escribe>
    <Escribe desde={90} size={120} color={K.rojo} dur={14}>
      <Fibron desde={104} color={K.amarillo}>
        ¡No!
      </Fibron>
    </Escribe>
  </Pagina>
);

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={28}>
    <Escribe desde={0} size={92}>
      ¿Qué es el <Fibron desde={25}>dengue</Fibron>?
    </Escribe>
    <Pop desde={50} giro={-2}>
      <Nota ancho={820}>
        <Texto size={42} color={K.tinta}>
          Una infección por un <b style={{ color: K.rojo }}>virus</b> que transmite un mosquito: el <b>Aedes aegypti</b> 🦟
        </Texto>
      </Nota>
    </Pop>
    <Pop desde={200} giro={2}>
      <Nota color={K.celeste} ancho={820}>
        <Texto size={42} color={K.tinta}>
          <b>No</b> se contagia de persona a persona: siempre hace falta el mosquito.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 3. Conocé al mosquito ──────────────────────────────────────────────────
const ConoceMosquito: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={18}>
      <Escribe desde={0} size={84}>
        Conocé al <Fibron desde={22}>enemigo</Fibron>
      </Escribe>
      <Pop desde={25}>
        <Mosquito size={620} etiquetas={interpolate(frame, [70, 90], [0, 1], clamp)} />
      </Pop>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <Tilde desde={150} color={K.rojo} marca="☀️">
          Pica de día, más a la mañana y al atardecer
        </Tilde>
        <Tilde desde={220} color={K.rojo} marca="🏠">
          Vive en tu casa o muy cerca
        </Tilde>
        <Tilde desde={290} color={K.rojo} marca="♀️">
          Solo pica la hembra
        </Tilde>
      </div>
    </Pagina>
  );
};

// ─── 4. Cómo se contagia ────────────────────────────────────────────────────
const Contagio: React.FC = () => (
  <Pagina gap={22}>
    <Escribe desde={0} size={84}>
      ¿Cómo se <Fibron desde={22}>contagia</Fibron>?
    </Escribe>
    <Ciclo />
    <Pop desde={380} giro={-2}>
      <Nota color={K.rosa} ancho={820}>
        <Texto size={38} color={K.tinta}>
          Una vez infectado, el mosquito puede contagiar <b style={{ color: K.rojo }}>el resto de su vida</b>.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 5. Dónde nace ──────────────────────────────────────────────────────────
const CRIADEROS = [
  { e: "🪣", t: "Baldes" },
  { e: "💐", t: "Floreros" },
  { e: "🛞", t: "Cubiertas" },
  { e: "🪴", t: "Platos de macetas" },
  { e: "🥣", t: "Bebederos" },
  { e: "🧴", t: "Botellas y tapitas" },
];

const Criaderos: React.FC = () => (
  <Pagina gap={24}>
    <Escribe desde={0} size={80}>
      Nace en <Fibron desde={22}>agua limpia</Fibron> acumulada
    </Escribe>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 260px)", gap: 20 }}>
      {CRIADEROS.map((c, i) => (
        <Pop key={c.t} desde={30 + i * 25} giro={i % 2 ? 2 : -2}>
          <Nota color={i % 2 ? K.celeste : "#fff3a6"} ancho={260} giro={0}>
            <div style={{ textAlign: "center" }}>
              <Emoji e={c.e} size={80} />
              <div style={{ fontFamily: MANUSCRITA, fontSize: 40, color: K.tinta, fontWeight: 700 }}>{c.t}</div>
            </div>
          </Nota>
        </Pop>
      ))}
    </div>
    <Pop desde={240} giro={-2}>
      <Nota color={K.rosa} ancho={820}>
        <Texto size={38} color={K.tinta}>
          🥚 Sus huevos quedan pegados a las paredes y aguantan <b style={{ color: K.rojo }}>secos casi un año</b>, esperando el agua.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 6. Síntomas ────────────────────────────────────────────────────────────
const Sintomas: React.FC = () => (
  <Pagina gap={14}>
    <Escribe desde={0} size={84}>
      Cómo se <Fibron desde={22}>siente</Fibron>
    </Escribe>
    <Tilde desde={25} color={K.rojo} marca="🌡️">
      Fiebre alta que empieza de golpe
    </Tilde>
    <Tilde desde={70} color={K.rojo} marca="👁️">
      Dolor detrás de los ojos y de cabeza
    </Tilde>
    <Tilde desde={115} color={K.rojo} marca="🦴">
      Dolor de músculos y articulaciones
    </Tilde>
    <Tilde desde={160} color={K.rojo} marca="🤢">
      Náuseas, cansancio, manchitas en la piel
    </Tilde>
    <Pop desde={240} giro={2}>
      <Nota color={K.celeste} ancho={820}>
        <Texto size={38} color={K.tinta}>
          🤧 A diferencia de la gripe, <b>no suele dar mocos ni tos</b>.
        </Texto>
      </Nota>
    </Pop>
    <Pop desde={330}>
      <Texto size={32} color="#6b6f86">
        Aparece entre 4 y 10 días después de la picadura.
      </Texto>
    </Pop>
  </Pagina>
);

// ─── 7. La trampa: cuando baja la fiebre ────────────────────────────────────
const Trampa: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [20, 160], [0, 1], clamp);
  const zona = interpolate(frame, [180, 210], [0, 1], clamp);
  return (
    <Pagina gap={20}>
      <Escribe desde={0} size={80}>
        La <Fibron desde={22} color={K.rosa}>trampa</Fibron> del dengue
      </Escribe>
      <CurvaFiebre p={p} zona={zona} />
      <Pop desde={200} giro={-2}>
        <Nota ancho={820}>
          <Texto size={38} color={K.tinta}>
            Entre el día 3 y el 7, <b>cuando baja la fiebre</b> y parece que estás mejor… es cuando puede <b style={{ color: K.rojo }}>complicarse</b>.
          </Texto>
        </Nota>
      </Pop>
    </Pagina>
  );
};

// ─── 8. Señales de alarma ───────────────────────────────────────────────────
const ALARMA = [
  "Dolor de panza fuerte y continuo",
  "Vómitos que no paran",
  "Sangrado de encías o nariz",
  "Mucho sueño o irritabilidad",
  "Mareo o desmayo al pararte",
  "Manos y pies fríos, orinar poco",
  "Falta de aire",
];

const Alarma: React.FC = () => (
  <Pagina gap={12}>
    <Escribe desde={0} size={84} color={K.rojo}>
      🚨 Señales de alarma
    </Escribe>
    {ALARMA.map((a, i) => (
      <Tilde key={a} desde={25 + i * 40} color={K.rojo} marca="!">
        {a}
      </Tilde>
    ))}
    <Pop desde={330} giro={-2}>
      <Nota color={K.rosa} ancho={820}>
        <Texto size={44} color={K.rojo} peso={800}>
          Con cualquiera: a la guardia, YA.
        </Texto>
      </Nota>
    </Pop>
  </Pagina>
);

// ─── 9. La segunda vez ──────────────────────────────────────────────────────
const Segunda: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={14}>
      <Escribe desde={0} size={76}>
        ¿Por qué la <Fibron desde={22} color={K.rosa}>segunda vez</Fibron> puede ser peor?
      </Escribe>
      <Pop desde={40}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width={420} height={100} viewBox="0 0 420 100">
            {SEROTIPOS.map((c, i) => (
              <Virus key={c} x={55 + i * 100} y={50} color={c} r={28} />
            ))}
          </svg>
          <Texto size={34} color={K.tinta}>
            Hay <b>4 tipos</b> de virus del dengue.
          </Texto>
        </div>
      </Pop>
      <Pop desde={110}>
        <Texto size={34} color={K.tinta}>
          Tus defensas quedan preparadas contra el que tuviste… <b style={{ color: K.rojo }}>no contra los otros</b>.
        </Texto>
      </Pop>
      {frame > 180 && (
        <Pop desde={180}>
          <CaballoTroya />
        </Pop>
      )}
      <Pop desde={420} giro={-2}>
        <Nota ancho={820}>
          <Texto size={34} color={K.tinta}>
            Si llega otro tipo, esos anticuerpos se le pegan pero <b>no lo frenan</b>: lo ayudan a entrar a las células, como un <b style={{ color: K.rojo }}>caballo de Troya</b>. Más virus, más riesgo de dengue grave.
          </Texto>
        </Nota>
      </Pop>
    </Pagina>
  );
};

// ─── 10. Si tenés fiebre ────────────────────────────────────────────────────
const QueHacer: React.FC = () => (
  <Pagina gap={18}>
    <Escribe desde={0} size={84}>
      Si tenés <Fibron desde={22}>fiebre</Fibron>
    </Escribe>
    <Tilde desde={30} color={K.verde}>
      Consultá: no te automediques
    </Tilde>
    <Tilde desde={90} color={K.rojo} marca="✗">
      Nada de aspirina ni ibuprofeno: aumentan el riesgo de sangrado
    </Tilde>
    <Tilde desde={160} color={K.verde}>
      Paracetamol, solo si te lo indican
    </Tilde>
    <Tilde desde={220} color={K.verde}>
      Mucho líquido y reposo
    </Tilde>
    <Tilde desde={280} color={K.verde}>
      Usá repelente aunque estés enfermo: así ningún mosquito se lleva tu virus
    </Tilde>
  </Pagina>
);

// ─── 11. Prevención ─────────────────────────────────────────────────────────
const Prevenir: React.FC = () => (
  <Pagina gap={20}>
    <Escribe desde={0} size={84}>
      Cómo <Fibron desde={22} color="#c8f7d0">prevenirlo</Fibron>
    </Escribe>
    <Pop desde={30} giro={-2}>
      <Nota ancho={820}>
        <Texto size={40} color={K.tinta}>
          🧹 <b>Descacharrá</b>: vaciá, dá vuelta o tapá todo lo que junte agua. Y cepillá las paredes de los recipientes.
        </Texto>
      </Nota>
    </Pop>
    <Tilde desde={150} color={K.verde}>
      Cambiá el agua de floreros y bebederos seguido
    </Tilde>
    <Tilde desde={200} color={K.verde}>
      Repelente, mosquiteros y ropa clara de manga larga
    </Tilde>
    <Tilde desde={250} color={K.verde}>
      Hay vacuna: preguntá si te corresponde
    </Tilde>
  </Pagina>
);

// ─── 12. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26} centro>
    <Escribe desde={0} size={96}>
      No es una gripe fuerte. 🦟
    </Escribe>
    <Escribe desde={35} size={80} color={K.rojo}>
      Conocé las señales de alarma.
    </Escribe>
    <Pop desde={90}>
      <Texto size={40}>Guardalo y compartilo con tu familia 📲</Texto>
    </Pop>
    <Pop desde={120}>
      <Texto size={26} color="#8a8fa6" peso={500}>
        Esto no reemplaza la consulta con tu médico.
      </Texto>
    </Pop>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "queEs", seg: 12, Escena: QueEs },
  { id: "mosquito", seg: 16, Escena: ConoceMosquito },
  { id: "contagio", seg: 18, Escena: Contagio },
  { id: "criaderos", seg: 16, Escena: Criaderos },
  { id: "sintomas", seg: 16, Escena: Sintomas },
  { id: "trampa", seg: 14, Escena: Trampa },
  { id: "alarma", seg: 18, Escena: Alarma },
  { id: "segunda", seg: 20, Escena: Segunda },
  { id: "queHacer", seg: 14, Escena: QueHacer },
  { id: "prevenir", seg: 18, Escena: Prevenir },
  { id: "cierre", seg: 12, Escena: Cierre },
];

export const DURACION_DENGUE = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Dengue: React.FC = () => (
  <ReelCuaderno
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,12,16,18,16,16,14,18,20,14,18,12 --bpm 94 --transponer 4 --estilo suave
    musica={staticFile("audio/dengue-musica.mp3")}
  />
);
