# C4 — Contenedores

```mermaid
C4Container
  title UniFlow — contenedores implementados en local
  Person(student, "Student", "Usuario de la UI")

  System_Boundary(uniflow, "UniFlow") {
    Container(frontend, "Frontend", "React, Vite, TypeScript", "UI; llama solo al Gateway por /api")
    Container(gateway, "API Gateway / BFF", "NestJS, Node.js", "Prefijo /api, proxy REST y health agregado")
    Container(identity, "Identity Service", "NestJS, Node.js", "Sesión demo temporal; no guarda usuarios")
    Container(projects, "Project Service", "NestJS, TypeORM", "Proyectos, tareas, OCC, productor de eventos")
    Container(notifications, "Notification Service", "NestJS, TypeORM", "Consumer RabbitMQ, invocador Lambda, notificaciones")
    ContainerDb(postgres, "PostgreSQL", "PostgreSQL 16", "Una instancia local; esquemas y roles por dueño")
    Container(redis, "Redis", "Redis 7", "Levantado en local; no forma parte del flujo")
    Container(rabbit, "RabbitMQ", "RabbitMQ 3", "Exchange, cola principal, reintentos y DLQ")
    Container(lambda, "Notification Lambda", "AWS Lambda Node.js 22 + RIE", "Valida el evento y genera un borrador persistible")
  }

  Rel(student, frontend, "Usa", "HTTP local / HTTPS futuro")
  Rel(frontend, gateway, "Solicita /api/...", "REST/JSON")
  Rel(gateway, identity, "Reenvía POST /auth/login", "REST/JSON")
  Rel(gateway, projects, "Reenvía proyectos y tareas", "REST/JSON")
  Rel(gateway, notifications, "Reenvía GET /notifications", "REST/JSON")
  Rel(projects, postgres, "Lee y escribe projects.projects y projects.tasks", "TypeORM; rol uniflow_projects")
  Rel(notifications, postgres, "Lee y escribe notifications.notifications", "TypeORM; rol uniflow_notifications")
  Rel(projects, rabbit, "Publica ProjectRiskDetected v1", "uniflow.events / project.risk.detected.v1")
  Rel(rabbit, notifications, "Entrega alertas", "project-risk-notifications")
  Rel(notifications, lambda, "Invoca handler y recibe NotificationDraft", "RIE local; SDK Lambda preparado para AWS")
```

## Límites reales

- En desarrollo, los cinco procesos Node corren en el host. PostgreSQL, Redis, RabbitMQ y el runtime de Lambda corren en Compose.
- Los servicios usan `127.0.0.1` en local. Para despliegue en contenedores/red administrada se debe configurar binding y networking.
- El único punto de entrada del frontend es el Gateway. El proxy Vite conserva `/api`; el Gateway elimina ese prefijo al reenviar a los paths internos.
- PostgreSQL es una sola instancia física. Los esquemas y roles representan propiedad lógica, no HA.
- La Lambda del diagrama es local con RIE; el template SAM prepara una función real, pero no se ha desplegado.
- Redis está levantado pero no recibe tráfico.
