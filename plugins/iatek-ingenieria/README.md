# iatek-ingenieria — plugin de Claude Code

Plugin para ejecutar órdenes de ingeniería **IO-ING** del Orquestador Central sobre IATEK ORCHESTRATOR.

## Por qué un plugin y no solo skills

Las órdenes IO-ING combinan dos cosas:

- **Un método** (fases, inventario, persistencia, motor, aislamiento, entrega): eso lo cubren las skills.
- **Prohibiciones duras** (no tocar PADEL CONTROL ni COMEX, no usar APIs pagas, no desplegar): una skill solo las *recomienda*. Un **hook** las *hace cumplir* aunque el modelo se equivoque.

Solo un plugin empaqueta skills, hooks, un agente y comandos juntos y se instala en un paso.

## Contenido

| Tipo | Nombre | Función |
|---|---|---|
| Skill | `io-ing-integracion` | Protocolo maestro: compuerta de precondición, restricciones, 9 fases, impedimentos |
| Skill | `inventario-operativo-simulado` | Clasificar OPERATIVA/SIMULADA/PARCIAL/ROTA y verificar contratos |
| Skill | `backend-nestjs-prisma` | PostgreSQL local, Prisma, migraciones, seed, base de pruebas |
| Skill | `motor-orquestacion` | Máquina de estados, guardas, concurrencia optimista, auditoría |
| Skill | `aislamiento-proyectos` | Alcance por `projectId`, IDOR, matriz de pruebas A/B |
| Skill | `entrega-orquestador` | README reproducible e informe con evidencia y limitaciones |
| Agente | `auditor-codigo-recibido` | Auditoría de solo lectura del código recibido |
| Comando | `/io-ing` | Ejecuta una orden (verifica la precondición antes) |
| Comando | `/io-ing-entrega` | Genera la entrega al Orquestador |
| Hook | `PreToolUse` → `guarda-io-ing.mjs` | Bloquea cambios en proyectos protegidos, despliegues y APIs pagas |

## Instalación

En Claude Code (terminal o VS Code):

```
/plugin marketplace add Faur10/IATEK
/plugin install iatek-ingenieria@iatek-ingenieria-marketplace
```

Copia local: `/plugin marketplace add <ruta-a-este-repo>`.

## Configuración de la guarda

| Variable | Efecto |
|---|---|
| `IATEK_PROTEGIDOS` | Patrones extra de proyectos protegidos (regex separadas por comas) |
| `IATEK_PERMITIR_API_PAGA=1` | Habilita las APIs pagas. Usar **solo** con autorización expresa del Orquestador |

## Uso

```
/io-ing ./iatek-orchestrator IO-ING-02
```

Si falta el código o el HANDOFF_CLAUDE.md, el comando se detiene y reporta qué falta, como exige la orden.

## Limitaciones de la guarda

Trabaja por patrones: reduce los errores accidentales, pero no es una barrera de seguridad contra un uso deliberado (por ejemplo, un comando ofuscado). Las reglas de las skills siguen vigentes aunque el hook no detecte algo.
