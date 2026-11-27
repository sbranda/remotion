// Reel de 3 min: túnel carpiano y "dedo del celular", estilo neón.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave } from "../salud/pop";

const FPS = 30;
const PIEL = "#f0c9a6";
const NERVIO = "#ffd23f";

// ─── Celular con pulgar que scrollea ───────────────────────────────────────
const Celular: React.FC<{ inflama?: number; ancho?: number }> = ({ inflama = 0, ancho = 420 }) => {
  const frame = useCurrentFrame();
  const scroll = (frame * 9) % 120;
  const dedoY = 330 + Math.sin(frame / 4) * 70;
  return (
    <svg width={ancho} height={ancho * 1.3} viewBox="0 0 420 546" style={{ overflow: "visible" }}>
      {/* celular */}
      <rect x={80} y={20} width={230} height={440} rx={34} fill="#111827" stroke={P.cian} strokeWidth={6} style={{ filter: `drop-shadow(0 0 16px ${P.cian})` }} />
      <clipPath id="pantalla">
        <rect x={95} y={45} width={200} height={390} rx={18} />
      </clipPath>
      <g clipPath="url(#pantalla)">
        <rect x={95} y={45} width={200} height={390} fill="#1f2a44" />
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={i} transform={`translate(0 ${-scroll + i * 120})`}>
            <rect x={108} y={60} width={174} height={70} rx={10} fill={[P.violeta, P.rojo, P.verde][i % 3]} opacity={0.7} />
            <rect x={108} y={140} width={120} height={12} rx={6} fill="#9fb0d0" />
          </g>
        ))}
      </g>
      {/* mano y pulgar */}
      <path d="M300 546 Q290 420 330 380 Q370 350 400 380 L420 546 Z" fill={PIEL} />
      <path d={`M330 400 Q300 ${dedoY + 40} 260 ${dedoY} Q245 ${dedoY - 18} 262 ${dedoY - 30} Q300 ${dedoY - 20} 350 380 Z`} fill={PIEL} stroke="#c9946d" strokeWidth={3} />
      {/* tendones del pulgar inflamados */}
      {inflama > 0 && (
        <g opacity={inflama}>
          <path d="M335 470 Q330 430 330 400" stroke={P.rojo} strokeWidth={10 + 4 * Math.sin(frame / 4)} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 12px ${P.rojo})` }} />
          <path d="M348 470 Q345 430 345 400" stroke={P.rojo} strokeWidth={10 + 4 * Math.sin(frame / 4 + 1)} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 12px ${P.rojo})` }} />
        </g>
      )}
    </svg>
  );
};

// ─── Corte de la muñeca: el túnel carpiano ──────────────────────────────────
const TENDONES = [
  [250, 280], [310, 300], [370, 305], [430, 300], [490, 280],
  [280, 340], [345, 355], [410, 355], [470, 340],
];

