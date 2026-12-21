// Reel de 90 s: por qué crujen los nudillos (burbuja de gas) y el mito de la artritis. Estilo pixel retro, bilingüe.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { BarraVida, Caja, MONO, Pagina, Parpadea, PixelTexto, ReelPixel, Rejilla, Sprite, Tipea, X } from "../salud/pixel";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PIEL = "#f2b888";
const PIEL_OSC = "#c97f56";

// Momentos del "crac" (frames dentro de su página). El sonido lo pone scripts/crac.py en los mismos segundos.
const CRAC_GANCHO = 27;
const CRAC_MECANISMO = 210;

// ─── Textos bilingües ───────────────────────────────────────────────────────
/** Aparece con parpadeo de 8 bits, pero reservando su lugar para que nada salte */
const Ap: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const t = useCurrentFrame() - desde;
  const visible = t > 8 || (t >= 0 && Math.floor(t / 2) % 2 === 0);
  return <div style={{ visibility: visible ? "visible" : "hidden", ...style }}>{children}</div>;
};

const En: React.FC<{ children: React.ReactNode; size?: number; alinear?: "center" | "left" }> = ({ children, size = 30, alinear = "center" }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.22, color: X.cian, textAlign: alinear, textShadow: `3px 3px 0 ${X.fondo}`, textWrap: "balance" }}>{children}</div>
);

const Bi: React.FC<{ es: React.ReactNode; en: React.ReactNode; size?: number; alinear?: "center" | "left" }> = ({ es, en, size = 38, alinear = "center" }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, lineHeight: 1.25, color: X.blanco, textAlign: alinear, textShadow: `3px 3px 0 ${X.fondo}`, textWrap: "balance" }}>{es}</div>
    <En alinear={alinear} size={Math.max(29, Math.round(size * 0.78))}>{en}</En>
  </div>
);

const Am: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = X.amarillo }) => <span style={{ color }}>{children}</span>;

const Titulo: React.FC<{ es: string; en: string; cell?: number; color?: string }> = ({ es, en, cell = 10, color = X.amarillo }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
    <PixelTexto texto={es} cell={cell} color={color} />
    <En size={34}>{en}</En>
  </div>
);

// ─── Dibujo 1: el puño ──────────────────────────────────────────────────────
// Cuatro dedos doblados vistos de frente; en el "crac" salen rayos de los nudillos.
const Puno: React.FC<{ cell?: number; crac?: number }> = ({ cell = 16, crac = 0 }) => {
  const color = (x: number, y: number) => {
    if (y >= 22 && y <= 29 && x >= 6 && x <= 24) return x === 6 || x === 24 ? X.fondo : y < 24 ? X.blanco : X.azul; // puño de la manga
    // dedos: columnas de 6 px con la punta redondeada
    if (y <= 13 && x >= 2 && x <= 26) {
      const d = Math.floor((x - 2) / 6);
      if (d > 3) return x === 26 && y > 3 ? X.fondo : null;
      const l = (x - 2) % 6;
      const tope = [2, 0, 1, 3][d];
      if (y < tope) return null;
      if (y === tope) return l >= 2 && l <= 4 ? X.fondo : null;
      if (l === 0) return X.fondo;
      if (y === tope + 1 && (l === 1 || l === 5)) return X.fondo;
      if (y === tope + 1 && l >= 2 && l <= 3) return "#ffdcb8"; // brillo del nudillo
      if (y === 8) return PIEL_OSC;
      return PIEL;
    }
    if (y >= 14 && y <= 21) {
      // pulgar cruzado
      if (y <= 18 && x >= 1 && x <= 19) {
        if (y === 14 || y === 18 || x === 1 || x === 19) return X.fondo;
        return PIEL;
      }
      const m = y > 19 ? y - 19 : 0;
      if (x < 2 + m || x > 26 - m) return null;
      if (x === 2 + m || x === 26 - m) return X.fondo;
      return y >= 20 ? PIEL_OSC : PIEL;
    }
    return null;
  };
  const rayos = [
    [-3, -1, -1, -1], [4, -5, 0, -1], [11, -7, 0, -1], [18, -6, 0, -1], [25, -3, 1, -1], [31, 2, 1, 0], [-4, 5, -1, 0],
  ];
  return (
    <Rejilla cols={29} filas={30} cell={cell} color={color}>
      {crac > 0 &&
        rayos.map(([rx, ry, dx, dy], i) =>
          [0, 1, 2].map((k) => (
            <rect key={`${i}-${k}`} x={(rx + dx * (k + crac * 2)) * cell} y={(ry + dy * (k + crac * 2)) * cell} width={cell} height={cell} fill={i % 2 ? X.amarillo : X.naranja} />
          )),
        )}
    </Rejilla>
  );
};

