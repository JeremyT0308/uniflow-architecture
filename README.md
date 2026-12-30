# UniFlow — Arquitectura de Software

Proyecto académico para **ISWZ2202 — Diseño y Arquitectura de Software**.

## Fase actual

**Fase 3 — cierre arquitectónico y preparación de entrega.** El navegador llama al API Gateway/BFF por `/api`. Project Service persiste proyectos/tareas, aplica control optimista al actualizar tareas y publica `ProjectRiskDetected`. Notification Service consume RabbitMQ, invoca una función Lambda y persiste el resultado.

```mermaid
flowchart LR
  UI[React + Vite] -->|/api| GW[API Gateway / BFF :8080]
  GW --> ID[Identity :3001]
  GW --> PS[Project Service :3002]
  GW --> NS[Notification Service :3003]
  PS -->|projects schema| PG[(PostgreSQL)]
  PS -->|ProjectRiskDetected v1| MQ[RabbitMQ]
  MQ --> NS
  NS -->|RIE local o AWS SDK preparado| L[Notification Lambda]
  NS -->|notifications schema| PG
```

Los diagramas C4, secuencia, despliegue y guías están en [docs/architecture](docs/architecture/). Las decisiones están en [docs/adr](docs/adr/); los contratos OpenAPI están en [docs/api](docs/api/).

## Stack y estado

- React, Vite y TypeScript.
- NestJS y TypeORM sobre PostgreSQL 16.
- Docker Compose: PostgreSQL, Redis, RabbitMQ y Lambda Runtime Interface Emulator.
- RabbitMQ con exchange, consumer, retry, DLQ y eventos versionados.
- OCC en tareas mediante `version` y respuesta 409 por conflicto.
- JSON logs y `x-request-id` propagado por el Gateway; `eventId` identifica el procesamiento asíncrono.
- GitHub Actions hace CI (lint, tests, build y configuración Compose). CD está documentada, pero inactiva.
- No se despliegan recursos cloud; Redis se levanta pero no tiene tráfico.

## Requisitos

- Node.js 22+ y npm.
- Docker Desktop con Docker Compose en modo Linux.

## Inicio local

```powershell
Copy-Item .env.example .env
npm ci
docker compose up -d --build
```

En terminales separadas desde la raíz, ejecuta:

```powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

La UI abre en `http://localhost:5173`; Vite conserva `/api` al reenviar al Gateway en `http://localhost:8080`. El endpoint agregado es `GET http://localhost:8080/api/health`.

El login es provisional: cualquier email válido y contraseña no vacía reciben un `sessionId` local, que no es validado como autorización. No es autenticación de producción.

## Demostración end-to-end

1. Crear un proyecto con entrega dentro de tres días.
2. Crear tarea pendiente. Con una tarea, 100% incompleta satisface la regla.
3. Project Service publica `ProjectRiskDetected` v1 y el broker confirma el mensaje.
4. Notification Service consume, invoca Lambda RIE, persiste por `eventId` y ackea.
5. Consultar `GET /api/notifications` o verla desde la UI.

La regla usa una fecha de entrega entre hoy y los siguientes tres días, inclusive, y al menos 50% de tareas incompletas.

## Calidad y utilidades

```powershell
npm ci
npm run lint
npm test
npm run build
npm run perf:baseline
docker compose config
docker compose up -d
```

`npm test` también valida que los cuatro contratos OpenAPI 3.1 coincidan con el inventario de rutas. `perf:baseline` crea 10 proyectos marcados para medir POST; la salida incluye una sentencia para limpiar ese run exacto en una base local de prueba.

RabbitMQ Management: `http://localhost:15672`. Lambda RIE: `localhost:9000`. Para inspeccionar logs estructurados, leer stdout de procesos Node y `docker compose logs notification-lambda`.

## Documentación

- [Revisión arquitectónica](docs/architecture/architecture-review.md)
- [C4 Context](docs/architecture/c4-context.md), [Container](docs/architecture/c4-container.md) y [Component](docs/architecture/c4-component-project.md)
- [Despliegue local](docs/architecture/deployment.md) y [secuencia de riesgo](docs/architecture/project-risk-sequence.md)
- [IcePanel](docs/architecture/icepanel-import-guide.md) y [SwaggerHub](docs/api/swaggerhub.md)
- [Índices](docs/architecture/indexing.md), [concurrencia](docs/architecture/concurrency.md), [cache](docs/architecture/cache.md), [performance](docs/architecture/performance.md)
- [Disponibilidad](docs/architecture/availability.md), [escalabilidad](docs/architecture/scalability.md), [costo](docs/architecture/cost.md), [observabilidad](docs/architecture/observability.md) y [seguridad](docs/architecture/security.md)
- [Integración Lambda/RabbitMQ](docs/architecture/lambda-integration.md), [deploy AWS Lambda preparado](docs/deployment/aws-lambda.md), [CI/CD](docs/deployment/cicd.md)

## Límites para producción

No hay proveedor, dominio, alta disponibilidad ni CD elegido. Se requiere identidad real, migrations, secrets externos, red privada, backup/restore, monitor de DLQ, adaptación de CORS/bindings y cotización de componentes permanentes. El template SAM no se ha desplegado.
