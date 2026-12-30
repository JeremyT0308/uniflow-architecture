# ADR-0002: RabbitMQ para eventos asíncronos

- **Estado:** Accepted para la demo local
- **Fecha:** 2026-12-30

## Contexto

La detección de riesgo debe desacoplarse del procesamiento de la notificación y la rúbrica pide mensajería al usar servicios separados.

## Decisión

Project Service publica JSON versionado `ProjectRiskDetected` en el exchange topic durable `uniflow.events`, routing key `project.risk.detected.v1`. Notification Service consume la cola durable `project-risk-notifications`. La cola `project-risk-notifications.retry` espera 5 segundos y devuelve el mensaje al exchange principal; se permiten tres reintentos. Fallos de contrato o agotamiento van a `project-risk-notifications.dlq` por el exchange `uniflow.events.dlx`.

## Alternativas consideradas

- Llamada REST directa al servicio de notificaciones: acopla disponibilidad y tiempo de respuesta.
- Kafka: descartado por operación adicional no justificada para un solo evento.
- RabbitMQ local: elegido porque ya forma parte del entorno y cubre producer/consumer con bajo costo.

## Consecuencias

La respuesta de proyectos no espera a que se genere la notificación. El consumidor confirma después de persistir; el `eventId` único ayuda a hacer idempotente el resultado. No hay outbox transaccional: si la publicación falla luego de persistir el cambio, puede faltar el evento y ese riesgo queda documentado.
