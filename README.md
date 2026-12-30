# UniFlow — Arquitectura de Software

Proyecto académico para **ISWZ2202 — Diseño y Arquitectura de Software**. UniFlow organiza proyectos y tareas de estudiantes y procesa alertas de riesgo de forma asíncrona.

## Fase actual

**Fase 2 — arquitectura local ejecutable mínima.** El frontend entra al backend solo por API Gateway. Project Service persiste proyectos/tareas, detecta riesgo y publica un evento. Notification Service consume el evento, invoca un handler en runtime Lambda local y guarda la notificación generada.

```mermaid
flowchart LR
  UI[React + Vite] -->|/api| GW[API Gateway :8080]
  GW --> ID[Identity :3001]
  GW --> PS[Project Service :3002]
  GW --> NS[Notification Service :3003]
  PS -->|projects schema| PG[(PostgreSQL)]
  PS -->|ProjectRiskDetected v1| MQ[RabbitMQ]
  MQ --> NS
  NS -->|Invoke API local| L[AWS Lambda Node 22 + RIE]
  NS -->|notifications schema| PG
```

Los diagramas C4, despliegue y secuencia están en [docs/architecture](docs/architecture/). Las decisiones están en [docs/adr](docs/adr/); los contratos OpenAPI y el esquema del evento están en [docs/api](docs/api/).

## Stack

- React, Vite, TypeScript.
- NestJS, TypeScript, TypeORM 1 y PostgreSQL 16.
- Docker Compose: PostgreSQL, Redis, RabbitMQ y runtime Lambda local (RIE).
- RabbitMQ `uniflow.events` → `project-risk-notifications`.
- Node test runner + `tsx`, ESLint y GitHub Actions.

## Requisitos

- Node.js 22+ y npm.
- Docker Desktop con Docker Compose en modo Linux.

## Inicio

```powershell
Copy-Item .env.example .env
npm ci
docker compose up -d --build
```

Abre cinco terminales adicionales desde la raíz del repositorio y ejecuta:

```powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

Cada comando se queda en primer plano; usa una terminal por proceso. El frontend abre en `http://localhost:5173`. El proxy de Vite reenvía `/api/*` al Gateway en `http://localhost:8080`.

El login es provisional: cualquier email válido con contraseña no vacía obtiene un `sessionId` local. No es una autenticación segura ni hay usuarios persistidos.

## Demostración end-to-end

1. Inicia sesión y crea un proyecto con fecha de entrega dentro de los próximos tres días.
2. Agrega una tarea pendiente desde el detalle. Con una tarea, el 100% queda pendiente y cumple la regla.
3. Project Service publica `ProjectRiskDetected` v1.
4. RabbitMQ entrega a Notification Service, que invoca Lambda RIE y persiste el borrador.
5. El dashboard y `/api/notifications` muestran la alerta.

Regla de riesgo: fecha de entrega entre hoy y los próximos tres días inclusive, al menos una tarea y 50% o más incompletas.

## Verificación y utilidades

```powershell
npm run lint
npm test
npm run build
npm audit --audit-level=low
docker compose ps
```

Health: Gateway `http://localhost:8080/health`; Identity `:3001/health`; Projects `:3002/health`; Notifications `:3003/health`.

RabbitMQ Management: `http://localhost:15672`. Lambda RIE: `localhost:9000`. `GET /notifications` permite observar el resultado persistido.

## Componentes y puertos

| Componente | Puerto | Ejecución |
|---|---:|---|
| Frontend Vite | 5173 | Node local |
| API Gateway | 8080 | Node local |
| Identity Service | 3001 | Node local |
| Project Service | 3002 | Node local |
| Notification Service | 3003 | Node local |
| PostgreSQL | 5432 | Docker |
| Redis | 6379 | Docker, reservado |
| RabbitMQ AMQP / Management | 5672 / 15672 | Docker |
| Lambda Runtime Interface Emulator | 9000 | Docker, imagen AWS Lambda Node 22 |

## Propiedad y operación de datos

Se usa una instancia y base `uniflow`, con esquemas y roles locales separados: `projects`/`uniflow_projects` y `notifications`/`uniflow_notifications`. Identity no guarda usuarios. TypeORM `synchronize` solo se activa en desarrollo local; para producción se requieren migraciones.

Redis está levantado, pero no participa en el flujo. Se medirá `GET /projects` y se revisará invalidación antes de habilitar Cache-Aside.

## Estructura

```text
apps/frontend/                  React UI
packages/contracts/             contrato versionado ProjectRiskDetected
services/api-gateway/           routing REST central
services/identity-service/      sesión de demo
services/project-service/       proyectos, tareas y productor del evento
services/notification-service/  consumidor, invocador Lambda y persistencia
services/notification-lambda/   handler y plantilla SAM
infrastructure/postgres/init/   roles y esquemas iniciales
docs/architecture/              C4, despliegue y secuencia
docs/adr/                       decisiones y alternativas
docs/api/                       OpenAPI 3.1 y JSON Schema
```

## Límites pendientes

No se desplegaron recursos cloud. Falta adaptar la invocación local a AWS Lambda firmada, seleccionar source mapping del broker, configurar IAM y validar Railway/AWS/costos. No se implementó outbox transaccional, auth real ni cache. SwaggerHub/IcePanel remotos se completan cuando se defina acceso/cuenta.
