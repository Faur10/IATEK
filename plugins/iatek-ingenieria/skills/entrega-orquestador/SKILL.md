---
name: entrega-orquestador
description: Redactar la entrega al Orquestador Central al cerrar (o pausar) una orden IO-ING: README reproducible, informe de cambios con evidencia, resultados de pruebas, limitaciones reales y paquete de impedimentos para resolución o derivación a Google AI Studio. Usar al terminar una orden, cuando pidan "el informe", "la entrega", "el handoff de vuelta" o al quedar bloqueado por un impedimento persistente.
---

# Entrega al Orquestador

## Archivos

1. **README.md** (sección "Ejecución local"): requisitos con versiones (Node, pnpm/npm, Docker o PostgreSQL), pasos numerados desde un clon limpio hasta tener la app corriendo, cómo correr cada tipo de prueba y los puertos usados. **Validalo** siguiendo los pasos en un directorio limpio (`git clone` local + instalación desde cero).
2. **.env.example** completo, sin secretos reales.
3. **docs/ENTREGA_IO-ING-XX.md**, con la estructura de abajo.
4. **HANDOFF de vuelta** (`HANDOFF_ORQUESTADOR.md`) si la orden sigue en otra etapa o con otro ejecutor.

## Estructura de ENTREGA_IO-ING-XX.md

```markdown
# Entrega IO-ING-XX — <título>
Estado: COMPLETA | PARCIAL | BLOQUEADA
Rama/commit: <rama> @ <sha>

## Resumen (3–5 líneas)

## Actividades de la orden
| # | Actividad | Estado | Evidencia |
(Estado: Hecha y verificada / Hecha sin verificar / Pendiente / Bloqueada / No aplica — con motivo)

## Cambios concretos
Por commit o grupo: qué, por qué, archivos clave.

## Pruebas
| Suite | Comando | Resultado (pasan/total) |
Línea base recibida vs. estado final.

## Funcionalidades: antes / después
(de INVENTARIO_IO-ING.md: SIMULADA → OPERATIVA, etc.)

## Matriz de aislamiento

## Limitaciones reales
Lo que no funciona, lo simulado a propósito (APIs pagas no autorizadas) y los riesgos conocidos.

## Impedimentos
Por cada uno: error reproducible (comando + salida), intentos (≥3), pruebas que lo muestran,
recomendación (resolver con X / derivar a Google AI Studio / decisión de alcance del Orquestador).

## Decisiones que requieren al Orquestador
```

## Reglas

- Cada resultado de prueba se copia de una ejecución real de esta sesión, nunca de memoria.
- Si algo no se pudo verificar, decilo explícitamente.
- No se incluyen secretos, credenciales ni datos personales de clientes.
- Si el trabajo está en git, la entrega se commitea en la rama de trabajo; push o PR solo si el usuario lo pide.
