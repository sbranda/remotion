// Reel de 90 s: vértigo posicional paroxístico benigno (VPPB), "los cristalitos del oído".
// Estilo 3D: oído interno en three.js (@remotion/three) dentro del marco neón (ReelPop).
// Render con --gl=swangle (3D por software, sin placa de video).
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Boton, Chico, Emoji, Fila, Golpe, Grande, Marcador, P, Pagina, ReelPop, SANS, Vidrio, clamp, suave, useSacudida } from "../salud/pop";

const FPS = 30;
const HUESO = "#f3d9b1";
const CRISTAL = "#fff6c2";
const LIQUIDO = "#3ad7ff";
const OSC = "rgba(7,22,48,0.84)"; // fondo oscuro para que los textos se lean sobre el 3D

// ─── Geometría del oído interno ──────────────────────────────────────────────
// Ejes: x = hacia afuera (oreja), y = arriba, z = hacia adelante (cara).

type Canal = { nombre: string; centro: THREE.Vector3; ex: THREE.Vector3; ey: THREE.Vector3; ez: THREE.Vector3; R: number };

const RADIO_CANAL = 1.05;
const TUBO = 0.11;
// Cada canal es un aro abierto (270°): el hueco mira hacia el vestíbulo.
const TH0 = -Math.PI / 4; // extremo con la ampolla (donde está el sensor)
const ARCO = 1.5 * Math.PI;

const armarCanal = (nombre: string, dir: [number, number, number], normal: [number, number, number]): Canal => {
  const ey = new THREE.Vector3(...dir).normalize();
  const n = new THREE.Vector3(...normal);
  const ez = n.sub(ey.clone().multiplyScalar(n.dot(ey))).normalize();
  const ex = new THREE.Vector3().crossVectors(ey, ez).normalize();
  const centro = ey.clone().multiplyScalar(1.55);
  return { nombre, centro, ex, ey, ez, R: RADIO_CANAL };
};

const CANALES = {
  anterior: armarCanal("anterior", [0.15, 1, 0.55], [1, 0, -1]),
  posterior: armarCanal("posterior", [0.15, 0.55, -1], [1, 0, 1]),
  lateral: armarCanal("lateral", [1, 0.15, -0.1], [0, 1, 0]),
};

/** Punto sobre el canal (ángulo en el plano del aro), en coordenadas del oído */
const puntoCanal = (c: Canal, th: number, r = c.R) =>
  c.centro.clone().add(c.ex.clone().multiplyScalar(r * Math.cos(th))).add(c.ey.clone().multiplyScalar(r * Math.sin(th)));

const cuaternionCanal = (c: Canal) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(c.ex, c.ey, c.ez));

/** Utrículo: zona de arriba del vestíbulo donde viven los cristales */
const CRISTALES = Array.from({ length: 14 }).map((_, i) => {
  const a = i * 2.4;
  const r = 0.12 + ((i * 37) % 10) * 0.032;
  return { pos: new THREE.Vector3(0.1 + Math.cos(a) * r, 0.58, -0.05 + Math.sin(a) * r * 0.9), giro: i * 0.7, suelto: i % 3 === 0 };
});

const useGeometrias = () =>
  useMemo(() => {
    const canal = new THREE.TorusGeometry(RADIO_CANAL, TUBO, 18, 90, ARCO);
    // Cóclea: espiral que se achica (2,5 vueltas)
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const a = t * 2.5 * Math.PI * 2;
      const r = 0.75 * (1 - 0.7 * t);
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, t * 0.55));
    }
    const coclea = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.16, 14, false);
    const cristal = new THREE.OctahedronGeometry(0.075);
    return { canal, coclea, cristal };
  }, []);

/** Hueso translúcido para ver lo de adentro */
const Hueso: React.FC<{ color?: string; opacidad?: number; brillo?: string }> = ({ color = HUESO, opacidad = 0.55, brillo = "#000000" }) => (
  <meshStandardMaterial color={color} roughness={0.45} metalness={0.05} transparent opacity={opacidad} emissive={brillo} depthWrite={false} />
);

type ModoCristal = (i: number, base: THREE.Vector3) => THREE.Vector3;

