// Reel de 90 s: por qué olvidamos los sueños al despertar. Estilo noche, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, Emoji, Entra, Pagina, ReelNoche, Resalta, SANS, Tarjeta, Texto, Titulo, clamp, suave } from "../salud/noche";

const FPS = 30;

/** Traducción al inglés, debajo del texto en español */
const EN: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 34, color = C.azul }) => (
  <div style={{ fontFamily: SANS, fontWeight: 500, fontStyle: "italic", fontSize: size, lineHeight: 1.3, color, textAlign: "center", textWrap: "balance", opacity: 0.95 }}>
    🇬🇧 {children}
  </div>
);

/** Bloque español + inglés */
const Bi: React.FC<{ es: React.ReactNode; en: React.ReactNode; desde: number; size?: number; enSize?: number; titulo?: boolean; color?: string }> = ({
  es,
  en,
  desde,
  size = 46,
  enSize,
  titulo = false,
  color = C.texto,
}) => (
  <Entra desde={desde}>
    <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
      {titulo ? (
        <Titulo size={size} color={color}>
          {es}
        </Titulo>
      ) : (
        <Texto size={size} color={color} peso={700}>
          {es}
        </Texto>
      )}
      <EN size={enSize ?? Math.max(32, Math.round(size * 0.66))}>{en}</EN>
    </div>
  </Entra>
);

// ─── Animación 1: el sueño que se desarma en partículas ────────────────────
const PARTICULAS = Array.from({ length: 70 }).map((_, i) => ({
  x: 160 + ((i * 97) % 520),
  y: 90 + ((i * 53) % 260),
  vx: (((i * 37) % 21) - 10) * 1.6,
  vy: -3 - ((i * 17) % 9),
  r: 6 + ((i * 11) % 9),
  c: ["#b69cff", "#8fb8ff", "#ffd98a", "#7ee0c3", "#ff9e8f"][i % 5],
}));

const SuenoQueSeVa: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - desde);
  const p = interpolate(t, [0, 60], [0, 1], { ...clamp, easing: suave });
  const ballena = Math.sin(frame / 12) * 14;
  return (
    <svg width={840} height={470} viewBox="0 0 840 470" style={{ overflow: "visible" }}>
      <g opacity={1 - p} transform={`translate(${p * 20} ${-p * 30})`}>
        {/* nube del sueño */}
        {[
          [260, 220, 130],
          [420, 170, 150],
          [580, 220, 130],
          [340, 290, 110],
          [500, 290, 110],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.13)" stroke="#b69cff" strokeWidth={4} />
        ))}
        {/* burbujitas de "pensamiento" */}
        <circle cx={150} cy={420} r={18} fill="rgba(255,255,255,0.2)" />
        <circle cx={200} cy={380} r={26} fill="rgba(255,255,255,0.2)" />
        {/* contenido del sueño */}
        <text x={420} y={220 + ballena} fontSize={120} textAnchor="middle">
          🐋
        </text>
        <text x={300} y={170} fontSize={70} textAnchor="middle">
          🏰
        </text>
        <text x={560} y={300 - ballena} fontSize={70} textAnchor="middle">
          🌈
        </text>
      </g>
      <text x={420} y={280} fontSize={150} textAnchor="middle" opacity={interpolate(t, [70, 100], [0, 1], clamp)}>
        ❓
      </text>
      {/* se desarma */}
      {t > 0 &&
        PARTICULAS.map((q, i) => {
          const s = interpolate(t, [0, 90], [0, 1], clamp);
          return (
            <circle
              key={i}
              cx={q.x + 80 + q.vx * t * 0.9}
              cy={q.y + 60 + q.vy * t * 0.9}
              r={q.r * (1 - s * 0.7)}
              fill={q.c}
              opacity={(1 - s) * 0.9}
            />
          );
        })}
    </svg>
  );
};