// ─── Dibujo 2: la articulación por dentro ───────────────────────────────────
// sep: cuánto se separan los huesos (0–3) · burbuja 0–1 · gas: puntitos disueltos visibles (0–1)
const COLS = 46;
const FILAS = 25;
const CY = 12;
const Articulacion: React.FC<{ sep?: number; burbuja?: number; gas?: number; cell?: number }> = ({ sep = 0, burbuja = 0, gas = 1, cell = 20 }) => {
  const frame = useCurrentFrame();
  const s = Math.round(sep);
  const bordeCabeza = (dy: number) => 14 + 6 * Math.sqrt(Math.max(0, 1 - (dy / 7.5) ** 2));
  const izq = (x: number, y: number) => {
    const dy = Math.abs(y - CY);
    const xx = x + s;
    return (xx <= 14 && dy <= 4) || ((xx - 14) / 6) ** 2 + (dy / 7.5) ** 2 <= 1;
  };
  const der = (x: number, y: number) => {
    const dy = Math.abs(y - CY);
    const xx = x - s;
    if (dy <= 4 && xx >= 25) return true;
    if (dy > 7) return false;
    return xx >= bordeCabeza(dy) + 4 && xx <= 31 - Math.max(0, dy - 4);
  };
  const capsula = (x: number, y: number) => ((x - 22.5) / 14) ** 2 + ((y - CY) / 10) ** 2;
  const enBurbuja = (x: number, y: number) => {
    if (burbuja <= 0.05) return false;
    const cx = 22 - Math.min(1, Math.abs(y - CY) / 6);
    return ((x - cx) / (0.8 + burbuja * 2.6)) ** 2 + ((y - CY) / (0.8 + burbuja * 5)) ** 2 <= 1;
  };
  const puntos = [
    [21, 6], [22, 9], [21, 12], [22, 15], [21, 18], [18, 4], [25, 4], [18, 20], [25, 20], [22, 4], [22, 20], [14, 4], [30, 20],
  ];
  const visibles = Math.round(gas * puntos.length);
  const color = (x: number, y: number) => {
    const dyDedo = Math.abs(y - CY);
    const dentroHueso = izq(x, y) || der(x, y);
    if (dentroHueso) {
      const c1 = izq(x, y) && x + s >= 14 && !izq(x + 1, y);
      const c2 = der(x, y) && x - s <= 27 && !der(x - 1, y);
      if (c1 || c2) return X.rosa; // cartílago
      return (x * 7 + y * 5) % 11 === 0 ? X.gris : X.blanco;
    }
    const c = capsula(x, y);
    if (c <= 1) {
      if (c > 0.84) return X.naranja;
      if (enBurbuja(x, y)) return enBurbuja(x - 1, y) && enBurbuja(x + 1, y) && enBurbuja(x, y - 1) && enBurbuja(x, y + 1) ? "#dffcff" : X.cian;
      return (x + y + Math.floor(frame / 12)) % 7 === 0 ? X.celeste : X.azul;
    }
    if (dyDedo === 12) return PIEL_OSC;
    return "#6b3f4f";
  };
  return (
    <Rejilla cols={COLS} filas={FILAS} cell={cell} color={color}>
      {puntos.slice(0, visibles).map(([px, py], i) => {
        const dy = Math.floor((frame + i * 11) / 14) % 2;
        if (izq(px, py) || der(px, py) || enBurbuja(px, py)) return null;
        return <rect key={i} x={px * cell + 4} y={(py + dy * 0.5) * cell + 4} width={cell * 0.6} height={cell * 0.6} fill={X.amarillo} />;
      })}
    </Rejilla>
  );
};

