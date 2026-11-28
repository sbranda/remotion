// Reel de 90 s: reflujo, gastritis y Helicobacter pylori. Estilo pixel art retro.
import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Aparece, BarraVida, Caja, Pagina, Parpadea, PixelTexto, ReelPixel, Rejilla, Texto, Tipea, X } from "../salud/pixel";

const FPS = 30;

// ─── El estómago en píxeles ────────────────────────────────────────────────
const COLS = 40;
const FILAS = 34;

const esEsofago = (x: number, y: number) => x >= 17 && x <= 21 && y >= 0 && y <= 12;
const esEstomago = (x: number, y: number) => ((x - 19) / 14) ** 2 + ((y - 22) / 10) ** 2 <= 1;
const esDuodeno = (x: number, y: number) => x >= 30 && x <= 39 && y >= 25 && y <= 28;
const adentro = (x: number, y: number) => esEsofago(x, y) || esEstomago(x, y) || esDuodeno(x, y);
const borde = (x: number, y: number) => adentro(x, y) && (!adentro(x + 1, y) || !adentro(x - 1, y) || !adentro(x, y + 1) || !adentro(x, y - 1));
const cercaBorde = (x: number, y: number) => adentro(x, y) && !borde(x, y) && (borde(x + 1, y) || borde(x - 1, y) || borde(x, y + 1) || borde(x, y - 1));

const Estomago: React.FC<{ acido?: number; moco?: number; abre?: number; reflujo?: number; inflama?: number; bichos?: number; cell?: number }> = ({
  acido = 0.5,
  moco = 0,
  abre = 0,
  reflujo = 0,
  inflama = 0,
  bichos = 0,
  cell = 20,
}) => {
  const frame = useCurrentFrame();
  const paso = Math.floor(frame / 6);
  const nivel = Math.round(32 - acido * 10);
  const tope = Math.round(12 - reflujo * 12);
  const color = (x: number, y: number) => {
    if (!adentro(x, y)) return null;
    // esfínter (la "puerta" entre el esófago y el estómago)
    if (y === 12 && x >= 18 && x <= 20 && abre < 0.5) return X.rojo;
    if (borde(x, y)) {
      if (inflama > 0 && esEstomago(x, y) && !esEsofago(x, y)) return (x + y + paso) % 3 === 0 ? X.naranja : X.rojo;
      return X.rosa;
    }
    if (moco > 0 && cercaBorde(x, y) && esEstomago(x, y) && !esEsofago(x, y)) return "#ffd6e7";
    const ola = (x + paso) % 6 < 3 ? 0 : 1;
    if (esEstomago(x, y) && !esEsofago(x, y) && y >= nivel + ola) return (x + y) % 2 ? X.verde : X.verdeOsc;
    if (esEsofago(x, y) && reflujo > 0 && y >= tope + ola && y < 12) return (x + y) % 2 ? X.verde : X.verdeOsc;
    return X.violeta;
  };
  const posBichos = [
    [8, 25],
    [12, 30],
    [26, 30],
    [30, 23],
    [9, 19],
  ];
  return (
    <Rejilla cols={COLS} filas={FILAS} cell={cell} color={color}>
      {posBichos.slice(0, Math.round(bichos * posBichos.length)).map(([bx, by], i) => {
        const dx = Math.floor((frame + i * 9) / 10) % 2;
        return (
          <g key={i} transform={`translate(${(bx + dx) * cell} ${by * cell})`}>
            <rect x={-cell * 1.5} y={-cell * 1.5} width={cell * 5} height={cell * 4} fill={X.cian} opacity={0.35} />
            <rect x={0} y={0} width={cell} height={cell} fill={X.amarillo} />
            <rect x={cell} y={-cell} width={cell} height={cell} fill={X.amarillo} />
            <rect x={cell * 2} y={0} width={cell} height={cell} fill={X.amarillo} />
            <rect x={cell * 3} y={-cell} width={cell} height={cell} fill={X.amarillo} />
          </g>
        );
      })}
    </Rejilla>
  );
};

// ─── El jefe: Helicobacter pylori ──────────────────────────────────────────
const Jefe: React.FC<{ cell?: number; golpe?: boolean; ko?: boolean }> = ({ cell = 16, golpe = false, ko = false }) => {
  const frame = useCurrentFrame();
  const ondula = Math.floor(frame / 5);
  const cuerpo = (x: number, y: number) => {
    // cara enojada
    if (!ko) {
      if ((x === 4 || x === 7) && y === 6) return X.blanco;
      if ((x === 4 || x === 7) && y === 7) return X.rojo;
      if (y === 5 && (x === 3 || x === 8)) return X.fondo;
      if (y === 4 && (x === 4 || x === 7)) return X.fondo;
    } else {
      if ((x === 4 || x === 7) && y === 7) return X.blanco;
    }
    // cuerpo en espiral
    for (let i = 0; i <= 22; i++) {
      const cy = 8 + Math.round(3 * Math.sin((i + ondula * 0.5) / 2.2));
      if (x === i + 3 && (y === cy || y === cy + 1 || y === cy + 2)) return golpe ? X.blanco : ko ? X.grisOsc : X.verdeOsc;
    }
    // flagelos que se mueven
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 8; k++) {
        const fx = 26 + k;
        const fy = 6 + j * 3 + Math.round(Math.sin((k + ondula + j) / 1.5));
        if (x === fx && y === fy) return ko ? X.grisOsc : X.verde;
      }
    return null;
  };
  return <Rejilla cols={36} filas={18} cell={cell} color={cuerpo} />;
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={40} centro>
    <Tipea texto="NIVEL 1: TU ESTÓMAGO" desde={0} vel={1.2} cell={12} color={X.amarillo} />
    <Aparece desde={35}>
      <PixelTexto texto="¿ARDOR? ¿ACIDEZ? ¿TE SUENA?" cell={9} color={X.blanco} />
    </Aparece>
    <Aparece desde={80}>
      <Parpadea periodo={12}>
        <PixelTexto texto="> PRESS START" cell={8} color={X.cian} />
      </Parpadea>
    </Aparece>
  </Pagina>
);

