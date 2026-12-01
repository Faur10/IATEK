---
name: aislamiento-proyectos
description: Validar y reforzar el aislamiento entre proyectos (multi-proyecto o multi-tenant) en un backend NestJS + Prisma: alcance obligatorio por projectId en el servidor, prevención de IDOR y pruebas con dos proyectos. Usar cuando se pida "validar el aislamiento", "que un proyecto no vea datos de otro", "multi-tenant", "scoping por proyecto".
---

# Aislamiento entre proyectos

## Principio

El `projectId` efectivo lo determina **el servidor** (sesión, membresía o ruta validada), nunca un campo del body confiado ciegamente. Toda consulta a una entidad del proyecto filtra por él.

## Revisión

1. Listá cada modelo Prisma que pertenece a un proyecto.
2. Buscá cada acceso (`findUnique`, `findFirst`, `findMany`, `update`, `delete`, `count`, `aggregate`, `$queryRaw`) y verificá que esté acotado al proyecto.
   - `findUnique({ where: { id } })` sobre una entidad del proyecto **es un defecto**: cambialo por `findFirst({ where: { id, projectId } })` o por una clave única compuesta `@@unique([projectId, id])`.
   - `update` y `delete` por `id` solo: usá `updateMany` o `deleteMany` con `{ id, projectId }` y verificá `count === 1`, devolviendo 404 en caso contrario (no 403, para no revelar que el recurso existe).
3. Relaciones anidadas: al conectar (`connect`) una entidad hija, verificá que pertenezca al mismo proyecto.
4. Frontend: el estado o caché del cliente se limpia al cambiar de proyecto (claves de consulta que incluyan el `projectId`).

## Refuerzo recomendado

Una capa de repositorio o servicio que reciba el `projectId` como parámetro obligatorio, o una extensión de Prisma Client (`$extends`) que inyecte el filtro. Elegí la opción menos invasiva para el código recibido. Opcional y a documentar: PostgreSQL RLS como defensa en profundidad.

## Pruebas obligatorias (integración, base real)

Crear los proyectos **A** y **B**, cada uno con sus entidades, y luego, actuando como A:

- listar devuelve solo las entidades de A;
- `GET`, `PATCH`, `DELETE` y la transición del motor sobre un id de B → 404, y B queda intacto (verificar en la base);
- crear una entidad con `projectId: B` en el body → se ignora o se rechaza, nunca queda en B;
- conectar una entidad de B como hija de una de A → rechazado;
- los conteos y agregados no incluyen datos de B.

Registrá los resultados en el informe como una matriz de aislamiento (operación × resultado esperado × resultado obtenido).
