// Configuración del adaptador OpenNext para Cloudflare Workers.
// Solo se usa al compilar para Cloudflare (ver scripts/build.mjs).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
  ...defineCloudflareConfig(),
  // Compila Next.js directamente (npm run build ejecuta scripts/build.mjs, que llama a OpenNext)
  buildCommand: "npx next build",
};