const Ref: React.FC<{ color: string; es: string; en: string }> = ({ color, es, en }) => (
  <div style={{ display: "flex", gap: 16, alignItems: "center", width: 445 }}>
    <div style={{ width: 40, height: 40, background: color, boxShadow: `0 0 0 5px ${X.fondo}`, flexShrink: 0 }} />
    <Bi size={33} alinear="left" es={es} en={en} />
  </div>
);

// ─── Dibujos 3 y 4: la abuela y el jefe ─────────────────────────────────────
const ABUELA = [
  "......ggg......",
  ".....ggggg.....",
  "....ggggggg....",
  "...ggggggggg...",
  "..ggpppppppgg..",
  "..gpppppppppg..",
  "..gaaaapaaaag..",
  "..gabnaaabnag..",
  "..gabbapabbag..",
  "...aaaapaaaa...",
  "...prpppppprp..",
  "....pprrrpp....",
  ".....ppppp.....",
  "...vvvwwwvvv...",
  "..vvvvvwvvvvv..",
  ".vvvvvvvvvvvvv.",
];
const Abuela: React.FC<{ cell?: number }> = ({ cell = 18 }) => {
  const salto = Math.floor(useCurrentFrame() / 8) % 2 ? 6 : 0;
  return (
    <div style={{ transform: `translateY(${salto}px)` }}>
      <Sprite cell={cell} filas={ABUELA} colores={{ g: X.gris, p: PIEL, a: X.turquesa, n: X.fondo, b: X.blanco, r: X.rojo, v: X.violeta, w: X.rosa }} />
    </div>
  );
};

