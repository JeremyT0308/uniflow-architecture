# UniFlow — Arquitectura local

Proyecto académico para ISWZ2202 — Diseño y Arquitectura de Software.

La solución de entrega funciona localmente. No requiere cuentas cloud, no tiene despliegue público y no crea infraestructura externa.

## Arquitectura

El frontend React/Vite usa el API Gateway/BFF NestJS como única entrada. Identity, Project y Notification son tres servicios separados. Project Service persiste proyectos y tareas y publica eventos; Notification Service consume RabbitMQ, llama al handler ejecutado por Lambda RIE y persiste la notificación.

~~~mermaid
flowchart LR
  Student --> Frontend[React + Vite :5173]
  Frontend -->|/api| Gateway[API Gateway NestJS :8080]
  Gateway --> Identity[Identity Service :3001]
  Gateway --> Project[Project Service :3002]
  Gateway --> Notification[Notification Service :3003]
  Project --> PostgreSQL[(PostgreSQL Docker)]
  Project -->|ProjectRiskDetected v1| RabbitMQ[(RabbitMQ Docker)]
  RabbitMQ --> Notification
  Notification -->|Invoke local| RIE[Lambda RIE Docker :9000]
  Notification --> PostgreSQL
  Redis[(Redis Docker; sin tráfico)] -. preparado .-> Project
~~~

## Componentes

- React, Vite y TypeScript.
- API Gateway/BFF REST con NestJS y prefijo público /api.
- Identity, Project y Notification con NestJS.
- PostgreSQL 16, RabbitMQ, Redis y Lambda RIE en Docker Compose.
- RabbitMQ con exchange, consumer, retry, DLQ y evento versionado.
- Control optimista en tareas: expectedVersion y respuesta 409 ante conflicto.
- Redis está levantado, pero no participa en las peticiones. Cache-Aside queda aplazado.
- GitHub Actions ejecuta CI. CD cloud está fuera del alcance.

## Inicio local

Requisitos: Node.js 22+, npm y Docker Desktop con contenedores Linux.

~~~powershell
Copy-Item .env.example .env
npm ci
docker compose up -d
~~~

En cinco terminales desde la raíz:

~~~powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
~~~

Frontend: http://localhost:5173
Gateway: http://localhost:8080/api/health
RabbitMQ Management: http://localhost:15672

El login es de demostración y no autoriza operaciones. No exponer esta configuración como una app pública.

## Demostración del flujo

1. Crear un proyecto con vencimiento dentro de tres días.
2. Crear una tarea pendiente.
3. Project Service publica ProjectRiskDetected v1 en RabbitMQ.
4. Notification Service consume el mensaje y llama al handler local en Lambda RIE.
5. Notification Service persiste el borrador idempotentemente por eventId.
6. La UI muestra la notificación en Notifications.
7. Actualizar una tarea con expectedVersion actual; repetir una versión anterior devuelve 409.

## Calidad

~~~powershell
npm ci
npm run lint
npm test
npm run build
npm run perf:baseline
docker compose config
docker compose up -d
docker compose ps
~~~

## Documentación

- [Revisión arquitectónica](docs/architecture/architecture-review.md)
- [C4 Context](docs/architecture/c4-context.md), [Container](docs/architecture/c4-container.md) y [Component](docs/architecture/c4-component-project.md)
- [Despliegue local](docs/architecture/deployment.md), [secuencia](docs/architecture/project-risk-sequence.md) y [guía IcePanel](docs/architecture/icepanel-import-guide.md)
- [Contratos OpenAPI](docs/api/README.md) y [preparación de SwaggerHub](docs/api/swaggerhub.md)
- [Concurrencia](docs/architecture/concurrency.md), [índices](docs/architecture/indexing.md), [caché](docs/architecture/cache.md) y [performance](docs/architecture/performance.md)
- [Disponibilidad](docs/architecture/availability.md), [escalabilidad](docs/architecture/scalability.md), [costo local](docs/architecture/cost.md), [seguridad](docs/architecture/security.md) y [observabilidad](docs/architecture/observability.md)
- [Lambda RIE local](docs/deployment/lambda-rie.md), [CI/CD](docs/deployment/cicd.md) y [mapeo de rúbrica](docs/evaluation/rubric-mapping.md)

## Alcance y límites

La entrega es local: no hay URLs públicas, proveedor cloud, credenciales cloud ni servicios externos creados. El RIE reproduce localmente el runtime Lambda; no es una función desplegada en AWS. CI está activo y CD cloud no se implementa. La topología productiva se puede analizar como concepto futuro, pero no forma parte del sistema demostrado.
