# Arquitectura inicial de UniFlow

## Alcance de esta versión

Este documento fija los límites de la base académica, no afirma que los flujos de negocio estén implementados. En Fase 1 se levantan localmente el frontend, tres esqueletos de servicio y los contenedores de infraestructura. Persistencia, Gateway, broker desde código y Lambda se incorporan en fases posteriores.

## C4 — Contexto

```mermaid
flowchart TB
  student[Persona: Estudiante<br/>Organiza proyectos y tareas académicas]
  uniflow[Software System: UniFlow<br/>Plataforma de gestión académica]
  student -->|consulta y organiza| uniflow
```

## C4 — Contenedores

```mermaid
flowchart LR
  student[Estudiante] -->|HTTPS/REST, objetivo| web[Frontend<br/>React + Vite]
  web -. REST, fase futura .-> gateway[API Gateway<br/>Proveedor pendiente]
  gateway -. REST, fase futura .-> identity[Identity Service<br/>NestJS]
  gateway -. REST, fase futura .-> projects[Project Service<br/>NestJS]
  gateway -. REST, fase futura .-> notifications[Notification Service<br/>NestJS]
  projects -. SQL, fase 6 .-> postgres[(PostgreSQL<br/>Docker local)]
  projects -. Cache-Aside, si aplica .-> redis[(Redis<br/>Docker local)]
  projects -. evento, fase 7 .-> rabbit[RabbitMQ<br/>Docker local]
  rabbit -. consumidor y Lambda, fase 8 .-> notifications
```

Los trazos punteados distinguen las integraciones objetivo de las implementadas en Fase 1. Los tres servicios ya tienen `GET /health`; el frontend utiliza datos de demostración.

## Decisiones de estilo y patrón

- **Microservicios:** tres límites de despliegue y responsabilidad para mostrar la separación de Identity, Projects y Notifications. Aún no hay comunicación entre ellos; revisar el costo operativo antes de desplegar.
- **Capas:** cada servicio inicia con módulo, controller y punto de entrada. La capa de dominio/repositorio se agregará al incorporar lógica y persistencia.
- **Event-driven / Producer-Consumer:** `ProjectRiskDetected` se propone para desacoplar detección y procesamiento de notificaciones. La topología y garantías se definirán antes de integrar RabbitMQ.
- **Serverless:** Lambda se reserva para una tarea asíncrona acotada; la función y el adaptador se implementarán después de definir la integración.
- **Repository Pattern y Cache-Aside:** previstos al agregar acceso a PostgreSQL y medir qué consultas justificarían Redis.

## C4 en IcePanel

Los modelos C4 textuales de esta fase están en este documento para revisión y versionamiento. La representación en el workspace de IcePanel queda pendiente de confirmar el acceso y de validar nombres/relaciones con el equipo. No se declara creado un proyecto remoto de IcePanel.
