# RabbitMQ y Lambda RIE local

## Decisión implementada

Project Service publica ProjectRiskDetected v1 en RabbitMQ. Notification Service consume la cola durable, conserva retry y DLQ, invoca el handler dentro de Lambda RIE y persiste el resultado por eventId.

~~~text
Project Service
  -> exchange uniflow.events
  -> project-risk-notifications
  -> Notification Service
  -> Lambda RIE local
  -> notifications.notifications
~~~

La opción directa RabbitMQ -> AWS Lambda no se usa: el broker de esta solución es RabbitMQ en Docker y el consumer implementado es Notification Service. No hay event source mapping ni conexión AWS.

## Confiabilidad local

- El producer publica mensajes persistentes y espera confirmación.
- Notification Service valida el contrato versionado y limita reintentos.
- Los errores persistentes llegan a la DLQ.
- El upsert por eventId hace idempotente la persistencia de notificaciones.
- El flujo se observa en logs con eventId y correlationId.

## Alcance

El handler es ejecutable localmente en el runtime emulado de AWS Lambda. El servicio usa el endpoint RIE configurado en LAMBDA_INVOKE_URL. No se requiere AWS SDK credentials, IAM, Amazon MQ ni una cuenta externa para la demostración. Las rutas de integración cloud no forman parte de la entrega y no se activan.
