# ADR-0008: límites de propiedad de datos

- **Estado:** Accepted para el modelo local
- **Fecha:** 2026-12-30

## Contexto

Una instancia PostgreSQL local reduce costo, pero los servicios deben evitar acceder directamente a tablas que no poseen.

## Decisión

Project Service es dueño de `projects.projects` y `projects.tasks`; Notification Service es dueño de `notifications.notifications`. Cada servicio usa un rol PostgreSQL distinto. Identity no persiste usuarios en esta fase y el esquema `identity` queda preparado, sin tablas.

## Alternativas consideradas

- Compartir usuario superuser `uniflow` desde todos los servicios: sencillo, pero sin límites de acceso.
- Un servidor/instancia por servicio: aislamiento mayor con más costo operativo.
- Un único esquema: no deja clara la propiedad lógica.

## Consecuencias

El contenedor sigue siendo único y las credenciales locales se configuran por servicio. Las relaciones entre proyectos y notificaciones usan identificadores/eventos, no joins cruzados. El script de roles se aplica al primer inicio del volumen; cambiar las contraseñas requiere actualizarlas en PostgreSQL y `.env`.
