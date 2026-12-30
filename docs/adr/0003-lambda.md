# ADR-0003: handler serverless para notificaciones de riesgo

- **Estado:** Accepted para ejecución local; invocación cloud pendiente
- **Fecha:** 2026-12-30

## Contexto

La plataforma necesita demostrar una función serverless que haga trabajo concreto. La notificación debe ser procesable aunque el cliente ya haya recibido la respuesta de Projects.

## Decisión

Notification Service consume el evento y llama el runtime endpoint local de una función AWS Lambda Node.js 22 ejecutada con el Runtime Interface Emulator de la imagen oficial. El handler valida el contrato, produce un título/cuerpo y retorna un borrador; Notification Service persiste el resultado. `template.yaml` prepara la función para AWS SAM, sin desplegarla.

## Alternativas consideradas

- Invocar una función TypeScript en el mismo proceso: no demuestra una frontera serverless ejecutable.
- Conectar RabbitMQ directamente a Lambda: requiere conectividad cloud, configuración de source mapping y una topología de broker que todavía no está elegida.
- AWS SDK con credenciales desde la máquina: añade secretos y costo de cuenta al desarrollo local.

## Consecuencias

La función se invoca de verdad localmente y su handler es desplegable. El contenedor RIE agrega una imagen al Compose. Para AWS faltan elegir el proveedor del broker/event source, IAM, la adaptación de invocación firmada y una cuenta; no se ha desplegado nada.
