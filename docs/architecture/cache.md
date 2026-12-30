# Caché

## Decisión

No implementar Cache-Aside todavía. Redis permanece disponible en Compose, pero no recibe tráfico. `GET /api/projects` es la primera consulta candidata porque el dashboard y las vistas de proyectos pueden solicitar la misma lista en sesiones cercanas.

El benchmark de esta fase mide la respuesta sin cache. No hay un resultado “con cache” porque eso requeriría introducir la implementación antes de contar con latencia, repetición y volumen suficientes para justificar la invalidación.

## Propuesta si los datos la justifican

| Elemento | Propuesta inicial |
|---|---|
| Patrón | Cache-Aside |
| Cache key | `projects:list:v1` |
| TTL | 60 segundos, sujeto a medición |
| Hit | Retornar la lista de Redis |
| Miss | Consultar PostgreSQL, guardar respuesta y retornar |
| Invalidación | Borrar la clave después de crear/actualizar proyecto o crear/actualizar tarea |
| Fallo de Redis | Continuar con PostgreSQL y emitir métrica/log de miss por error |

La invalidación por tareas importa porque el resultado incluye tareas. Un TTL corto limita la ventana de stale data si un proceso se cae antes de invalidar.

## Criterio para implementar

Medir p50/p95 y tasa de repetición de `GET /projects` con datos realistas. Implementar solo si el hit ratio esperado y la reducción medida justifican complejidad de invalidez y el costo de Redis. La prueba futura debe comparar consultas equivalentes, mismo dataset y mismo patrón de requests.
