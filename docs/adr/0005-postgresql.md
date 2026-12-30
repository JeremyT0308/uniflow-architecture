# ADR-0005: PostgreSQL como persistencia relacional

- **Estado:** Accepted para infraestructura local; propiedad de datos pendiente
- **Fecha:** 2026-12-30

## Contexto

Proyectos, tareas, integrantes y fechas límite tienen relaciones y restricciones consistentes. La persistencia debe ser fácil de levantar localmente.

## Decisión

Usar PostgreSQL 16 en Docker Compose como base relacional de desarrollo. En Fase 1 no hay conexión desde los servicios ni esquema de negocio.

## Consecuencias

Da una base local reproducible y soporta consultas relacionales. Falta decidir si cada servicio tendrá base/esquema separado, migraciones, índices y estrategia de respaldo.