// ─── 2. El estómago ─────────────────────────────────────────────────────────
const EstomagoEscena: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20}>
      <PixelTexto texto="UN TANQUE DE ÁCIDO" cell={10} color={X.verde} />
      <Estomago acido={0.55} moco={frame > 150 ? 1 : 0} cell={19} />
      <Aparece desde={40}>
        <Texto size={37}>Tu estómago fabrica un ácido fuertísimo para digerir.</Texto>
      </Aparece>
      <Aparece desde={150}>
        <Texto size={37} color={X.rosa}>
          ¿Cómo no se daña? Lo protege una capa de moco.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 3. Reflujo ─────────────────────────────────────────────────────────────
const Reflujo: React.FC = () => {
  const frame = useCurrentFrame();
  const abre = frame > 90 ? 1 : 0;
  const reflujo = Math.max(0, Math.min(1, (frame - 100) / 90));
  return (
    <Pagina gap={18}>
      <PixelTexto texto="REFLUJO" cell={12} color={X.naranja} />
      <Estomago acido={0.55} abre={abre} reflujo={reflujo} cell={19} />
      <Aparece desde={30}>
        <Texto size={35}>Arriba hay una “puerta” que deja bajar la comida… y no deja subir el ácido.</Texto>
      </Aparece>
      <Aparece desde={190}>
        <Caja color={X.naranja} ancho={900}>
          <Texto size={33} alinear="left">
            Si la puerta falla, el ácido sube: ardor en el pecho, gusto amargo, tos o ronquera.
          </Texto>
        </Caja>
      </Aparece>
    </Pagina>
  );
};

// ─── 4. Gastritis ───────────────────────────────────────────────────────────
const Gastritis: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <Pagina gap={18}>
    <PixelTexto texto="GASTRITIS" cell={12} color={X.rojo} />
    <Estomago acido={0.45} inflama={1} bichos={frame > 160 ? 1 : 0} cell={17} />
    <Aparece desde={30}>
      <Texto size={35}>Se inflama la pared del estómago: ardor en la boca del estómago, náuseas, te llenás rápido.</Texto>
    </Aparece>
    <Aparece desde={160}>
      <Caja color={X.rojo} ancho={900}>
        <Texto size={33} alinear="left">
          Causas: antiinflamatorios (ibuprofeno, aspirina), alcohol, tabaco… y un villano 👇
        </Texto>
      </Caja>
    </Aparece>
  </Pagina>
  );
};

// ─── 5. El jefe final ───────────────────────────────────────────────────────
const JefeFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const vida = Math.min(1, frame / 40);
  return (
    <Pagina gap={14}>
      <Parpadea periodo={10}>
        <PixelTexto texto="¡APARECE EL JEFE!" cell={10} color={X.rojo} />
      </Parpadea>
      <Aparece desde={15}>
        <Jefe cell={16} />
      </Aparece>
      <Aparece desde={25}>
        <PixelTexto texto="HELICOBACTER PYLORI" cell={7} color={X.verde} />
      </Aparece>
      <BarraVida valor={vida} color={X.verde} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { t: "FORMA: espiral. Se entierra en el moco.", d: 60 },
          { t: "ESCUDO: neutraliza el ácido a su alrededor.", d: 120 },
          { t: "LO TIENE: 1 de cada 2 personas en el mundo.", d: 180 },
          { t: "SE CONTAGIA: de chico, por agua, comida o contacto.", d: 240 },
          { t: "DAÑO: gastritis, úlceras y más riesgo de cáncer de estómago.", d: 300 },
        ].map((x) => (
          <Aparece key={x.t} desde={x.d}>
            <Texto size={31} alinear="left">
              <span style={{ color: X.amarillo }}>{x.t.split(":")[0]}:</span>
              {x.t.slice(x.t.indexOf(":") + 1)}
            </Texto>
          </Aparece>
        ))}
      </div>
      <Aparece desde={370}>
        <Texto size={28} color={X.gris}>
          Muchos no tienen síntomas.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 6. Cómo se vence ───────────────────────────────────────────────────────
