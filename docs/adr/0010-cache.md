# ADR-0010: cache de proyectos aplazada

- **Estado:** Proposed / no implementada
- **Fecha:** 2026-12-30

## Contexto

Redis ya está disponible en Compose, pero el uso real de `GET /projects` aún no se ha medido. Las escrituras de proyecto y tareas modifican el resultado de esa consulta.

## Decisión

No activar cache global en esta fase. `GET /projects` es la candidata a medir primero. Si el volumen y latencia lo justifican, implementar Cache-Aside con TTL corto y borrar/renovar la clave en POST/PATCH de proyecto y POST/PATCH de tareas.

## Alternativas consideradas

- Cachear todas las respuestas: complejidad y datos stale sin evidencia.
- Cache-Aside para listado de proyectos: opción a evaluar después de medir.
- No usar Redis: contradice tener infraestructura preparada para análisis, pero sigue siendo una opción si el perfil no lo justifica.

## Consecuencias

Por ahora cada lectura va a PostgreSQL y Redis solo se levanta como infraestructura. Se debe medir hit ratio, latencia p50/p95 y costo de invalidación antes de implementar.
