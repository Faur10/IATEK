---
name: motor-orquestacion
description: Fortalecer las transiciones de un motor de orquestación o flujo de trabajo (órdenes, tareas, etapas, agentes): máquina de estados explícita, guardas, atomicidad, concurrencia optimista, idempotencia y auditoría, con pruebas exhaustivas de transiciones válidas e inválidas. Usar cuando se pida "fortalecer el motor", "validar transiciones", "estados inconsistentes", "workflow", "pipeline de órdenes" o similar.
---

# Motor de orquestación: transiciones robustas

## 1. Relevar antes de cambiar

Extraé del código actual los estados y transiciones que realmente existen (incluidas las implícitas: `status = '...'` dispersos). Dibujalos como tabla `desde → evento → hacia` en `docs/MOTOR_ESTADOS.md`. Las diferencias con el HANDOFF son hallazgos que van al informe.

## 2. Tabla de transiciones única

Un solo módulo puro (sin I/O) define la tabla:

```ts
export const TRANSICIONES = {
  BORRADOR:   { emitir: 'EMITIDA', cancelar: 'CANCELADA' },
  EMITIDA:    { asignar: 'ASIGNADA', cancelar: 'CANCELADA' },
  ASIGNADA:   { iniciar: 'EN_CURSO', cancelar: 'CANCELADA' },
  EN_CURSO:   { entregar: 'ENTREGADA', bloquear: 'BLOQUEADA' },
  BLOQUEADA:  { desbloquear: 'EN_CURSO', derivar: 'DERIVADA' },
  ENTREGADA:  { aprobar: 'APROBADA', rechazar: 'EN_CURSO' },
  // estados terminales: APROBADA, CANCELADA, DERIVADA → {}
} as const satisfies Record<Estado, Partial<Record<Evento, Estado>>>;
```

Los nombres de arriba son ilustrativos: usá los del dominio recibido.

- `transicionar(estado, evento, contexto)` devuelve el nuevo estado o lanza `TransicionInvalidaError` (que el filtro HTTP traduce a 409).
- Las **guardas** (precondiciones de negocio, por ejemplo "no se puede entregar sin artefactos") son funciones puras que se evalúan antes.
- Ningún otro código asigna `status` directamente: buscalo con Grep y eliminá cada asignación directa.

## 3. Persistencia segura

- Concurrencia optimista: `UPDATE ... WHERE id = $1 AND status = $estadoEsperado AND version = $v`. Con 0 filas afectadas se lanza un conflicto (409). En Prisma: `updateMany` con esa condición y luego verificar `count`.
- Cambio de estado + evento de auditoría (`desde`, `hacia`, `evento`, `actor`, `projectId`, `timestamp`, `motivo`) en la misma `$transaction`.
- Idempotencia: aceptá un `Idempotency-Key` o un id de comando; reintentar el mismo comando no duplica el efecto.
- Efectos secundarios (llamadas a agentes o IA): después del commit, por adaptador, con el proveedor simulado por defecto.

## 4. Pruebas obligatorias

- **Unitarias de la tabla**: recorré todos los pares (estado, evento), esperando éxito en los válidos y `TransicionInvalidaError` en el resto. Generalas a partir de la tabla, no a mano.
- Estados terminales: ningún evento los saca de ahí.
- **Integración**: dos transiciones concurrentes sobre la misma entidad, donde exactamente una gana y la otra recibe 409.
- Auditoría: cada transición exitosa deja exactamente un evento; una transición fallida no deja ninguno.
- Idempotencia: el mismo comando dos veces produce un solo efecto.
