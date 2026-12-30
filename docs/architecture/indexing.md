# Indexación PostgreSQL

## Consultas actuales

| Consulta | Acceso actual | Índice aplicado |
|---|---|---|
| `GET /api/projects` | Lista proyectos en `created_at DESC` y carga tareas relacionadas. | `projects.projects(created_at)` y `projects.tasks(project_id)` |
| `GET /api/projects/{id}` | Busca por UUID y carga tareas. | PK de `projects.projects(id)`; índice `tasks(project_id)` para la relación |
| `PATCH /api/projects/{id}/tasks/{taskId}` | Busca tarea por UUID y `project_id`; luego actualiza por UUID + proyecto + versión. | PK de `tasks(id)` más `tasks(project_id)` |
| `GET /api/notifications` | Ordena `created_at DESC` y limita a 50. | `notifications.notifications(created_at)` |
| Upsert de notificación | Busca conflicto por `event_id`. | Restricción única, que crea índice único en `notifications(event_id)` |

Los índices se declaran en las entidades con nombres estables. PostgreSQL puede recorrer un B-tree en orden inverso, por lo que el índice ascendente sobre `created_at` también sirve para `ORDER BY created_at DESC`.

## Índices no agregados

No se agregan índices independientes en `projects.status`, `projects.due_date`, `tasks.completed` ni `tasks.due_date`: ninguna consulta actual filtra por esas columnas. La regla de riesgo carga un proyecto y sus tareas por escritura; no ejecuta un barrido global por fecha. Si aparece un filtro por estado o fecha, se mide antes de añadir un índice simple o compuesto.

## Comparación con EXPLAIN

Ejecutar en el contenedor local con datos representativos:

```powershell
docker compose exec postgres psql -U uniflow -d uniflow
```

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT p.id, p.name, t.id AS task_id, t.title
FROM projects.projects p
LEFT JOIN projects.tasks t ON t.project_id = p.id
ORDER BY p.created_at DESC;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, project_id, title, version
FROM projects.tasks
WHERE project_id = '00000000-0000-4000-8000-000000000001'::uuid;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, event_id, title, created_at
FROM notifications.notifications
ORDER BY created_at DESC
LIMIT 50;
```

Para comparar sin índice, se puede retirar y recrear cada índice en un volumen local de prueba; no hacerlo en una base compartida o productiva. Con tablas pequeñas, el planificador puede preferir sequential scan. Esa observación no invalida el índice de join/order para tablas mayores, pero exige volver a medir con cardinalidad real.

No hay un benchmark de datos de producción. Los índices reducen búsquedas/ordenamientos potencialmente, a cambio de escritura, almacenamiento y mantenimiento de estadísticas.
