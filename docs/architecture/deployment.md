# Diagrama de despliegue local

```mermaid
flowchart TB
  subgraph workstation[Equipo de desarrollo]
    browser[Browser / Student]
    subgraph node[Procesos Node locales]
      frontend[Vite React :5173]
      gateway[API Gateway BFF :8080]
      identity[Identity Service :3001]
      projects[Project Service :3002]
      notifications[Notification Service :3003]
    end
    subgraph compose[Docker Compose]
      postgres[(PostgreSQL 16 :5432<br/>volumen postgres_data)]
      redis[(Redis 7 :6379<br/>volumen redis_data)]
      rabbit{{RabbitMQ :5672 / Management :15672<br/>volumen rabbitmq_data}}
      lambda[AWS Lambda Node.js 22 + RIE :9000]
    end
  end

  browser -->|same-origin /api| frontend
  frontend -->|Vite proxy conserva /api| gateway
  gateway -->|HTTP interno| identity
  gateway -->|HTTP interno| projects
  gateway -->|HTTP interno| notifications
  projects -->|rol uniflow_projects| postgres
  notifications -->|rol uniflow_notifications| postgres
  projects -->|ProjectRiskDetected v1| rabbit
  rabbit -->|cola durable y retry/DLQ| notifications
  notifications -->|Invoke API local| lambda
```

## Despliegue que sí existe

| Nodo | Puerto | Persistencia/alcance |
|---|---:|---|
| Frontend Vite | 5173 | Proceso Node; proxy a `/api` |
| API Gateway / BFF | 8080 | Proceso Node; el frontend lo usa como única entrada |
| Identity Service | 3001 | Proceso Node; sesión demo sin base |
| Project Service | 3002 | Proceso Node; usa `projects` con rol `uniflow_projects` |
| Notification Service | 3003 | Proceso Node; usa `notifications` con rol `uniflow_notifications` |
| PostgreSQL | 5432 | Contenedor único y volumen Docker |
| Redis | 6379 | Contenedor y volumen; aplicación aún no lo usa |
| RabbitMQ AMQP / UI | 5672 / 15672 | Contenedor y volumen; un broker |
| Lambda RIE | 9000 | Contenedor Node.js 22; no es un endpoint AWS |

El binding actual de Node es `127.0.0.1`, apropiado para procesos locales. Para separar los servicios en una red Docker o proveedor cloud debe cambiarse a binding interno accesible y aplicarse firewall/red privada. No hay balanceador ni réplicas en el despliegue local.

## Recursos cloud

La plantilla SAM de Lambda está preparada para un despliegue manual, pero ningún recurso cloud forma parte de este diagrama ni se ha creado. Railway, AWS API Gateway, la ubicación del broker y una base administrada siguen pendientes de cotización y selección.
