# ADR-0011: concurrencia optimista en tareas

- **Estado:** Accepted para actualizaciones de tareas
- **Fecha:** 2026-12-30

## Contexto

Dos clientes pueden leer la misma tarea y enviar cambios concurrentes. Sin condición de versión, el segundo update sobrescribe el primero.

## Decisión

Agregar `tasks.version` con `@VersionColumn`. `PATCH /api/projects/{id}/tasks/{taskId}` requiere `expectedVersion`. El repositorio ejecuta `UPDATE ... WHERE id AND project_id AND version` e incrementa la versión en la misma sentencia. Si no afecta una fila vigente, la API devuelve 409.

## Alternativas consideradas

- Última escritura gana: simple, pero pierde cambios sin avisar.
- Lock pesimista: adecuado para transacciones más largas, innecesario para un update corto.
- ETag/If-Match: semántica HTTP válida, pero un campo version explícito encaja con el DTO y el cliente académico existente.

## Consecuencias

El cliente debe enviar la versión que leyó y recargar al conflicto; no hay retry silencioso. La prueba ejecuta dos updates con la misma versión y valida uno exitoso y uno 409. La migration de `version` es requisito antes de desplegar fuera de desarrollo.
