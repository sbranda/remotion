// Reel de 90 s: golpe de calor, estilo neón con paleta cálida.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave } from "../salud/pop";

const FPS = 30;
const NARANJA = "#ff9f43";

// ─── Termómetro ─────────────────────────────────────────────────────────────
const colorTemp = (t: number) => (t < 38 ? P.verde : t < 39.5 ? P.amarillo : t < 40.5 ? NARANJA : P.rojo);

const Termometro: React.FC<{ temp: number; alto?: number }> = ({ temp, alto = 560 }) => {
  const frame = useCurrentFrame();
  const min = 35;
  const max = 42;
  const tubo = alto - 120;
  const nivel = ((Math.min(max, Math.max(min, temp)) - min) / (max - min)) * tubo;
  const c = colorTemp(temp);
  const late = temp > 40 ? 1 + 0.05 * Math.sin(frame / 3) : 1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={150} height={alto} viewBox={`0 0 150 ${alto}`} style={{ overflow: "visible" }}>
        <rect x={45} y={10} width={60} height={tubo + 30} rx={30} fill="rgba(255,255,255,0.08)" stroke={P.texto} strokeWidth={6} />
        <rect x={60} y={10 + 15 + tubo - nivel} width={30} height={nivel + 20} rx={15} fill={c} style={{ filter: `drop-shadow(0 0 14px ${c})` }} />
        <circle cx={75} cy={alto - 60} r={55 * late} fill={c} stroke={P.texto} strokeWidth={6} style={{ filter: `drop-shadow(0 0 24px ${c})` }} />
        {[37, 40].map((m) => {
          const y = 25 + tubo - ((m - min) / (max - min)) * tubo;
          return (
            <g key={m}>
              <line x1={105} y1={y} x2={135} y2={y} stroke={P.texto2} strokeWidth={4} />
              <text x={140} y={y + 10} fontFamily={SANS} fontWeight={800} fontSize={28} fill={P.texto2}>
                {m}°
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 130, color: c, textShadow: `0 0 30px ${c}`, fontVariantNumeric: "tabular-nums", width: 360 }}>{temp.toFixed(1)}°</div>
    </div>
  );
};

// ─── Cuerpo con su "aire acondicionado" ────────────────────────────────────
const Cuerpo: React.FC<{ sudor: number; evapora: number; radiador: number; calor?: number; ancho?: number }> = ({ sudor, evapora, radiador, calor = 0, ancho = 420 }) => {
  const frame = useCurrentFrame();
  const piel = calor > 0.5 ? "#ff8a6a" : "#f2c7a5";
  return (
    <svg width={ancho} height={ancho * 1.3} viewBox="0 0 400 520" style={{ overflow: "visible" }}>
      {/* brillo de "radiador": sangre a la piel */}
      <ellipse cx={200} cy={300} rx={150 + 20 * radiador} ry={230 + 20 * radiador} fill={P.rojo} opacity={0.12 + 0.25 * radiador + 0.3 * calor} style={{ filter: "blur(30px)" }} />
      {/* silueta */}
      <circle cx={200} cy={90} r={62} fill={piel} />
      <path d="M110 190 Q200 150 290 190 L320 360 Q300 380 280 360 L270 300 L265 500 L215 500 L200 380 L185 500 L135 500 L130 300 L120 360 Q100 380 80 360 Z" fill={piel} />
      {/* cara */}
      <circle cx={180} cy={85} r={6} fill="#3b2416" />
      <circle cx={220} cy={85} r={6} fill="#3b2416" />
      <path d={calor > 0.5 ? "M180 120 q20 -10 40 0" : "M180 112 q20 14 40 0"} stroke="#3b2416" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* gotas de sudor */}
      {sudor > 0 &&
        Array.from({ length: 8 }).map((_, i) => {
          const x = 120 + ((i * 47) % 170);
          const y0 = 150 + ((i * 61) % 220);
          const t = ((frame + i * 11) % 45) / 45;
          const y = evapora > 0.5 ? y0 : y0 + t * 30;
          return <path key={i} d={`M${x} ${y} q-9 16 0 22 q9 -6 0 -22`} fill={P.cian} opacity={sudor * (evapora > 0.5 ? 1 - t : 1)} />;
        })}
      {/* vapor: el sudor se evapora y se lleva calor */}
      {evapora > 0 &&
        Array.from({ length: 5 }).map((_, i) => {
          const t = ((frame + i * 14) % 60) / 60;
          const x = 110 + i * 45;
          return <path key={`v${i}`} d={`M${x} ${150 - t * 120} q14 -16 0 -32 q-14 -16 0 -32`} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={evapora * 0.7 * (1 - t)} />;
        })}
      {/* ondas de calor cuando falla */}
      {calor > 0 &&
        Array.from({ length: 3 }).map((_, i) => {
          const t = ((frame + i * 12) % 36) / 36;
          return <path key={`c${i}`} d={`M${90 + i * 110} ${60 - t * 50} q14 -14 0 -28 q-14 -14 0 -28`} stroke={P.rojo} strokeWidth={7} fill="none" strokeLinecap="round" opacity={calor * (1 - t)} />;
        })}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const temp = interpolate(frame, [10, 140], [36.8, 41.2], clamp);
  return (
    <Pagina gap={30} centro>
      <Golpe desde={0}>
        <Grande size={80}>
          Tu cuerpo tiene un <Marcador desde={12} color={P.cian}>aire acondicionado</Marcador>…
        </Grande>
      </Golpe>
      <Termometro temp={temp} alto={440} />
      <Golpe desde={80} giro={-5}>
        <Grande size={86} color={P.rojo}>
          …y puede fallar. 🔥
        </Grande>
      </Golpe>
    </Pagina>
  );
};

// ─── 2. El termostato ───────────────────────────────────────────────────────
const Termostato: React.FC = () => {
  const frame = useCurrentFrame();
  const sudor = interpolate(frame, [140, 170], [0, 1], clamp);
  const radiador = interpolate(frame, [260, 290], [0, 1], clamp);
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={74}>
          Tu termostato está en el <Marcador desde={12} color={P.amarillo}>cerebro</Marcador> 🧠
        </Grande>
      </Golpe>
      <Golpe desde={30}>
        <Chico size={38} color={P.texto2}>
          El hipotálamo mantiene el cuerpo cerca de los 37°. Para enfriarte usa dos herramientas:
        </Chico>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Cuerpo sudor={sudor} evapora={sudor} radiador={radiador} ancho={360} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 500 }}>
          <Golpe desde={140}>
            <Vidrio color={P.cian} style={{ padding: "16px 20px" }}>
              <Chico size={34}>
                💧 <b style={{ color: P.cian }}>Sudor</b>: al evaporarse, se lleva el calor de la piel.
              </Chico>
            </Vidrio>
          </Golpe>
          <Golpe desde={260}>
            <Vidrio color={P.rojo} style={{ padding: "16px 20px" }}>
              <Chico size={34}>
                🩸 <b style={{ color: P.rojo }}>Sangre a la piel</b>: funciona como un radiador.
              </Chico>
            </Vidrio>
          </Golpe>
        </div>
      </div>
    </Pagina>
  );
};