// media cara: se espeja para armar el monstruo
const JEFE = [
  "r.......",
  "rr......",
  "rrr..vvv",
  ".rrvvvvv",
  "..vvvvvv",
  ".vvnvvvv",
  ".vvnnnvv",
  "vvvnyrnv",
  "vvvnyynv",
  "vvvvnnvv",
  "vvvvvvvv",
  "vvnnnnnn",
  "vvnwnwnw",
  "vvnnnnnn",
  ".vvwnwnw",
  ".vvvvvvv",
  "..vvvvvv",
  "..vv..vv",
];
const Jefe: React.FC<{ cell?: number; golpe?: boolean; ko?: boolean }> = ({ cell = 20, golpe = false, ko = false }) => {
  const frame = useCurrentFrame();
  const filas = JEFE.map((f) => f + [...f].reverse().join(""));
  const c = golpe ? { v: X.blanco, r: X.blanco, n: X.rojo, y: X.blanco, w: X.blanco } : ko ? { v: X.grisOsc, r: X.gris, n: X.fondo, y: X.fondo, w: X.gris } : { v: X.rojo, r: X.amarillo, n: X.fondo, y: X.amarillo, w: X.blanco };
  const flota = ko ? 0 : Math.round(Math.sin(frame / 9) * 2) * 5;
  return (
    <div style={{ transform: `translate(${golpe ? (frame % 2 ? 14 : -14) : 0}px, ${flota}px)` }}>
      <Sprite filas={filas} colores={c} cell={cell} />
    </div>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - CRAC_GANCHO;
  const crac = t >= 0 && t < 24 ? 0.3 + (t / 24) * 1.2 : 0;
  const tiembla = t >= 0 && t < 14 ? Math.sin(t * 2.6) * 26 * (1 - t / 14) : 0;
  return (
    <Pagina gap={26}>
      <div style={{ height: 300, display: "flex", alignItems: "center" }}>
        {t < 0 ? <Titulo es="SUBÍ EL VOLUMEN" en="Turn up the volume" cell={10} color={X.blanco} /> : <PixelTexto texto="¡CRAC!" cell={26} color={X.amarillo} sombra={X.rojo} />}
      </div>
      <div style={{ transform: `translateX(${tiembla}px)`, marginTop: 40 }}>
        <Puno cell={15} crac={crac} />
      </div>
      <Ap desde={CRAC_GANCHO + 28} style={{ marginTop: 10 }}>
        <PixelTexto texto="ESO NO FUE UN HUESO" cell={11} color={X.blanco} />
        <En size={40}>That wasn't a bone</En>
      </Ap>
    </Pagina>
  );
};

// ─── 2. La abuela ───────────────────────────────────────────────────────────
const LaAbuela: React.FC = () => {
  const frame = useCurrentFrame();
  const elige = frame >= 165;
  return (
    <Pagina gap={30}>
      <Abuela cell={24} />
      <Caja color={X.rosa} ancho={900} style={{ padding: "26px 26px 8px" }}>
        <Tipea texto="¡NO HAGAS ESO QUE TE VA A DAR ARTRITIS!" desde={12} vel={0.8} cell={8} ancho={850} alinear="left" color={X.blanco} />
        <div style={{ marginBottom: 14 }}>
          <En alinear="left" size={32}>“Stop that, you'll get arthritis!”</En>
        </div>
      </Caja>
      <Ap desde={100} style={{ marginTop: 6 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 860 }}>
          <PixelTexto texto={elige ? "  CREERLE" : "> CREERLE"} cell={8} ancho={860} alinear="left" color={elige ? X.grisOsc : X.amarillo} />
          <PixelTexto texto={elige ? "> VER LA CIENCIA" : "  VER LA CIENCIA"} cell={8} ancho={860} alinear="left" color={elige ? X.verde : X.grisOsc} />
          <En alinear="left" size={32}>Believe her… or check the science?</En>
        </div>
      </Ap>
    </Pagina>
  );
};

// ─── 3. Adentro del nudillo ─────────────────────────────────────────────────
const Adentro: React.FC = () => (
  <Pagina gap={26}>
    <Titulo es="ADENTRO DEL NUDILLO" en="Inside your knuckle" cell={8} />
    <Articulacion />
    <Ap desde={35}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 30px", width: 920 }}>
        <Ref color={X.blanco} es="Huesos" en="Bones" />
        <Ref color={X.rosa} es="Cartílago" en="Cartilage" />
        <Ref color={X.azul} es="Líquido" en="Fluid" />
        <Ref color={X.amarillo} es="Gas disuelto" en="Dissolved gas" />
      </div>
    </Ap>
    <Ap desde={120} style={{ marginTop: 8 }}>
      <Bi size={38} es={<>Ese líquido lubrica… y tiene <Am>gas disuelto</Am>, como una soda cerrada.</>} en="The fluid holds dissolved gas, like an unopened soda." />
    </Ap>
  </Pagina>
);

// ─── 4. El crac ─────────────────────────────────────────────────────────────
const ElCrac: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - CRAC_MECANISMO;
  const sep = interpolate(frame, [70, CRAC_MECANISMO - 4, CRAC_MECANISMO], [0, 1.4, 3], clamp);
  const burbuja = interpolate(t, [-2, 6], [0, 1], clamp);
  const presion = interpolate(frame, [70, CRAC_MECANISMO], [1, 0.1], clamp);
  const tiembla = t >= 0 && t < 14 ? Math.sin(t * 2.6) * 22 * (1 - t / 14) : 0;
  return (
    <Pagina gap={20}>
      <div style={{ height: 160, display: "flex", alignItems: "center" }}>
        {t >= 0 && t < 60 ? <PixelTexto texto="¡CRAC!" cell={17} color={X.amarillo} sombra={X.rojo} /> : <Titulo es={t < 0 ? "ESTIRÁS EL DEDO" : "¡UNA BURBUJA!"} en={t < 0 ? "You pull your finger…" : "A gas bubble!"} cell={9} />}
      </div>
      <div style={{ transform: `translateX(${tiembla}px)` }}>
        <Articulacion sep={sep} burbuja={burbuja} gas={1 - burbuja * 0.6} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Bi size={32} alinear="left" es="PRESIÓN" en="Pressure" />
        <BarraVida valor={presion} color={X.verde} ancho={600} />
      </div>
      <div style={{ position: "relative", width: 920, height: 330 }}>
        {t < 0 ? (
          <Ap desde={60}>
            <Bi size={40} es={<>Los huesos se separan y <Am>baja la presión</Am> del líquido.</>} en="The bones move apart and the fluid pressure drops." />
          </Ap>
        ) : (
          <Ap desde={CRAC_MECANISMO + 30}>
            <Bi size={40} es={<>El gas sale del líquido y arma una <Am color={X.cian}>burbuja</Am>. Como al destapar una soda.</>} en="Gas comes out of the fluid and forms a bubble. Like opening a soda." />
          </Ap>
        )}
      </div>
    </Pagina>
  );
};

