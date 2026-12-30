# ADR-0012: Notification Service invoca Lambda

- **Estado:** Accepted para el flujo actual
- **Fecha:** 2026-12-30

## Contexto

UniFlow usa RabbitMQ local con retry/DLQ y debe demostrar un handler serverless real. AWS documenta RabbitMQ como event source mediante Amazon MQ, lo que reemplazaría el broker local por un broker administrado y con costo.

## Decisión

Notification Service conserva el consumer y la responsabilidad de retry/DLQ. Invoca Lambda request/response: RIE localmente y AWS SDK v3 cuando se configura `LAMBDA_FUNCTION_NAME`. En AWS, IAM del caller se limita a `lambda:InvokeFunction` sobre el ARN exacto. No se crea event source mapping.

## Alternativas consideradas

- Lambda consume Amazon MQ RabbitMQ: menos hops, pero exige broker AWS, red/VPC, configuración de mapping y factura por broker/almacenamiento.
- Reemplazar RabbitMQ con SQS: integración AWS directa, pero cambia el broker y contratos operativos ya probados.
- Notification Service consumer + Lambda invoke: conserva la demo y hace visible el punto de integración; añade un hop y mantiene un proceso.

## Consecuencias

La disponibilidad de Notification Service es parte del camino. Rabbit retry/DLQ gestiona el fallo de invocación y `eventId` idempotencia. El caller de AWS debe obtener credenciales del entorno/role, nunca guardarlas en Git. Despliegue y costo siguen manuales.
