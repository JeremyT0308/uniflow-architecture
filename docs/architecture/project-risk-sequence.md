# Secuencia — ProjectRiskDetected

El ejemplo usa la creación de una tarea pendiente en un proyecto con fecha cercana. El POST responde cuando Project Service confirma la publicación; Notification Service persiste la alerta después y la UI puede volver a consultar `GET /api/notifications`.

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as Frontend
  participant GW as API Gateway / BFF
  participant PS as Project Service
  participant PG as PostgreSQL
  participant MQ as RabbitMQ
  participant NS as Notification Service
  participant Lambda as Notification Lambda

  Student->>UI: Crea tarea pendiente
  UI->>GW: POST /api/projects/{id}/tasks + x-request-id
  GW->>PS: POST /projects/{id}/tasks + x-request-id
  PS->>PG: INSERT task
  PG-->>PS: task + version 1
  PS->>PS: RiskDetector evalúa fecha y proporción incompleta
  alt Se detecta riesgo
    PS->>MQ: Publica ProjectRiskDetected v1 + correlationId
    MQ-->>PS: publisher confirm
  else No se detecta riesgo
    PS->>PS: No publica evento
  end
  PS-->>GW: 201 Task
  GW-->>UI: 201 Task + x-request-id
  MQ->>NS: Entrega project-risk-notifications
  NS->>Lambda: Invoke con el evento
  Lambda-->>NS: NotificationDraft
  NS->>PG: Upsert notification por eventId
  PG-->>NS: Notificación persistida
  NS-->>MQ: ack
  UI->>GW: GET /api/notifications
  GW->>NS: GET /notifications
  NS->>PG: SELECT últimas 50
  PG-->>NS: Notificaciones
  NS-->>GW: 200 JSON
  GW-->>UI: 200 JSON
```

## Fallo y consistencia

- Si RabbitMQ está disponible, el publisher espera confirmación antes de responder al cliente.
- La escritura PostgreSQL y la publicación no forman una transacción distribuida. Si RabbitMQ falla después del INSERT, la tarea queda guardada y el evento puede faltar; no hay outbox transaccional en esta fase.
- Si Lambda o la persistencia de notificación falla, el consumer republica con contador de retry y delay fijo de 5 segundos. Tras tres reintentos, el mensaje va a la DLQ.
- `eventId` único hace idempotente el upsert si un mensaje se entrega más de una vez.
- `x-request-id` enlaza la solicitud del navegador con los logs de Gateway y servicios HTTP. El evento conserva su propio `eventId`, que se usa en logs de RabbitMQ y Lambda.
