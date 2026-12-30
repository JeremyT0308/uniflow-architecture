# ADR-0013: índices respaldados por consultas

- **Estado:** Accepted en el modelo local
- **Fecha:** 2026-12-30

## Contexto

Las consultas actuales cargan tareas por proyecto y ordenan listas de proyectos/notificaciones por `created_at`. Índices arbitrarios aumentan escrituras y almacenamiento sin mejorar lecturas reales.

## Decisión

Crear B-tree sobre `tasks.project_id`, `projects.created_at` y `notifications.created_at`. `notifications.event_id` ya tiene índice único. No indexar `status`, `due_date` ni `completed`, porque no existen filtros actuales por esas columnas.

## Alternativas consideradas

- Solo PK/unique: menor costo, pero no ayuda la FK/join por proyecto ni el `ORDER BY ... LIMIT 50` de notificaciones.
- Índices en todos los campos candidatos: descartado por costo de escritura y falta de consultas que los usen.
- Medir antes de cualquier índice: mantener `EXPLAIN (ANALYZE, BUFFERS)` reproducible y reevaluar con tamaño representativo.

## Consecuencias

Los índices se declaran en las entidades TypeORM y se documentan con consultas. Tablas pequeñas pueden usar sequential scan. Producción requiere migrations y validación de planes con cardinalidad real.