const OidoInterno: React.FC<{
  rot: [number, number, number];
  escala?: number;
  posicion?: [number, number, number];
  resaltar?: keyof typeof CANALES | "utriculo" | "coclea" | null;
  cristales?: ModoCristal;
  verCristales?: boolean;
}> = ({ rot, escala = 1, posicion = [0, 0, 0], resaltar = null, cristales, verCristales = true }) => {
  const frame = useCurrentFrame();
  const g = useGeometrias();
  const pulso = 0.5 + 0.5 * Math.sin(frame / 5);
  return (
    <group rotation={rot} scale={escala} position={posicion}>
      {/* Vestíbulo */}
      <mesh scale={[0.62, 0.72, 0.8]}>
        <sphereGeometry args={[1, 40, 30]} />
        <Hueso brillo={resaltar === "utriculo" ? "#3a2a00" : "#000000"} />
      </mesh>
      {/* Canales semicirculares con su ampolla */}
      {(Object.keys(CANALES) as (keyof typeof CANALES)[]).map((k) => {
        const c = CANALES[k];
        const on = resaltar === k;
        const amp = puntoCanal(c, TH0 + 0.12);
        return (
          <group key={k}>
            <mesh geometry={g.canal} position={c.centro} quaternion={cuaternionCanal(c)} rotation-z={0}>
              <Hueso color={on ? P.amarillo : HUESO} opacidad={on ? 0.85 : 0.55} brillo={on ? `rgb(${Math.round(90 * pulso)},60,0)` : "#000000"} />
            </mesh>
            <mesh position={amp} scale={0.22}>
              <sphereGeometry args={[1, 20, 16]} />
              <Hueso color={on ? P.amarillo : HUESO} opacidad={0.6} />
            </mesh>
          </group>
        );
      })}
      {/* Cóclea (audición) */}
      <mesh geometry={g.coclea} position={[-0.35, -0.55, 0.85]} rotation={[0.2, -0.9, 0.3]}>
        <Hueso color={resaltar === "coclea" ? P.cian : "#f0c9a0"} opacidad={0.7} brillo={resaltar === "coclea" ? "#00303a" : "#000000"} />
      </mesh>
      {/* Cristales (otoconias) */}
      {verCristales &&
        CRISTALES.map((c, i) => {
          const p = cristales ? cristales(i, c.pos) : c.pos;
          return (
            <mesh key={i} geometry={g.cristal} position={p} rotation={[c.giro + frame / 20, c.giro, 0]}>
              <meshStandardMaterial color={CRISTAL} emissive="#a08a20" roughness={0.2} metalness={0.3} depthTest={false} />
            </mesh>
          );
        })}
    </group>
  );
};

const Luces: React.FC = () => (
  <>
    <ambientLight intensity={0.7} />
    <pointLight position={[5, 6, 8]} intensity={260} color="#ffffff" />
    <pointLight position={[-6, -3, 4]} intensity={120} color={P.cian} />
    <pointLight position={[0, -6, -4]} intensity={80} color={P.violeta} />
  </>
);

/** Lienzo 3D a pantalla completa (debajo de los textos) */
const Lienzo: React.FC<{ children: React.ReactNode; z?: number; fov?: number; y?: number }> = ({ children, z = 8, fov = 45, y = 0 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, y, z], fov }} gl={{ antialias: true }}>
        <Luces />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Proyecta un punto 3D a la pantalla (para poner etiquetas encima del modelo) */
const proyectar = (p: THREE.Vector3, rot: [number, number, number], escala: number, posicion: [number, number, number], z: number, fov: number, w: number, h: number) => {
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 100);
  cam.position.set(0, 0, z);
  cam.updateMatrixWorld();
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...posicion), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(escala, escala, escala));
  const v = p.clone().applyMatrix4(m).project(cam);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};

const Etiqueta: React.FC<{ x: number; y: number; dx: number; dy: number; desde: number; color: string; children: React.ReactNode }> = ({ x, y, dx, dy, desde, color, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 12], [0, 1], { ...clamp, easing: suave });
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <line x1={x} y1={y} x2={x + dx * p} y2={y + dy * p} stroke={color} strokeWidth={5} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
        <circle cx={x} cy={y} r={11 * p} fill={color} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x + dx,
          top: y + dy,
          transform: `translate(${dx < 0 ? "-100%" : "0"}, -50%) scale(${p})`,
          transformOrigin: dx < 0 ? "right center" : "left center",
          opacity: p,
          background: "rgba(7,22,48,0.85)",
          border: `3px solid ${color}`,
          borderRadius: 18,
          padding: "8px 18px",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 38,
          color: P.texto,
          whiteSpace: "nowrap",
          boxShadow: `0 0 24px ${color}66`,
        }}
      >
        {children}
      </div>
    </>
  );
};

