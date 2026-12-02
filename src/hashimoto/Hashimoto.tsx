// Reel de 90 s: Hashimoto, la causa más común de hipotiroidismo. Estilo neón (serie de tiroides).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Hormona, Sintoma } from "../hipertiroidismo/Hipertiroidismo";
import { Boton, Chico, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave, useSacudida } from "../salud/pop";

const FPS = 30;
const AZUL_APAGADO = "#5b7ba6";

// ─── La mariposa atacada por las defensas ──────────────────────────────────
const MariposaAtacada: React.FC<{ ataque: number; dano: number; ancho?: number }> = ({ ataque, dano, ancho = 620 }) => {
  const frame = useCurrentFrame();
  const color = dano > 0.5 ? AZUL_APAGADO : P.cian;
  const brillo = 26 - 18 * dano;
  const escala = 1 - 0.18 * dano;
  const N = 10;
  return (
    <svg width={ancho} height={ancho * 0.7} viewBox="0 0 460 320" style={{ overflow: "visible" }}>
      <g transform={`translate(230 160) scale(${escala}) translate(-230 -160)`} style={{ filter: `drop-shadow(0 0 ${brillo}px ${color})` }}>
        <path d="M230 150 C200 60 90 60 100 160 C110 240 200 250 225 190 Z" fill={color} />
        <path d="M230 150 C260 60 370 60 360 160 C350 240 260 250 235 190 Z" fill={color} />
        <rect x={205} y={150} width={50} height={46} rx={20} fill={color} />
        {/* zonas inflamadas */}
        {dano > 0 &&
          [
            [150, 150],
            [310, 140],
            [180, 205],
            [285, 210],
          ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14 + 10 * dano} fill={P.rojo} opacity={0.35 + 0.35 * Math.abs(Math.sin(frame / 6 + i))} />)}
      </g>
      {/* defensas que se acercan y atacan */}
      {ataque > 0 &&
        Array.from({ length: N }).map((_, i) => {
          const a = (i / N) * Math.PI * 2 + frame / 50;
          const r = 230 - 100 * ataque + 8 * Math.sin(frame / 3 + i);
          const x = 230 + Math.cos(a) * r;
          const y = 160 + Math.sin(a) * r * 0.75;
          return (
            <g key={i} opacity={Math.min(1, ataque * 2)}>
              <circle cx={x} cy={y} r={17} fill={P.violeta} style={{ filter: `drop-shadow(0 0 8px ${P.violeta})` }} />
              <path d={`M${x - 8} ${y - 4} l6 3 M${x + 8} ${y - 4} l-6 3`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
            </g>
          );
        })}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const sac = useSacudida(60, 16, 16);
  return (
    <Pagina gap={26} centro>
      <div style={{ transform: `translateX(${sac}px)` }}>
        <MariposaAtacada ataque={interpolate(frame, [10, 60], [0, 1], { ...clamp, easing: suave })} dano={interpolate(frame, [60, 150], [0, 0.6], clamp)} ancho={560} />
      </div>
      <Golpe desde={8}>
        <Grande size={78}>Tus propias defensas pueden estar atacando tu tiroides…</Grande>
      </Golpe>
      <Golpe desde={90} giro={-4}>
        <Grande size={72}>
          <Marcador desde={100} color={P.amarillo}>y no te enterás por años.</Marcador>
        </Grande>
      </Golpe>
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Golpe desde={0}>
      <Grande size={92}>
        Se llama <Marcador desde={10} color={P.violeta} texto="#fff">Hashimoto</Marcador>
      </Grande>
    </Golpe>
    <Golpe desde={30}>
      <Chico size={44}>
        Una enfermedad <b style={{ color: P.violeta }}>autoinmune</b>: el sistema de defensa se confunde y ataca a la tiroides, como si fuera un enemigo.
      </Chico>
    </Golpe>
    <Golpe desde={150}>
      <Vidrio color={P.cian} style={{ width: 940, padding: "18px 26px" }}>
        <Chico size={40}>
          Es la <b style={{ color: P.cian }}>causa más común de hipotiroidismo</b> en países con sal yodada, como la Argentina.
        </Chico>
      </Vidrio>
    </Golpe>
  </Pagina>
);

// ─── 3. El ataque, en cámara lenta ──────────────────────────────────────────
const Ataque: React.FC = () => {
  const frame = useCurrentFrame();
  const anio = Math.round(interpolate(frame, [60, 300], [1, 10], clamp));
  return (
    <Pagina gap={20}>
      <Golpe desde={0}>
        <Grande size={76}>
          Un ataque <Marcador desde={10} color={P.rojo} texto="#fff">en cámara lenta</Marcador>
        </Grande>
      </Golpe>
      <MariposaAtacada ataque={1} dano={interpolate(frame, [60, 300], [0, 1], clamp)} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: P.amarillo, textShadow: `0 0 20px ${P.amarillo}` }}>Año {anio}</div>
      <Golpe desde={80}>
        <Chico size={40}>
          La inflamación avanza de a poco, durante años. La tiroides se va dañando y fabrica <b style={{ color: AZUL_APAGADO }}>cada vez menos hormona</b>.
        </Chico>
      </Golpe>
    </Pagina>
  );
};

