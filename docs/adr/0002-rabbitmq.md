# ADR-0002: RabbitMQ para eventos asíncronos

- **Estado:** Proposed
- **Fecha:** 2026-12-30

## Contexto

Las alertas de riesgo no necesitan bloquear la respuesta de gestión de proyectos. La rúbrica pide cola cuando se usan microservicios.

## Propuesta

Usar RabbitMQ en Docker para una primera integración local. `ProjectRiskDetected` es el evento conceptual; Projects sería el productor y Notifications el consumidor. La infraestructura está preparada, pero el flujo todavía no está implementado.

## Consecuencias

El broker desacopla publicación y consumo y facilita reintentos según configuración posterior. Se debe acordar idempotencia, dead-lettering, confirmaciones, esquema/versionado y observabilidad antes de producción.

## Pendiente

Definir exchange, routing key, cola, política de reintentos y si Lambda consumirá directamente o a través de una integración administrada.
