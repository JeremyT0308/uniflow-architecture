# Concurrencia — tareas

## Problema

Sin una condición de versión, dos estudiantes pueden leer una tarea con el mismo estado, modificarla casi al mismo tiempo y perder el cambio anterior por política de última escritura.

## Estrategia

`tasks.version` usa `@VersionColumn` y se inicia en 1. El cliente envía `expectedVersion` en `PATCH /api/projects/{id}/tasks/{taskId}`. Repository ejecuta un único `UPDATE` con predicado por `id`, `project_id` y versión esperada, e incrementa `version` de forma atómica.

- Una fila afectada: responde 200 con la versión nueva.
- Cero filas después de encontrar la tarea: otra actualización ya avanzó la versión; responde HTTP 409.
- Tarea inexistente en el proyecto: responde 404.
- Body sin cambios actualizables: responde 400.

La UI reintenta solo después de recargar el proyecto y obtener la versión actual. No hace retry automático del cambio del usuario.

## Por qué no locks pesados

Las ediciones de tareas son puntuales y breves. Un `UPDATE ... WHERE version = expectedVersion` detecta el conflicto sin dejar bloqueos explícitos abiertos mientras se procesa la petición. La prueba ejecuta dos updates con la misma versión y espera una respuesta exitosa y un 409.

Este control se aplica a tareas, que es la entidad que la UI modifica concurrentemente. Los proyectos no tienen edición concurrente habilitada en la UI; si se agrega esa operación, puede añadirse el mismo patrón a `projects`.

## Límite

TypeORM `synchronize` puede crear la columna en local. El despliegue necesita una migration explícita para crear `version` y poblar su valor inicial.
