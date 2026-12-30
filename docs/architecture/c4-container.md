# C4 — Contenedores

~~~mermaid
C4Container
  title UniFlow — contenedores ejecutados localmente
  Person(student, "Student", "Usuario de la UI")

  System_Boundary(uniflow, "UniFlow") {
    Container(frontend, "Frontend", "React, Vite, TypeScript", "UI local; llama únicamente al Gateway mediante /api")
    Container(gateway, "API Gateway / BFF", "NestJS, Node.js", "Única entrada REST del frontend, proxy y health agregado")
    Container(identity, "Identity Service", "NestJS, Node.js", "Login de demostración; sin persistencia de usuarios")
    Container(projects, "Project Service", "NestJS, TypeORM", "Proyectos, tareas, OCC y productor de eventos")
    Container(notifications, "Notification Service", "NestJS, TypeORM", "Consumer RabbitMQ, invocador RIE y persistencia de notificaciones")
    ContainerDb(postgres, "PostgreSQL", "PostgreSQL 16 en Docker", "Instancia local con schemas y roles por dueño")
    Container(redis, "Redis", "Redis 7 en Docker", "Disponible localmente; la aplicación no lo usa")
    Container(rabbit, "RabbitMQ", "RabbitMQ 3 en Docker", "Exchange, cola durable, retry y DLQ")
    Container(lambda, "Lambda RIE", "AWS Lambda Runtime Interface Emulator + Node.js 22 en Docker", "Ejecuta localmente el handler de notificaciones; no existe una función desplegada")
  }

  Rel(student, frontend, "Usa en el equipo local", "HTTP")
  Rel(frontend, gateway, "Llama /api/...", "REST/JSON")
  Rel(gateway, identity, "Reenvía login", "REST/JSON")
  Rel(gateway, projects, "Reenvía proyectos y tareas", "REST/JSON")
  Rel(gateway, notifications, "Reenvía notificaciones", "REST/JSON")
  Rel(projects, postgres, "Lee/escribe projects", "TypeORM")
  Rel(notifications, postgres, "Lee/escribe notifications", "TypeORM")
  Rel(projects, rabbit, "Publica ProjectRiskDetected v1", "RabbitMQ")
  Rel(rabbit, notifications, "Entrega eventos", "Cola durable")
  Rel(notifications, lambda, "Invoca handler local", "RIE request/response")
~~~

## Límites

- Todos los contenedores y procesos descritos corren en el equipo de desarrollo.
- PostgreSQL, Redis, RabbitMQ y RIE son servicios Docker Compose; los procesos Node se inician desde README.
- El frontend no llama servicios internos directamente.
- Redis no tiene conexiones de aplicación ni cache implementada.
- No hay recursos AWS, balanceador, réplicas ni URLs públicas.