// ─── 3. Cuándo falla ────────────────────────────────────────────────────────
const Falla: React.FC = () => {
  const frame = useCurrentFrame();
  const temp = interpolate(frame, [60, 400], [37, 41], { ...clamp, easing: suave });
  const calor = interpolate(frame, [250, 330], [0, 1], clamp);
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={76}>
          ¿Por qué <Marcador desde={12} color={P.rojo} texto="#fff">deja de enfriarse</Marcador>?
        </Grande>
      </Golpe>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Cuerpo sudor={1 - calor * 0.8} evapora={0} radiador={1} calor={calor} ancho={300} />
        <div style={{ transform: "scale(0.85)", transformOrigin: "left center" }}>
          <Termometro temp={temp} alto={440} />
        </div>
      </div>
      <Fila desde={40} emoji="💦" color={P.cian} flecha="✗">
        Mucha humedad: el sudor no se evapora y no enfría
      </Fila>
      <Fila desde={150} emoji="🏜️" color={P.amarillo} flecha="✗">
        Deshidratación: no queda agua para sudar
      </Fila>
      <Fila desde={260} emoji="☀️" color={P.rojo} flecha="✗">
        Esfuerzo al sol: el cuerpo fabrica más calor del que puede sacar
      </Fila>
    </Pagina>
  );
};

// ─── 4. Primeras señales ────────────────────────────────────────────────────
const Agotamiento: React.FC = () => (
  <Pagina gap={20}>
    <Golpe desde={0}>
      <Grande size={74}>
        Primero avisa: <Marcador desde={12} color={P.amarillo}>agotamiento por calor</Marcador>
      </Grande>
    </Golpe>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 300px)", gap: 18 }}>
      {[
        { e: "💦", t: "Mucho sudor" },
        { e: "😵‍💫", t: "Mareo" },
        { e: "🤕", t: "Dolor de cabeza" },
        { e: "🤢", t: "Náuseas" },
        { e: "🦵", t: "Calambres" },
        { e: "🪫", t: "Cansancio" },
      ].map((x, i) => (
        <Golpe key={x.t} desde={25 + i * 15}>
          <Vidrio color={P.amarillo} style={{ height: 170, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Emoji e={x.e} size={64} />
            <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700, color: P.texto }}>{x.t}</div>
          </Vidrio>
        </Golpe>
      ))}
    </div>
    <Golpe desde={160}>
      <Chico size={40}>
        👉 <b style={{ color: P.amarillo }}>Frená</b>, buscá sombra, tomá agua y refrescate.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 5. Golpe de calor: emergencia ──────────────────────────────────────────
