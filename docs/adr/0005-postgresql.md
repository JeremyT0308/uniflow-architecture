# ADR-0005: PostgreSQL con propiedad lógica por servicio

- **Estado:** Accepted para desarrollo local
- **Fecha:** 2026-12-30

## Contexto

Proyectos, tareas y notificaciones necesitan persistencia relacional local. La solución debe mantener la propiedad de datos sin operar varios servidores PostgreSQL.

## Decisión

Usar un contenedor PostgreSQL 16 y una base `uniflow`. Project Service usa el esquema `projects` con el rol `uniflow_projects`; Notification Service usa `notifications` con `uniflow_notifications`. Se inicializan esquemas/roles por script. TypeORM 1 se usa consistentemente. En local, `synchronize` puede crear tablas y `tasks.version`; las consultas justifican índices en `tasks.project_id` y orden por `created_at` de proyectos/notificaciones.

## Alternativas consideradas

- Una base completa por servicio: más aislamiento, pero más bases que mantener para el tamaño de la demo.
- Un solo esquema y rol compartido: fácil, pero no hace evidente la propiedad ni limita acceso accidental.
- Prisma: alternativa válida; TypeORM se eligió por integración directa con NestJS y por poder validar con repositorios por entidad.

## Consecuencias

Cada servicio conecta con su rol y esquema y no necesita consultar tablas ajenas. La base física sigue compartida. Antes de producción hay que reemplazar `synchronize` por migrations, aplicar backup/restore y medir índices con cardinalidad real.
