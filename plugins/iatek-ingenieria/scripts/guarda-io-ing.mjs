#!/usr/bin/env node
// Guarda PreToolUse del plugin iatek-ingenieria.
// Bloquea (exit 2) acciones prohibidas por las órdenes IO-ING:
//   1. Modificar proyectos protegidos (PADEL CONTROL, COMEX by IATEK).
//   2. Desplegar públicamente.
//   3. Llamar a APIs pagas sin autorización.
// Configurable por variables de entorno:
//   IATEK_PROTEGIDOS     lista separada por comas de patrones extra (regex, sin distinguir mayúsculas)
//   IATEK_PERMITIR_API_PAGA=1   autoriza llamadas a APIs pagas (requiere autorización expresa del Orquestador)

import { readFileSync } from "node:fs";

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0); // entrada ilegible: no bloquear
}

const herramienta = entrada.tool_name ?? "";
const params = entrada.tool_input ?? {};

const protegidosBase = [
  "padel[\\s_-]*control",
  "comex[\\s_-]*(by[\\s_-]*)?iatek",
];
const extras = (process.env.IATEK_PROTEGIDOS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const reProtegido = new RegExp(`(${[...protegidosBase, ...extras].join("|")})`, "i");

const reDespliegue = new RegExp(
  [
    "\\bvercel\\b[^\\n]*(--prod|\\bdeploy\\b)",
    "\\bvercel\\s*$",
    "\\bnetlify\\s+deploy\\b",
    "\\bfirebase\\s+deploy\\b",
    "\\bgcloud\\s+(run|app|functions)\\s+deploy\\b",
    "\\bfly(ctl)?\\s+deploy\\b",
    "\\brailway\\s+up\\b",
    "\\brender\\s+deploy\\b",
    "\\bheroku\\b[^\\n]*\\b(push|deploy)\\b",
    "git\\s+push\\s+heroku\\b",
    "\\baws\\s+(s3\\s+sync|amplify|elasticbeanstalk|ecs\\s+update-service|lambda\\s+update-function-code)\\b",
    "\\beb\\s+deploy\\b",
    "\\bsurge\\b",
    "\\bwrangler\\s+(deploy|publish)\\b",
    "\\bkubectl\\s+(apply|rollout)\\b",
    "\\bterraform\\s+apply\\b",
    "\\bngrok\\b",
    "\\bcloudflared\\s+tunnel\\b",
    "\\blocaltunnel\\b|\\blt\\s+--port\\b",
  ].join("|"),
  "i",
);

const reApiPaga = new RegExp(
  [
    "api\\.openai\\.com",
    "api\\.anthropic\\.com",
    "generativelanguage\\.googleapis\\.com",
    "aiplatform\\.googleapis\\.com",
    "api\\.mistral\\.ai",
    "api\\.cohere\\.(ai|com)",
    "api\\.groq\\.com",
    "api\\.perplexity\\.ai",
    "api\\.together\\.xyz",
    "api\\.replicate\\.com",
    "api\\.stripe\\.com",
    "api\\.twilio\\.com",
    "api\\.sendgrid\\.com",
    "api\\.elevenlabs\\.io",
  ].join("|"),
  "i",
);

function bloquear(motivo) {
  process.stderr.write(
    `[iatek-ingenieria] Acción bloqueada: ${motivo}\n` +
      "Si es imprescindible, documentá el impedimento y elevá la decisión al Orquestador Central.\n",
  );
  process.exit(2);
}

const rutas = [params.file_path, params.notebook_path, params.path].filter(Boolean);
const textoEscrito = [params.content, params.new_string, params.new_source].filter(Boolean).join("\n");

// 1) Proyectos protegidos: escritura de archivos.
if (["Write", "Edit", "MultiEdit", "NotebookEdit"].includes(herramienta)) {
  for (const r of rutas) {
    if (reProtegido.test(r)) bloquear(`no se permite modificar proyectos protegidos (${r}).`);
  }
  if (reApiPaga.test(textoEscrito) && process.env.IATEK_PERMITIR_API_PAGA !== "1") {
    // Escribir el endpoint en código no es llamarlo, pero se exige que quede tras un adaptador desactivado.
    process.stderr.write(
      "[iatek-ingenieria] Aviso: el código referencia una API paga. Debe quedar detrás de un adaptador " +
        "desactivado por defecto (proveedor simulado) hasta que el Orquestador lo autorice.\n",
    );
  }
}

// 2) y 3) Comandos de shell.
if (herramienta === "Bash") {
  const cmd = String(params.command ?? "");
  const esLectura = /^\s*(ls|cat|head|tail|less|grep|rg|find|stat|wc|file|tree|du)\b/.test(cmd);
  if (reProtegido.test(cmd) && !esLectura) {
    bloquear("el comando involucra un proyecto protegido (PADEL CONTROL / COMEX by IATEK). Solo se permite lectura.");
  }
  if (reDespliegue.test(cmd)) {
    bloquear("despliegue público o túnel expuesto. Las órdenes IO-ING prohíben desplegar públicamente.");
  }
  if (reApiPaga.test(cmd) && process.env.IATEK_PERMITIR_API_PAGA !== "1") {
    bloquear("llamada a una API paga sin autorización del Orquestador (IATEK_PERMITIR_API_PAGA no está en 1).");
  }
}

// 3) Fetch web directo a APIs pagas.
if (herramienta === "WebFetch" && reApiPaga.test(String(params.url ?? ""))) {
  if (process.env.IATEK_PERMITIR_API_PAGA !== "1") bloquear("llamada a una API paga sin autorización.");
}

process.exit(0);