// ─── Animación 2: cerebro con el hipocampo "grabador" que se despierta último ─
const Cerebro: React.FC<{ despiertaCorteza: number; despiertaHipo: number }> = ({ despiertaCorteza, despiertaHipo }) => {
  const frame = useCurrentFrame();
  const pc = interpolate(frame, [despiertaCorteza, despiertaCorteza + 20], [0, 1], clamp);
  const ph = interpolate(frame, [despiertaHipo, despiertaHipo + 15], [0, 1], clamp);
  const parpadeo = ph > 0.5 && Math.floor(frame / 12) % 2 === 0;
  return (
    <svg width={760} height={470} viewBox="0 0 760 470" style={{ overflow: "visible" }}>
      {/* corteza */}
      <path
        d="M120 260 C90 150 200 60 330 70 C410 20 540 40 600 110 C690 130 710 240 650 300 C660 370 560 410 480 380 C420 420 300 420 250 380 C170 390 110 330 120 260 Z"
        fill={interpolate(pc, [0, 1], [0, 1]) > 0.5 ? "#ffb3c6" : "#6d6a9c"}
        stroke={pc > 0.5 ? C.amarillo : C.texto2}
        strokeWidth={8}
        style={{ filter: pc > 0.5 ? `drop-shadow(0 0 24px ${C.amarillo})` : "none" }}
      />
      {/* surcos */}
      {["M220 150 q40 40 0 90", "M330 110 q50 50 10 110", "M460 100 q-30 60 20 120", "M560 160 q40 40 0 90", "M300 300 q60 -20 120 10"].map((d) => (
        <path key={d} d={d} stroke="#00000033" strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
      {/* hipocampo (caballito de mar) */}
      <g transform="translate(400 300)">
        <path
          d="M0 -40 C40 -50 60 -10 40 20 C25 45 -10 40 -5 15 C0 0 20 5 15 15"
          stroke={ph > 0.5 ? C.verde : "#3c3a66"}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
          style={{ filter: ph > 0.5 ? `drop-shadow(0 0 18px ${C.verde})` : "none" }}
        />
      </g>
      {/* etiqueta del hipocampo */}
      <g transform="translate(520 450)">
        <rect x={-170} y={-40} width={340} height={64} rx={32} fill={ph > 0.5 ? C.verde : "#2e2b5a"} stroke={C.texto2} strokeWidth={3} />
        <circle cx={-130} cy={-8} r={14} fill={parpadeo ? "#ff4d4d" : "#555"} />
        <text x={10} y={4} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill={ph > 0.5 ? C.oscuro : C.texto2}>
          {ph > 0.5 ? "REC… ¡tarde!" : "zzz… (off)"}
        </text>
      </g>
      {/* "zzz" flotando mientras duerme */}
      {ph < 0.5 &&
        [0, 1, 2].map((i) => {
          const y = 260 - ((frame + i * 20) % 60) * 1.5;
          return (
            <text key={i} x={460 + i * 22} y={y} fontFamily={SANS} fontWeight={800} fontSize={30 + i * 6} fill={C.texto2} opacity={0.8}>
              z
            </text>
          );
        })}
      {pc > 0.5 && (
        <text x={20} y={455} fontFamily={SANS} fontWeight={800} fontSize={32} fill={C.amarillo}>
          ☀️ corteza ON
        </text>
      )}
    </svg>
  );
};

// ─── Animación 3: niveles químicos despierto vs REM ────────────────────────
const Barra: React.FC<{ nombre: string; en: string; valor: number; color: string; desde: number }> = ({ nombre, en, valor, color, desde }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 30], [0, valor], { ...clamp, easing: suave });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: 860 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 36, fontWeight: 800, color: C.texto }}>
        <span>{nombre}</span>
        <span style={{ fontStyle: "italic", fontWeight: 500, fontSize: 30, color: C.azul }}>{en}</span>
      </div>
      <div style={{ height: 50, borderRadius: 25, background: "rgba(255,255,255,0.1)", border: `2px solid ${C.texto2}55` }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 25, background: color, boxShadow: `0 0 20px ${color}` }} />
      </div>
    </div>
  );
};