// ─── 5. El debate ───────────────────────────────────────────────────────────
const MiniBurbuja: React.FC<{ modo: "crece" | "baja" }> = ({ modo }) => {
  const f = (useCurrentFrame() % 45) / 45;
  const r = modo === "crece" ? 1 + Math.min(1, f * 2) * 5 : 6 - Math.min(1, f * 2) * 3;
  return (
    <Rejilla
      cols={15}
      filas={15}
      cell={11}
      color={(x, y) => {
        const d = Math.hypot(x - 7, y - 7);
        if (d > r) return modo === "baja" && Math.abs(d - 6) < 0.5 && (x + y) % 2 === 0 ? X.grisOsc : null;
        if (x === 5 && y === 5) return X.blanco;
        return d > r - 1 ? X.cian : X.azul;
      }}
    />
  );
};

const Debate: React.FC = () => (
  <Pagina gap={30}>
    <Titulo es="¿QUÉ SUENA, EXACTAMENTE?" en="What exactly makes the sound?" cell={9} />
    <Ap desde={25}>
      <Caja color={X.cian} ancho={900} style={{ display: "flex", alignItems: "center", gap: 26, padding: "24px 26px" }}>
        <MiniBurbuja modo="crece" />
        <Bi size={36} alinear="left" es={<><Am>2015, resonancia:</Am> suena cuando la burbuja se forma.</>} en="MRI: when the bubble forms." />
      </Caja>
    </Ap>
    <Ap desde={85}>
      <Caja color={X.naranja} ancho={900} style={{ display: "flex", alignItems: "center", gap: 26, padding: "24px 26px" }}>
        <MiniBurbuja modo="baja" />
        <Bi size={36} alinear="left" es={<><Am>2018, matemática:</Am> suena cuando se desinfla en parte.</>} en="Math model: when it partly collapses." />
      </Caja>
    </Ap>
    <Ap desde={150} style={{ marginTop: 10 }}>
      <Bi size={40} es={<>Todavía se discute el instante. Pero la clave es <Am color={X.cian}>la burbuja</Am>.</>} en="Scientists still debate the moment, but it's all about the bubble." />
    </Ap>
  </Pagina>
);

