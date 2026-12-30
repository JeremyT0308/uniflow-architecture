# ADR-0010: cache de proyectos aplazada

- **Estado:** Proposed / no implementada
- **Fecha:** 2026-12-30

## Contexto

Redis ya está disponible en Compose, pero el uso real de `GET /projects` aún no se ha medido. Las escrituras de proyecto y tareas modifican el resultado de esa consulta.

## Decisión

No activar cache global en esta fase. `GET /api/projects` es la candidata a medir primero con `npm run perf:baseline`. Si repetición, latencia y volumen lo justifican, implementar Cache-Aside con `projects:list:v1`, TTL inicial de 60 s y borrar/renovar la clave en POST/PATCH de proyecto y POST/PATCH de tareas.

## Alternativas consideradas

- Cachear todas las respuestas: complejidad y datos stale sin evidencia.
- Cache-Aside para listado de proyectos: opción a evaluar después de medir.
- No usar Redis: contradice tener infraestructura preparada para análisis, pero sigue siendo una opción si el perfil no lo justifica.

## Consecuencias

Cada lectura sigue yendo a PostgreSQL; Redis solo se levanta como infraestructura. El baseline de esta fase mide sin cache; no se publica una comparación con cache inventada. Se debe medir hit ratio, latencia p50/p95 y costo de invalidación antes de implementar.
