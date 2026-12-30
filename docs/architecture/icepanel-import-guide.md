# Preparación del modelo C4 en IcePanel

Este archivo es una guía para reproducir en IcePanel el modelo C4 local del repositorio. No se creó ni modificó un workspace externo.

## Modelo

1. Crear el sistema UniFlow y la persona Student.
2. Crear la vista Context con Student usando UniFlow en el equipo local.
3. En la vista Container, agregar Frontend, API Gateway/BFF, Identity Service, Project Service, Notification Service, PostgreSQL, Redis, RabbitMQ y Notification Lambda handler.
4. Representar PostgreSQL, Redis, RabbitMQ y Lambda RIE dentro de Docker Compose; representar Frontend y los cuatro procesos Node como procesos del host.
5. En la vista de despliegue, usar el diagrama de [deployment.md](deployment.md) como referencia.

## Tecnologías y relaciones

| Elemento | Tecnología y estado |
|---|---|
| Frontend | React, Vite, TypeScript; proceso local |
| API Gateway/BFF | NestJS; única entrada REST /api local |
| Identity Service | NestJS; sesión demo |
| Project Service | NestJS, TypeORM; ProjectRiskDetected producer |
| Notification Service | NestJS, TypeORM; consumer y persistencia |
| PostgreSQL | PostgreSQL 16 en Docker; schemas/roles locales |
| Redis | Redis 7 en Docker; sin tráfico de aplicación |
| RabbitMQ | RabbitMQ 3 en Docker; exchange, cola, retry y DLQ |
| Notification Lambda handler | Node.js 22 ejecutado mediante RIE dentro de Docker; no desplegado en AWS |

Relaciones: Student → Frontend; Frontend → Gateway por REST /api; Gateway → cada servicio interno por REST; Project → PostgreSQL; Project → RabbitMQ; RabbitMQ → Notification; Notification → RIE y PostgreSQL.

## Componentes de Project Service

Usar ProjectController, ProjectsService, RiskDetectionService (RiskDetector), ProjectRepository, TaskRepository y RabbitMqPublisher (EventPublisher), como aparecen en [c4-component-project.md](c4-component-project.md).

## Estado del entorno

No dibujar un balanceador, proveedor cloud, AWS API Gateway, broker administrado, base de datos gestionada, réplica ni despliegue público como implementados. Si se muestra una posible evolución, marcarla claramente como futura y no desplegada.
