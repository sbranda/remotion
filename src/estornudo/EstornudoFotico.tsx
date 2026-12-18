// Reel de 90 s: el estornudo fótico (síndrome ACHOO). Estilo neón, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave, useSacudida } from "../salud/pop";

const FPS = 30;
const SOL = "#ffb020";

// ─── Texto en inglés (debajo del español) ───────────────────────────────────
const En: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 32, color = "#9fe9ff" }) => (
  <div style={{ fontFamily: SANS, fontWeight: 500, fontStyle: "italic", fontSize: size, lineHeight: 1.2, color, textAlign: "center", textWrap: "balance", opacity: 0.92 }}>
    {children}
  </div>
);

/** Bloque español + inglés que entra junto */
const Bi: React.FC<{ desde: number; es: React.ReactNode; en: React.ReactNode; size?: number; color?: string; enSize?: number }> = ({ desde, es, en, size = 44, color = P.texto, enSize }) => (
  <Golpe desde={desde} style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
    <Chico size={size} color={color}>
      {es}
    </Chico>
    <En size={enSize ?? Math.max(30, Math.round(size * 0.72))}>{en}</En>
  </Golpe>
);

// ─── Dibujo: sol con rayos que giran ─────────────────────────────────────────
const Sol: React.FC<{ size?: number; brillo?: number }> = ({ size = 260, brillo = 1 }) => {
  const frame = useCurrentFrame();
  const giro = frame * 0.8;
  const pulso = 1 + 0.06 * Math.sin(frame / 6);
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260" style={{ overflow: "visible", filter: `drop-shadow(0 0 ${40 * brillo}px ${SOL})` }}>
      <g transform={`rotate(${giro}) scale(${pulso})`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-9} y={-125} width={18} height={42} rx={9} fill={P.amarillo} transform={`rotate(${i * 30})`} opacity={0.9} />
        ))}
      </g>
      <circle r={72} fill={P.amarillo} />
      <circle r={72} fill="url(#solGrad)" />
      <defs>
        <radialGradient id="solGrad">
          <stop offset="0%" stopColor="#fff6c8" />
          <stop offset="100%" stopColor={SOL} />
        </radialGradient>
      </defs>
    </svg>
  );
};