// ─── 4. El análisis ─────────────────────────────────────────────────────────
const Analisis: React.FC = () => (
  <Pagina gap={26}>
    <Golpe desde={0}>
      <Grande size={78}>
        Cómo se <Marcador desde={10} color={P.amarillo}>descubre</Marcador> 🩸
      </Grande>
    </Golpe>
    <div style={{ display: "flex", gap: 30 }}>
      <Hormona desde={30} nombre="TSH" estado="ALTA" flecha="↑" color={P.rojo} />
      <Hormona desde={70} nombre="T4 libre" estado="BAJA" flecha="↓" color={AZUL_APAGADO} />
    </div>
    <Golpe desde={140}>
      <Vidrio color={P.violeta} style={{ width: 940, padding: "16px 24px" }}>
        <Chico size={38}>
          🔎 La pista clave: <b style={{ color: P.violeta }}>anticuerpos anti-TPO</b> (y anti-tiroglobulina) altos. Son la “firma” del ataque.
        </Chico>
      </Vidrio>
    </Golpe>
    <Golpe desde={260}>
      <Chico size={34} color={P.texto2}>
        Podés tener anticuerpos con la TSH todavía normal: ahí se hacen controles.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 5. A quién le pasa ─────────────────────────────────────────────────────
const AQuien: React.FC = () => (
  <Pagina gap={20}>
    <Golpe desde={0}>
      <Grande size={76}>
        ¿A quién le <Marcador desde={10} color={P.cian}>pasa</Marcador>?
      </Grande>
    </Golpe>
    <Fila desde={25} emoji="👩" color={P.rojo} flecha="×8">
      Mucho más a mujeres
    </Fila>
    <Fila desde={70} emoji="🎂" color={P.amarillo} flecha="!">
      Sobre todo entre los 30 y los 60
    </Fila>
    <Fila desde={115} emoji="👪" color={P.violeta} flecha="!">
      Si hay casos en la familia
    </Fila>
    <Fila desde={160} emoji="🧬" color={P.cian} flecha="!">
      Con otras autoinmunes: celiaquía, diabetes tipo 1, vitiligo
    </Fila>
  </Pagina>
);

// ─── 6. Síntomas ────────────────────────────────────────────────────────────
const SINTOMAS = [
  { emoji: "🪫", texto: "Cansancio" },
  { emoji: "🥶", texto: "Frío todo el tiempo" },
  { emoji: "⚖️", texto: "Subir de peso" },
  { emoji: "💇‍♀️", texto: "Pelo y piel secos" },
  { emoji: "🌧️", texto: "Ánimo bajo" },
  { emoji: "🦋", texto: "Bocio: cuello agrandado" },
];

const Sintomas: React.FC = () => (
  <Pagina gap={24}>
    <Golpe desde={0}>
      <Grande size={76}>
        Lo que <Marcador desde={10} color={P.cian}>se siente</Marcador>
      </Grande>
    </Golpe>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 290px)", gap: 22 }}>
      {SINTOMAS.map((s, i) => (
        <Sintoma key={s.texto} desde={25 + i * 25} emoji={s.emoji} texto={s.texto} color={AZUL_APAGADO} />
      ))}
    </div>
    <Golpe desde={200}>
      <Chico size={36} color={P.texto2}>
        Todo se pone en “modo lento” 🐢. Al principio puede no dar ningún síntoma.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 7. Tratamiento ─────────────────────────────────────────────────────────
const Tratamiento: React.FC = () => (
  <Pagina gap={20}>
    <Golpe desde={0}>
      <Grande size={78}>
        Tiene <Marcador desde={10} color={P.verde}>tratamiento</Marcador>
      </Grande>
    </Golpe>
    <Fila desde={30} emoji="💊" color={P.verde} flecha="✓">
      Levotiroxina: reemplaza la hormona que falta
    </Fila>
    <Fila desde={90} emoji="⏰" color={P.verde} flecha="✓">
      Todos los días, en ayunas, 30 a 60 min antes del desayuno
    </Fila>
    <Fila desde={150} emoji="🩸" color={P.cian} flecha="✓">
      Controles de TSH para ajustar la dosis
    </Fila>
    <Golpe desde={220}>
      <Chico size={38}>
        No frena el ataque, pero con la dosis justa se hace <b style={{ color: P.verde }}>una vida normal</b>.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 8. Mitos ───────────────────────────────────────────────────────────────
const MITOS = [
  { m: "“Sin gluten se cura”", r: "Solo ayuda si además tenés celiaquía." },
  { m: "“Si tengo anticuerpos, ya necesito pastillas”", r: "No siempre: depende de la TSH." },
  { m: "“Es por algo que hice”", r: "No: influyen la genética y el sistema inmune." },
];

const Mitos: React.FC = () => (
  <Pagina gap={22}>
    <Golpe desde={0}>
      <Grande size={80}>
        <Marcador desde={8} color={P.rojo} texto="#fff">Mitos</Marcador> ❌
      </Grande>
    </Golpe>
    {MITOS.map((x, i) => (
      <Golpe key={x.m} desde={25 + i * 75}>
        <Vidrio color={P.rojo} style={{ width: 940, padding: "14px 24px" }}>
          <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 800, color: P.texto2, textDecoration: "line-through", textDecorationColor: P.rojo, textDecorationThickness: 4 }}>{x.m}</div>
          <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: P.verde, marginTop: 4 }}>✅ {x.r}</div>
        </Vidrio>
      </Golpe>
    ))}
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={28} centro>
    <Golpe desde={0}>
      <Grande size={80}>
        Tu cuerpo no te sabotea: <Marcador desde={15} color={P.cian}>se confundió</Marcador>. Y tiene tratamiento 💙
      </Grande>
    </Golpe>
    <Golpe desde={40}>
      <Chico size={34} color={P.texto2}>
        Mirá también los reels de hipotiroidismo e hipertiroidismo 🦋
      </Chico>
    </Golpe>
    <div style={{ display: "flex", gap: 24 }}>
      <Boton desde={70} emoji="🔖" texto="Guardalo" color={P.verde} />
      <Boton desde={85} emoji="📲" texto="Compartilo" color={P.cian} />
    </div>
    <Golpe desde={100}>
      <Chico size={28} color={P.texto2}>
        Esto no reemplaza la consulta con tu médico.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "queEs", seg: 10, Escena: QueEs },
  { id: "ataque", seg: 12, Escena: Ataque },
  { id: "analisis", seg: 12, Escena: Analisis },
  { id: "aQuien", seg: 9, Escena: AQuien },
  { id: "sintomas", seg: 11, Escena: Sintomas },
  { id: "tratamiento", seg: 12, Escena: Tratamiento },
  { id: "mitos", seg: 9, Escena: Mitos },
  { id: "cierre", seg: 8, Escena: Cierre },
];

export const DURACION_HASHIMOTO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Hashimoto: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    // Música original: scripts/musica_reel.py --paginas 7,10,12,12,9,11,12,9,8 --bpm 100 --transponer 3 --estilo energico --menor
    musica={staticFile("audio/hashimoto-musica.mp3")}
  />
);
