# ADR-0009: evento para alertas de riesgo

- **Estado:** Accepted para el flujo de curso
- **Fecha:** 2026-12-30

## Contexto

Una alerta puede procesarse después de guardar un proyecto o una tarea. El flujo debe mostrar Producer/Consumer, contrato versionable y manejo de fallos.

## Decisión

Project Service detecta riesgo después de crear/actualizar tareas o actualizar proyecto. Crear proyecto sin tareas no publica porque no puede cumplir la regla. Esta usa vencimiento entre hoy y los próximos tres días, al menos una tarea y 50% o más incompletas. Publica `ProjectRiskDetected` v1 con identificador, fecha y contadores.

## Alternativas consideradas

- Regla compleja/personalizable: fuera de alcance y difícil de explicar.
- Invocar Notifications por HTTP: crea dependencia síncrona.
- Evento versionado por RabbitMQ: elegido por desacoplamiento y demostrabilidad.

## Consecuencias

El contrato está en `packages/contracts` y en JSON Schema. Un nuevo evento se emite tras cada cambio que sigue en riesgo; el consumidor es idempotente por `eventId`, pero todavía no se implementa deduplicación de condición por proyecto ni outbox transaccional.