const Corte: React.FC<{ inflama: number; etiquetas?: number }> = ({ inflama, etiquetas = 0 }) => {
  const frame = useCurrentFrame();
  const pulso = inflama > 0.5 ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
  const rTend = 24 + 9 * inflama;
  const nervioRy = 30 - 18 * inflama;
  const nervioRx = 44 + 18 * inflama;
  const colorNervio = inflama > 0.5 ? P.rojo : NERVIO;
  return (
    <svg width={760} height={470} viewBox="0 0 760 470" style={{ overflow: "visible" }}>
      {/* huesos del carpo en forma de U */}
      {[[150, 240], [175, 330], [240, 395], [330, 420], [420, 420], [510, 395], [575, 330], [600, 240]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={52} ry={40} fill="#fff6e3" stroke="#c9b48a" strokeWidth={4} />
      ))}
      {/* tendones */}
      {TENDONES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={rTend} fill={inflama > 0.4 ? "#ffb3bd" : "#f4f6fb"} stroke={inflama > 0.4 ? P.rojo : "#9aa6b5"} strokeWidth={4} />
      ))}
      {/* nervio mediano */}
      <ellipse cx={375} cy={205 + 14 * inflama} rx={nervioRx} ry={nervioRy} fill={colorNervio} stroke="#000" strokeWidth={3} style={{ filter: `drop-shadow(0 0 ${10 + 14 * pulso}px ${colorNervio})` }} />
      {/* ligamento (el techo) */}
      <path d="M110 190 Q375 120 640 190" stroke={P.cian} strokeWidth={30} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${P.cian})` }} />
      {etiquetas > 0 && (
        <g fontFamily={SANS} fontWeight={800} fontSize={30} opacity={etiquetas}>
          <text x={375} y={110} textAnchor="middle" fill={P.cian}>
            ligamento (el techo)
          </text>
          <text x={700} y={300} fill={P.texto2}>
            huesos
          </text>
          <text x={20} y={330} fill="#c9d3e6">
            tendones
          </text>
          <line x1={150} y1={318} x2={250} y2={300} stroke="#c9d3e6" strokeWidth={3} />
        </g>
      )}
      <text x={375} y={inflama > 0.5 ? 180 : 165} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill="#000">
        nervio
      </text>
    </svg>
  );
};

// ─── Mapa de la mano (palma) ────────────────────────────────────────────────
const Mano: React.FC<{ enciende: number }> = ({ enciende }) => {
  const frame = useCurrentFrame();
  const brillo = enciende * (0.6 + 0.4 * Math.sin(frame / 5));
  const dedos = [
    { x: 95, y: 250, w: 70, h: 190, rot: -38, zona: true }, // pulgar
    { x: 180, y: 40, w: 66, h: 260, rot: -8, zona: true }, // índice
    { x: 255, y: 20, w: 68, h: 280, rot: 0, zona: true }, // medio
    { x: 330, y: 40, w: 64, h: 260, rot: 8, zona: false }, // anular (mitad)
    { x: 400, y: 100, w: 58, h: 210, rot: 18, zona: false }, // meñique
  ];
  return (
    <svg width={520} height={620} viewBox="0 0 520 620" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="mitad-anular">
          <rect x={0} y={0} width={362} height={620} />
        </clipPath>
      </defs>
      <rect x={160} y={260} width={280} height={300} rx={90} fill={PIEL} />
      {dedos.map((d, i) => (
        <g key={i} transform={`rotate(${d.rot} ${d.x + d.w / 2} ${d.y + d.h})`}>
          <rect x={d.x} y={d.y} width={d.w} height={d.h + 40} rx={d.w / 2} fill={PIEL} />
          {d.zona && <rect x={d.x} y={d.y} width={d.w} height={d.h - 20} rx={d.w / 2} fill={P.amarillo} opacity={brillo} />}
          {i === 3 && (
            <g clipPath="url(#mitad-anular)">
              <rect x={d.x} y={d.y} width={d.w} height={d.h - 20} rx={d.w / 2} fill={P.amarillo} opacity={brillo} />
            </g>
          )}
        </g>
      ))}
      {/* zona de la palma inervada */}
      <path d="M170 300 Q250 290 340 300 L330 420 Q240 440 180 400 Z" fill={P.amarillo} opacity={brillo * 0.5} />
      {/* chispitas de hormigueo */}
      {enciende > 0.5 &&
        Array.from({ length: 8 }).map((_, i) => {
          const t = ((frame + i * 9) % 30) / 30;
          const x = [120, 210, 290, 345, 200, 280, 150, 330][i];
          const y = [270, 60, 40, 70, 160, 140, 340, 330][i];
          return (
            <text key={i} x={x} y={y - t * 30} fontSize={34} opacity={1 - t}>
              ⚡
            </text>
          );
        })}
    </svg>
  );
};

// ─── Muñeca: neutra vs. doblada ─────────────────────────────────────────────
const Muneca: React.FC<{ angulo: number; color: string; titulo: string }> = ({ angulo, color, titulo }) => (
  <Vidrio color={color} style={{ width: 455, padding: "16px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 800, color }}>{titulo}</div>
    <svg width={400} height={260} viewBox="0 0 400 260" style={{ overflow: "visible" }}>
      <rect x={20} y={110} width={200} height={70} rx={30} fill={PIEL} />
      <g transform={`rotate(${angulo} 215 145)`}>
        <rect x={205} y={105} width={150} height={80} rx={34} fill={PIEL} />
        <rect x={340} y={115} width={50} height={22} rx={11} fill={PIEL} />
      </g>
      {angulo !== 0 && <path d="M260 145 A 45 45 0 0 1 250 180" stroke={color} strokeWidth={5} fill="none" />}
      <text x={300} y={245} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill={color}>
        {Math.abs(angulo)}°
      </text>
    </svg>
  </Vidrio>
);

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={24} centro>
    <Celular ancho={330} />
    <Golpe desde={10}>
      <Grande size={70}>¿Se te duermen los dedos de noche?</Grande>
    </Golpe>
    <Golpe desde={70} giro={-3}>
      <Grande size={70}>
        ¿Te duele el pulgar de tanto <Marcador desde={80} color={P.cian}>scrollear</Marcador>?
      </Grande>
    </Golpe>
  </Pagina>
);

// ─── 2. Cuántas veces ───────────────────────────────────────────────────────
const Cuantas: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [30, 200], [0, 2600], { ...clamp, easing: suave }));
  return (
    <Pagina gap={30} centro>
      <Golpe desde={0}>
        <Grande size={74}>Tocás el celular unas…</Grande>
      </Golpe>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 220, color: P.cian, textShadow: `0 0 40px ${P.cian}`, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{n.toLocaleString("es-AR")}</div>
      <Golpe desde={200}>
        <Grande size={70}>
          veces <Marcador desde={210} color={P.amarillo}>por día</Marcador> 👆
        </Grande>
      </Golpe>
      <Golpe desde={260}>
        <Chico size={36} color={P.texto2}>
          Siempre con los mismos dedos, en la misma posición.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 3. Dos problemas ───────────────────────────────────────────────────────
const DosProblemas: React.FC = () => (
  <Pagina gap={30} centro>
    <Golpe desde={0}>
      <Grande size={74}>Dos problemas distintos</Grande>
    </Golpe>
    <div style={{ display: "flex", gap: 20 }}>
      <Golpe desde={30}>
        <Vidrio color={P.amarillo} style={{ width: 455, height: 330, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, textAlign: "center" }}>
          <Emoji e="🖐️" size={90} />
          <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 800, color: P.amarillo }}>Túnel carpiano</div>
          <Chico size={32}>Un nervio apretado en la muñeca</Chico>
        </Vidrio>
      </Golpe>
      <Golpe desde={70}>
        <Vidrio color={P.rojo} style={{ width: 455, height: 330, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, textAlign: "center" }}>
          <Emoji e="📱" size={90} />
          <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 800, color: P.rojo }}>“Dedo del celular”</div>
          <Chico size={32}>Tendones del pulgar inflamados</Chico>
        </Vidrio>
      </Golpe>
    </div>
  </Pagina>
);

// ─── 4. El túnel ────────────────────────────────────────────────────────────
const Tunel: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={22}>
      <Golpe desde={0}>
        <Grande size={74}>
          Tu muñeca tiene un <Marcador desde={12} color={P.cian}>túnel</Marcador>
        </Grande>
      </Golpe>
      <Golpe desde={20}>
        <Chico size={34} color={P.texto2}>
          (corte de la muñeca, visto de frente)
        </Chico>
      </Golpe>
      <Corte inflama={0} etiquetas={interpolate(frame, [60, 80], [0, 1], clamp)} />
      <Golpe desde={150}>
        <Chico size={38}>
          Por ese pasadizo angosto pasan <b>9 tendones</b> y el <b style={{ color: NERVIO }}>nervio mediano</b>, que da sensibilidad a casi toda la mano.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 5. El túnel se achica ──────────────────────────────────────────────────
const SeAchica: React.FC = () => {
  const frame = useCurrentFrame();
  const inflama = interpolate(frame, [40, 150], [0, 1], { ...clamp, easing: suave });
  return (
    <Pagina gap={18}>
      <Golpe desde={0}>
        <Grande size={74}>
          Cuando el túnel <Marcador desde={12} color={P.rojo} texto="#fff">se aprieta</Marcador>
        </Grande>
      </Golpe>
      <Corte inflama={inflama} />
      <Golpe desde={160}>
        <Chico size={36}>
          Los tendones se hinchan, no hay lugar… y el que paga es el <b style={{ color: P.rojo }}>nervio</b>.
        </Chico>
      </Golpe>
      <Golpe desde={250}>
        <Vidrio color={P.amarillo} style={{ width: 940, padding: "14px 22px" }}>
          <Chico size={32}>
            Influyen: movimientos repetidos con fuerza, muñeca doblada mucho tiempo, herramientas que vibran, embarazo, diabetes, hipotiroidismo y artritis. Es más común en mujeres.
          </Chico>
        </Vidrio>
      </Golpe>
    </Pagina>
  );
};

// ─── 6. El mapa de los síntomas ─────────────────────────────────────────────
const Mapa: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={16}>
      <Golpe desde={0}>
        <Grande size={72}>
          ¿Qué dedos se <Marcador desde={12} color={P.amarillo}>duermen</Marcador>?
        </Grande>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ transform: "scale(0.85)", transformOrigin: "center" }}>
          <Mano enciende={interpolate(frame, [40, 70], [0, 1], clamp)} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 420 }}>
          {[
            { t: "Pulgar, índice, medio y medio anular", d: 60 },
            { t: "El meñique NO: lo maneja otro nervio", d: 130 },
            { t: "Peor de noche: te despierta", d: 200 },
            { t: "Sacudir la mano alivia", d: 270 },
            { t: "Torpeza: se te caen las cosas", d: 340 },
          ].map((x) => (
            <Golpe key={x.t} desde={x.d}>
              <Vidrio color={P.amarillo} style={{ padding: "10px 16px" }}>
                <Chico size={30}>{x.t}</Chico>
              </Vidrio>
            </Golpe>
          ))}
        </div>
      </div>
    </Pagina>
  );
};

// ─── 7. El dedo del celular ─────────────────────────────────────────────────
const DedoCelular: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={18}>
      <Golpe desde={0}>
        <Grande size={72}>
          El <Marcador desde={12} color={P.rojo} texto="#fff">“dedo del celular”</Marcador>
        </Grande>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Celular inflama={interpolate(frame, [60, 90], [0, 1], clamp)} ancho={360} />
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 520 }}>
          <Golpe desde={80}>
            <Vidrio color={P.rojo} style={{ padding: "14px 18px" }}>
              <Chico size={32}>
                <b style={{ color: P.rojo }}>Tendinitis de De Quervain:</b> duele la base del pulgar, del lado de la muñeca, al moverlo o al agarrar.
              </Chico>
            </Vidrio>
          </Golpe>
          <Golpe desde={240}>
            <Vidrio color={P.violeta} style={{ padding: "14px 18px" }}>
              <Chico size={32}>
                <b style={{ color: P.violeta }}>Dedo en gatillo:</b> el dedo se traba al doblarlo y salta de golpe, con un “clic”.
              </Chico>
            </Vidrio>
          </Golpe>
        </div>
      </div>
      <Golpe desde={380}>
        <Chico size={34} color={P.texto2}>
          Agarrar el celular con una mano y scrollear con el pulgar estirado es la peor combinación.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 8. Postura ─────────────────────────────────────────────────────────────
const Postura: React.FC = () => {
  const frame = useCurrentFrame();
  const ang = Math.round(interpolate(frame, [60, 120], [0, 45], clamp));
  return (
    <Pagina gap={22}>
      <Golpe desde={0}>
        <Grande size={74}>
          La muñeca, <Marcador desde={12} color={P.verde}>derecha</Marcador>
        </Grande>
      </Golpe>
      <div style={{ display: "flex", gap: 20 }}>
        <Golpe desde={30}>
          <Muneca angulo={0} color={P.verde} titulo="✅ Neutra" />
        </Golpe>
        <Golpe desde={50}>
          <Muneca angulo={ang} color={P.rojo} titulo="⚠️ Doblada" />
        </Golpe>
      </div>
      <Golpe desde={140}>
        <Chico size={36}>Con la muñeca doblada, el túnel se achica todavía más.</Chico>
      </Golpe>
      <Fila desde={210} emoji="🤲" color={P.verde} flecha="✓">
        Celular con las dos manos, o apoyado
      </Fila>
      <Fila desde={270} emoji="⌨️" color={P.verde} flecha="✓">
        Teclado y mouse a la altura de los codos
      </Fila>
      <Fila desde={330} emoji="🎙️" color={P.verde} flecha="✓">
        Audios o dictado en vez de escribir tanto
      </Fila>
    </Pagina>
  );
};

// ─── 9. Pausas ──────────────────────────────────────────────────────────────
const Pausas: React.FC = () => {
  const frame = useCurrentFrame();
  const abre = 0.5 + 0.5 * Math.sin(frame / 12);
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={74}>
          Pausas <Marcador desde={12} color={P.cian}>activas</Marcador> ⏸️
        </Grande>
      </Golpe>
      <Golpe desde={20}>
        <div style={{ transform: `scale(${0.85 + 0.25 * abre}) rotate(${-10 + 20 * abre}deg)` }}>
          <Emoji e={abre > 0.5 ? "🖐️" : "✊"} size={150} />
        </div>
      </Golpe>
      <Fila desde={40} emoji="⏰" color={P.cian} numero={1} flecha="✓">
        Cada 30 a 60 minutos, cortá un ratito
      </Fila>
      <Fila desde={110} emoji="✊" color={P.cian} numero={2} flecha="✓">
        Abrí y cerrá las manos, despacio
      </Fila>
      <Fila desde={180} emoji="🙏" color={P.cian} numero={3} flecha="✓">
        Estirá la muñeca hacia arriba y hacia abajo, sin dolor
      </Fila>
      <Fila desde={250} emoji="🔄" color={P.cian} numero={4} flecha="✓">
        Mové los hombros y el cuello: todo está conectado
      </Fila>
    </Pagina>
  );
};

// ─── 10. Qué hacer ──────────────────────────────────────────────────────────
const QueHacer: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={74}>
        Si ya <Marcador desde={12} color={P.violeta} texto="#fff">te duele</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="📉" color={P.violeta} flecha="✓">
      Bajar lo que lo provoca (sí, el celular también)
    </Fila>
    <Fila desde={90} emoji="🩹" color={P.violeta} flecha="✓">
      Férula de noche para la muñeca
    </Fila>
    <Fila desde={150} emoji="🧊" color={P.violeta} flecha="✓">
      Frío local si está inflamado
    </Fila>
    <Fila desde={210} emoji="🧑‍⚕️" color={P.violeta} flecha="✓">
      Kinesiología o terapia ocupacional
    </Fila>
    <Golpe desde={290}>
      <Chico size={34} color={P.texto2}>
        Si no mejora, hay estudios (electromiograma) y tratamientos como infiltraciones o, en algunos casos, cirugía.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 11. Mitos ──────────────────────────────────────────────────────────────
const MITOS = [
  { m: "“La computadora causa túnel carpiano”", r: "La evidencia es débil: pesan más la fuerza repetida, las vibraciones y factores como el embarazo o la diabetes." },
  { m: "“Si me duele la mano, es túnel carpiano”", r: "No siempre: puede ser una tendinitis, artrosis o venir del cuello." },
  { m: "“Siempre termina en cirugía”", r: "No: los casos leves suelen mejorar con medidas simples." },
];

const Mitos: React.FC = () => (
  <Pagina gap={24}>
    <Golpe desde={0}>
      <Grande size={80}>
        <Marcador desde={10} color={P.rojo} texto="#fff">Mitos</Marcador> ❌
      </Grande>
    </Golpe>
    {MITOS.map((x, i) => (
      <Golpe key={x.m} desde={30 + i * 150}>
        <Vidrio color={P.rojo} style={{ width: 940, padding: "16px 24px" }}>
          <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 800, color: P.texto2, textDecoration: "line-through", textDecorationColor: P.rojo, textDecorationThickness: 4 }}>{x.m}</div>
          <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700, color: P.verde, marginTop: 6, lineHeight: 1.25 }}>✅ {x.r}</div>
        </Vidrio>
      </Golpe>
    ))}
  </Pagina>
);

// ─── 12. Cuándo consultar ───────────────────────────────────────────────────
const Consultar: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={74}>
        Consultá <Marcador desde={12} color={P.amarillo}>si…</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="📆" color={P.amarillo} flecha="!">
      Las molestias duran más de unas semanas
    </Fila>
    <Fila desde={80} emoji="🫳" color={P.amarillo} flecha="!">
      Los dedos quedan dormidos todo el tiempo
    </Fila>
    <Fila desde={130} emoji="💪" color={P.rojo} flecha="!">
      Perdés fuerza o se achica el músculo de la base del pulgar
    </Fila>
    <Golpe desde={200}>
      <Chico size={34} color={P.texto2}>
        👩‍⚕️ Traumatología o clínica médica pueden evaluarte.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 13. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Golpe desde={0}>
      <Grande size={80}>
        Tus manos hacen <Marcador desde={12} color={P.cian}>miles de toques</Marcador> por día. Dales un descanso 🙌
      </Grande>
    </Golpe>
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={50} emoji="🔖" texto="Guardalo" color={P.verde} />
      <Boton desde={65} emoji="📲" texto="Compartilo" color={P.cian} />
    </div>
    <Golpe desde={85}>
      <Chico size={28} color={P.texto2}>
        Esto no reemplaza la consulta con tu médico.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "cuantas", seg: 12, Escena: Cuantas },
  { id: "dosProblemas", seg: 10, Escena: DosProblemas },
  { id: "tunel", seg: 16, Escena: Tunel },
  { id: "seAchica", seg: 16, Escena: SeAchica },
  { id: "mapa", seg: 16, Escena: Mapa },
  { id: "dedoCelular", seg: 16, Escena: DedoCelular },
  { id: "postura", seg: 16, Escena: Postura },
  { id: "pausas", seg: 16, Escena: Pausas },
  { id: "queHacer", seg: 14, Escena: QueHacer },
  { id: "mitos", seg: 18, Escena: Mitos },
  { id: "consultar", seg: 14, Escena: Consultar },
  { id: "cierre", seg: 10, Escena: Cierre },
];

export const DURACION_TUNEL = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const TunelCarpiano: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,12,10,16,16,16,16,16,16,14,18,14,10 --bpm 104 --transponer 1 --estilo energico
    musica={staticFile("audio/tunel-musica.mp3")}
  />
);
