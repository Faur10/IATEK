---
description: Generar la entrega o el informe al Orquestador Central con evidencia real de esta sesión
argument-hint: "[código de la orden, ej. IO-ING-02]"
allowed-tools: Bash, Read, Glob, Grep, Write, Edit, Skill
---

Cargá la skill `entrega-orquestador` y generá la entrega de la orden $ARGUMENTS.

Antes de escribir, volvé a correr las suites de pruebas y copiá los resultados reales. Revisá además `git log` y `git status` de la rama de trabajo. Si una suite no se puede ejecutar, registralo como limitación con el error textual.