// ─── 1. Gancho: el cuarto gira ───────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const vuelta = interpolate(frame, [40, 70], [0, 1], { ...clamp, easing: suave });
  const giro = frame < 40 ? 0 : Math.sin((frame - 40) / 3) * 9 * (1 - interpolate(frame, [70, 200], [0, 0.6], clamp));
  const s = useSacudida(42, 18, 20);
  return (
    <AbsoluteFill>
      <Lienzo z={15}>
        {/* Una habitación de alambre que da vueltas */}
        <group rotation={[0.25 * vuelta, frame < 40 ? 0 : (frame - 40) / 9, 0.45 * Math.sin(frame / 14) * vuelta]}>
          <mesh>
            <boxGeometry args={[5.2, 5.2, 6]} />
            <meshStandardMaterial color={P.violeta} wireframe transparent opacity={0.5} />
          </mesh>
          {/* la cama */}
          <mesh position={[0, -2.35, 0]}>
            <boxGeometry args={[3.2, 0.5, 4]} />
            <meshStandardMaterial color="#25407a" />
          </mesh>
          <mesh position={[0, -1.95, -1.4]}>
            <boxGeometry args={[2.2, 0.35, 0.9]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      </Lienzo>
      <Pagina>
        <div style={{ transform: `translateX(${s}px) rotate(${giro * 0.4}deg)`, marginTop: 40 }}>
          <Golpe desde={4}>
            <Grande size={86}>Te das vuelta en la cama…</Grande>
          </Golpe>
        </div>
        <div style={{ transform: `rotate(${giro}deg)`, marginTop: 520 }}>
          <Golpe desde={44} giro={-12}>
            <Grande size={120} color={P.amarillo}>
              ¡y TODO gira! 🌀
            </Grande>
          </Golpe>
        </div>
        <Golpe desde={120}>
          <Chico size={44} color={P.texto2}>
            La culpa la tienen unos cristalitos del oído.
          </Chico>
        </Golpe>
      </Pagina>
    </AbsoluteFill>
  );
};

