# Observabilidad mínima

## Implementado

- `/api/health` en Gateway devuelve `ok` o `degraded` según Identity, Project y Notification respondan a `/health`.
- Cada servicio interno expone `/health` con nombre de servicio y timestamp. Son health checks de proceso; no prueban conexión a PostgreSQL, RabbitMQ o Lambda.
- La middleware HTTP genera `x-request-id` UUID si no existe uno válido, retorna el mismo header, y registra un JSON por request con timestamp, servicio, método, path, status y duración.
- Gateway reenvía `x-request-id` a los servicios internos. El logger NestJS emite JSON a stdout.
- Rabbit publisher registra tipo e `eventId`; el AMQP `correlationId` lleva `x-request-id`. Notification conserva ese correlationId durante retries/DLQ y lo anota al procesar.
- Lambda registra un JSON mínimo con `eventId` y `projectId`; no registra payload completo ni correo.

## Operación local

```powershell
npm run dev:gateway
npm run dev:projects
npm run dev:notifications
Invoke-RestMethod http://localhost:8080/api/health
```

Leer stdout de cada proceso. El evento se identifica por `eventId`; las solicitudes HTTP por `x-request-id`. En RIE, los logs del handler se observan en `docker compose logs notification-lambda`.

## Límites y siguiente paso

No hay métricas de negocio, tracing distribuido, dashboards ni alertas. No se incorpora Prometheus/Grafana: con cinco procesos académicos y tráfico pequeño, JSON logs + health checks es el mínimo suficiente. En una demo pública, agregar alertas sobre 5xx, latencia p95, cantidad/edad de DLQ y fallos de invocación usando la plataforma elegida.
