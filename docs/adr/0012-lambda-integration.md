# ADR-0012: Notification Service invoca Lambda RIE

- **Estado:** Accepted para el flujo local
- **Fecha:** 2026-12-30

## Contexto

UniFlow mantiene RabbitMQ en Docker con retry/DLQ y debe demostrar un handler serverless. La entrega no necesita recursos cloud.

## Decisión

Notification Service conserva el consumer y la responsabilidad de retry/DLQ. Invoca request/response al handler dentro del AWS Lambda Runtime Interface Emulator local. El evento conserva ProjectRiskDetected v1 y eventId.

## Alternativas consideradas

- Lambda consumiendo directamente RabbitMQ: no existe esa conexión en el entorno local y requeriría integrar un servicio externo.
- Reemplazar RabbitMQ por otro broker: se descarta; el broker requerido es RabbitMQ local.
- Llamar una función dentro de Notification Service: no demostraría un runtime serverless emulado.

## Consecuencias

RabbitMQ y RIE deben estar disponibles localmente. Si falla RIE, el consumer aplica retry y DLQ. La persistencia por eventId evita duplicados. No se configura IAM, trigger cloud ni deployment.
