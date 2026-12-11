// Reel de 90 s: efecto placebo y nocebo, "el poder de lo que esperás". Estilo revista / editorial.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Aparece, Bajada, Cita, Pagina, R, ReelRevista, Regla, Rubrica, SANS, SERIF, Texto, Titular, clamp, suave } from "../salud/revista";

const FPS = 30;

// ─── Dibujo: cápsula que se abre y muestra que adentro no hay nada ─────────────
const Capsula: React.FC<{ desde: number; ancho?: number }> = ({ desde, ancho = 920 }) => {
  const frame = useCurrentFrame();
  const entra = interpolate(frame, [desde, desde + 20], [0, 1], { ...clamp, easing: suave });
  const abre = interpolate(frame, [desde + 40, desde + 75], [0, 1], { ...clamp, easing: suave });
  const sep = abre * 150;
  const flota = Math.sin(frame / 14) * 6;
  // granitos de azúcar que caen (posiciones fijas, sin random)
  const granos = Array.from({ length: 14 }, (_, i) => {
    const x = 460 + ((i * 37) % 120) - 60;
    const delay = (i * 5) % 30;
    const t = interpolate(frame, [desde + 60 + delay, desde + 110 + delay], [0, 1], clamp);
    return { x: x + Math.sin(i * 1.7) * 30 * t, y: 200 + t * 150, o: t > 0 && t < 1 ? 1 : t >= 1 ? 0.8 : 0 };
  });
  const etiqueta = interpolate(frame, [desde + 95, desde + 115], [0, 1], clamp);
  return (
    <svg width={ancho} height={420} viewBox="0 0 920 420" style={{ opacity: entra, transform: `translateY(${(1 - entra) * 30 + flota}px)` }}>
      {/* sombra */}
      <ellipse cx={460} cy={390} rx={200 + sep * 0.6} ry={14} fill="rgba(0,0,0,0.10)" />
      {/* mitad izquierda (roja) */}
      <g transform={`translate(${-sep} 0) rotate(${-abre * 12} 300 200)`}>
        <path d="M 460 130 L 300 130 A 70 70 0 0 0 300 270 L 460 270 Z" fill={R.rojo} />
        <rect x={300} y={145} width={110} height={18} rx={9} fill="rgba(255,255,255,0.35)" />
      </g>
      {/* mitad derecha (crema) */}
      <g transform={`translate(${sep} 0) rotate(${abre * 12} 620 200)`}>
        <path d="M 460 130 L 620 130 A 70 70 0 0 1 620 270 L 460 270 Z" fill="#fffaf0" stroke={R.tinta} strokeWidth={4} />
        <rect x={500} y={145} width={90} height={18} rx={9} fill="rgba(0,0,0,0.06)" />
      </g>
      {granos.map((g, i) => (
        <rect key={i} x={g.x} y={g.y} width={18} height={18} fill="#fff" stroke={R.gris} strokeWidth={2} opacity={g.o} transform={`rotate(${i * 23} ${g.x + 9} ${g.y + 9})`} />
      ))}
      <g opacity={etiqueta}>
        <text x={460} y={95} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={46} fill={R.tinta}>
          adentro: azúcar
        </text>
      </g>
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={22}>
    <Aparece desde={0}>
      <Rubrica>Informe especial</Rubrica>
    </Aparece>
    <Aparece desde={6}>
      <Titular size={118}>Esta pastilla no tiene nada adentro.</Titular>
    </Aparece>
    <Capsula desde={20} />
    <Aparece desde={120}>
      <Bajada size={50} color={R.tinta}>
        Y aun así, a mucha gente <b style={{ fontStyle: "normal", color: R.rojo }}>le calma el dolor</b>.
      </Bajada>
    </Aparece>
  </Pagina>
);

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Rubrica>Qué es</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={100}>
        El efecto <span style={{ color: R.rojo }}>placebo</span>
      </Titular>
    </Aparece>
    <Aparece desde={36}>
      <Bajada size={50}>Mejorar con algo que no tiene ningún principio activo… porque esperás que funcione.</Bajada>
    </Aparece>
    <Regla desde={80} />
    <Aparece desde={100}>
      <Texto>
        La palabra viene del latín: <i>placebo</i>, “complaceré”. No es imaginación ni “hacerse la película”: el cuerpo <b>responde de verdad</b>.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Dibujo: cerebro que manda señales y baja el dolor ──────────────────────
const CerebroDolor: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const dolor = interpolate(f, [60, 220], [9, 4], { ...clamp, easing: suave });
  const pulsos = [0, 1, 2, 3, 4].map((i) => {
    const t = ((f - 40 - i * 22) % 110) / 110;
    return f > 40 + i * 22 ? t : -1;
  });
  const entra = interpolate(f, [0, 20], [0, 1], clamp);
  const colorDolor = dolor > 6.5 ? R.rojo : dolor > 5 ? R.ocre : R.verde;
  return (
    <svg width={920} height={470} viewBox="0 0 920 470" style={{ opacity: entra }}>
      {/* cerebro */}
      <g transform="translate(20 20) scale(1.3)">
        <path d="M 60 120 C 20 120 0 80 30 50 C 30 10 90 -5 120 20 C 150 -10 220 0 225 40 C 270 45 280 110 240 130 C 245 175 190 195 160 175 C 130 200 70 195 70 160 C 40 160 35 130 60 120 Z" fill="#f4c7c3" stroke={R.tinta} strokeWidth={5} />
        <path d="M 80 70 C 100 60 120 80 140 70 M 150 110 C 170 95 195 115 210 100 M 90 130 C 110 120 120 145 145 135" stroke={R.tinta} strokeWidth={4} fill="none" strokeLinecap="round" />
        <text x={150} y={250} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={38} fill={R.gris}>
          expectativa
        </text>
      </g>
      {/* camino de la señal */}
      <path id="camino" d="M 330 140 C 450 140 470 330 600 330" stroke={R.linea} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="2 18" />
      {pulsos.map((t, i) =>
        t < 0 ? null : (
          <circle key={i} cx={interpolate(t, [0, 1], [330, 600])} cy={140 + (1 - Math.cos(t * Math.PI)) * 95} r={14} fill={R.azul} opacity={1 - t * 0.5} />
        ),
      )}
      <text x={540} y={120} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} letterSpacing={2} fill={R.azul}>
        ENDORFINAS
      </text>
      {/* medidor de dolor */}
      <g transform="translate(620 120)">
        <rect x={0} y={0} width={240} height={300} rx={20} fill="#fffaf0" stroke={R.tinta} strokeWidth={4} />
        <text x={120} y={58} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} letterSpacing={3} fill={R.tinta}>
          DOLOR
        </text>
        <text x={120} y={200} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={150} fill={colorDolor}>
          {Math.round(dolor)}
        </text>
        <rect x={30} y={240} width={180} height={22} rx={11} fill={R.linea} />
        <rect x={30} y={240} width={(180 * dolor) / 10} height={22} rx={11} fill={colorDolor} />
      </g>
    </svg>
  );
};

