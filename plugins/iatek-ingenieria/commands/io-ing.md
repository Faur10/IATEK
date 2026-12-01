---
description: Ejecutar una orden IO-ING del Orquestador sobre el código recibido (verifica la precondición primero)
argument-hint: "[directorio del código] [texto o número de la orden]"
allowed-tools: Bash, Read, Glob, Grep, Write, Edit, TaskCreate, TaskUpdate, TaskList, Agent, Skill
---

Ejecutá la orden IO-ING indicada en: $ARGUMENTS

1. Cargá la skill `io-ing-integracion` y seguila al pie de la letra.
2. Verificá la precondición:
   !`bash "${CLAUDE_PLUGIN_ROOT}/scripts/verificar-precondicion.sh" "$(echo "$ARGUMENTS" | awk '{print $1}' | sed 's/^$/./')" 2>&1 || true`
   Si el resultado muestra algún FALTA, **detenete**, informá el estado ("No ejecutada: falta la precondición") y qué se necesita. No sigas.
3. Si se cumple, creá las tareas por fase, delegá la inspección al agente `auditor-codigo-recibido` y continuá fase por fase.
4. Al terminar, o ante un impedimento persistente, usá la skill `entrega-orquestador`.
