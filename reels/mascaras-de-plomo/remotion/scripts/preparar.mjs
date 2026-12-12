// Copia los recursos compartidos (shared/) a public/ y la línea de tiempo a src/.
import { cpSync, rmSync } from "node:fs";
const shared = new URL("../../shared/", import.meta.url);
for (const sub of ["imagenes", "voz", "audio", "fuentes"]) {
  const destino = new URL(`../public/${sub}`, import.meta.url);
  rmSync(destino, { recursive: true, force: true });
  cpSync(new URL(sub, shared), destino, { recursive: true });
}
for (const lt of ["linea-de-tiempo.json", "linea-de-tiempo-misterio.json"]) cpSync(new URL(lt, shared), new URL(`../src/${lt}`, import.meta.url));
cpSync(new URL("formato.json", shared), new URL("../src/formato.json", import.meta.url));
console.log("Recursos copiados a public/ y src/linea-de-tiempo.json");
