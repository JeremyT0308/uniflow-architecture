# UniFlow — arquitectura ejecutable mínima

## C4 — Contexto

```mermaid
flowchart LR
  student[Persona: Estudiante<br/>Administra proyectos y tareas]
  uniflow[Software System: UniFlow<br/>Organización y alertas de proyectos académicos]
  student -->|inicia sesión, crea proyectos, tareas y revisa alertas| uniflow
```

## C4 — Contenedores

```mermaid
flowchart LR
  browser[Browser / estudiante]
  frontend[Frontend React + Vite]
  gateway[API Gateway<br/>NestJS :8080]
  identity[Identity Service<br/>NestJS :3001]
  projects[Project Service<br/>NestJS :3002]
  notifications[Notification Service<br/>NestJS :3003]
  postgres[(PostgreSQL 16<br/>uniflow DB)]
  redis[(Redis 7<br/>levantado, sin uso)]
  rabbit{{RabbitMQ<br/>topic exchange + queues}}
  lambda[AWS Lambda Node.js 22<br/>runtime emulator local]

  browser -->|HTTP /api| frontend
  frontend -->|Vite proxy → REST| gateway
  gateway -->|REST| identity
  gateway -->|REST| projects
  gateway -->|REST| notifications
  projects -->|rol uniflow_projects<br/>schema projects| postgres
  notifications -->|rol uniflow_notifications<br/>schema notifications| postgres
  projects -->|publish uniflow.events<br/>project.risk.detected.v1| rabbit
  rabbit -->|consume project-risk-notifications| notifications
  notifications -->|Lambda Invoke API local :9000| lambda
  redis -. reservado para decisión de cache .- projects
```

Los límites de datos se separan por esquema y rol dentro de un PostgreSQL local. Identity mantiene login de demostración sin persistencia. Redis no interviene en requests.

## Estilos y patrones implementados

- **API Gateway:** el navegador solicita `/api` al proxy Vite y llega al Gateway NestJS. El Gateway enruta según dueño del recurso.
- **Layered Architecture / Repository:** controllers validan/enrutan, services aplican lógica, repositories envuelven TypeORM y entidades representan tablas.
- **Producer/Consumer y Event-Driven:** Project Service publica `ProjectRiskDetected` y Notification Service lo consume.
- **Serverless:** el consumidor invoca un handler real dentro de la imagen oficial AWS Lambda Node.js 22 con Runtime Interface Emulator; la función genera un borrador de notificación que el servicio persiste.
- **Propiedad lógica de datos:** cada servicio conecta con un rol y esquema propio. No se realizan joins entre servicios.
- **Cache-Aside:** diferido. Se medirán latencias de `GET /projects` antes de introducir cache e invalidación.

## Contrato de riesgo

Un proyecto se marca en riesgo cuando tiene fecha de entrega entre hoy y los siguientes tres días inclusive, al menos una tarea y al menos 50% de las tareas incompletas. El evento versionado está en `docs/api/project-risk-detected.schema.json`. Una alerta nueva puede publicarse después de cada mutación que vuelva a cumplir la regla; el consumidor usa `eventId` como clave de idempotencia.

## Ejecución cloud

No hay despliegue público. `services/notification-lambda/template.yaml` prepara el handler para AWS SAM; falta elegir la integración cloud del broker y el método de invocación firmado. Railway sigue siendo una opción a validar por costo y soporte del broker.