// ─── Animación 4: reloj de los 2 minutos ───────────────────────────────────
const DosMinutos: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 120], [0, 1], clamp);
  return (
    <div style={{ width: 880, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ position: "relative", height: 90, borderRadius: 45, background: "rgba(255,255,255,0.1)", border: `3px solid ${C.texto2}` }}>
        <div
          style={{
            width: `${p * 100}%`,
            height: "100%",
            borderRadius: 45,
            background: `linear-gradient(90deg, ${C.coral}, ${C.amarillo} 50%, ${C.verde})`,
          }}
        />
        <div style={{ position: "absolute", left: "50%", top: -14, bottom: -14, width: 4, background: C.texto }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.texto }}>
        <span>0</span>
        <span style={{ opacity: p > 0.45 ? 1 : 0.3 }}>1 min 💨</span>
        <span style={{ opacity: p > 0.95 ? 1 : 0.3, color: C.verde }}>2 min 💾</span>
      </div>
    </div>
  );
};

// ─── Animación 5: goma que borra el sueño ──────────────────────────────────
const Goma: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 90], [0, 1], { ...clamp, easing: suave });
  const x = 40 + p * 720 + Math.sin(frame / 3) * 10;
  return (
    <div style={{ position: "relative", width: 860, height: 220 }}>
      <Tarjeta color={C.violeta} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: C.texto, whiteSpace: "nowrap" }}>🐋 volaba sobre el mar 🌊</div>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: "#1a1d4a" }} />
      </Tarjeta>
      <div style={{ position: "absolute", left: x - 60, top: 40, width: 120, height: 140, transform: "rotate(-18deg)" }}>
        <div style={{ height: 70, background: "#ff8fb1", borderRadius: "14px 14px 0 0" }} />
        <div style={{ height: 70, background: "#7aa8ff", borderRadius: "0 0 14px 14px" }} />
      </div>
    </div>
  );
};

// ─── 1. Gancho ─────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={20} centro>
    <Bi desde={0} titulo size={74} es="Soñaste algo increíble…" en="You had an amazing dream…" enSize={40} />
    <SuenoQueSeVa desde={95} />
    <Bi desde={95} titulo size={84} color={C.coral} es="abrís los ojos… y ¡puf! 💨" en="you open your eyes… and poof, it's gone" enSize={40} />
  </Pagina>
);

// ─── 2. El dato ────────────────────────────────────────────────────────────
const Dato: React.FC = () => (
  <Pagina gap={34} centro>
    <Entra desde={0}>
      <Emoji e="🌙" size={130} />
    </Entra>
    <Bi
      desde={10}
      titulo
      size={70}
      es={
        <>
          Todos soñamos <Resalta color={C.amarillo}>varias veces</Resalta> por noche
        </>
      }
      en="We all dream several times every night"
    />
    <Bi
      desde={80}
      size={50}
      es={
        <>
          …pero olvidamos <Resalta color={C.coral}>la mayoría</Resalta> en pocos minutos.
        </>
      }
      en="…but we forget most of them within minutes."
    />
    <Bi desde={160} size={40} color={C.texto2} es="¿Por qué? Hay 4 razones 👇" en="Why? There are 4 reasons 👇" />
  </Pagina>
);

// ─── 3. Razón 1: el hipocampo ──────────────────────────────────────────────
const Hipocampo: React.FC = () => (
  <Pagina gap={30} centro>
    <Bi
      desde={0}
      titulo
      size={68}
      es={
        <>
          1. El <Resalta color={C.verde}>"grabador"</Resalta> se despierta último
        </>
      }
      en="1. Your brain's 'recorder' wakes up last"
    />
    <Cerebro despiertaCorteza={50} despiertaHipo={190} />
    <Bi
      desde={90}
      size={40}
      es="El hipocampo guarda los recuerdos nuevos. Al despertar, tarda más en arrancar."
      en="The hippocampus stores new memories. It's slow to switch back on."
    />
  </Pagina>
);

