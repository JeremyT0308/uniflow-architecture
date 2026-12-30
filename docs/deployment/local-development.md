# Desarrollo local

## Requisitos

Node.js 22+, npm y Docker Desktop con Compose.

## Pasos

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d
npm run dev:frontend
npm run dev:identity
npm run dev:projects
npm run dev:notifications
```

Cada `npm run dev:*` se ejecuta en una terminal distinta. La UI usa datos mock. Los servicios exponen solamente `/health` y todavía no usan PostgreSQL, Redis ni RabbitMQ desde el código.

| Proceso | Puerto |
|---|---:|
| Vite | 5173 |
| Identity | 3001 |
| Projects | 3002 |
| Notifications | 3003 |
| PostgreSQL | 5432 |
| Redis | 6379 |
| RabbitMQ | 5672 |
| RabbitMQ Management | 15672 |

## CI

`.github/workflows/ci.yml` instala dependencias con `npm ci`, ejecuta lint, tests definidos por los workspaces y build. No publica artefactos ni despliega.
