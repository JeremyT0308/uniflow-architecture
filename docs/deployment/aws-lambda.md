# Preparación de AWS Lambda

El repositorio prepara una función AWS SAM llamada `NotificationProcessor`. No se ejecutó `sam deploy` ni se creó ningún recurso cloud. Lambda tiene cobro por request/duración y el resto de la plataforma aún no tiene proveedor elegido.

## Prerrequisitos

- AWS CLI autenticado con una cuenta de prueba y una región decidida.
- AWS SAM CLI y Docker para `sam local invoke`.
- Permiso para crear/actualizar/eliminar el stack CloudFormation, la función Lambda, un IAM role y su log group.
- Leer [costo y cuotas](../architecture/cost.md) y definir un límite de gasto antes de desplegar.

## Validar y desplegar manualmente

Desde la raíz:

```powershell
sam validate --lint --template-file services/notification-lambda/template.yaml
sam build --template-file services/notification-lambda/template.yaml
sam deploy --guided --template-file .aws-sam/build/template.yaml
```

En el asistente, usar stack `uniflow-notification-processor`, una región elegida conscientemente y confirmar que se mostrarán cambios de IAM. El stack crea función, rol de ejecución mínimo para sus logs y log group con retención de siete días. No crea API pública ni source mapping.

Tras el deploy, copiar el output `NotificationProcessorName` a `LAMBDA_FUNCTION_NAME` del Notification Service y definir `AWS_REGION`. Quitar `LAMBDA_INVOKE_URL` en ese entorno para activar el AWS SDK. El caller necesita una policy de identidad limitada al ARN del output `NotificationProcessorArn`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "lambda:InvokeFunction",
      "Resource": "ARN_EXACTO_DEL_OUTPUT_NOTIFICATION_PROCESSOR"
    }
  ]
}
```

Usar el role de tarea/instancia del host donde corre Notification Service. No añadir access keys permanentes al repositorio ni a `.env.example`. La función no accede a PostgreSQL/RabbitMQ y su role de ejecución solo escribe logs.

## Prueba local y prueba AWS

`sam local invoke` usa RIE y no incurre en invocación cloud:

```powershell
sam local invoke NotificationProcessor --template-file services/notification-lambda/template.yaml --event services/notification-lambda/events/project-risk-detected.v1.json
```

Después del deploy, la invocación directa de consola/CLI cobra según la cuenta/región si no aplica cuota/credit. El SDK del Notification Service produce la misma solicitud `RequestResponse`:

```powershell
aws lambda invoke --function-name uniflow-notification-processor-notification-processor --invocation-type RequestResponse --cli-binary-format raw-in-base64-out --payload fileb://services/notification-lambda/events/project-risk-detected.v1.json response.json
Get-Content response.json
Remove-Item response.json
```

Usar el nombre que entregue CloudFormation; el nombre de arriba es solo ejemplo del stack propuesto. Revisar stdout de la respuesta y CloudWatch Logs. La Lambda registra `eventId` y `projectId`, no el payload completo.

## Eliminar recursos

```powershell
sam delete --stack-name uniflow-notification-processor --region REGION_ELEGIDA
```

Verificar en CloudFormation que el stack y el log group se eliminaron. Si se crearon policies/roles del caller fuera del stack, quitarlos por separado. No ejecutar deploy ni delete desde CI de esta fase.
