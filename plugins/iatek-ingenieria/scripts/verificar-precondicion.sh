#!/usr/bin/env bash
# Verifica la precondición de las órdenes IO-ING: código recibido + HANDOFF_CLAUDE.md.
# Uso: verificar-precondicion.sh [directorio]   (por defecto, el directorio actual)
# Salida: 0 si se cumple; 1 si falta algo (con detalle).
set -u
dir="${1:-.}"
falta=0

handoff="$(find "$dir" -maxdepth 4 -type f -iname 'HANDOFF_CLAUDE.md' -not -path '*/node_modules/*' 2>/dev/null | head -n1)"
if [ -n "$handoff" ]; then
  echo "OK  HANDOFF_CLAUDE.md: $handoff"
else
  echo "FALTA  HANDOFF_CLAUDE.md (buscado hasta 4 niveles bajo $dir)"
  falta=1
fi

manifiestos="$(find "$dir" -maxdepth 4 -type f -name 'package.json' -not -path '*/node_modules/*' 2>/dev/null)"
if [ -n "$manifiestos" ]; then
  echo "OK  package.json encontrados:"
  echo "$manifiestos" | sed 's/^/      /'
else
  echo "FALTA  código fuente (no hay package.json bajo $dir)"
  falta=1
fi

if git -C "$dir" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "OK  repositorio git: $(git -C "$dir" rev-parse --show-toplevel) (rama $(git -C "$dir" branch --show-current))"
else
  echo "AVISO  $dir no es un repositorio git; se recomienda inicializarlo antes de modificar."
fi

exit $falta
