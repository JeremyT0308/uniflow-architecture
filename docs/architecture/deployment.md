# Despliegue de Fase 2

## Desarrollo local

```mermaid
flowchart TB
  subgraph workstation[Equipo local]
    browser[Browser :5173]
    vite[React/Vite :5173<br/>proceso Node]
    gateway[API Gateway :8080<br/>proceso Node]
    identity[Identity :3001<br/>proceso Node]
    project[Project :3002<br/>proceso Node]
    notification[Notification :3003<br/>proceso Node]
    subgraph compose[Docker Compose]
      postgres[(PostgreSQL 16<br/>5432)]
      redis[(Redis 7<br/>6379)]
      rabbit[(RabbitMQ<br/>5672 / 15672)]
      rie[AWS Lambda Node 22 + RIE<br/>9000 → 8080]
    end
  end
  browser --> vite
  vite -->|/api proxy| gateway
  gateway --> identity
  gateway --> project
  gateway --> notification
  project --> postgres
  notification --> postgres
  project --> rabbit
  rabbit --> notification
  notification --> rie
```

### Cómo se ejecutan las piezas

- Docker Compose: PostgreSQL, Redis, RabbitMQ y el runtime de Lambda local.
- Procesos Node en el host: Vite y los cuatro servicios NestJS/Node.
- AWS/Railway: opciones futuras; en esta fase no hay despliegue público ni secretos cloud.

### Inicio

```powershell
Copy-Item .env.example .env
npm ci
docker compose up -d --build
npm run dev:identity
npm run dev:projects
npm run dev:notifications
npm run dev:gateway
npm run dev:frontend
```

Cada `npm run dev:*` se ejecuta en una terminal distinta. El primer Compose inicializa roles/esquemas PostgreSQL. El volumen existente se conserva al actualizar.

### Cloud propuesto, aún no desplegado

- Railway: validar costo y disponibilidad para frontend/backend y broker.
- AWS: Lambda preparada en SAM; decidir API Gateway administrado y conexión con el broker.
- No copiar las contraseñas de ejemplo a cloud. Revisar IAM, networking, reintentos, logs y costo antes de desplegar.
