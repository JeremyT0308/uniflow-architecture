# Secuencia — ProjectRiskDetected

```mermaid
sequenceDiagram
  actor Student as Estudiante
  participant UI as React UI
  participant GW as API Gateway
  participant PS as Project Service
  participant DBP as PostgreSQL / projects
  participant RMQ as RabbitMQ
  participant NS as Notification Service
  participant Lambda as Lambda Runtime Emulator
  participant DBN as PostgreSQL / notifications

  Student->>UI: Crear proyecto con vencimiento cercano
  UI->>GW: POST /projects
  GW->>PS: POST /projects
  PS->>DBP: Insert project
  DBP-->>PS: Project
  PS-->>GW: 201 Project
  GW-->>UI: 201 Project
  Student->>UI: Crear tarea pendiente
  UI->>GW: POST /projects/{id}/tasks
  GW->>PS: POST /projects/{id}/tasks
  PS->>DBP: Insert task y leer tareas del proyecto
  DBP-->>PS: Tasks
  PS->>PS: Regla de riesgo: <= 3 días y >= 50% pendientes
  PS->>RMQ: Publish ProjectRiskDetected v1
  PS-->>GW: 201 Task
  GW-->>UI: 201 Task
  RMQ-->>NS: Consume project-risk-notifications
  NS->>Lambda: Invoke handler con JSON v1
  Lambda-->>NS: Notification draft
  NS->>DBN: Upsert por eventId
  DBN-->>NS: Notification
  NS-->>RMQ: Ack después de persistir
  Student->>UI: Revisar resumen/alertas
  UI->>GW: GET /notifications
  GW->>NS: GET /notifications
  NS->>DBN: Read últimas 50
  DBN-->>NS: Notifications
  NS-->>GW: 200 Notifications
  GW-->>UI: 200 Notifications
```

Las fallas transitorias de generación/persistencia pasan por una cola de retry con TTL de cinco segundos, hasta tres intentos. Los mensajes inválidos o que agotan intentos se publican en la DLQ.