// ─── 3. Qué pasa en el cerebro ──────────────────────────────────────────────
const Cerebro: React.FC = () => (
  <Pagina gap={20}>
    <Aparece desde={0}>
      <Rubrica>Qué pasa adentro</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={84}>Tu cerebro fabrica su propio analgésico</Titular>
    </Aparece>
    <CerebroDolor desde={30} />
    <Aparece desde={200}>
      <Texto size={40}>
        Si esperás alivio, el cerebro libera <b>endorfinas</b> (opioides naturales) y dopamina. Por eso, si se bloquean con un fármaco, parte del efecto desaparece.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 4. Los detalles importan ───────────────────────────────────────────────
const DETALLES = [
  { a: "Dos pastillas", b: "una", d: "más dosis “parece” más fuerte" },
  { a: "Inyección", b: "pastilla", d: "lo aparatoso impresiona más" },
  { a: "Cara", b: "barata", d: "el precio también se “siente”" },
];

const Detalles: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Rubrica>Los detalles cuentan</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={84}>Hasta la forma del placebo cambia el efecto</Titular>
    </Aparece>
    {DETALLES.map((x, i) => (
      <Aparece key={x.a} desde={50 + i * 55} style={{ width: 920 }}>
        <div style={{ borderTop: `1px solid ${R.linea}`, paddingTop: 14, display: "flex", alignItems: "baseline", gap: 18, flexWrap: "wrap" }}>
          <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: R.rojo }}>{x.a}</span>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: R.tinta }}>&gt;</span>
          <span style={{ fontFamily: SERIF, fontSize: 52, color: R.gris }}>{x.b}</span>
          <div style={{ width: "100%", fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: R.gris }}>{x.d}</div>
        </div>
      </Aparece>
    ))}
    <Aparece desde={240}>
      <Bajada size={34}>En varios estudios, comparando pastillas iguales y sin principio activo.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── 5. Placebo "a cara descubierta" ────────────────────────────────────────
