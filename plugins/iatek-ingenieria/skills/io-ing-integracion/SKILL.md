---
name: io-ing-integracion
description: Protocolo para ejecutar órdenes de ingeniería IO-ING del Orquestador Central sobre IATEK ORCHESTRATOR (u otro código recibido de Google AI Studio u otro ejecutor) — continuar, integrar y fortalecer una app existente hasta dejarla funcional y reproducible, sin reconstruirla. Usar cuando el usuario pegue o mencione una orden IO-ING (IO-ING-01, IO-ING-02, etc.), un HANDOFF_CLAUDE.md, o pida "continuar/fortalecer/integrar el código que hizo AI Studio", "completar el backend", "pasar de simulado a real", "dejarlo reproducible".
---

# Protocolo IO-ING: integración y fortalecimiento

Roles: **Orquestador Central** (emite órdenes y decide), **Claude Code** (ejecuta), **Google AI Studio** (ejecutor previo; recibe derivaciones).

## Regla 0: compuerta de precondición

Antes de cualquier acción, verificá que existan **el código recibido** y **HANDOFF_CLAUDE.md**, y que la orden autorice la ejecución:

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/verificar-precondicion.sh" <directorio>
```

Si falta algo, **no ejecutes**. Respondé con el estado ("No ejecutada: falta la precondición"), lo que se verificó y lo que se necesita (repositorio `owner/repo` o archivos subidos, el handoff, la orden de continuidad). No crees código de reemplazo "mientras tanto".

## Restricciones permanentes (también las hace cumplir el hook del plugin)

- **No reconstruir desde cero.** Si creés que hace falta, frená y presentá al Orquestador una justificación técnica: qué módulo, por qué no se puede reparar, costo de reparar vs. reescribir y evidencia (error, prueba fallida). Esperá la decisión.
- **No modificar PADEL CONTROL ni COMEX by IATEK.** Solo lectura, y únicamente si la orden lo pide.
- **No conectar APIs pagas sin autorización.** Toda integración paga queda detrás de un adaptador con un proveedor simulado por defecto y una variable de entorno que la activa.
- **No desplegar públicamente** (ni túneles como ngrok o cloudflared). Todo corre en local.
- **Preservar la interfaz que funcione.** Cambios visuales solo para corregir defectos, nunca por gusto.

## Fases (las 15 actividades de IO-ING-02 agrupadas)

Usá TaskCreate con una tarea por fase y marcá el avance.

1. **Entorno aislado** (act. 1): directorio propio, `git init` o rama `io-ing-02/integracion`, commit base "estado recibido de IO-ING-01" antes de tocar nada. Base de datos y puertos propios (no compartirlos con otros proyectos).
2. **Inspección** (act. 2, 3, 5): leé el HANDOFF completo y contrastalo con el código. Usá la skill `inventario-operativo-simulado` o el agente `auditor-codigo-recibido` para clasificar cada funcionalidad como OPERATIVA, SIMULADA, PARCIAL o ROTA, y para verificar que los contratos coincidan (DTO, tipos compartidos, endpoints que llama el frontend y los que expone el backend).
3. **Línea base** (act. 4): instalación, build, lint, typecheck y pruebas **tal como vienen**. Registrá cada comando, su código de salida y el error textual. Esta línea base no se maquilla.
4. **Backend y persistencia** (act. 6, 7, 8): skill `backend-nestjs-prisma`. PostgreSQL local con docker compose (o una instancia local), esquema Prisma, migraciones, datos semilla y reemplazo de los repositorios en memoria y los mocks por Prisma.
5. **Defectos** (act. 9): un commit por defecto, con su causa raíz y una prueba que lo reproduce antes del arreglo.
6. **Motor de orquestación** (act. 10): skill `motor-orquestacion`. Transiciones explícitas, validadas, atómicas y auditadas.
7. **Aislamiento** (act. 11): skill `aislamiento-proyectos`. El alcance por proyecto se aplica en el servidor y se prueba con dos proyectos.
8. **Pruebas de integración y flujo completo** (act. 12, 13): pruebas contra PostgreSQL real (base de prueba separada) y una prueba e2e del flujo principal de punta a punta. Si hay frontend, una verificación con Playwright del recorrido principal.
9. **Entrega** (act. 14, 15): skill `entrega-orquestador`. README reproducible, `.env.example`, scripts y el informe.

## Manejo de impedimentos

Si un problema persiste después de **3 intentos distintos y razonados**, detenete en ese punto y empaquetá para el Orquestador:
- el error reproducible (comando exacto y salida textual);
- los intentos realizados y por qué fallaron;
- las pruebas que lo evidencian;
- la recomendación: resolverlo vos con más información, derivarlo a Google AI Studio o tomar una decisión de alcance.

Seguí con las fases que no dependan del impedimento.

## Honestidad del informe

Nunca declares "funciona" sin una prueba o un comando que lo demuestre. Distinguí *verificado* (con evidencia), *implementado sin verificar* y *pendiente*. Las limitaciones reales van en el informe, no se esconden.