// ─── 4. Razón 2: la química ────────────────────────────────────────────────
const Quimica: React.FC = () => (
  <Pagina gap={34} centro>
    <Bi
      desde={0}
      titulo
      size={62}
      es={
        <>
          2. Falta la <Resalta color={C.amarillo}>"tinta"</Resalta> de la memoria
        </>
      }
      en="2. The memory 'ink' is missing"
    />
    <Entra desde={30}>
      <Texto size={38} color={C.texto2}>
        Mientras soñás (sueño REM) · <i style={{ color: C.azul }}>While you dream (REM)</i>
      </Texto>
    </Entra>
    <Barra nombre="Acetilcolina" en="acetylcholine" valor={0.9} color={C.verde} desde={45} />
    <Barra nombre="Noradrenalina" en="noradrenaline" valor={0.08} color={C.coral} desde={75} />
    <Bi
      desde={130}
      size={42}
      es={
        <>
          Sin noradrenalina, el cerebro <Resalta color={C.coral}>casi no fija</Resalta> lo que vive.
        </>
      }
      en="Without noradrenaline, the brain barely saves what happens."
    />
  </Pagina>
);

// ─── 5. Razón 3: los 2 minutos ─────────────────────────────────────────────
const Minutos: React.FC = () => (
  <Pagina gap={40} centro>
    <Bi
      desde={0}
      titulo
      size={62}
      es={
        <>
          3. Necesitás <Resalta color={C.verde}>~2 minutos</Resalta> despierto para guardarlo
        </>
      }
      en="3. You need about 2 minutes awake to save it"
    />
    <DosMinutos desde={40} />
    <Bi
      desde={150}
      size={40}
      es="Quienes recuerdan más sueños se despiertan más veces y por más tiempo durante la noche."
      en="People who recall more dreams wake up more often, and for longer, at night."
    />
  </Pagina>
);

// ─── 6. Razón 4: el borrado activo ─────────────────────────────────────────
const Borrado: React.FC = () => (
  <Pagina gap={40} centro>
    <Bi
      desde={0}
      titulo
      size={62}
      es={
        <>
          4. Tu cerebro <Resalta color={C.coral}>borra a propósito</Resalta>
        </>
      }
      en="4. Your brain deletes on purpose"
    />
    <Goma desde={40} />
    <Bi
      desde={120}
      size={38}
      es="En ratones, unas neuronas activas en el sueño REM ayudan a olvidar (estudio de 2019)."
      en="In mice, neurons active during REM sleep help forget (2019 study)."
    />
    <Entra desde={190}>
      <Texto size={32} color={C.texto2} peso={500}>
        Se cree que es limpieza: no guardar todo. · <i style={{ color: C.azul }}>Likely a clean-up.</i>
      </Texto>
    </Entra>
  </Pagina>
);

// ─── 7. Los que sí se recuerdan ────────────────────────────────────────────
const Recordados: React.FC = () => (
  <Pagina gap={26} centro>
    <Bi desde={0} titulo size={64} es="¿Y los que sí recordás?" en="And the ones you do remember?" />
    {[
      { e: "😱", es: "Los más emotivos o intensos", en: "The most emotional ones", c: C.coral },
      { e: "📖", es: "Los que tienen una historia", en: "The ones with a story", c: C.amarillo },
      { e: "⏰", es: "Los que cortó el despertador", en: "The ones the alarm cut off", c: C.verde },
    ].map((it, i) => (
      <Entra key={it.es} desde={40 + i * 40} dx={-40}>
        <Tarjeta color={it.c} style={{ width: 920, padding: "18px 28px", display: "flex", alignItems: "center", gap: 24 }}>
          <Emoji e={it.e} size={70} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 42, fontWeight: 800, color: C.texto }}>{it.es}</div>
            <div style={{ fontFamily: SANS, fontSize: 32, fontStyle: "italic", fontWeight: 500, color: C.azul }}>{it.en}</div>
          </div>
        </Tarjeta>
      </Entra>
    ))}
  </Pagina>
);

