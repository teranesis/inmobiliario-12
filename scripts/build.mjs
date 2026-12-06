// Compilación del proyecto.
//
// - En tu PC (`npm run build`): compila Next.js normal.
// - En Cloudflare Workers Builds (variable WORKERS_CI=1): instala OpenNext y
//   Wrangler, compila el Worker y, si falta, crea el secreto AUTH_SECRET con un
//   valor aleatorio. Así funcionan los comandos por defecto de Cloudflare:
//   Build command "npm run build" y Deploy command "npx wrangler deploy".
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (!process.env.WORKERS_CI) {
  run("npx next build");
  process.exit(0);
}

console.log("▶ Cloudflare Workers Builds: compilando con OpenNext");
run("npm install --no-save --no-audit --no-fund @opennextjs/cloudflare@1.20.20 wrangler@^4.148.0");
// open-next.config.ts define buildCommand = "npx next build" para no volver a llamar a este script
run("npx opennextjs-cloudflare build");

// Crea AUTH_SECRET una sola vez (si ya existe, no lo cambia para no cerrar sesiones)
try {
  const out = execSync("npx wrangler secret list --format json", {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
  const secrets = JSON.parse(out.slice(out.indexOf("[")));
  if (secrets.some((s) => s.name === "AUTH_SECRET")) {
    console.log("✔ AUTH_SECRET ya está configurado");
  } else {
    execSync("npx wrangler secret put AUTH_SECRET", {
      input: randomBytes(32).toString("base64"),
      stdio: ["pipe", "inherit", "inherit"],
    });
    console.log("✔ AUTH_SECRET creado con un valor aleatorio");
  }
} catch (error) {
  console.warn(
    "⚠ No se pudo revisar AUTH_SECRET. Agrégalo en Settings → Variables and Secrets.",
    error instanceof Error ? error.message : error,
  );
}
