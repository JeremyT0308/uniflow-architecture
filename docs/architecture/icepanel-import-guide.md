# Preparación para IcePanel

La guía usa los contenedores y relaciones presentes en el código. No se ha creado ni publicado un modelo remoto; el diagrama se puede transcribir a un workspace de IcePanel cuando se disponga de acceso.

## Modelo a crear

1. Crear un software system `UniFlow` y agregar la persona `Student`.
2. En el contexto, registrar la relación `Student → UniFlow: usa desde navegador`.
3. Agregar estos containers dentro de UniFlow:

   | Container | Tecnología | Responsabilidad |
   |---|---|---|
   | Frontend | React, Vite, TypeScript | UI; consume `/api` |
   | API Gateway / BFF | NestJS, Node.js | Única entrada web, routing y health agregado |
   | Identity Service | NestJS, Node.js | Sesión de demostración sin persistencia |
   | Project Service | NestJS, TypeORM | Proyectos, tareas, riesgo y producer |
   | Notification Service | NestJS, TypeORM | Rabbit consumer, invocación Lambda y persistencia |
   | PostgreSQL | PostgreSQL 16 | Una instancia física; esquemas `projects` y `notifications` |
   | Redis | Redis 7 | Local, no conectado a la aplicación |
   | RabbitMQ | RabbitMQ 3 | Exchange, cola, retry queue y DLQ |
   | Notification Lambda | AWS Lambda Node.js 22 + RIE | Genera un borrador de notificación |

4. Agregar relaciones:
   - Student → Frontend: HTTPS futuro; HTTP en local.
   - Frontend → API Gateway / BFF: `REST/JSON /api/*`.
   - Gateway → Identity, Project y Notification: REST interno.
   - Project → PostgreSQL: rol `uniflow_projects`, esquema `projects`.
   - Notification → PostgreSQL: rol `uniflow_notifications`, esquema `notifications`.
   - Project → RabbitMQ: producer, `uniflow.events`, routing key `project.risk.detected.v1`.
   - RabbitMQ → Notification: consumer de `project-risk-notifications`.
   - Notification → Lambda: Invoke request/response; local RIE o AWS SDK en cloud.

## Agrupación y etiquetas

- Agrupar procesos host en un deployment environment `Local development` y contenedores en `Docker Compose`.
- Añadir tags `implemented`, `local-only`, `prepared-not-deployed` y `unused` según el estado actual.
- Marcar Redis con `unused`; marcar Lambda `local-only` y `prepared-not-deployed` para separar RIE de AWS.
- No dibujar balanceador, cluster, AWS API Gateway, broker cloud, réplicas ni una base gestionada como si existieran.

## Vistas recomendadas

- Context: persona y sistema UniFlow.
- Containers: todos los elementos de la tabla y sus relaciones.
- Components de Project Service: ProjectController, ProjectsService, RiskDetectionService (RiskDetector), ProjectRepository, TaskRepository y RabbitMqPublisher (EventPublisher).
- Deployment: procesos Node locales, servicios Compose y volúmenes, siguiendo [deployment.md](deployment.md).

Usar [c4-context.md](c4-context.md), [c4-container.md](c4-container.md) y [c4-component-project.md](c4-component-project.md) como fuente de nombres y relaciones.