// ─── 8. No es que no sueñes ────────────────────────────────────────────────
const SiSonas: React.FC = () => (
  <Pagina gap={34} centro>
    <Entra desde={0}>
      <Emoji e="🧪" size={120} />
    </Entra>
    <Bi
      desde={10}
      titulo
      size={70}
      es={
        <>
          "Yo no sueño"… <Resalta color={C.violeta}>sí soñás</Resalta> 😉
        </>
      }
      en="'I don't dream'… yes, you do"
    />
    <Bi
      desde={80}
      size={44}
      es="En laboratorio, si despiertan a alguien en pleno sueño REM, casi siempre cuenta lo que estaba soñando."
      en="Woken up in REM sleep in a lab, people almost always report a dream."
    />
  </Pagina>
);

// ─── 9. Trucos ─────────────────────────────────────────────────────────────
const Trucos: React.FC = () => (
  <Pagina gap={24} centro>
    <Bi desde={0} titulo size={64} es="Cómo recordar más tus sueños" en="How to remember your dreams" />
    {[
      { e: "🛌", es: "Al despertar, no te muevas", en: "Don't move when you wake up" },
      { e: "😌", es: "Ojos cerrados: repasalo", en: "Eyes closed: replay it" },
      { e: "📝", es: "Anotalo enseguida (cuaderno en la mesita)", en: "Write it down right away" },
      { e: "💭", es: "Antes de dormir: \"voy a recordar\"", en: "Before bed: 'I will remember'" },
      { e: "📵", es: "No agarres el celular primero", en: "Don't grab your phone first" },
    ].map((it, i) => (
      <Entra key={it.es} desde={30 + i * 45} dx={-40}>
        <Tarjeta color={C.verde} style={{ width: 930, padding: "12px 24px", display: "flex", alignItems: "center", gap: 20 }}>
          <Emoji e={it.e} size={60} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 800, color: C.texto, lineHeight: 1.2 }}>{it.es}</div>
            <div style={{ fontFamily: SANS, fontSize: 30, fontStyle: "italic", fontWeight: 500, color: C.azul }}>{it.en}</div>
          </div>
        </Tarjeta>
      </Entra>
    ))}
  </Pagina>
);

// ─── 10. Cierre ────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26} centro>
    <Bi
      desde={0}
      titulo
      size={66}
      es={
        <>
          Olvidar no es una falla: <Resalta color={C.violeta}>es tu cerebro ordenando</Resalta> 🧠✨
        </>
      }
      en="Forgetting isn't a flaw: it's your brain tidying up"
      enSize={38}
    />
    <Bi
      desde={70}
      size={44}
      color={C.amarillo}
      es="¿Cuál es el sueño más raro que recordás? Contalo 👇"
      en="What's the weirdest dream you remember? Tell me 👇"
    />
    <Entra desde={130}>
      <div style={{ display: "flex", gap: 24 }}>
        {[
          { e: "🔖", t: "Guardalo · Save", c: C.verde },
          { e: "📲", t: "Compartilo · Share", c: C.azul },
        ].map((b) => (
          <div key={b.t} style={{ background: b.c, color: C.oscuro, borderRadius: 999, padding: "12px 26px", fontFamily: SANS, fontSize: 36, fontWeight: 800, display: "flex", gap: 10, alignItems: "center" }}>
            <Emoji e={b.e} size={38} />
            {b.t}
          </div>
        ))}
      </div>
    </Entra>
  </Pagina>
);

// ─── Composición ───────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "dato", seg: 8, Escena: Dato },
  { id: "hipocampo", seg: 10, Escena: Hipocampo },
  { id: "quimica", seg: 9, Escena: Quimica },
  { id: "minutos", seg: 9, Escena: Minutos },
  { id: "borrado", seg: 9, Escena: Borrado },
  { id: "recordados", seg: 8, Escena: Recordados },
  { id: "siSonas", seg: 7, Escena: SiSonas },
  { id: "trucos", seg: 12, Escena: Trucos },
  { id: "cierre", seg: 11, Escena: Cierre },
];

export const DURACION_SUENOS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const OlvidarSuenos: React.FC = () => (
  <ReelNoche
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 7,8,10,9,9,9,8,7,12,11 --bpm 72 --transponer 5 --estilo suave
    musica={staticFile("audio/suenos-musica.mp3")}
  />
);