const Emergencia: React.FC = () => {
  const frame = useCurrentFrame();
  const sirena = 0.5 + 0.5 * Math.sin(frame / 4);
  return (
    <Pagina gap={22}>
      <Golpe desde={0}>
        <Grande size={80}>
          <Marcador desde={10} color={P.rojo} texto="#fff">Golpe de calor</Marcador> = EMERGENCIA
        </Grande>
      </Golpe>
      <Golpe desde={20}>
        <div style={{ filter: `drop-shadow(0 0 ${30 * sirena}px ${P.rojo})` }}>
          <Emoji e="🚨" size={110} />
        </div>
      </Golpe>
      <Fila desde={40} emoji="🌡️" color={P.rojo} flecha="!">
        Más de 40° de temperatura
      </Fila>
      <Fila desde={90} emoji="😶‍🌫️" color={P.rojo} flecha="!">
        Confusión, habla rara o desmayo
      </Fila>
      <Fila desde={140} emoji="🔥" color={P.rojo} flecha="!">
        Piel muy caliente, a veces seca
      </Fila>
      <Golpe desde={200} giro={-3}>
        <Vidrio color={P.rojo} style={{ padding: "14px 34px", background: "rgba(255,77,94,0.2)" }}>
          <div style={{ fontFamily: SANS, fontSize: 54, fontWeight: 800, color: P.texto }}>📞 Llamá al 107 o al 911</div>
        </Vidrio>
      </Golpe>
    </Pagina>
  );
};

// ─── 6. Quiénes tienen más riesgo ──────────────────────────────────────────
const Riesgo: React.FC = () => (
  <Pagina gap={20}>
    <Golpe desde={0}>
      <Grande size={76}>
        ¿Quiénes tienen <Marcador desde={12} color={NARANJA}>más riesgo</Marcador>?
      </Grande>
    </Golpe>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, width: 960 }}>
      {[
        { e: "👶", t: "Bebés y niños chicos" },
        { e: "👵", t: "Mayores de 65" },
        { e: "❤️", t: "Enfermedades del corazón, riñón o diabetes" },
        { e: "💊", t: "Algunos medicamentos" },
        { e: "👷", t: "Trabajo o deporte al sol" },
        { e: "🍺", t: "Alcohol" },
      ].map((x, i) => (
        <Golpe key={x.t} desde={25 + i * 22}>
          <Vidrio color={NARANJA} style={{ padding: "12px 22px", display: "flex", alignItems: "center", gap: 12 }}>
            <Emoji e={x.e} size={52} />
            <span style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700, color: P.texto }}>{x.t}</span>
          </Vidrio>
        </Golpe>
      ))}
    </div>
    <Golpe desde={220} giro={-2}>
      <Vidrio color={P.rojo} style={{ width: 960, padding: "16px 24px" }}>
        <Chico size={38}>
          🚗 Nunca dejes a nadie en un auto cerrado, <b style={{ color: P.amarillo }}>ni a tu mascota</b>: se recalienta en minutos.
        </Chico>
      </Vidrio>
    </Golpe>
  </Pagina>
);

// ─── 7. Qué hacer ───────────────────────────────────────────────────────────
const QueHacer: React.FC = () => (
  <Pagina gap={18}>
    <Golpe desde={0}>
      <Grande size={74}>
        Mientras llega la <Marcador desde={12} color={P.verde}>ayuda</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={25} emoji="🌳" color={P.verde} numero={1} flecha="✓">
      Llevalo a la sombra o a un lugar fresco
    </Fila>
    <Fila desde={70} emoji="👕" color={P.verde} numero={2} flecha="✓">
      Aflojale la ropa
    </Fila>
    <Fila desde={115} emoji="🧊" color={P.cian} numero={3} flecha="✓">
      Mojalo y abanicalo; frío en cuello, axilas e ingle
    </Fila>
    <Fila desde={160} emoji="🥤" color={P.cian} numero={4} flecha="✓">
      Agua a sorbos, solo si está bien despierto
    </Fila>
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={24} centro>
    <Golpe desde={0}>
      <Grande size={76}>
        Este verano, <Marcador desde={12} color={P.cian}>cuidate del calor</Marcador> ☀️
      </Grande>
    </Golpe>
    <Golpe desde={30}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Chico size={36}>💧 Agua sin esperar a tener sed</Chico>
        <Chico size={36}>🕐 Evitá el sol en las horas de más calor</Chico>
        <Chico size={36}>👕 Ropa clara y liviana</Chico>
      </div>
    </Golpe>
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={70} emoji="🔖" texto="Guardalo" color={P.verde} />
      <Boton desde={85} emoji="📲" texto="Compartilo" color={NARANJA} />
    </div>
    <Golpe desde={105}>
      <Chico size={28} color={P.texto2}>
        Esto no reemplaza la consulta con tu médico.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "termostato", seg: 13, Escena: Termostato },
  { id: "falla", seg: 15, Escena: Falla },
  { id: "agotamiento", seg: 10, Escena: Agotamiento },
  { id: "emergencia", seg: 11, Escena: Emergencia },
  { id: "riesgo", seg: 13, Escena: Riesgo },
  { id: "queHacer", seg: 11, Escena: QueHacer },
  { id: "cierre", seg: 11, Escena: Cierre },
];

export const DURACION_CALOR = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const GolpeCalor: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,13,15,10,11,13,11,11 --bpm 108 --transponer 2 --estilo energico
    musica={staticFile("audio/calor-musica.mp3")}
  />
);
