# Despliegue local inicial

## Diagrama de despliegue

```mermaid
flowchart TB
  dev[Equipo de desarrollo / navegador]
  subgraph host[Equipo local]
    vite[Proceso Node: Vite<br/>localhost:5173]
    subgraph apps[Procesos Node independientes]
      id[Identity Service<br/>localhost:3001]
      proj[Project Service<br/>localhost:3002]
      notif[Notification Service<br/>localhost:3003]
    end
    subgraph docker[Docker Compose: uniflow-local]
      pg[(PostgreSQL 16<br/>5432)]
      rd[(Redis 7<br/>6379)]
      rmq[(RabbitMQ 3<br/>5672 / 15672)]
    end
  end
  dev --> vite
  dev -. health checks .-> id
  dev -. health checks .-> proj
  dev -. health checks .-> notif
  id -. conexión aún no configurada .-> pg
  proj -. conexión aún no configurada .-> pg
  notif -. conexión aún no configurada .-> rmq
```

## Arranque y mantenimiento

1. Copiar `.env.example` a `.env` y mantener los valores solo en el equipo local.
2. Ejecutar `docker compose up -d` para iniciar PostgreSQL, Redis y RabbitMQ.
3. Ejecutar `npm install` y luego los scripts `npm run dev:*` requeridos.
4. Consultar la consola RabbitMQ en `http://localhost:15672` con los valores locales del `.env`.
5. Detener contenedores con `docker compose down`; para borrar datos locales usar `docker compose down -v`.

No se incluye aún una topología pública. Railway/AWS y sus costos quedan pendientes de validar y documentados como propuesta en ADR-0007.