const Abierto: React.FC = () => (
  <Pagina gap={28} centro>
    <Aparece desde={0}>
      <Rubrica color={R.azul}>Lo más raro</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={92}>Funciona incluso si sabés que es placebo</Titular>
    </Aparece>
    <Regla desde={50} />
    <Aparece desde={70}>
      <Texto size={42}>
        En estudios con personas con colon irritable o dolor de espalda, a quienes les dijeron “esto es una pastilla de azúcar”, muchas igual <b>se sintieron mejor</b>. El ritual de cuidarse también cura un poco.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Dibujo: prospecto que se despliega ─────────────────────────────────────
const EFECTOS = ["dolor de cabeza", "náuseas", "mareos", "cansancio", "dolor muscular"];

const Prospecto: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const alto = interpolate(f, [0, 50], [60, 430], { ...clamp, easing: suave });
  return (
    <div style={{ display: "flex", gap: 40, alignItems: "flex-start", width: 920 }}>
      <div style={{ width: 430, height: alto, overflow: "hidden", background: "#fffdf7", border: `3px solid ${R.tinta}`, boxShadow: "8px 8px 0 rgba(0,0,0,0.12)", padding: "18px 24px", boxSizing: "border-box", flexShrink: 0 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: R.tinta }}>PROSPECTO</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: R.gris, marginBottom: 10 }}>Efectos adversos:</div>
        {EFECTOS.map((e, i) => {
          const t = interpolate(f, [40 + i * 18, 54 + i * 18], [0, 1], clamp);
          return (
            <div key={e} style={{ fontFamily: SERIF, fontSize: 34, color: R.tinta, opacity: t, lineHeight: 1.45 }}>
              • {e}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 20 }}>
        {[0, 1, 2].map((i) => {
          const t = interpolate(f, [150 + i * 20, 165 + i * 20], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={i} style={{ opacity: t, transform: `scale(${0.6 + 0.4 * t})`, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: R.rojo }}>
              {["“me duele…”", "“me mareo…”", "“estoy agotado”"][i]}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── 6. Nocebo ──────────────────────────────────────────────────────────────
const Nocebo: React.FC = () => (
  <Pagina gap={22}>
    <Aparece desde={0}>
      <Rubrica>El lado B</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={92}>
        El efecto <span style={{ color: R.rojo }}>nocebo</span>
      </Titular>
    </Aparece>
    <Aparece desde={30}>
      <Bajada size={44} color={R.tinta}>Si esperás que algo te haga mal… a veces te hace mal.</Bajada>
    </Aparece>
    <Prospecto desde={70} />
    <Aparece desde={250}>
      <Texto size={38}>En los ensayos, quienes reciben pastillas de azúcar suelen reportar los efectos adversos que leyeron.</Texto>
    </Aparece>
  </Pagina>
);

// ─── 7. Un estudio que sorprende ────────────────────────────────────────────
const Estudio: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [20, 80], [0, 9], { ...clamp, easing: suave }));
  return (
    <Pagina gap={18}>
      <Aparece desde={0}>
        <Rubrica>En cifras</Rubrica>
      </Aparece>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 320, lineHeight: 0.85, color: R.rojo }}>{n}</div>
        <div style={{ fontFamily: SERIF, fontSize: 66, lineHeight: 1, paddingBottom: 18 }}>de cada 10</div>
      </div>
      <Aparece desde={50}>
        <Bajada color={R.tinta} size={44}>
          molestias que la gente atribuía a un remedio para el colesterol aparecían igual con pastillas de azúcar.
        </Bajada>
      </Aparece>
      <Regla desde={120} />
      <Aparece desde={140}>
        <Texto size={38}>Es de un estudio de 2021 con estatinas (cifra redondeada). Las molestias eran reales; la causa, en gran parte, la expectativa.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 8. Los límites ─────────────────────────────────────────────────────────
const SI = ["dolor", "náuseas", "cansancio", "ansiedad"];
const NO = ["infecciones", "tumores", "azúcar en sangre", "presión alta"];

const Limites: React.FC = () => (
  <Pagina gap={22}>
    <Aparece desde={0}>
      <Rubrica color={R.verde}>Ojo con esto</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={80}>Cambia lo que sentís, no cura la enfermedad</Titular>
    </Aparece>
    <div style={{ display: "flex", gap: 40, width: 920 }}>
      {[
        { t: "Puede aliviar", l: SI, c: R.verde, m: "✓", d: 40 },
        { t: "No cura", l: NO, c: R.rojo, m: "✕", d: 90 },
      ].map((col) => (
        <Aparece key={col.t} desde={col.d} style={{ flex: 1 }}>
          <div style={{ borderTop: `4px solid ${col.c}`, paddingTop: 12 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 2, textTransform: "uppercase", color: col.c, marginBottom: 8 }}>{col.t}</div>
            {col.l.map((x) => (
              <div key={x} style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.4, color: R.tinta }}>
                <b style={{ color: col.c }}>{col.m}</b> {x}
              </div>
            ))}
          </div>
        </Aparece>
      ))}
    </div>
    <Aparece desde={150}>
      <Bajada size={40} color={R.tinta}>Nunca dejes un tratamiento por tu cuenta.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const TIPS = ["Preguntale a tu médico lo que te preocupa", "Leé el prospecto sabiendo que lo raro es raro", "Cuidá lo que te decís: tu cerebro escucha"];

const Cierre: React.FC = () => (
  <Pagina gap={22}>
    <Aparece desde={0}>
      <Cita size={70}>Lo que esperás también es parte del tratamiento.</Cita>
    </Aparece>
    <Regla desde={40} />
    {TIPS.map((t, i) => (
      <Aparece key={t} desde={60 + i * 30}>
        <Texto size={38}>
          <b style={{ color: R.rojo }}>{i + 1}.</b> {t}
        </Texto>
      </Aparece>
    ))}
    <Aparece desde={170}>
      <Bajada size={40} color={R.tinta}>¿Alguna vez un remedio te hizo efecto “antes de tiempo”? Contame 👇</Bajada>
    </Aparece>
    <Aparece desde={220}>
      <div style={{ display: "flex", gap: 24 }}>
        {["Guardalo", "Compartilo"].map((b, i) => (
          <div key={b} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 2, textTransform: "uppercase", padding: "14px 26px", border: `3px solid ${R.tinta}`, background: i ? "transparent" : R.tinta, color: i ? R.tinta : R.papel }}>
            {b}
          </div>
        ))}
      </div>
    </Aparece>
    <Aparece desde={250}>
      <Bajada size={28}>Esto no reemplaza la consulta con tu médico.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "queEs", seg: 9, Escena: QueEs },
  { id: "cerebro", seg: 12, Escena: Cerebro },
  { id: "detalles", seg: 10, Escena: Detalles },
  { id: "abierto", seg: 9, Escena: Abierto },
  { id: "nocebo", seg: 12, Escena: Nocebo },
  { id: "estudio", seg: 9, Escena: Estudio },
  { id: "limites", seg: 8, Escena: Limites },
  { id: "cierre", seg: 14, Escena: Cierre },
];

export const DURACION_PLACEBO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const PlaceboNocebo: React.FC = () => (
  <ReelRevista
    paginas={PAGINAS}
    fps={FPS}
    categoria="Mente"
    titulo="El poder de lo que esperás"
    // Música original: scripts/musica_reel.py --paginas 7,9,12,10,9,12,9,8,14 --bpm 92 --transponer 5 --estilo suave
    musica={staticFile("audio/placebo-musica.mp3")}
  />
);