// ─── 6. Recarga ─────────────────────────────────────────────────────────────
const Recarga: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [25, 150], [0, 1], clamp);
  return (
    <Pagina gap={30}>
      <Titulo es="¿NO SUENA DE NUEVO?" en="Won't crack again?" cell={8} />
      <Puno cell={14} />
      <PixelTexto texto={p < 1 ? `RECARGA ${Math.round(p * 20)} MIN` : "¡LISTO!"} cell={10} color={p < 1 ? X.naranja : X.verde} />
      <BarraVida valor={p} color={X.verde} ancho={800} />
      <Ap desde={35}>
        <Bi size={40} es={<>Hay que esperar <Am>unos 20 minutos</Am> a que el gas se vuelva a disolver.</>} en="It takes about 20 minutes for the gas to dissolve again." />
      </Ap>
    </Pagina>
  );
};

// ─── 7. Jefe final ──────────────────────────────────────────────────────────
const GOLPES = [110, 235];
const JefeFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const recibidos = GOLPES.filter((g) => frame >= g).length;
  const vida = frame < 40 ? frame / 40 : 1 - recibidos / 3;
  const golpe = GOLPES.some((g) => frame >= g && frame < g + 10);
  return (
    <Pagina gap={18}>
      <Titulo es="JEFE FINAL: EL MITO" en="Final boss: the arthritis myth" cell={8} color={X.rojo} />
      <Jefe cell={20} golpe={golpe} />
      <BarraVida valor={vida} color={X.naranja} />
      <Ap desde={GOLPES[0]} style={{ marginTop: 8 }}>
        <Caja color={X.verde} ancho={900} style={{ padding: "18px 24px" }}>
          <Bi size={35} alinear="left" es={<><Am>Estudio 1990:</Am> 300 personas. Artritis de mano, igual en los que se crujen y los que no.</>} en="300 people: same arthritis rate, crackers or not." />
        </Caja>
      </Ap>
      <Ap desde={GOLPES[1]} style={{ marginTop: 8 }}>
        <Caja color={X.verde} ancho={900} style={{ padding: "18px 24px" }}>
          <Bi size={35} alinear="left" es={<><Am>Estudio 2011:</Am> artrosis de mano en 18% de los que se crujen y 21,5% del resto.</>} en="Hand osteoarthritis: 18% of crackers vs 21.5% of the rest." />
        </Caja>
      </Ap>
    </Pagina>
  );
};

// ─── 8. El golpe final: Donald Unger ────────────────────────────────────────
const KO = 205;
const Unger: React.FC = () => {
  const frame = useCurrentFrame();
  const anios = Math.round(interpolate(frame, [40, 130], [0, 50], clamp));
  return (
    <Pagina gap={22}>
      <Titulo es="GOLPE FINAL" en="The final blow" cell={11} />
      <Bi size={38} es={<>El Dr. Unger se crujió <Am>solo la mano izquierda</Am>, 2 veces por día.</>} en="Dr. Unger cracked only his left hand, twice a day." />
      <div style={{ display: "flex", gap: 70, alignItems: "flex-start", marginTop: 50 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Puno cell={9} crac={frame > 40 && frame < 130 && frame % 12 < 6 ? 0.4 : 0} />
          <Bi size={32} es="IZQUIERDA: crac" en="Left" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ transform: "scaleX(-1)" }}>
            <Puno cell={9} />
          </div>
          <Bi size={32} es="DERECHA: nada" en="Right" />
        </div>
      </div>
      <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {frame < KO ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PixelTexto texto={`${anios} AÑOS`} cell={13} color={X.cian} />
            <En>{anios} years</En>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <Jefe cell={9} ko golpe={frame < KO + 10} />
            <PixelTexto texto="K.O.!" cell={15} color={X.amarillo} ancho={460} />
          </div>
        )}
      </div>
      <Ap desde={145}>
        <Bi size={34} es={<>En 50 años: <Am color={X.verde}>sin artritis en ninguna</Am>.<br />Es 1 caso, pero coincide con los estudios.</>} en="50 years, no arthritis in either hand. Just one case, but it matches the studies." />
      </Ap>
    </Pagina>
  );
};

