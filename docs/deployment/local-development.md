# Desarrollo local

## Requisitos y arranque

Node.js 22+, npm y Docker Desktop en modo Linux.

```powershell
Copy-Item .env.example .env
npm ci
docker compose up -d --build
```

Ejecuta en terminales separadas:

```powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

Vite abre `http://localhost:5173`; su proxy conserva `/api` y reenvía al Gateway `127.0.0.1:8080`. Node mantiene el path `/api`, y el Gateway elimina el prefijo al reenviar a paths internos.

## Infraestructura y conexiones

- Docker: PostgreSQL 16 (`5432`), Redis (`6379`), RabbitMQ (`5672`, UI `15672`) y Lambda RIE (`9000`).
- Node local: Gateway `8080`, Identity `3001`, Project `3002`, Notification `3003`, Frontend `5173`.
- Project Service conecta al rol/esquema `uniflow_projects`/`projects`; Notification Service al `uniflow_notifications`/`notifications`.
- Redis no se usa desde Node.
- `GET /api/health` consulta `/health` de los tres servicios internos.
- `.env` no se versiona. Los valores fallback de Compose son de desarrollo local, nunca de cloud.

## Verificaciones

```powershell
npm run lint
npm test
npm run build
npm run perf:baseline
docker compose config
docker compose ps
```

La medición crea proyectos `uniflow-perf-baseline-*`; usar la sentencia que imprime para limpiar solo el run de prueba en una base desechable. `npm test` valida OpenAPI además de las pruebas de services, Lambda y contracts.

El script de inicialización de roles se ejecuta al iniciar un volumen PostgreSQL vacío. Para un volumen ya existente puede ejecutarse de forma idempotente:

```powershell
docker compose exec postgres sh /docker-entrypoint-initdb.d/001-service-roles.sh
```

## Logs

Cada proceso Node escribe JSON por request; el Gateway agrega `x-request-id`. RabbitMQ registra `eventId`/correlationId. Lambda RIE registra `eventId` en:

```powershell
docker compose logs notification-lambda
```

## Cloud

No hay despliegue configurado. [AWS Lambda](aws-lambda.md) explica preparación SAM y costos; [CI/CD](cicd.md) deja CD inactiva hasta elegir proveedor, límites de gasto, secrets y rollback.
