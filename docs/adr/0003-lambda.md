# ADR-0003: handler serverless de notificaciones

- **Estado:** Accepted para ejecución local mediante RIE
- **Fecha:** 2026-12-30

## Contexto

La rúbrica requiere demostrar procesamiento serverless que hace trabajo concreto. La solución debe permanecer ejecutable sin una cuenta cloud ni cargos cloud.

## Decisión

Notification Service consume ProjectRiskDetected v1 y hace una invocación HTTP request/response al handler ejecutado dentro de AWS Lambda Runtime Interface Emulator (RIE) en Docker. El handler valida el evento y devuelve un borrador; Notification Service lo persiste por eventId.

La configuración de Compose usa LAMBDA_INVOKE_URL y por ello la ruta activa siempre es local.

## Alternativas consideradas

- Invocar una función dentro del mismo proceso: no demuestra runtime serverless.
- Consumir RabbitMQ directamente desde Lambda: requiere una integración externa que no existe en este entorno y queda fuera del alcance.
- Desplegar Lambda en AWS: no se necesita para la rúbrica local y se excluye de esta entrega.

## Consecuencias

El handler y el runtime RIE son observables localmente sin credenciales. services/notification-lambda/template.yaml se conserva como referencia de una fase anterior y no se utiliza para el despliegue de la entrega.
