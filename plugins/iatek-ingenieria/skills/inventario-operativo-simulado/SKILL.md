---
name: inventario-operativo-simulado
description: Inventariar código recibido de otro ejecutor (Google AI Studio, generadores de apps, prototipos) clasificando cada funcionalidad como OPERATIVA, SIMULADA, PARCIAL o ROTA, y verificando contratos entre frontend y backend. Usar al recibir un handoff, cuando pregunten "qué funciona de verdad", "qué está mockeado", "qué es fake", o antes de integrar persistencia real.
---

# Inventario: operativo vs. simulado

## Señales de funcionalidad SIMULADA

Buscalas con Grep (excluí `node_modules`, `dist` y `.next`):

| Señal | Patrón orientativo |
|---|---|
| Datos fijos | `mock`, `fake`, `dummy`, `sample`, `seed` usados en tiempo de ejecución, arrays literales grandes en componentes o servicios |
| Persistencia en memoria | `new Map()` o `[]` a nivel de módulo como "base de datos", `localStorage`/`sessionStorage` como fuente de verdad |
| Latencia fingida | `setTimeout(` dentro de servicios o fetchers, `await sleep(`, `Promise.resolve(` devolviendo datos |
| Éxito incondicional | `return { success: true }` sin efecto, `catch {}` vacío, `// TODO`, `// simulate`, `// in a real app` |
| IA simulada | respuestas de "LLM" generadas con plantillas o `Math.random()` |
| Autenticación de cartón | usuario fijo, `isAuthenticated = true`, JWT sin verificar |
| Endpoints fantasma | el frontend llama a rutas que el backend no expone (o al revés) |

## Verificación de contratos

1. Listá los endpoints del backend (decoradores `@Controller`, `@Get` y `@Post` de NestJS, o las rutas Express).
2. Listá las llamadas del frontend (`fetch(`, `axios.`, clientes generados).
3. Cruzá ruta, método, forma del request y forma del response. Marcá las discrepancias.
4. Compará los tipos compartidos y los DTO con el esquema Prisma (si existe): campos, opcionalidad y enums.
5. Compará todo con lo que **promete** el HANDOFF_CLAUDE.md.

## Salida

Escribí `docs/INVENTARIO_IO-ING.md` con esta tabla:

| Funcionalidad | Estado | Evidencia (archivo:línea) | Qué falta para ser operativa |
|---|---|---|---|

Después agregá una sección "Discrepancias de contrato" y otra "Promesas del handoff no cumplidas". Cada fila lleva su evidencia; no clasifiques nada como OPERATIVA sin haberlo ejecutado o sin una prueba que lo cubra.
