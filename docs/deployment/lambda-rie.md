# Lambda local con Runtime Interface Emulator

La función utiliza el runtime oficial/emulado de AWS Lambda para reproducir localmente el comportamiento serverless sin incurrir en costos cloud.

## Qué se ejecuta

- Dockerfile de services/notification-lambda basado en la imagen de runtime Node.js 22.
- handler.js valida ProjectRiskDetected v1 y devuelve un borrador de notificación.
- AWS Lambda Runtime Interface Emulator expone el endpoint local en el puerto 9000.
- Notification Service invoca RIE y persiste el resultado.
- El handler escribe logs estructurados con eventId y projectId.

No se despliega una función en AWS. No se necesitan AWS CLI, SAM CLI, credenciales, IAM, API Gateway cloud ni una cuenta AWS.

## Arranque y comprobación

Desde la raíz del repositorio:

~~~powershell
npm ci
docker compose up -d notification-lambda
docker compose ps notification-lambda
docker compose logs notification-lambda
~~~

Para probar el handler directamente con el evento de ejemplo:

~~~powershell
$event = Get-Content services/notification-lambda/events/project-risk-detected.v1.json -Raw
Invoke-RestMethod -Uri 'http://localhost:9000/2015-03-31/functions/function/invocations' -Method Post -ContentType 'application/json' -Body $event
~~~

La verificación representativa de la rúbrica es el flujo completo: crear un proyecto con vencimiento cercano y una tarea pendiente; Project Service publica en RabbitMQ; Notification Service consume, invoca RIE y persiste; la UI lista la notificación.

~~~powershell
docker compose logs notification-lambda
~~~

## Artefactos futuros

services/notification-lambda/template.yaml se conserva como referencia SAM de una fase anterior. No es necesario para el arranque local y no debe desplegarse para esta entrega. Cualquier uso futuro de AWS queda fuera del alcance académico local y requeriría una decisión distinta.