// ─── Dibujo: cara que entrecierra los ojos y estornuda ──────────────────────
const Cara: React.FC<{ desde: number; achis: number }> = ({ desde, achis }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const aprieta = interpolate(f, [achis - 40, achis - 6], [0, 1], clamp); // ojos que se cierran, cabeza que va atrás
  const golpe = interpolate(f, [achis - 4, achis, achis + 10], [0, 1, 0.2], clamp);
  const atras = -14 * aprieta * (1 - golpe) + 18 * golpe;
  const ojoH = f >= achis ? 2 : 22 * (1 - 0.85 * aprieta);
  const gotas = f >= achis ? interpolate(f, [achis, achis + 24], [0, 1], { ...clamp, easing: suave }) : 0;
  return (
    <svg width={420} height={420} viewBox="-210 -210 420 420" style={{ overflow: "visible" }}>
      <g transform={`rotate(${atras})`}>
        <circle r={150} fill="#ffcf9e" stroke="#e8a46c" strokeWidth={6} />
        {/* cejas */}
        <path d={`M-90 ${-60 - 10 * aprieta} Q-60 ${-78 + 10 * aprieta} -30 -62`} stroke="#5a3a22" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M30 -62 Q60 ${-78 + 10 * aprieta} 90 ${-60 - 10 * aprieta}`} stroke="#5a3a22" strokeWidth={10} fill="none" strokeLinecap="round" />
        {/* ojos */}
        <ellipse cx={-60} cy={-20} rx={22} ry={ojoH} fill="#2a1a10" />
        <ellipse cx={60} cy={-20} rx={22} ry={ojoH} fill="#2a1a10" />
        {/* nariz */}
        <path d="M0 -5 Q22 45 0 55" stroke="#c97d4a" strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* boca */}
        {f >= achis ? (
          <ellipse cx={0} cy={95} rx={50} ry={34 * (1 - gotas * 0.5)} fill="#7a2230" />
        ) : (
          <ellipse cx={0} cy={95} rx={14 + 16 * aprieta} ry={10 + 22 * aprieta} fill="#7a2230" />
        )}
        {/* mejillas */}
        <circle cx={-100} cy={45} r={22} fill="#ff8a8a" opacity={0.45} />
        <circle cx={100} cy={45} r={22} fill="#ff8a8a" opacity={0.45} />
      </g>
      {/* gotitas del estornudo */}
      {gotas > 0 &&
        Array.from({ length: 14 }).map((_, i) => {
          const ang = ((i * 25.7) % 140) - 70 + 90; // hacia abajo y adelante
          const r = 120 + gotas * (140 + (i % 4) * 40);
          const x = Math.cos((ang * Math.PI) / 180) * r * 0.9;
          const y = 95 + Math.sin((ang * Math.PI) / 180) * r * 0.5;
          return <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill={P.cian} opacity={1 - gotas * 0.8} />;
        })}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const ACHIS = 115;
  const sac = useSacudida(ACHIS, 22, 16);
  const luz = interpolate(frame, [20, 60], [0.2, 1], clamp);
  return (
    <Pagina gap={14}>
      <Golpe desde={0}>
        <Grande size={68}>
          Salís de un lugar oscuro… <Marcador desde={14} color={P.amarillo}>mirás el sol</Marcador>
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={34}>You step out of the dark… and look at the sun</En>
      </Golpe>
      <div style={{ position: "relative", width: 900, height: 560, transform: `translateX(${sac}px)` }}>
        <div style={{ position: "absolute", right: 10, top: 0, opacity: luz }}>
          <Sol size={240} brillo={luz} />
        </div>
        <div style={{ position: "absolute", left: 60, top: 110 }}>
          <Cara desde={0} achis={ACHIS} />
        </div>
      </div>
      {frame >= ACHIS && (
        <Golpe desde={ACHIS} giro={-8} style={{ marginTop: -80 }}>
          <Grande size={150} color={P.amarillo} style={{ textShadow: `0 0 40px ${SOL}` }}>
            ¡ACHÍS!
          </Grande>
        </Golpe>
      )}
      {frame >= 150 && (
        <Golpe desde={150}>
          <Chico size={40}>¿A vos también te pasa? 🤧</Chico>
        </Golpe>
      )}
    </Pagina>
  );
};

// ─── 2. No es invento: 1 de cada 4 ──────────────────────────────────────────
const QueEs: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={26}>
      <Golpe desde={0}>
        <Grande size={74}>
          No es invento: es un <Marcador desde={10} color={P.amarillo}>reflejo</Marcador>
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={36}>It's real: the photic sneeze reflex</En>
      </Golpe>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 150px)", gap: 14 }}>
        {Array.from({ length: 20 }).map((_, i) => {
          const elegido = [1, 7, 13, 16, 19].includes(i);
          const prende = elegido && frame >= 90 + i * 4;
          return (
            <Golpe key={i} desde={30 + i * 2}>
              <div
                style={{
                  width: 150,
                  height: 110,
                  borderRadius: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: prende ? `${P.amarillo}33` : P.vidrio,
                  border: `3px solid ${prende ? P.amarillo : P.borde}`,
                  boxShadow: prende ? `0 0 26px ${P.amarillo}88` : "none",
                }}
              >
                <Emoji e={prende ? "🤧" : "🙂"} size={70} />
              </div>
            </Golpe>
          );
        })}
      </div>
      <Bi
        desde={150}
        size={46}
        es={
          <>
            Le pasa a alrededor de <b style={{ color: P.amarillo }}>1 de cada 4 personas</b>
          </>
        }
        en="It happens to roughly 1 in 4 people"
      />
      <Golpe desde={200}>
        <Chico size={30} color={P.texto2}>
          (los estudios estiman entre 18 y 35 %)
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 3. El nombre: ACHOO ────────────────────────────────────────────────────
const Nombre: React.FC = () => {
  const letras = [
    { l: "A", es: "Autosómico", en: "Autosomal", c: P.cian },
    { l: "C", es: "Compulsivo", en: "Compelling", c: P.verde },
    { l: "H", es: "Helio (sol)", en: "Helio-", c: P.amarillo },
    { l: "O", es: "Oftálmico (ojo)", en: "Ophthalmic", c: P.violeta },
    { l: "O", es: "Estallido", en: "Outburst", c: P.rojo },
  ];
  return (
    <Pagina gap={16}>
      <Golpe desde={0}>
        <Grande size={70}>
          Su nombre en inglés es un <Marcador desde={10} color={P.cian}>chiste</Marcador> 😂
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={34}>Its English name is a pun</En>
      </Golpe>
      {letras.map((x, i) => (
        <Golpe key={i} desde={30 + i * 22}>
          <Vidrio color={x.c} style={{ width: 900, padding: "8px 26px", display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: x.c, textShadow: `0 0 20px ${x.c}`, width: 70, textAlign: "center" }}>{x.l}</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: P.texto }}>{x.en}</div>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: P.texto2 }}>{x.es}</div>
            </div>
          </Vidrio>
        </Golpe>
      ))}
      <Golpe desde={160}>
        <Chico size={40}>
          Síndrome <b style={{ color: P.amarillo }}>ACHOO</b>… que en inglés suena como “¡achís!”
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 4. Es hereditario: árbol familiar ──────────────────────────────────────
const Persona: React.FC<{ x: number; y: number; desde: number; sol: boolean; e: string }> = ({ x, y, desde, sol, e }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 10], [0, 1], { ...clamp, easing: suave });
  const s = interpolate(frame, [desde + 20, desde + 30], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x - 70, top: y - 70, width: 140, height: 140, transform: `scale(${p})` }}>
      <div
        style={{
          width: 140,
          height: 140,
          borderRadius: 70,
          background: sol ? `${P.amarillo}30` : P.vidrio,
          border: `4px solid ${sol && s > 0.5 ? P.amarillo : P.borde}`,
          boxShadow: sol && s > 0.5 ? `0 0 30px ${P.amarillo}aa` : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Emoji e={e} size={80} />
      </div>
      {sol && (
        <div style={{ position: "absolute", right: -18, top: -18, transform: `scale(${s})` }}>
          <Emoji e="☀️" size={56} />
        </div>
      )}
    </div>
  );
};

const Hereditario: React.FC = () => {
  const frame = useCurrentFrame();
  const linea = (desde: number) => interpolate(frame, [desde, desde + 15], [0, 1], clamp);
  const W = 940;
  const hijos = [
    { x: 150, sol: true, e: "👧" },
    { x: 365, sol: false, e: "👦" },
    { x: 580, sol: true, e: "👦" },
    { x: 795, sol: false, e: "👧" },
  ];
  return (
    <Pagina gap={18}>
      <Golpe desde={0}>
        <Grande size={74}>
          Y se <Marcador desde={10} color={P.amarillo}>hereda</Marcador> 🧬
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={34}>And it runs in families</En>
      </Golpe>
      <div style={{ position: "relative", width: W, height: 470 }}>
        <svg width={W} height={470} style={{ position: "absolute", inset: 0 }}>
          {/* pareja */}
          <line x1={300} y1={80} x2={640} y2={80} stroke={P.borde} strokeWidth={6} strokeDasharray={340} strokeDashoffset={340 * (1 - linea(40))} />
          <line x1={470} y1={80} x2={470} y2={230} stroke={P.borde} strokeWidth={6} strokeDasharray={150} strokeDashoffset={150 * (1 - linea(60))} />
          <line x1={150} y1={230} x2={795} y2={230} stroke={P.borde} strokeWidth={6} strokeDasharray={645} strokeDashoffset={645 * (1 - linea(75))} />
          {hijos.map((h, i) => (
            <line key={i} x1={h.x} y1={230} x2={h.x} y2={300} stroke={P.borde} strokeWidth={6} strokeDasharray={70} strokeDashoffset={70 * (1 - linea(90))} />
          ))}
        </svg>
        <Persona x={230} y={80} desde={10} sol e="👩" />
        <Persona x={710} y={80} desde={20} sol={false} e="👨" />
        {hijos.map((h, i) => (
          <Persona key={i} x={h.x} y={370} desde={100 + i * 12} sol={h.sol} e={h.e} />
        ))}
      </div>
      <Bi
        desde={180}
        size={44}
        es={
          <>
            Alcanza con que lo tenga <b style={{ color: P.amarillo }}>mamá o papá</b>: cada hijo tiene más o menos <b style={{ color: P.amarillo }}>50 %</b> de chances.
          </>
        }
        en="One parent is enough: each child has about a 50% chance."
      />
      <Golpe desde={290}>
        <Chico size={30} color={P.texto2}>
          Herencia “dominante”. En 2010 se halló una zona del ADN asociada, pero no hay un solo gen culpable.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 5. Por qué pasa: los cables cruzados ───────────────────────────────────
const Cables: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const dibujo = (d: number) => interpolate(f, [d, d + 25], [0, 1], { ...clamp, easing: suave });
  // ciclo de la señal: 0–40 por el óptico, 40–50 chispa, 50–85 por el trigémino, 85–110 cosquilla
  const CICLO = 120;
  const t = f < 70 ? -1 : (f - 70) % CICLO;
  const pOptico = t < 0 ? 0 : interpolate(t, [0, 40], [0, 1], clamp);
  const chispa = t < 0 ? 0 : interpolate(t, [38, 44, 54], [0, 1, 0], clamp);
  const pTrig = t < 0 ? 0 : interpolate(t, [48, 85], [0, 1], clamp);
  const cosq = t < 0 ? 0 : interpolate(t, [85, 92, 112], [0, 1, 0], clamp);
  // recorridos
  const optico = "M190 210 C 300 210, 380 170, 520 170"; // ojo → cerebro
  const trig = "M520 190 C 420 260, 330 330, 230 380"; // cerebro → nariz
  const punto = (pth: "o" | "t", p: number) => {
    // aproximación de la curva de Bézier cúbica
    const [a, b, c, d] =
      pth === "o"
        ? [
            [190, 210],
            [300, 210],
            [380, 170],
            [520, 170],
          ]
        : [
            [520, 190],
            [420, 260],
            [330, 330],
            [230, 380],
          ];
    const u = 1 - p;
    return [
      u * u * u * a[0] + 3 * u * u * p * b[0] + 3 * u * p * p * c[0] + p * p * p * d[0],
      u * u * u * a[1] + 3 * u * u * p * b[1] + 3 * u * p * p * c[1] + p * p * p * d[1],
    ];
  };
  const [ox, oy] = punto("o", pOptico);
  const [tx, ty] = punto("t", pTrig);
  const sac = Math.sin(f * 2.2) * 6 * cosq;
  return (
    <svg width={900} height={480} viewBox="-50 0 960 500" style={{ overflow: "visible" }}>
      {/* perfil de cabeza */}
      <path
        d="M120 470 L120 380 Q60 380 70 330 L40 300 Q60 280 80 270 Q60 210 90 160 Q150 40 320 30 Q520 30 600 150 Q640 250 600 350 L600 470"
        fill="rgba(255,255,255,0.05)"
        stroke={P.borde}
        strokeWidth={5}
        strokeDasharray={1800}
        strokeDashoffset={1800 * (1 - dibujo(0))}
      />
      {/* cerebro */}
      <ellipse cx={420} cy={150} rx={150} ry={90} fill={`${P.violeta}22`} stroke={P.violeta} strokeWidth={4} opacity={dibujo(10)} />
      {/* ojo */}
      <g opacity={dibujo(15)}>
        <ellipse cx={170} cy={210} rx={36} ry={24} fill="#fff" />
        <circle cx={160} cy={210} r={13} fill="#2a6dff" />
        <circle cx={157} cy={210} r={6} fill="#000" />
      </g>
      {/* nariz con cosquilla */}
      <g transform={`translate(${sac} 0)`} opacity={dibujo(20)}>
        <circle cx={80} cy={300} r={18} fill={cosq > 0.1 ? P.rojo : "transparent"} opacity={cosq * 0.8} />
      </g>
      {/* rayos de luz que entran al ojo */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={-30} y1={150 + i * 50} x2={130} y2={195 + i * 15} stroke={P.amarillo} strokeWidth={6} strokeLinecap="round" opacity={dibujo(25) * (0.5 + 0.5 * Math.sin(frame / 5 + i))} />
      ))}
      {/* nervio óptico */}
      <path d={optico} stroke={P.amarillo} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={360} strokeDashoffset={360 * (1 - dibujo(30))} />
      {/* nervio trigémino */}
      <path d={`${trig} L 90 300`} stroke={P.cian} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - dibujo(45))} />
      {/* señales */}
      {t >= 0 && t < 42 && <circle cx={ox} cy={oy} r={16} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${P.amarillo})` }} />}
      {t >= 48 && t < 86 && <circle cx={tx} cy={ty} r={16} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${P.cian})` }} />}
      {/* chispa en el cruce */}
      <circle cx={520} cy={180} r={20 + 40 * chispa} fill={P.rojo} opacity={chispa * 0.7} />
      {/* etiquetas */}
      <g opacity={dibujo(50)} fontFamily={SANS} fontWeight={800}>
        <text x={640} y={175} fontSize={34} fill={P.amarillo}>
          nervio óptico
        </text>
        <text x={640} y={212} fontSize={26} fill={P.amarillo} fontStyle="italic" fontWeight={500}>
          optic nerve
        </text>
        <text x={640} y={300} fontSize={34} fill={P.cian}>
          nervio trigémino
        </text>
        <text x={640} y={337} fontSize={26} fill={P.cian} fontStyle="italic" fontWeight={500}>
          trigeminal nerve
        </text>
      </g>
    </svg>
  );
};

const PorQue: React.FC = () => (
  <Pagina gap={20}>
    <Golpe desde={0}>
      <Grande size={72}>
        ¿Por qué? <Marcador desde={10} color={P.rojo} texto="#fff">Cables cruzados</Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={8}>
      <En size={34}>Why? Crossed wires</En>
    </Golpe>
    <Cables desde={15} />
    <Bi
      desde={200}
      size={42}
      es={
        <>
          La luz fuerte activa el <b style={{ color: P.amarillo }}>nervio óptico</b>. Muy cerca pasa el <b style={{ color: P.cian }}>trigémino</b>, que siente la nariz. La señal “se contagia”… y el cerebro cree que algo te pica adentro.
        </>
      }
      en="Bright light fires the optic nerve. Right next to it runs the nerve that senses your nose. The signal spills over… and your brain thinks your nose itches."
    />
    <Golpe desde={330}>
      <Chico size={30} color={P.texto2}>
        Es la hipótesis más aceptada: todavía no se sabe con certeza.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 6. Historia: Aristóteles y Bacon ───────────────────────────────────────
const Historia: React.FC = () => {
  const frame = useCurrentFrame();
  const ojosCerrados = frame >= 170;
  return (
    <Pagina gap={22}>
      <Golpe desde={0}>
        <Grande size={72}>
          Hace <Marcador desde={10} color={P.violeta} texto="#fff">2.300 años</Marcador> ya lo notaban
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={34}>People noticed it 2,300 years ago</En>
      </Golpe>
      <Golpe desde={35}>
        <Vidrio color={P.violeta} style={{ width: 920, padding: "18px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <Emoji e="🏛️" size={90} />
          <div style={{ flex: 1 }}>
            <Chico size={40}>
              <b style={{ color: P.violeta }}>Aristóteles</b> creía que era el <b>calor</b> del sol en la nariz.
            </Chico>
            <En size={30}>Aristotle blamed the sun's heat on the nose.</En>
          </div>
        </Vidrio>
      </Golpe>
      <Golpe desde={110}>
        <Vidrio color={P.verde} style={{ width: 920, padding: "18px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <Emoji e={ojosCerrados ? "😑" : "🧐"} size={90} />
          <div style={{ flex: 1 }}>
            <Chico size={40}>
              En el 1600, <b style={{ color: P.verde }}>Francis Bacon</b> miró el sol con los ojos cerrados… y <b>no estornudó</b>.
            </Chico>
            <En size={30}>Francis Bacon faced the sun with eyes shut… no sneeze.</En>
          </div>
        </Vidrio>
      </Golpe>
      <Golpe desde={210}>
        <Grande size={60}>
          Conclusión: <Marcador desde={220} color={P.amarillo}>es la luz en los ojos</Marcador> 👀
        </Grande>
      </Golpe>
    </Pagina>
  );
};

// ─── 7. Ojo con… ────────────────────────────────────────────────────────────
const Cuidado: React.FC = () => (
  <Pagina gap={16}>
    <Golpe desde={0}>
      <Grande size={72}>
        Es inofensivo, pero <Marcador desde={10} color={P.rojo} texto="#fff">ojo</Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={8}>
      <En size={34}>Harmless, but careful</En>
    </Golpe>
    <Fila desde={30} emoji="🤧" color={P.amarillo} flecha="×3">
      Suelen ser 1 a 3 estornudos seguidos
      <En size={28}>Usually 1 to 3 sneezes in a row</En>
    </Fila>
    <Fila desde={80} emoji="🚗" color={P.rojo} flecha="!">
      Manejando al salir de un túnel o con el sol de frente
      <En size={28}>Driving out of a tunnel or into the sun</En>
    </Fila>
    <Fila desde={130} emoji="✈️" color={P.rojo} flecha="!">
      Pilotos: se estudia como riesgo en vuelo
      <En size={28}>Pilots: studied as an in-flight risk</En>
    </Fila>
    <Fila desde={180} emoji="🕶️" color={P.verde} flecha="✓">
      Lo que ayuda: anteojos de sol o gorra con visera
      <En size={28}>What helps: sunglasses or a cap</En>
    </Fila>
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const opciones = [
    { e: "🤧", t: "Yo sí", c: P.amarillo },
    { e: "👨‍👩‍👧", t: "Toda mi familia", c: P.cian },
    { e: "🙅", t: "Nunca", c: P.violeta },
  ];
  return (
    <Pagina gap={24} centro>
      <Golpe desde={0}>
        <Grande size={74}>
          ¿Vos <Marcador desde={10} color={P.amarillo}>estornudás con el sol</Marcador>?
        </Grande>
      </Golpe>
      <Golpe desde={8}>
        <En size={34}>Does the sun make you sneeze?</En>
      </Golpe>
      <div style={{ display: "flex", gap: 18 }}>
        {opciones.map((o, i) => (
          <Golpe key={o.t} desde={40 + i * 15} giro={i % 2 ? 6 : -6}>
            <Vidrio color={o.c} style={{ width: 290, padding: "16px 10px", textAlign: "center", transform: `scale(${1 + 0.05 * Math.max(0, Math.sin((frame - i * 10) / 6))})` }}>
              <Emoji e={o.e} size={80} />
              <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 800, color: o.c, textShadow: `0 0 14px ${o.c}` }}>{o.t}</div>
            </Vidrio>
          </Golpe>
        ))}
      </div>
      <Golpe desde={100} giro={-3}>
        <Grande size={56}>
          <Marcador desde={108} color={P.amarillo}>Contame en los comentarios 👇</Marcador>
        </Grande>
      </Golpe>
      <Bi desde={150} size={42} es="Y mandáselo a ese que estornuda cada vez que sale al sol ☀️" en="Send it to that friend who sneezes every time they step outside" />
      <div style={{ display: "flex", gap: 24 }}>
        <Boton desde={240} emoji="🔖" texto="Guardalo" color={P.verde} />
        <Boton desde={255} emoji="📲" texto="Compartilo" color={P.cian} />
      </div>
      <Golpe desde={280}>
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
  { id: "nombre", seg: 9, Escena: Nombre },
  { id: "hereditario", seg: 13, Escena: Hereditario },
  { id: "porQue", seg: 16, Escena: PorQue },
  { id: "historia", seg: 10, Escena: Historia },
  { id: "cuidado", seg: 11, Escena: Cuidado },
  { id: "cierre", seg: 14, Escena: Cierre },
];

export const DURACION_ESTORNUDO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const EstornudoFotico: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    colorCategoria={P.amarillo}
    // Música original: scripts/musica_reel.py --paginas 7,10,9,13,16,10,11,14 --bpm 104 --transponer 2 --estilo energico
    musica={staticFile("audio/estornudo-musica.mp3")}
  />
);
