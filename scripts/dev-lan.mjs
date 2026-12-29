// Arranca o Next em HTTPS no IP da rede local, para testar num telemóvel.
// Uso: npm run dev:phone            (detecta o IP)
//      npm run dev:phone -- 192.168.1.20
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { networkInterfaces } from "node:os";

const PRIVATE = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/;
const found = Object.entries(networkInterfaces())
  // Ignora interfaces virtuais (WSL, Docker, VirtualBox, VMware).
  .filter(([name]) => !/vethernet|wsl|docker|virtualbox|vmware|^br-|^veth/i.test(name))
  .flatMap(([, list]) => list ?? [])
  .filter((net) => net.family === "IPv4" && !net.internal && PRIVATE.test(net.address))
  .map((net) => net.address);

const ip = process.argv[2] ?? found.find((a) => a.startsWith("192.168.")) ?? found[0];
if (!ip) {
  console.error("Não encontrei um IP de rede local. Indique-o: npm run dev:phone -- 192.168.1.20");
  process.exit(1);
}

console.log(`
Endereço para o telemóvel e para o computador:  https://${ip}:3000
No .env do Laravel:  SANCTUM_STATEFUL_DOMAINS=localhost:3000,${ip}:3000
`);

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
spawn(process.execPath, [next, "dev", "-H", ip, "-p", "3000", "--experimental-https"], {
  stdio: "inherit",
}).on("exit", (code) => process.exit(code ?? 0));