// ─── 2. Qué es ───────────────────────────────────────────────────────────────
const QueEs: React.FC = () => {
  const frame = useCurrentFrame();
  const entra = interpolate(frame, [0, 30], [0.2, 1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill>
      <Lienzo z={9}>
        <OidoInterno rot={[0.3, -0.6 + frame / 50, 0]} escala={1.0 * entra} posicion={[0, 0.2, 0]} />
      </Lienzo>
      <Pagina>
        <Golpe desde={6}>
          <Grande size={76}>
            Se llama <Marcador desde={20} color={P.amarillo}>VPPB</Marcador>
          </Grande>
        </Golpe>
        <Golpe desde={30}>
          <Chico size={40} color={P.texto2}>
            Vértigo Posicional Paroxístico Benigno
          </Chico>
        </Golpe>
      </Pagina>
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Golpe desde={120}>
          <Vidrio color={P.verde} style={{ background: OSC, padding: "16px 30px" }}>
            <Chico size={44}>
              Es la causa <b style={{ color: P.verde }}>más común</b> de vértigo 🌀
            </Chico>
          </Vidrio>
        </Golpe>
        <Golpe desde={185}>
          <Chico size={38} color={P.texto2}>
            Y nace acá: en el oído interno 👆
          </Chico>
        </Golpe>
      </div>
    </AbsoluteFill>
  );
};

// ─── 3. Anatomía con etiquetas ──────────────────────────────────────────────
const Anatomia: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rot: [number, number, number] = [0.25, -0.75 + Math.sin(frame / 60) * 0.12, 0];
  const esc = 1.05;
  const pos: [number, number, number] = [0.3, 0.2, 0];
  const Z = 9;
  const FOV = 45;
  const pr = (v: THREE.Vector3) => proyectar(v, rot, esc, pos, Z, FOV, width, height);
  const resaltar = frame < 100 ? "coclea" : frame < 220 ? "anterior" : "utriculo";
  const pCoclea = pr(new THREE.Vector3(-0.35, -0.55, 0.85));
  const pCanal = pr(puntoCanal(CANALES.anterior, Math.PI / 2 + 0.3));
  const pCanal2 = pr(puntoCanal(CANALES.posterior, Math.PI / 2));
  const pCanal3 = pr(puntoCanal(CANALES.lateral, Math.PI / 2));
  const pUtr = pr(new THREE.Vector3(0.1, 0.6, 0));
  return (
    <AbsoluteFill>
      <Lienzo z={Z} fov={FOV}>
        <OidoInterno rot={rot} escala={esc} posicion={pos} resaltar={resaltar} />
      </Lienzo>
      <Pagina>
        <Golpe desde={0}>
          <Grande size={70}>Tu oído interno 👂</Grande>
        </Golpe>
      </Pagina>
      <Etiqueta x={pCoclea.x} y={pCoclea.y} dx={-40} dy={40} desde={15} color={P.cian}>
        Cóclea: oír 🎵
      </Etiqueta>
      {frame >= 100 && (
        <>
          <Etiqueta x={pCanal.x} y={pCanal.y} dx={120} dy={70} desde={105} color={P.amarillo}>
            3 canales
          </Etiqueta>
          {[pCanal2, pCanal3].map((p, i) => (
            <svg key={i} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
              <circle cx={p.x} cy={p.y} r={11 * interpolate(frame, [115 + i * 8, 125 + i * 8], [0, 1], clamp)} fill={P.amarillo} />
            </svg>
          ))}
        </>
      )}
      {frame >= 220 && (
        <Etiqueta x={pUtr.x} y={pUtr.y} dx={140} dy={-180} desde={222} color={P.verde}>
          Utrículo ✨
        </Etiqueta>
      )}
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <Vidrio color={frame < 100 ? P.cian : frame < 220 ? P.amarillo : P.verde} style={{ background: OSC, padding: "16px 30px", width: 900 }}>
          <Chico size={40}>
            {frame < 100
              ? "Una parte sirve para escuchar…"
              : frame < 220
                ? "…y 3 canales con líquido detectan cuando girás la cabeza 🔄"
                : "…y el utrículo siente la gravedad, con cristales"}
          </Chico>
        </Vidrio>
      </div>
    </AbsoluteFill>
  );
};

// ─── 4. Los cristales en su lugar ───────────────────────────────────────────
const Cristales: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.0, 1.7], { ...clamp, easing: suave });
  const baja = interpolate(frame, [0, 60], [0.2, -0.3], { ...clamp, easing: suave });
  const inclina = interpolate(frame, [130, 160, 200, 230], [0, 0.35, 0.35, 0], clamp);
  return (
    <AbsoluteFill>
      <Lienzo z={9}>
        <OidoInterno
          rot={[0.7, -0.4 + frame / 200, inclina]}
          escala={zoom}
          posicion={[0, baja, 0]}
          resaltar="utriculo"
          cristales={(i, b) => new THREE.Vector3(b.x + inclina * 0.25, b.y + Math.sin(frame / 8 + i) * 0.01, b.z)}
        />
      </Lienzo>
      <Pagina>
        <Golpe desde={4}>
          <Grande size={70}>
            Los <Marcador desde={18} color={P.amarillo}>cristalitos</Marcador> ✨
          </Grande>
        </Golpe>
        <Golpe desde={30}>
          <Chico size={40} color={P.texto2}>
            Se llaman otoconias: piedritas de carbonato de calcio, más chicas que un grano de arena.
          </Chico>
        </Golpe>
      </Pagina>
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <Golpe desde={120}>
          <Vidrio color={P.verde} style={{ background: OSC, padding: "16px 30px", width: 900 }}>
            <Chico size={40}>
              Cuando inclinás la cabeza, su peso le avisa al cerebro <b style={{ color: P.verde }}>para dónde es abajo</b> ⬇️
            </Chico>
          </Vidrio>
        </Golpe>
      </div>
    </AbsoluteFill>
  );
};

