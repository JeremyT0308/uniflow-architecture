# ADR-0003: handler serverless para notificaciones de riesgo

- **Estado:** Accepted para ejecución local y preparada para invocación cloud
- **Fecha:** 2026-12-30

## Contexto

La plataforma necesita demostrar una función serverless que haga trabajo concreto. La notificación debe ser procesable aunque el cliente ya haya recibido la respuesta de Projects.

## Decisión

Notification Service consume el evento y llama el runtime endpoint local de AWS Lambda Node.js 22 ejecutada con RIE. En AWS, si `LAMBDA_INVOKE_URL` no está definido y sí existe `LAMBDA_FUNCTION_NAME`, usa AWS SDK v3 `Invoke` con credenciales del entorno. El handler valida el contrato, produce un título/cuerpo y retorna un borrador; Notification Service persiste el resultado.

## Alternativas consideradas

- Invocar una función TypeScript en el mismo proceso: no demuestra una frontera serverless ejecutable.
- Conectar RabbitMQ directamente a Lambda: requiere conectividad cloud, configuración de source mapping y una topología de broker que todavía no está elegida.
- AWS SDK en el flujo local: no sustituye RIE y añadiría credenciales cloud al desarrollo local.

## Consecuencias

La función se invoca de verdad localmente y su handler se prepara con SAM. Notification Service necesita IAM `lambda:InvokeFunction` sobre el ARN exacto. El role de ejecución Lambda solo escribe logs. No se configura event source mapping ni se ha desplegado nada. La política de costo y región sigue pendiente.
