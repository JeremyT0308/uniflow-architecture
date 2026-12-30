# UniFlow — Arquitectura de Software

Proyecto académico para **ISWZ2202 — Diseño y Arquitectura de Software**. UniFlow es una plataforma sencilla para organizar proyectos y tareas académicas, consultar su avance y, en fases posteriores, procesar alertas de riesgo.

## Estado

**Fase 1 — base del repositorio y desarrollo local.** El monorepo, los esqueletos de servicios, la UI inicial, la infraestructura local, los documentos de arquitectura y la verificación de CI están preparados. La UI usa datos de ejemplo; todavía no hay autenticación real, persistencia de negocio, API Gateway, mensajería funcional ni Lambda.

## Arquitectura provisional

El repositorio separa el frontend y tres servicios NestJS: Identity, Projects y Notifications. PostgreSQL, Redis y RabbitMQ se ejecutan en contenedores locales. La dirección prevista es que el frontend consuma un API Gateway y que Projects publique `ProjectRiskDetected` para su procesamiento asíncrono. Las decisiones que aún dependen de pruebas o de la plataforma final están marcadas como provisionales en [docs/adr](docs/adr/).

```mermaid
flowchart LR
  U[Estudiante] --> FE[Frontend React]
  FE -. fase posterior .-> GW[API Gateway]
  GW -. fase posterior .-> ID[Identity Service]
  GW -. fase posterior .-> PR[Project Service]
  GW -. fase posterior .-> NO[Notification Service]
  PR -. persistencia, fase 6 .-> DB[(PostgreSQL)]
  PR -. cache, si aplica .-> RC[(Redis)]
  PR -. evento, fase 7 .-> MQ[RabbitMQ]
  MQ -. procesamiento, fase 8 .-> LA[AWS Lambda]
```

El diagrama de despliegue local y los límites de fase están en [docs/architecture](docs/architecture/).

## Stack inicial

- **Frontend:** React, Vite, TypeScript y React Router.
- **Servicios:** Node.js, NestJS y TypeScript.
- **Infraestructura local:** Docker Compose, PostgreSQL 16, Redis 7 y RabbitMQ 3 con consola de administración.
- **Calidad:** ESLint, npm workspaces y GitHub Actions.
- **Documentación:** OpenAPI 3.1 inicial, ADRs y diagramas Mermaid compatibles con el modelo C4.

## Requisitos

- Node.js 22 o posterior y npm.
- Docker Desktop con Docker Compose.
- Git.

## Inicio rápido

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d
```

En terminales separadas, inicia el frontend y los tres servicios:

```powershell
npm run dev:frontend
npm run dev:identity
npm run dev:projects
npm run dev:notifications
```

Abre `http://localhost:5173`. Para probar el prototipo de UI, el formulario de acceso acepta cualquier correo y contraseña no vacíos. Esta sesión es solo de interfaz y no representa autenticación segura.

### Comprobaciones

```powershell
npm run lint
npm test
npm run build
docker compose ps
```

Endpoints de salud:

- Identity: `http://localhost:3001/health`
- Projects: `http://localhost:3002/health`
- Notifications: `http://localhost:3003/health`

## Servicios y puertos

| Componente | Puerto | Uso |
|---|---:|---|
| Frontend Vite | 5173 | UI local |
| Identity Service | 3001 | Esqueleto NestJS y health check |
| Project Service | 3002 | Esqueleto NestJS y health check |
| Notification Service | 3003 | Esqueleto NestJS y health check |
| PostgreSQL | 5432 | Base local en Docker |
| Redis | 6379 | Cache local en Docker |
| RabbitMQ AMQP | 5672 | Broker local en Docker |
| RabbitMQ Management | 15672 | Consola local del broker |

Los valores de `.env.example` son exclusivos de desarrollo local y no deben reutilizarse en un despliegue público. `.env` está ignorado por Git.

## Estructura

```text
apps/frontend/                 UI React + Vite
services/identity-service/     Identidad (NestJS)
services/project-service/      Proyectos y tareas (NestJS)
services/notification-service/ Notificaciones (NestJS)
docs/architecture/             Diagramas C4 y de despliegue
docs/adr/                      Decisiones y temas provisionales
docs/api/                      Contratos OpenAPI iniciales
docs/deployment/               Guía de desarrollo/despliegue
.github/workflows/ci.yml       CI de lint, tests existentes y build
compose.yaml                   PostgreSQL, Redis y RabbitMQ
```

## Desarrollo y siguientes decisiones

Los scripts raíz `dev:*` ejecutan cada aplicación. Durante esta fase, los backends exponen únicamente `GET /health`; no se conectan todavía a los contenedores. La base de API describe solo health checks. Antes de las fases de negocio hay que confirmar el proveedor y la topología del API Gateway, la integración Lambda/RabbitMQ, el aislamiento de datos entre servicios y la estrategia de despliegue con costo cercano a cero. El estado de cada decisión está explicado en sus ADR.

## Contribución

Mantener cambios pequeños y descriptivos. Ejecutar lint y build antes de abrir cambios. No agregar secretos, credenciales, `.env` real ni datos personales al repositorio.