// ─── 9. Alerta ──────────────────────────────────────────────────────────────
const Alerta: React.FC = () => (
  <Pagina gap={34}>
    <Titulo es="OJO: CONSULTÁ SI:" en="See a doctor if…" cell={9} color={X.rojo} />
    <div style={{ display: "flex", flexDirection: "column", gap: 30, width: 900, marginTop: 10 }}>
      {[
        { es: "Te duele al crujir", en: "It hurts when it cracks" },
        { es: "Se hincha o se enrojece", en: "It gets swollen or red" },
        { es: "Se traba o no lo podés mover", en: "It locks or won't move" },
      ].map((x, i) => (
        <Ap key={x.es} desde={20 + i * 30}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <PixelTexto texto="!" cell={11} color={X.rojo} ancho={66} />
            <Bi size={42} alinear="left" es={x.es} en={x.en} />
          </div>
        </Ap>
      ))}
    </div>
    <Ap desde={115} style={{ marginTop: 10 }}>
      <Caja color={X.amarillo} ancho={900} style={{ padding: "22px 24px" }}>
        <Bi size={37} es="Y no lo fuerces: un tirón brusco sí puede lastimar." en="Don't force it: yanking hard can hurt you." />
      </Caja>
    </Ap>
  </Pagina>
);

// ─── 10. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={26}>
    <Titulo es="NO SE GASTAN TUS HUESOS: SON BURBUJAS" en="Your bones aren't wearing out: it's bubbles" cell={9} />
    <Ap desde={30}>
      <Caja color={X.rosa} ancho={900} style={{ padding: "22px 24px" }}>
        <Bi size={42} es="Mandáselo al que siempre te reta por crujirte los dedos 😏" en="Send it to whoever always tells you off" />
      </Caja>
    </Ap>
    <Ap desde={70}>
      <Parpadea periodo={16}>
        <PixelTexto texto="¿VOS TE LOS CRUJÍS?" cell={8} color={X.cian} />
      </Parpadea>
      <En size={34}>Do you crack yours?</En>
    </Ap>
    <Ap desde={90}>
      <div style={{ display: "flex", gap: 30 }}>
        <Caja color={X.verde} fondo={X.verdeOsc} ancho={400} style={{ display: "flex", justifyContent: "center" }}>
          <PixelTexto texto="GUARDALO" cell={6} ancho={350} />
        </Caja>
        <Caja color={X.cian} fondo={X.azul} ancho={400} style={{ display: "flex", justifyContent: "center" }}>
          <PixelTexto texto="COMPARTILO" cell={6} ancho={360} />
        </Caja>
      </div>
    </Ap>
    <Ap desde={90}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: X.gris, textAlign: "center" }}>Esto no reemplaza la consulta con tu médico.</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: X.gris, textAlign: "center" }}>Not a substitute for medical advice.</div>
    </Ap>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "abuela", seg: 8, Escena: LaAbuela },
  { id: "adentro", seg: 10, Escena: Adentro },
  { id: "crac", seg: 13, Escena: ElCrac },
  { id: "debate", seg: 10, Escena: Debate },
  { id: "recarga", seg: 7, Escena: Recarga },
  { id: "jefe", seg: 13, Escena: JefeFinal },
  { id: "unger", seg: 10, Escena: Unger },
  { id: "alerta", seg: 6, Escena: Alerta },
  { id: "cierre", seg: 7, Escena: Cierre },
];

export const DURACION_NUDILLOS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const CrujidoNudillos: React.FC = () => (
  <ReelPixel
    paginas={PAGINAS}
    fps={FPS}
    // Música chiptune original: scripts/chiptune.py --paginas 6,8,10,13,10,7,13,10,6,7 --bpm 126 --tono 4
    // + efecto "crac" sintetizado: scripts/crac.py --momentos 0.9,31 (6+8+10 s de páginas previas + 7 s)
    musica={staticFile("audio/nudillos-chiptune.mp3")}
  />
);
