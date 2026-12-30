# Observabilidad local

## Evidencia implementada

- Gateway expone /api/health con estado agregado de Identity, Project y Notification.
- Cada servicio expone /health. Es un health check de proceso, no de todas las dependencias.
- Middleware genera o acepta x-request-id válido, devuelve el mismo header y registra JSON con hora, servicio, método, path, status y duración.
- Gateway reenvía x-request-id a los tres servicios.
- Project Service pone la solicitud en correlationId del mensaje RabbitMQ.
- Notification Service conserva correlationId durante retries/DLQ y lo registra al consumir e invocar el handler.
- Lambda RIE escribe JSON con eventId y projectId; no registra payload completo ni correo.

## Operación local

~~~powershell
npm run dev:gateway
npm run dev:projects
npm run dev:notifications
Invoke-RestMethod http://localhost:8080/api/health
docker compose logs notification-lambda
~~~

Leer stdout de cada proceso Node y logs de Compose. La solicitud HTTP se correlaciona por x-request-id y el evento por eventId/correlationId.

## Límites

No hay métricas de negocio, tracing distribuido, dashboards ni alertas. Se usa health y logs nativos porque es suficiente para una demo local. Una integración de monitoreo externa sería una evolución futura, no implementada ni requerida por la entrega.