const Vencer: React.FC = () => {
  const frame = useCurrentFrame();
  const golpes = [70, 130, 190];
  const recibidos = golpes.filter((g) => frame >= g).length;
  const vida = 1 - recibidos / 3;
  const golpe = golpes.some((g) => frame >= g && frame < g + 8);
  const ko = frame >= 210;
  return (
    <Pagina gap={16}>
      <PixelTexto texto="¿CÓMO SE VENCE?" cell={10} color={X.cian} />
      <div style={{ transform: golpe ? `translateX(${frame % 2 ? 10 : -10}px)` : undefined }}>
        <Jefe cell={12} golpe={golpe} ko={ko} />
      </div>
      <BarraVida valor={vida} color={X.verde} />
      <Aparece desde={20}>
        <Texto size={33}>🔍 Se detecta con un test de aliento, de materia fecal o una endoscopía.</Texto>
      </Aparece>
      <Aparece desde={70}>
        <Caja color={X.cian} ancho={900}>
          <Texto size={33} alinear="left">
            💊 COMBO: antibióticos + protector gástrico, unas 2 semanas. ¡Terminalo entero!
          </Texto>
        </Caja>
      </Aparece>
      {ko && (
        <Aparece desde={210}>
          <PixelTexto texto="K.O.!" cell={16} color={X.amarillo} />
        </Aparece>
      )}
    </Pagina>
  );
};

// ─── 7. Power-ups contra el reflujo ─────────────────────────────────────────
const PowerUps: React.FC = () => (
  <Pagina gap={18}>
    <PixelTexto texto="POWER-UPS" cell={12} color={X.verde} />
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 920 }}>
      {[
        "Comidas chicas, sin llenarte de más",
        "Cená 3 horas antes de acostarte",
        "Levantá la cabecera de la cama",
        "Menos alcohol y cigarrillo",
        "Ojo con frituras, chocolate, café y picante",
        "Ropa que no apriete la panza",
        "Antiinflamatorios, solo si te los indican",
      ].map((t, i) => (
        <Aparece key={t} desde={20 + i * 40}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <PixelTexto texto="+1" cell={5} color={X.amarillo} ancho={60} alinear="left" />
            <Texto size={35} alinear="left">
              {t}
            </Texto>
          </div>
        </Aparece>
      ))}
    </div>
  </Pagina>
);

// ─── 8. Señales de alarma ───────────────────────────────────────────────────
const Alarma: React.FC = () => (
  <Pagina gap={18}>
    <Parpadea periodo={12}>
      <PixelTexto texto="¡ALERTA!" cell={14} color={X.rojo} />
    </Parpadea>
    <Texto size={34} color={X.amarillo}>
      Consultá pronto si:
    </Texto>
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 920 }}>
      {["Te cuesta tragar", "Vomitás sangre o algo como borra de café", "La materia fecal sale negra", "Bajás de peso sin querer", "Tenés más de 50 y los síntomas son nuevos"].map((t, i) => (
        <Aparece key={t} desde={20 + i * 25}>
          <Texto size={35} alinear="left">
            <span style={{ color: X.rojo }}>!</span> {t}
          </Texto>
        </Aparece>
      ))}
    </div>
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={30} centro>
    <PixelTexto texto="¿CONTINUE?" cell={12} color={X.amarillo} />
    <Parpadea periodo={10}>
      <PixelTexto texto="> SÍ: CUIDÁ TU ESTÓMAGO" cell={7} color={X.cian} />
    </Parpadea>
    <div style={{ display: "flex", gap: 30 }}>
      <Caja color={X.verde} fondo={X.verdeOsc} ancho={360} style={{ display: "flex", justifyContent: "center" }}>
        <PixelTexto texto="GUARDALO" cell={6} color={X.blanco} ancho={300} />
      </Caja>
      <Caja color={X.cian} fondo={X.azul} ancho={360} style={{ display: "flex", justifyContent: "center" }}>
        <PixelTexto texto="COMPARTILO" cell={6} color={X.blanco} ancho={330} />
      </Caja>
    </div>
    <Texto size={24} color={X.gris}>
      Esto no reemplaza la consulta con tu médico.
    </Texto>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 5, Escena: Gancho },
  { id: "estomago", seg: 10, Escena: EstomagoEscena },
  { id: "reflujo", seg: 13, Escena: Reflujo },
  { id: "gastritis", seg: 11, Escena: Gastritis },
  { id: "jefe", seg: 15, Escena: JefeFinal },
  { id: "vencer", seg: 10, Escena: Vencer },
  { id: "powerUps", seg: 12, Escena: PowerUps },
  { id: "alarma", seg: 8, Escena: Alarma },
  { id: "cierre", seg: 6, Escena: Cierre },
];

export const DURACION_REFLUJO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const ReflujoGastritis: React.FC = () => (
  <ReelPixel
    paginas={PAGINAS}
    fps={FPS}
    // Música chiptune original: scripts/chiptune.py --paginas 5,10,13,11,15,10,12,8,6 --bpm 132 --tono 2
    musica={staticFile("audio/reflujo-chiptune.mp3")}
  />
);
