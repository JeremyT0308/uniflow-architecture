# Desarrollo local — Fase 2

## Requisitos

Node.js 22+, npm y Docker Desktop con Compose en modo Linux.

## Arranque

```powershell
Copy-Item .env.example .env
npm ci
docker compose up -d --build
```

Compose inicia PostgreSQL, Redis, RabbitMQ y el runtime oficial AWS Lambda Node 22 con RIE. Vite y los servicios de negocio se ejecutan localmente como procesos Node, cada uno en su terminal:

```powershell
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

## Conexiones

- El navegador consume `VITE_API_BASE_URL=/api`; Vite reenvía al Gateway `127.0.0.1:8080`.
- Gateway reenvía a Identity `:3001`, Projects `:3002` y Notifications `:3003`.
- Project Service usa `PROJECT_DATABASE_URL` y rol/esquema `uniflow_projects`/`projects`.
- Notification Service usa `NOTIFICATION_DATABASE_URL` y rol/esquema `uniflow_notifications`/`notifications`.
- Ambos servicios publican/consumen `RABBITMQ_URL`; Lambda RIE se invoca en `LAMBDA_INVOKE_URL`.
- Redis no está conectado a los servicios en esta fase.

El script `infrastructure/postgres/init/001-service-roles.sh` se ejecuta automáticamente cuando PostgreSQL inicializa un volumen vacío. Si el volumen ya existía, se puede ejecutar de forma idempotente con `docker compose exec postgres sh /docker-entrypoint-initdb.d/001-service-roles.sh`.

## Verificación

```powershell
npm run lint
npm test
npm run build
docker compose ps
```

Los endpoints de `/health` informan el estado. `GET http://localhost:8080/notifications` permite comprobar notificaciones ya persistidas.

## Cloud

No hay despliegue configurado. La Lambda tiene un `template.yaml` de SAM. Falta decidir invocación AWS firmada, source mapping del broker, IAM, ubicación del broker y costo. Railway no se asume como hosting de RabbitMQ sin validar operación/precio.
