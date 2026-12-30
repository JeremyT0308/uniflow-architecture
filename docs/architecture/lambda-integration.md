# Integración RabbitMQ / Lambda

## Alternativas consideradas

| Alternativa | Costo y complejidad | Latencia y confiabilidad | Ajuste a UniFlow |
|---|---|---|---|
| Lambda consume RabbitMQ directamente | AWS soporta event source mappings para Amazon MQ RabbitMQ; requiere broker administrado, VPC/red, secretos del broker, IAM y una función dentro del ciclo de consumo. El broker se factura por tiempo/storage/transferencia. | Menos hops; Lambda reintenta batches y la función debe ser idempotente. La integración tiene restricciones de red y operación. | No conecta al RabbitMQ Docker actual y hace que un demo de $0 dependa de Amazon MQ. |
| Notification Service consume y llama Lambda | Reutiliza consumer/cola/retry/DLQ actual; invocación AWS se implementa con SDK e IAM `lambda:InvokeFunction`. Mantiene un proceso más. | Un hop síncrono más. Retry/DLQ e idempotencia siguen explícitos en Notification Service. | Mantiene la topología local y permite sustituir RIE por AWS Lambda sin reemplazar RabbitMQ. **Elegida.** |
| Reemplazar RabbitMQ por SQS/EventBridge | Se integra con triggers AWS, pero cambia los contratos de broker, retry/DLQ y costos; requiere rehacer y validar localmente el flujo. | Servicios administrados, pero otra topología y contratos. | No se justifica en esta fase; sería una decisión de despliegue futura. |

AWS documenta el source mapping RabbitMQ para Amazon MQ, con configuración de red, permisos y consumo administrado; no es un trigger para el RabbitMQ local genérico. Amazon MQ cobra por instancia/hora, storage y transferencia. ([Lambda con Amazon MQ](https://docs.aws.amazon.com/lambda/latest/dg/with-mq.html), [precios Amazon MQ](https://aws.amazon.com/amazon-mq/pricing/)).

## Decisión y flujo

```text
Project Service → RabbitMQ → Notification Service → Invoke Lambda → persist notification
```

- Project Service conserva RabbitMQ como broker y el contrato `ProjectRiskDetected` v1.
- Notification Service es el único consumer. Después de validar el evento invoca el handler con `RequestResponse`.
- Local: `LAMBDA_INVOKE_URL` apunta al AWS Lambda Runtime Interface Emulator.
- AWS: sin `LAMBDA_INVOKE_URL`, `LAMBDA_FUNCTION_NAME` activa AWS SDK v3 y la cadena estándar de credenciales del entorno; `AWS_REGION` identifica región.
- IAM del caller se limita a `lambda:InvokeFunction` sobre el ARN desplegado. No se necesita API Gateway público para invocación servicio-a-servicio.
- La función retorna un borrador. Notification Service persiste por `eventId` y ackea después; la repetición no duplica notificación.

## Trade-offs

La opción elegida agrega una invocación síncrona y una dependencia del Notification Service; a cambio mantiene el broker, contrato, retry/DLQ y entorno de costo cero local. Las invocaciones pueden duplicarse, por eso `eventId` y el upsert son parte de la integración. No se habilita una AWS source mapping.
