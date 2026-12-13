---
name: backend-nestjs-prisma
description: Completar un backend NestJS e integrar PostgreSQL con Prisma en un entorno local reproducible: docker compose, esquema, migraciones, datos semilla, reemplazo de repositorios en memoria y base de pruebas separada. Usar cuando haya que "completar el backend", "agregar persistencia real", "conectar Prisma/Postgres", "sacar los mocks" o dejar la base reproducible en local.
---

# Backend NestJS + Prisma + PostgreSQL (local)

## 1. PostgreSQL local aislado

`docker-compose.yml` en la raíz del proyecto, con nombre de proyecto y puerto propios para no chocar con otros proyectos:

```yaml
name: iatek-orchestrator
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: iatek
      POSTGRES_PASSWORD: iatek_local
      POSTGRES_DB: iatek_orchestrator
    ports: ["5433:5432"]
    volumes: [iatek_orch_pg:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U iatek -d iatek_orchestrator"]
      interval: 2s
      retries: 20
volumes:
  iatek_orch_pg:
```

`.env.example`:

```
DATABASE_URL=postgresql://iatek:iatek_local@localhost:5433/iatek_orchestrator?schema=public
DATABASE_URL_TEST=postgresql://iatek:iatek_local@localhost:5433/iatek_orchestrator_test?schema=public
```

Si no hay Docker (por ejemplo, en un contenedor en la nube), instalá PostgreSQL con el gestor de paquetes y crealo con `createdb`. Documentá las dos vías en el README.

## 2. Prisma

- `prisma/schema.prisma`: derivalo de los tipos y DTO **existentes**, sin inventar un dominio nuevo. Cada entidad que pertenece a un proyecto lleva `projectId` con índice y una relación `onDelete` explícita.
- Los estados del motor van como `enum` de Prisma, no como string libre.
- Agregá `createdAt` y `updatedAt` a todo, y una tabla de eventos o auditoría para las transiciones.
- Comandos: `prisma migrate dev --name init` (genera la migración que se versiona) y `prisma db seed` con un seed idempotente (`upsert`).

## 3. Integración en NestJS

- `PrismaService extends PrismaClient implements OnModuleInit` y un `PrismaModule` global.
- Reemplazá los repositorios en memoria **detrás de la misma interfaz** que ya usan los servicios. Si no hay interfaz, extraela primero; así se preserva el contrato con los controladores y la UI.
- Validación de entrada: `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` con `class-validator` en los DTO.
- Errores de Prisma: un filtro que traduzca `P2002` a 409, `P2025` a 404 y `P2003` a 409/400.
- Las operaciones de varios pasos van en `prisma.$transaction`.

## 4. Base de pruebas

- Las pruebas de integración usan `DATABASE_URL_TEST` y corren `prisma migrate reset --force --skip-seed` (o `migrate deploy` + `TRUNCATE ... CASCADE`) antes de cada suite.
- Nunca corras pruebas contra la base de desarrollo.

## 5. Scripts esperados en package.json

`db:up`, `db:down`, `db:migrate`, `db:seed`, `db:reset`, `test`, `test:int` y `test:e2e`. Cada uno tiene que funcionar desde un clon limpio siguiendo el README.