// ─── 5. Se sueltan y caen al canal posterior ───────────────────────────────
const SeSueltan: React.FC = () => {
  const frame = useCurrentFrame();
  const c = CANALES.posterior;
  const destino = (k: number) => puntoCanal(c, Math.PI + 0.35 + k * 0.09);
  return (
    <AbsoluteFill>
      <Lienzo z={9}>
        <OidoInterno
          rot={[0.35, -1.6 + frame / 260, 0]}
          escala={1.0}
          posicion={[0.4, 0.2, 0]}
          resaltar="posterior"
          cristales={(i, b) => {
            if (!CRISTALES[i].suelto) return b;
            const k = Math.floor(i / 3);
            const t = interpolate(frame, [30 + k * 12, 110 + k * 12], [0, 1], { ...clamp, easing: (x) => x * x });
            // pasan por la entrada del canal y bajan al fondo
            const entrada = puntoCanal(c, TH0 + ARCO + 0.15);
            const p1 = b.clone().lerp(entrada, Math.min(1, t * 2));
            return t < 0.5 ? p1 : entrada.clone().lerp(destino(k), (t - 0.5) * 2);
          }}
        />
      </Lienzo>
      <Pagina>
        <Golpe desde={0}>
          <Grande size={72}>
            Pero a veces… <span style={{ color: P.rojo }}>se sueltan</span>
          </Grande>
        </Golpe>
        <Golpe desde={70}>
          <Chico size={40} color={P.texto2}>
            y caen a un canal (casi siempre el de atrás)
          </Chico>
        </Golpe>
      </Pagina>
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
        {[
          ["🎂", "la edad"],
          ["🤕", "un golpe en la cabeza"],
          ["🛏️", "mucho tiempo en cama"],
          ["🤷", "o sin causa clara"],
        ].map(([e, t], i) => (
          <Golpe key={t} desde={150 + i * 18}>
            <Vidrio color={i === 3 ? P.violeta : P.amarillo} style={{ background: OSC, padding: "10px 22px", display: "flex", alignItems: "center", gap: 12 }}>
              <Emoji e={e} size={52} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: P.texto }}>{t}</span>
            </Vidrio>
          </Golpe>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── 6. Por qué gira: canal grande, líquido y sensor ───────────────────────
const PorQueGira: React.FC = () => {
  const frame = useCurrentFrame();
  const g = useGeometrias();
  // la cabeza se acuesta: el canal gira 90° y los cristales ruedan hacia abajo
  const acuesta = interpolate(frame, [40, 75], [0, 1], { ...clamp, easing: suave });
  const ruedan = interpolate(frame, [70, 170], [0, 1], { ...clamp, easing: suave });
  const thBase = Math.PI + 0.4 - acuesta * 1.3; // el "fondo" del canal cambia al acostarse
  const flujo = ruedan * (1 - interpolate(frame, [200, 260], [0, 1], clamp));
  const cupula = Math.sin(Math.PI * ruedan) * 0.6 + (ruedan > 0.5 ? 0.6 * flujo : 0);
  const R = 1.6;
  const th0 = TH0;
  const amp = new THREE.Vector3(R * Math.cos(th0 + 0.15), R * Math.sin(th0 + 0.15), 0);
  return (
    <AbsoluteFill>
      <Lienzo z={9}>
        <group rotation={[0.35, 0.25, -acuesta * 1.3]} position={[0, 0.5, 0]}>
          <mesh scale={R / RADIO_CANAL} geometry={g.canal} rotation-z={th0}>
            <meshStandardMaterial color={HUESO} transparent opacity={0.35} depthWrite={false} />
          </mesh>
          {/* gotitas de líquido (endolinfa) que circulan cuando se mueven los cristales */}
          {Array.from({ length: 22 }).map((_, i) => {
            const th = th0 + 0.3 + ((i / 22) * (ARCO - 0.6) + (-frame / 90) * flujo * 2 + 10) % (ARCO - 0.6);
            return (
              <mesh key={i} position={[R * Math.cos(th), R * Math.sin(th), 0]} scale={0.07}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color={LIQUIDO} emissive={LIQUIDO} emissiveIntensity={0.3 + flujo} />
              </mesh>
            );
          })}
          {/* cristales que ruedan */}
          {[0, 1, 2, 3, 4].map((k) => {
            const th = thBase - ruedan * 1.1 + k * 0.1;
            return (
              <mesh key={k} geometry={g.cristal} position={[R * Math.cos(th), R * Math.sin(th), 0]} scale={2.2} rotation={[frame / 6 + k, k, 0]}>
                <meshStandardMaterial color={CRISTAL} emissive="#a08a20" depthTest={false} />
              </mesh>
            );
          })}
          {/* sensor (cúpula) en la ampolla: una membrana que se dobla */}
          <group position={amp} rotation-z={th0 + 0.15}>
            <mesh rotation-z={cupula}>
              <boxGeometry args={[0.42, 0.06, 0.42]} />
              <meshStandardMaterial color={P.rojo} emissive={P.rojo} emissiveIntensity={0.3 + cupula} />
            </mesh>
          </group>
        </group>
      </Lienzo>
      <Pagina>
        <Golpe desde={0}>
          <Grande size={66}>¿Y por qué da vueltas?</Grande>
        </Golpe>
      </Pagina>
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {[
          { d: 30, c: P.amarillo, t: "1. Movés la cabeza y los cristales ruedan 🪨" },
          { d: 110, c: P.cian, t: "2. Arrastran el líquido del canal 💧" },
          { d: 190, c: P.rojo, t: "3. El líquido dobla el sensor… y el cerebro cree que girás 🌀" },
        ].map((x) => (
          <Golpe key={x.d} desde={x.d}>
            <Vidrio color={x.c} style={{ background: OSC, padding: "12px 24px", width: 900 }}>
              <Chico size={38}>{x.t}</Chico>
            </Vidrio>
          </Golpe>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── 7. Cómo se siente ──────────────────────────────────────────────────────
const Sintomas: React.FC = () => (
  <Pagina>
    <Golpe desde={0}>
      <Grande size={70}>¿Cómo te das cuenta?</Grande>
    </Golpe>
    <Fila desde={20} emoji="🛏️" color={P.cian} flecha="↻">
      Al acostarte o darte vuelta en la cama
    </Fila>
    <Fila desde={50} emoji="🙆" color={P.violeta} flecha="↑">
      Al mirar para arriba (colgar la ropa)
    </Fila>
    <Fila desde={80} emoji="👟" color={P.amarillo} flecha="↓">
      Al agacharte a atarte las zapatillas
    </Fila>
    <Fila desde={115} emoji="⏱️" color={P.verde} flecha="✓">
      Dura segundos: casi siempre menos de 1 minuto
    </Fila>
    <Golpe desde={170}>
      <Chico size={38} color={P.texto2}>
        Puede dar náuseas. La audición no cambia.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 8. Maniobra de reposición (Epley) con cabeza 3D transparente ──────────
type Pose = { pitch: number; roll: number; yaw: number; cuello: number };
const POSES: Pose[] = [
  { pitch: 0, roll: 0, yaw: -0.8, cuello: 0 }, // sentado, cabeza 45° al lado afectado
  { pitch: -1.55, roll: 0, yaw: -0.8, cuello: -0.3 }, // acostado, cabeza colgando
  { pitch: -1.55, roll: 0, yaw: 0.8, cuello: -0.3 }, // gira la cabeza al otro lado
  { pitch: -1.55, roll: 1.4, yaw: 0.8, cuello: -0.2 }, // de costado, mirando al piso
  { pitch: 0, roll: 0, yaw: 0, cuello: 0.15 }, // se sienta
];
const PASO = 58; // frames por paso
const PASOS = ["Cabeza girada 45°", "Acostado, cabeza colgando", "Girás la cabeza al otro lado", "Te ponés de costado", "Te sentás despacio"];

const Epley: React.FC = () => {
  const frame = useCurrentFrame();
  const g = useGeometrias();
  const t = Math.max(0, frame - 25) / PASO;
  const i = Math.min(POSES.length - 1, Math.floor(t));
  const f = interpolate(t - i, [0, 0.45], [0, 1], { ...clamp, easing: suave });
  const a = POSES[i];
  const b = POSES[Math.min(POSES.length - 1, i + 1)];
  const k = i >= POSES.length - 1 ? 0 : f;
  const mix = (x: number, y: number) => x + (y - x) * k;
  const pose: Pose = { pitch: mix(a.pitch, b.pitch), roll: mix(a.roll, b.roll), yaw: mix(a.yaw, b.yaw), cuello: mix(a.cuello, b.cuello) };
  const qCuerpo = new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.pitch, pose.roll, 0, "XYZ"));
  const qCabeza = new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.cuello, pose.yaw, 0, "YXZ"));
  // cristales: avanzan por el canal en cada paso y al final vuelven al utrículo
  const avance = interpolate(t, [0, 1, 1.5, 2, 2.5, 3, 3.5, 4.3], [0, 0, 0.3, 0.3, 0.6, 0.6, 1, 1.25], clamp);
  const R = 0.42;
  const thIni = Math.PI + 0.5;
  const exitoso = avance > 1.05;
  const paso = Math.min(5, Math.max(1, Math.floor(t) + 1));
  return (
    <AbsoluteFill>
      <Lienzo z={7.5} y={0.5}>
        <group position={[-0.9, -0.5, 0]} rotation={[0.15, -0.9, 0]}>
          {/* camilla */}
          <mesh position={[0, -0.25, -1.3]}>
            <boxGeometry args={[1.6, 0.3, 4.2]} />
            <meshStandardMaterial color="#25407a" />
          </mesh>
          <group quaternion={qCuerpo}>
            {/* cuerpo */}
            <mesh position={[0, 0.5, 0]}>
              <capsuleGeometry args={[0.55, 1.1, 8, 20]} />
              <meshStandardMaterial color={P.violeta} roughness={0.6} />
            </mesh>
            {/* cabeza transparente con el canal adentro */}
            <group position={[0, 2.3, 0]} quaternion={qCabeza}>
              <mesh scale={[0.62, 0.75, 0.7]}>
                <sphereGeometry args={[1, 36, 28]} />
                <meshStandardMaterial color="#ffcfa8" transparent opacity={0.35} depthWrite={false} />
              </mesh>
              <mesh position={[0, 0, 0.72]} rotation-x={Math.PI / 2} scale={0.12}>
                <coneGeometry args={[1, 2, 16]} />
                <meshStandardMaterial color="#ffb98a" />
              </mesh>
              {/* canal posterior derecho (aumentado) */}
              <group position={[-0.62, 0.05, -0.05]} rotation={[0, Math.PI / 2 + 0.6, 0]}>
                <mesh geometry={g.canal} scale={R / RADIO_CANAL} rotation-z={TH0}>
                  <meshStandardMaterial color={exitoso ? P.verde : P.amarillo} emissive={exitoso ? "#0a4030" : "#403000"} depthTest={false} transparent opacity={0.9} />
                </mesh>
                {[0, 1, 2, 3].map((j) => {
                  const th = thIni + Math.min(avance, 1) * 2.3 + j * 0.13;
                  const fuera = Math.max(0, avance - 1) * 4;
                  return (
                    <mesh key={j} geometry={g.cristal} scale={0.9} position={[R * Math.cos(th) + fuera * 0.08, R * Math.sin(th) - fuera * 0.12, 0]}>
                      <meshStandardMaterial color={CRISTAL} emissive="#a08a20" depthTest={false} />
                    </mesh>
                  );
                })}
              </group>
            </group>
          </group>
        </group>
      </Lienzo>
      <Pagina>
        <Golpe desde={0}>
          <Grande size={64}>
            ¿Se arregla? <span style={{ color: P.verde }}>Casi siempre</span> ✅
          </Grande>
        </Golpe>
        <Golpe desde={14}>
          <Chico size={38} color={P.texto2}>
            Con una maniobra que devuelve los cristales a su lugar (Epley, si es el canal de atrás)
          </Chico>
        </Golpe>
      </Pagina>
      <div style={{ position: "absolute", bottom: 540, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        {frame < 25 + PASO * 5 ? (
          <Vidrio color={P.amarillo} style={{ background: OSC, padding: "14px 26px", display: "flex", alignItems: "center", gap: 20, width: 900 }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: P.amarillo, color: "#071630", fontFamily: SANS, fontWeight: 800, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {paso}
            </div>
            <Chico size={40}>{PASOS[paso - 1]}</Chico>
          </Vidrio>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const EpleyDato: React.FC = () => (
  <Pagina centro>
    <Golpe desde={0}>
      <Vidrio color={P.verde} style={{ background: OSC, padding: "26px 34px", width: 920 }}>
        <Grande size={64} color={P.verde}>
          8 de cada 10
        </Grande>
        <Chico size={42}>mejoran con 1 o 2 maniobras</Chico>
      </Vidrio>
    </Golpe>
    <Golpe desde={45}>
      <Vidrio color={P.amarillo} style={{ background: OSC, padding: "18px 30px", width: 920 }}>
        <Chico size={40}>
          👩‍⚕️ La hace un médico o kinesiólogo, después de confirmar <b style={{ color: P.amarillo }}>qué canal</b> es. Hay una para cada uno.
        </Chico>
      </Vidrio>
    </Golpe>
    <Golpe desde={110}>
      <Chico size={38} color={P.texto2}>
        Puede volver con los años: si pasa, se repite la maniobra.
      </Chico>
    </Golpe>
  </Pagina>
);

// ─── 9. Señales de alarma ───────────────────────────────────────────────────
const Alarma: React.FC = () => {
  const frame = useCurrentFrame();
  const late = 0.6 + 0.4 * Math.abs(Math.sin(frame / 8));
  return (
    <Pagina>
      <Golpe desde={0}>
        <Grande size={64} color={P.rojo} style={{ opacity: late }}>
          🚨 Esto NO es VPPB
        </Grande>
      </Golpe>
      <Golpe desde={10}>
        <Chico size={40} color={P.texto2}>
          Vértigo con alguno de estos → guardia o 107 / 911
        </Chico>
      </Golpe>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, width: 940 }}>
        {[
          "Dura horas sin parar",
          "Dolor de cabeza fuerte",
          "Ver doble",
          "Hablar raro",
          "Debilidad u hormigueo de un lado",
          "No poder caminar",
          "Perder audición de golpe",
        ].map((t, i) => (
          <Golpe key={t} desde={30 + i * 14}>
            <Vidrio color={P.rojo} style={{ background: OSC, padding: "10px 22px" }}>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: P.texto }}>{t}</span>
            </Vidrio>
          </Golpe>
        ))}
      </div>
    </Pagina>
  );
};

// ─── 10. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Lienzo z={9}>
        <OidoInterno rot={[0.3, frame / 30, 0]} escala={0.75} posicion={[0, 1.4, 0]} />
      </Lienzo>
      <Pagina centro gap={34}>
        <div style={{ height: 380 }} />
        <Golpe desde={4}>
          <Grande size={60}>¿Te pasó alguna vez? Contalo 👇</Grande>
        </Golpe>
        <div style={{ display: "flex", gap: 20 }}>
          <Boton desde={30} emoji="🔖" texto="Guardalo" color={P.amarillo} />
          <Boton desde={42} emoji="📤" texto="Compartilo" color={P.cian} />
        </div>
        <Golpe desde={60}>
          <Chico size={34} color={P.texto2}>
            Esto no reemplaza la consulta con tu médico.
          </Chico>
        </Golpe>
      </Pagina>
    </AbsoluteFill>
  );
};

const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "que-es", seg: 8, Escena: QueEs },
  { id: "anatomia", seg: 11, Escena: Anatomia },
  { id: "cristales", seg: 9, Escena: Cristales },
  { id: "se-sueltan", seg: 9, Escena: SeSueltan },
  { id: "por-que-gira", seg: 10, Escena: PorQueGira },
  { id: "sintomas", seg: 8, Escena: Sintomas },
  { id: "epley", seg: 11, Escena: Epley },
  { id: "epley-dato", seg: 6, Escena: EpleyDato },
  { id: "alarma", seg: 6, Escena: Alarma },
  { id: "cierre", seg: 5, Escena: Cierre },
];

export const DURACION_VERTIGO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const VertigoPosicional: React.FC = () => (
  <ReelPop
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    // Música original: scripts/musica_reel.py --paginas 7,8,11,9,9,10,8,11,6,6,5 --bpm 92 --transponer 5 --estilo suave
    musica={staticFile("audio/vertigo-musica.mp3")}
  />
);
